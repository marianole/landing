import { describe, expect, it } from "vitest";
import {
  bookableMonths,
  candidateSlots,
  freeSlots,
  isBookableDay,
  isCandidateSlot,
  localParts,
  monthRange,
  shiftMonth,
  slotEnd,
  slotStart,
  todayIn,
} from "./slots";

// Wednesday 16 December 2026, 22:30 in Argentina (01:30 UTC on the 17th).
const now = new Date("2026-12-17T01:30:00Z");

describe("slots", () => {
  it("reads dates and times in Argentina (UTC-3)", () => {
    expect(todayIn(now)).toBe("2026-12-16");
    expect(localParts(new Date("2026-12-21T13:00:00Z"))).toMatchObject({
      date: "2026-12-21",
      time: "10:00",
      weekday: 1,
    });
    expect(slotStart("2026-12-21", "10:00").toISOString()).toBe("2026-12-21T13:00:00.000Z");
  });

  it("lasts 30 minutes", () => {
    const start = slotStart("2026-12-21", "10:00");
    expect(slotEnd(start).getTime() - start.getTime()).toBe(30 * 60 * 1000);
  });

  it("only offers weekdays after today, up to 60 days ahead", () => {
    expect(isBookableDay("2026-12-16", now)).toBe(false); // today
    expect(isBookableDay("2026-12-15", now)).toBe(false); // past
    expect(isBookableDay("2026-12-17", now)).toBe(true); // Thursday
    expect(isBookableDay("2026-12-19", now)).toBe(false); // Saturday
    expect(isBookableDay("2026-12-20", now)).toBe(false); // Sunday
    expect(isBookableDay("2027-02-12", now)).toBe(true); // Friday, 58 days ahead
    expect(isBookableDay("2027-02-15", now)).toBe(false); // Monday, 61 days ahead
  });

  it("builds a start every 30 minutes from 9:00 to 17:30 on each bookable day of a month", () => {
    const slots = candidateSlots("2026-12", now);
    // From the 17th: 17, 18, 21, 22, 23, 24, 25, 28, 29, 30 and 31 (11 weekdays).
    expect(slots).toHaveLength(11 * 18);
    const times = slots.map((s) => localParts(s).time).slice(0, 18);
    expect(times[0]).toBe("09:00");
    expect(times[1]).toBe("09:30");
    expect(times).toContain("13:00"); // no lunch break
    expect(times[17]).toBe("17:30");
    expect(times).not.toContain("18:00");
    expect(localParts(slots[0]!).date).toBe("2026-12-17");
    expect(candidateSlots("2026-11", now)).toEqual([]);
    expect(candidateSlots("2027-04", now)).toEqual([]);
    expect(candidateSlots("nope", now)).toEqual([]);
  });

  it("knows which months have bookable days", () => {
    expect(bookableMonths(now)).toEqual({ first: "2026-12", last: "2027-02" });
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  });

  it("covers the whole month in Argentina", () => {
    const range = monthRange("2026-12");
    expect(range.start.toISOString()).toBe("2026-12-01T03:00:00.000Z");
    expect(range.end.toISOString()).toBe("2027-01-01T03:00:00.000Z");
  });

  it("drops the slots that overlap a busy interval", () => {
    const candidates = [
      slotStart("2026-12-21", "10:00"),
      slotStart("2026-12-21", "11:00"),
      slotStart("2026-12-21", "12:00"),
    ];
    const busy = [
      // Ends right when 10:00 starts: doesn't overlap.
      { start: slotStart("2026-12-21", "09:00"), end: slotStart("2026-12-21", "10:00") },
      // 11:15 to 11:45 overlaps the 11:00 slot.
      { start: slotStart("2026-12-21", "11:15"), end: slotStart("2026-12-21", "11:45") },
    ];
    expect(freeSlots(candidates, busy).map((s) => localParts(s).time)).toEqual(["10:00", "12:00"]);
  });

  it("accepts only exact slots people can book now", () => {
    expect(isCandidateSlot("2026-12-21T13:00:00.000Z", now)).toBe(true);
    expect(isCandidateSlot("2026-12-21T10:00:00-03:00", now)).toBe(true);
    expect(isCandidateSlot("2026-12-21T13:30:00.000Z", now)).toBe(true); // 10:30
    expect(isCandidateSlot("2026-12-21T16:00:00.000Z", now)).toBe(true); // 13:00
    expect(isCandidateSlot("2026-12-21T13:15:00.000Z", now)).toBe(false); // 10:15
    expect(isCandidateSlot("2026-12-21T11:30:00.000Z", now)).toBe(false); // 8:30
    expect(isCandidateSlot("2026-12-21T21:00:00.000Z", now)).toBe(false); // 18:00
    expect(isCandidateSlot("2026-12-19T13:00:00.000Z", now)).toBe(false); // Saturday
    expect(isCandidateSlot("2026-12-16T20:30:00.000Z", now)).toBe(false); // today 17:30
    expect(isCandidateSlot("not a date", now)).toBe(false);
  });
});
