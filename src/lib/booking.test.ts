import { describe, expect, it } from "vitest";
import { findSlots, planSequence, type BusySource } from "./availability";
import { bookableStylists, getService, services, stylists } from "./data";
import { addDays, formatPrice, nowIn, weekday } from "./dates";
import { splitBooking } from "./fees";
import type { Service } from "./types";

const svc = (id: string): Service => {
  const s = getService(id);
  if (!s) throw new Error(id);
  return s;
};

// 2026-12-02 is a Wednesday. Everyone works 9am–9pm every day.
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
    const slots = findSlots(WED, [svc("danny-haircut")], { busy: noBusy });
    expect(slots[0]).toBe(9 * 60);
    expect(slots.at(-1)).toBe(21 * 60 - 60);
  });

  it("places the second stylist immediately after the first", () => {
    const plan = planSequence([svc("disco-single-process"), svc("reagan-women-s-haircut")], 9 * 60);
    expect(plan[1].start).toBe(plan[0].end);
    expect(plan[1].stylist.id).toBe("reagan");
  });

  it("skips starts where the second stylist is busy right after", () => {
    // Reagan is busy 11:00–12:00. A 90 min colour with Disco from 9:30 would hand over at 11:00.
    const busy: BusySource = (s) => (s.id === "reagan" ? [{ start: 660, end: 720 }] : []);
    const slots = findSlots(WED, [svc("disco-single-process"), svc("reagan-women-s-haircut")], { busy });
    expect(slots).not.toContain(9 * 60 + 30);
    // A 60 min cut before 11:00 needs a 7:30 start, so the cut must start at 12:00 or later:
    // the colour can start at 10:30 at the earliest.
    expect(slots[0]).toBe(10 * 60 + 30);
  });

  it("returns nothing when a stylist is fully booked", () => {
    const busy: BusySource = (s) => (s.id === "stella" ? [{ start: 0, end: 24 * 60 }] : []);
    expect(findSlots(WED, [svc("danny-haircut"), svc("stella-blowout")], { busy })).toEqual([]);
  });

  it("respects notBefore for same-day bookings", () => {
    const slots = findSlots(WED, [svc("reagan-bang-trim")], { busy: noBusy, notBefore: 13 * 60 + 5 });
    expect(slots[0]).toBe(13 * 60 + 15);
  });
});

describe("splitBooking", () => {
  it("takes 5% from each stylist's charge: $300 highlight + $150 cut", () => {
    const split = splitBooking([svc("disco-partial-highlight"), svc("danny-haircut")], 500);
    expect(split.totalCents).toBe(45000);
    expect(split.platformFeeCents).toBe(2250);
    const net = Object.fromEntries(split.shares.map((s) => [s.stylist.id, s.stylistNetCents]));
    expect(net).toEqual({ disco: 28500, danny: 14250 });
    expect(split.isEstimate).toBe(false);
  });

  it("flags starting prices as an estimate", () => {
    expect(splitBooking([svc("steph-blowout")], 500).isEstimate).toBe(true);
  });

  it("groups several services from the same stylist into one charge", () => {
    const split = splitBooking([svc("danny-haircut"), svc("danny-beard-trim")], 500);
    expect(split.shares).toHaveLength(1);
    expect(split.shares[0].subtotalCents).toBe(19500);
  });
});

describe("roster", () => {
  it("has all ten renters and unique service ids", () => {
    expect(stylists).toHaveLength(10);
    expect(new Set(services.map((s) => s.id)).size).toBe(services.length);
    expect(bookableStylists().map((s) => s.id)).toEqual(["reagan", "disco", "stella", "danny", "steph", "lindsey"]);
  });

  it("labels prices as published", () => {
    expect(formatPrice(svc("steph-blowout"))).toBe("$80.00+");
    expect(formatPrice(svc("danny-consultation"))).toBe("Free");
    expect(formatPrice(svc("danny-double-process"))).toBe("Price varies");
  });
});
