import { afterEach, describe, expect, it, vi } from "vitest";
import { site } from "@/config/site";

vi.mock("server-only", () => ({}));

const { busyIntervals, createMeeting, isConfirmedEvent, meetingDescription, parseCalendarIds } =
  await import("./google-calendar");

const meeting = {
  start: new Date("2026-12-21T13:00:00Z"),
  end: new Date("2026-12-21T13:30:00Z"),
  name: "Ana Pérez",
  whatsapp: "11 2345 6789",
  email: "ana@mail.com",
};

/** Google answers the token request, and the calendar request with `event`. */
function mockGoogle(event: unknown) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    void init;
    return url.startsWith("https://oauth2.googleapis.com/")
      ? Response.json({ access_token: "token", expires_in: 3600 })
      : Response.json(event);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

/** The JSON body sent to the Calendar API (the last call that isn't the token request). */
function calendarBody(fetchMock: ReturnType<typeof mockGoogle>): Record<string, unknown> {
  const call = fetchMock.mock.calls.findLast(([url]) => url.startsWith("https://www.googleapis"));
  return JSON.parse(String(call?.[1]?.body)) as Record<string, unknown>;
}

function stubCredentials() {
  vi.stubEnv("GOOGLE_CLIENT_ID", "id");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret");
  vi.stubEnv("GOOGLE_REFRESH_TOKEN", "refresh");
}

const range = {
  start: new Date("2026-12-21T00:00:00Z"),
  end: new Date("2026-12-22T00:00:00Z"),
};

describe("created event", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("counts only with an id and status confirmed", () => {
    expect(isConfirmedEvent({ id: "abc", status: "confirmed" })).toBe(true);
    expect(isConfirmedEvent({ id: "abc", status: "tentative" })).toBe(false);
    expect(isConfirmedEvent({ id: "abc", status: "cancelled" })).toBe(false);
    expect(isConfirmedEvent({ id: "", status: "confirmed" })).toBe(false);
    expect(isConfirmedEvent({ status: "confirmed" })).toBe(false);
    expect(isConfirmedEvent(null)).toBe(false);
    expect(isConfirmedEvent("confirmed")).toBe(false);
  });

  it("createMeeting fails unless Google confirms the event", async () => {
    stubCredentials();
    mockGoogle({ kind: "calendar#event" });
    await expect(createMeeting(meeting)).rejects.toThrow("event_not_confirmed");
    mockGoogle({ id: "abc", status: "confirmed" });
    await expect(createMeeting(meeting)).resolves.toBeUndefined();
  });
});

describe("invite", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("invites the team group and doesn't let guests edit or invite others", async () => {
    stubCredentials();
    const fetchMock = mockGoogle({ id: "abc", status: "confirmed" });
    await createMeeting(meeting);
    const body = calendarBody(fetchMock);
    expect(body.attendees).toEqual([
      { email: "ana@mail.com", displayName: "Ana Pérez" },
      { email: site.email },
    ]);
    expect(body.guestsCanModify).toBe(false);
    expect(body.guestsCanInviteOthers).toBe(false);
    expect(body.summary).toBe(`Charla con ${site.name} · Ana Pérez`);
    expect(body.description).toBe(meetingDescription(meeting));
  });

  it("has the friendly text, with the idea only when given", () => {
    const intro = [
      "¡Hola, Ana Pérez! Qué bueno que agendaste esta charla.",
      "Vamos a charlar unos 30 minutos por videollamada sobre tu web. Es sin cargo y no hace falta preparar nada: con que nos cuentes tu idea alcanza.",
      "Para entrar, tocá el link de Google Meet de esta invitación.",
      `Si te surge algo y no llegás, escribinos por WhatsApp al +54 9 11 2777-0564 y buscamos otro horario.`,
    ].join("\n\n");
    expect(meetingDescription(meeting)).toBe(
      `${intro}\n\nLo que nos contaste\nWhatsApp: 11 2345 6789`,
    );
    expect(meetingDescription({ ...meeting, idea: "Una tienda de ropa" })).toBe(
      `${intro}\n\nLo que nos contaste\nWhatsApp: 11 2345 6789\nLo que tenés en mente: Una tienda de ropa`,
    );
  });
});

describe("busy times", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("reads the extra calendar ids, trimmed and without empties", () => {
    expect(parseCalendarIds(undefined)).toEqual([]);
    expect(parseCalendarIds("")).toEqual([]);
    expect(parseCalendarIds(" a@x.com , ,b@x.com,")).toEqual(["a@x.com", "b@x.com"]);
  });

  it("merges the busy times of every team calendar", async () => {
    stubCredentials();
    vi.stubEnv("GOOGLE_BUSY_CALENDAR_IDS", " other@x.com ");
    const fetchMock = mockGoogle({
      calendars: {
        primary: { busy: [{ start: "2026-12-21T13:00:00Z", end: "2026-12-21T13:30:00Z" }] },
        "other@x.com": { busy: [{ start: "2026-12-21T15:00:00Z", end: "2026-12-21T16:00:00Z" }] },
      },
    });
    await expect(busyIntervals(range)).resolves.toEqual([
      { start: new Date("2026-12-21T13:00:00Z"), end: new Date("2026-12-21T13:30:00Z") },
      { start: new Date("2026-12-21T15:00:00Z"), end: new Date("2026-12-21T16:00:00Z") },
    ]);
    expect(calendarBody(fetchMock).items).toEqual([{ id: "primary" }, { id: "other@x.com" }]);
  });

  it("fails when a team calendar can't be read", async () => {
    stubCredentials();
    vi.stubEnv("GOOGLE_BUSY_CALENDAR_IDS", "other@x.com");
    mockGoogle({
      calendars: {
        primary: { busy: [] },
        "other@x.com": { errors: [{ domain: "global", reason: "notFound" }], busy: [] },
      },
    });
    await expect(busyIntervals(range)).rejects.toThrow("freebusy_calendar_error");
  });

  it("fails when a team calendar is missing from the answer", async () => {
    stubCredentials();
    vi.stubEnv("GOOGLE_BUSY_CALENDAR_IDS", "other@x.com");
    mockGoogle({ calendars: { primary: { busy: [] } } });
    await expect(busyIntervals(range)).rejects.toThrow("freebusy_calendar_error");
  });
});
