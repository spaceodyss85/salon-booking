import { describe, expect, it } from "vitest";
import { findSlots, planSequence, type BusySource } from "./availability";
import { getService } from "./data";
import { addDays, nowIn, weekday } from "./dates";
import { splitBooking } from "./fees";
import type { Service } from "./types";

const svc = (id: string): Service => {
  const s = getService(id);
  if (!s) throw new Error(id);
  return s;
};

// 2026-12-02 is a Wednesday: Maya, Jordan and Stella all work 9–5.
const WED = "2026-12-02";
const noBusy: BusySource = () => [];

describe("dates", () => {
  it("computes weekdays and adds days", () => {
    expect(weekday(WED)).toBe(3);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("reads the current time in a time zone", () => {
    const now = nowIn("America/New_York", new Date("2026-12-02T15:30:00Z"));
    expect(now).toEqual({ date: "2026-12-02", minutes: 10 * 60 + 30 });
  });
});

describe("findSlots", () => {
  it("offers every quarter hour where one service fits in working hours", () => {
    const slots = findSlots(WED, [svc("maya-cut")], { busy: noBusy });
    expect(slots[0]).toBe(9 * 60);
    expect(slots.at(-1)).toBe(17 * 60 - 45);
  });

  it("places the second stylist immediately after the first", () => {
    const plan = planSequence([svc("jordan-colour"), svc("maya-cut")], 9 * 60);
    expect(plan[1].start).toBe(plan[0].end);
    expect(plan[1].stylist.id).toBe("maya");
  });

  it("skips starts where the second stylist is busy right after", () => {
    // Maya is busy 11:00–12:00. A 90 min colour from 9:30 would hand over at 11:00.
    const busy: BusySource = (s) => (s.id === "maya" ? [{ start: 660, end: 720 }] : []);
    const slots = findSlots(WED, [svc("jordan-colour"), svc("maya-cut")], { busy });
    expect(slots).not.toContain(9 * 60 + 30);
    // The cut must start at 12:00 or later, so the colour can start at 10:30 at the earliest.
    expect(slots[0]).toBe(10 * 60 + 30);
  });

  it("returns nothing when one stylist is off that day", () => {
    // Stella is off on Tuesdays.
    expect(findSlots("2026-12-01", [svc("stella-blowout")], { busy: noBusy })).toEqual([]);
  });

  it("respects notBefore for same-day bookings", () => {
    const slots = findSlots(WED, [svc("maya-fringe")], { busy: noBusy, notBefore: 13 * 60 + 5 });
    expect(slots[0]).toBe(13 * 60 + 15);
  });
});

describe("splitBooking", () => {
  it("matches the plan's fee example: $200 colour + $80 cut", () => {
    const split = splitBooking([svc("jordan-balayage"), svc("maya-cut")], 500);
    expect(split.totalCents).toBe(28000);
    expect(split.platformFeeCents).toBe(1400);
    const net = Object.fromEntries(split.shares.map((s) => [s.stylist.id, s.stylistNetCents]));
    expect(net).toEqual({ jordan: 19000, maya: 7600 });
  });

  it("groups several services from the same stylist into one charge", () => {
    const split = splitBooking([svc("maya-cut"), svc("maya-fringe")], 500);
    expect(split.shares).toHaveLength(1);
    expect(split.shares[0].subtotalCents).toBe(10000);
  });
});
