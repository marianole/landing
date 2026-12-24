import { NextResponse, type NextRequest } from "next/server";
import { clientIp, createRateLimiter } from "@/features/booking/server/rate-limit";
import { monthQuerySchema } from "@/features/booking/lib/schema";
import { candidateSlots, freeSlots, monthRange } from "@/features/booking/lib/slots";
import {
  busyIntervals,
  CalendarNotConfiguredError,
  errorCode,
} from "@/features/booking/server/google-calendar";

const noStore = { "Cache-Control": "no-store" };
/** 30 requests per IP every 10 minutes: plenty for browsing a few months. */
const allow = createRateLimiter({ limit: 30, windowMs: 10 * 60 * 1000 });
/**
 * Free meeting slots of a month: `GET /api/booking/availability?month=YYYY-MM`.
 * Asks Google on every request (no cache), so a new event in the calendar hides its slot at once.
 */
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

  try {
    const busy = await busyIntervals(monthRange(month.data));
    const slots = freeSlots(candidates, busy).map((start) => start.toISOString());
    return NextResponse.json({ slots }, { headers: noStore });
  } catch (error) {
    if (!(error instanceof CalendarNotConfiguredError)) {
      console.error("booking availability failed:", errorCode(error));
    }
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}
