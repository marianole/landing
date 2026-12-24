import { NextResponse, type NextRequest } from "next/server";
import { clientIp, createRateLimiter } from "@/features/booking/server/rate-limit";
import { bookingApiSchema, turnstileTokenSchema } from "@/features/booking/lib/schema";
import { freeSlots, slotEnd } from "@/features/booking/lib/slots";
import {
  busyIntervals,
  CalendarNotConfiguredError,
  errorCode,
  createMeeting,
} from "@/features/booking/server/google-calendar";
import { TurnstileNotConfiguredError, verifyTurnstile } from "@/features/booking/server/turnstile";

const noStore = { "Cache-Control": "no-store" };
/** 5 requests per IP every 10 minutes. */
const allow = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });
/** Bigger bodies can't be a real booking. */
const MAX_BODY = 4000;

function reply(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: noStore });
}

/**
 * Books a meeting: `POST /api/booking` with the form and the Turnstile token as JSON.
 * Answers 201 `{ ok: true }` only once Google confirmed the event; the page shows "¡Listo!"
 * only for that answer.
 */
export async function POST(request: NextRequest) {
  const ip = clientIp(request.headers);
  if (!allow(ip)) return reply({ error: "too_many" }, 429);

  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return reply({ error: "invalid" }, 413);
    body = JSON.parse(text);
  } catch {
    return reply({ error: "invalid" }, 400);
  }

  // Anti-spam trap: a filled hidden field is a bot. Answer without creating anything (not 201,
  // so it never counts as a booking).
  if (
    typeof body === "object" &&
    body !== null &&
    "website" in body &&
    typeof body.website === "string" &&
    body.website.trim() !== ""
  ) {
    return reply({ ok: true });
  }

  // Robot check first, before any other work and before any call to Google.
  const token = turnstileTokenSchema.safeParse(
    typeof body === "object" && body !== null && "turnstileToken" in body
      ? body.turnstileToken
      : undefined,
  );
  if (!token.success) return reply({ error: "invalid" }, 403);
  try {
    const human = await verifyTurnstile({
      token: token.data,
      ip,
      host: request.headers.get("host")?.split(":")[0] ?? null,
    });
    if (!human) return reply({ error: "invalid" }, 403);
  } catch (error) {
    if (error instanceof TurnstileNotConfiguredError) {
      console.error("booking failed:", error.message);
    }
    return reply({ error: "unavailable" }, 503);
  }

  const parsed = bookingApiSchema.safeParse(body);
  if (!parsed.success) return reply({ error: "invalid" }, 400);

  const { start: iso, name, whatsapp, email, idea } = parsed.data;
  const start = new Date(iso);
  const end = slotEnd(start);

  try {
    // Check again right before creating it: someone may have just taken it.
    const busy = await busyIntervals({ start, end });
    if (freeSlots([start], busy).length === 0) return reply({ error: "taken" }, 409);
    await createMeeting({ start, end, name, whatsapp, email, idea: idea || undefined });
    return reply({ ok: true }, 201);
  } catch (error) {
    if (!(error instanceof CalendarNotConfiguredError)) {
      console.error("booking failed:", errorCode(error));
    }
    return reply({ error: "unavailable" }, 503);
  }
}
