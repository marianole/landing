import { NextResponse, type NextRequest } from "next/server";
import { clientIp, createRateLimiter } from "@/lib/booking/rate-limit";
import { monthQuerySchema } from "@/lib/booking/schema";
import { candidateSlots, freeSlots, monthRange } from "@/lib/booking/slots";
import { busyIntervals, CalendarNotConfiguredError, errorCode } from "@/lib/google-calendar";

const noStore = { "Cache-Control": "no-store" };
/** 30 requests per IP every 10 minutes: plenty for browsing a few months. */
const allow = createRateLimiter({ limit: 30, windowMs: 10 * 60 * 1000 });
/** How long a month's free slots are reused before asking Google again. */
const CACHE_MS = 60_000;
/**
 * Free slots of each month, kept in memory for a minute so repeated loads don't hit Google each
 * time (per server instance). Only bookable months get here (at most three), so it stays small.
 * A booking may take a cached slot meanwhile: the booking API checks Google again before
 * creating the meeting, and answers "taken" if it's gone.
 */
const cache = new Map<string, { slots: string[]; expiresAt: number }>();

/** Free meeting slots of a month: `GET /api/booking/availability?month=YYYY-MM`. */
export async function GET(request: NextRequest) {
  if (!allow(clientIp(request.headers))) {
    return NextResponse.json({ error: "too_many" }, { status: 429, headers: noStore });
  }

  const month = monthQuerySchema.safeParse(request.nextUrl.searchParams.get("month") ?? "");
  if (!month.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400, headers: noStore });
  }

  const now = new Date();
  const candidates = candidateSlots(month.data, now);
  if (candidates.length === 0) {
    return NextResponse.json({ slots: [] }, { headers: noStore });
  }

  const cached = cache.get(month.data);
  if (cached && cached.expiresAt > now.getTime()) {
    // Drop slots that went by since they were cached.
    const current = new Set(candidates.map((start) => start.toISOString()));
    const slots = cached.slots.filter((slot) => current.has(slot));
    return NextResponse.json({ slots }, { headers: noStore });
  }

  try {
    const busy = await busyIntervals(monthRange(month.data));
    const slots = freeSlots(candidates, busy).map((start) => start.toISOString());
    cache.set(month.data, { slots, expiresAt: now.getTime() + CACHE_MS });
    return NextResponse.json({ slots }, { headers: noStore });
  } catch (error) {
    if (!(error instanceof CalendarNotConfiguredError)) {
      console.error("booking availability failed:", errorCode(error));
    }
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}
