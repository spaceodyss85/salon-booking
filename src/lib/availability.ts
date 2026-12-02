import { getStylist } from "./data";
import { weekday } from "./dates";
import type { DateString, Interval, Minutes, PlannedAppointment, Service, Stylist } from "./types";

/**
 * Returns the times a stylist is already busy on a date.
 * Step 1 uses hard-coded sample data; later this reads the stylist's real
 * calendar (Square Bookings API, or Google Calendar for Stella).
 */
export type BusySource = (stylist: Stylist, date: DateString) => Interval[];

/** Small deterministic hash so sample bookings stay the same across reloads. */
function hash(text: string): number {
  let x = 2166136261;
  for (let i = 0; i < text.length; i++) {
    x ^= text.charCodeAt(i);
    x = Math.imul(x, 16777619);
  }
  return x >>> 0;
}

/** Sample busy blocks: 0–3 existing appointments per working day, on the quarter hour. */
export const sampleBusy: BusySource = (stylist, date) => {
  const hours = stylist.hours[weekday(date)];
  if (!hours) return [];
  let seed = hash(`${stylist.id}:${date}`);
  const next = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return seed;
  };
  const count = next() % 4;
  const blocks: Interval[] = [];
  for (let i = 0; i < count; i++) {
    const length = 30 + (next() % 7) * 15; // 30–120 min
    const latestStart = hours.end - length;
    if (latestStart < hours.start) continue;
    const quarters = Math.floor((latestStart - hours.start) / 15);
    const start = hours.start + (next() % (quarters + 1)) * 15;
    blocks.push({ start, end: start + length });
  }
  return blocks.sort((a, b) => a.start - b.start);
};

const overlaps = (a: Interval, b: Interval) => a.start < b.end && b.start < a.end;

/** Lay services out back to back from a start time, in the order given. */
export function planSequence(services: Service[], start: Minutes): PlannedAppointment[] {
  let cursor = start;
  return services.map((service) => {
    const stylist = getStylist(service.stylistId);
    if (!stylist) throw new Error(`Unknown stylist ${service.stylistId}`);
    const appt = { service, stylist, start: cursor, end: cursor + service.durationMin };
    cursor = appt.end;
    return appt;
  });
}

export interface SlotOptions {
  busy?: BusySource;
  /** Earliest allowed start, e.g. the current time when booking for today. */
  notBefore?: Minutes;
  stepMin?: number;
}

/**
 * Start times on `date` where every service fits back to back, in order:
 * each appointment must sit inside its stylist's working hours and must not
 * overlap anything already on that stylist's calendar.
 */
export function findSlots(date: DateString, services: Service[], opts: SlotOptions = {}): Minutes[] {
  if (services.length === 0) return [];
  const busy = opts.busy ?? sampleBusy;
  const step = opts.stepMin ?? 15;
  const day = weekday(date);

  const stylistIds = [...new Set(services.map((s) => s.stylistId))];
  const calendars = new Map<string, { hours: Interval; busy: Interval[] }>();
  for (const id of stylistIds) {
    const stylist = getStylist(id);
    const hours = stylist?.hours[day];
    if (!stylist || !hours) return []; // someone in the booking doesn't work that day
    calendars.set(id, { hours, busy: busy(stylist, date) });
  }

  // Search the whole day; each appointment is checked against its own stylist's hours.
  const dayStart = Math.min(...[...calendars.values()].map((c) => c.hours.start));
  const dayEnd = Math.max(...[...calendars.values()].map((c) => c.hours.end));
  const earliest = Math.max(dayStart, opts.notBefore ?? 0);
  const firstStart = Math.ceil(earliest / step) * step;

  const slots: Minutes[] = [];
  for (let start = firstStart; start < dayEnd; start += step) {
    const plan = planSequence(services, start);
    const fits = plan.every((appt) => {
      const cal = calendars.get(appt.stylist.id)!;
      if (appt.start < cal.hours.start || appt.end > cal.hours.end) return false;
      return !cal.busy.some((b) => overlaps(b, appt));
    });
    if (fits) slots.push(start);
  }
  return slots;
}
