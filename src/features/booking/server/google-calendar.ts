import "server-only";
import { site } from "@/config/site";
import { contact } from "@/content/contact";
import { DURATION_MINUTES, TIME_ZONE, type Interval } from "@/features/booking/lib/slots";

/**
 * Google Calendar access for the booking calendar, with plain fetch (no Google SDK).
 * Credentials come only from environment variables (see docs/google-calendar-setup.md).
 * Never log what people wrote: errors carry a generic code only.
 */

/** The calendar credentials are not set (for example, on a local copy without .env.local). */
export class CalendarNotConfiguredError extends Error {
  constructor() {
    super("calendar_not_configured");
    this.name = "CalendarNotConfiguredError";
  }
}

/** Google answered with an error. `code` is generic and safe to log. */
export class CalendarRequestError extends Error {
  constructor(readonly code: string) {
    super(code);
    this.name = "CalendarRequestError";
  }
}

/** A safe code to log for any error: never the message, which could carry request data. */
export function errorCode(error: unknown): string {
  if (error instanceof CalendarRequestError) return error.code;
  return error instanceof Error ? error.name : "unknown";
}

type Config = {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  calendarId: string;
  /** Other team calendars whose busy times also block a slot (never shown to anyone). */
  busyCalendarIds: string[];
};

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API_URL = "https://www.googleapis.com/calendar/v3";
const TIMEOUT_MS = 10_000;

function config(): Config {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) throw new CalendarNotConfiguredError();
  return {
    clientId,
    clientSecret,
    refreshToken,
    calendarId: process.env.GOOGLE_CALENDAR_ID || "primary",
    busyCalendarIds: parseCalendarIds(process.env.GOOGLE_BUSY_CALENDAR_IDS),
  };
}

/** A comma-separated list of calendar ids, trimmed and without empty entries. */
export function parseCalendarIds(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => id.length > 0);
}

let cachedToken: { value: string; expiresAt: number } | null = null;

async function accessToken(cfg: Config): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      refresh_token: cfg.refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new CalendarRequestError(`token_${response.status}`);
  const data: unknown = await response.json();
  if (
    typeof data !== "object" ||
    data === null ||
    !("access_token" in data) ||
    typeof data.access_token !== "string"
  ) {
    throw new CalendarRequestError("token_invalid");
  }
  const expiresIn =
    "expires_in" in data && typeof data.expires_in === "number" ? data.expires_in : 3600;
  cachedToken = { value: data.access_token, expiresAt: Date.now() + expiresIn * 1000 };
  return data.access_token;
}

async function calendarFetch(cfg: Config, path: string, body: unknown): Promise<unknown> {
  const token = await accessToken(cfg);
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new CalendarRequestError(`calendar_${response.status}`);
  return response.json();
}

/**
 * The busy intervals of the agency's calendar and of the other team calendars between two
 * instants. Fails closed: if any calendar is missing from Google's answer or can't be read,
 * it throws, so the site never offers a slot where someone on the team may be busy.
 */
export async function busyIntervals(range: Interval): Promise<Interval[]> {
  const cfg = config();
  const ids = [...new Set([cfg.calendarId, ...cfg.busyCalendarIds])];
  const data = await calendarFetch(cfg, "/freeBusy", {
    timeMin: range.start.toISOString(),
    timeMax: range.end.toISOString(),
    timeZone: TIME_ZONE,
    items: ids.map((id) => ({ id })),
  });
  const calendars =
    typeof data === "object" && data !== null && "calendars" in data ? data.calendars : null;
  if (typeof calendars !== "object" || calendars === null) {
    throw new CalendarRequestError("freebusy_invalid");
  }
  return ids.flatMap((id) => {
    const calendar = (calendars as Record<string, unknown>)[id];
    if (typeof calendar !== "object" || calendar === null) {
      throw new CalendarRequestError("freebusy_calendar_error");
    }
    if ("errors" in calendar && Array.isArray(calendar.errors) && calendar.errors.length > 0) {
      throw new CalendarRequestError("freebusy_calendar_error");
    }
    const busy = "busy" in calendar && Array.isArray(calendar.busy) ? calendar.busy : [];
    return busy.flatMap((item: unknown) => {
      if (typeof item !== "object" || item === null) return [];
      const { start, end } = item as { start?: unknown; end?: unknown };
      if (typeof start !== "string" || typeof end !== "string") return [];
      return [{ start: new Date(start), end: new Date(end) }];
    });
  });
}

export type Meeting = {
  start: Date;
  end: Date;
  name: string;
  whatsapp: string;
  email: string;
  idea?: string;
};

/** The invite text: plain paragraphs joined with a blank line; the idea only when given. */
export function meetingDescription(meeting: Pick<Meeting, "name" | "whatsapp" | "idea">): string {
  const { calendarEvent } = contact;
  const details = [
    calendarEvent.detailsTitle,
    `${calendarEvent.whatsapp}: ${meeting.whatsapp}`,
    meeting.idea ? `${calendarEvent.idea}: ${meeting.idea}` : null,
  ]
    .filter(Boolean)
    .join("\n");
  return [
    calendarEvent.greeting(meeting.name),
    calendarEvent.about(DURATION_MINUTES),
    calendarEvent.join,
    calendarEvent.reschedule(site.whatsappDisplay),
    details,
  ].join("\n\n");
}

/**
 * Creates the meeting in the agency's calendar, with a Meet link and an email invite for the
 * booker and the team group.
 * Resolves only when Google answers with the new event's id and status "confirmed": anything
 * else throws, so the site never says "¡Listo!" for a meeting that isn't in the calendar.
 */
export async function createMeeting(meeting: Meeting): Promise<void> {
  const cfg = config();
  const event = await calendarFetch(
    cfg,
    `/calendars/${encodeURIComponent(cfg.calendarId)}/events?conferenceDataVersion=1&sendUpdates=all`,
    {
      summary: contact.calendarEvent.summary(meeting.name),
      description: meetingDescription(meeting),
      start: { dateTime: meeting.start.toISOString(), timeZone: TIME_ZONE },
      end: { dateTime: meeting.end.toISOString(), timeZone: TIME_ZONE },
      // The booker and the team group get the invite. Guests can't edit the event (its
      // description has the booker's WhatsApp) nor invite others.
      attendees: [{ email: meeting.email, displayName: meeting.name }, { email: site.email }],
      guestsCanModify: false,
      guestsCanInviteOthers: false,
      conferenceData: {
        createRequest: {
          requestId: crypto.randomUUID(),
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
      reminders: { useDefault: true },
    },
  );
  if (!isConfirmedEvent(event)) throw new CalendarRequestError("event_not_confirmed");
}

/** Whether Google's answer is a created event: it has an id and its status is "confirmed". */
export function isConfirmedEvent(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  const { id, status } = data as { id?: unknown; status?: unknown };
  return typeof id === "string" && id.length > 0 && status === "confirmed";
}
