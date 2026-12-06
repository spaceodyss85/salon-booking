/** A calendar date in the salon's local time, formatted YYYY-MM-DD. */
export type DateString = string;

/** Minutes after midnight, salon local time (e.g. 9:30am = 570). */
export type Minutes = number;

export interface Interval {
  start: Minutes;
  end: Minutes;
}

/** Where a stylist's real calendar lives. */
export type Platform = "square" | "glossgenius" | "unknown";

/** Working hours per weekday, 0 = Sunday … 6 = Saturday. null = day off. */
export type WeeklyHours = Record<0 | 1 | 2 | 3 | 4 | 5 | 6, Interval | null>;

export interface Stylist {
  id: string;
  /** Short name used in the booking flow. */
  name: string;
  fullName: string;
  bio: string;
  platform: Platform;
  hours: WeeklyHours;
}

export interface Service {
  id: string;
  stylistId: string;
  name: string;
  durationMin: number;
  /** Price in cents to avoid floating-point money. 0 when the price varies. */
  priceCents: number;
  /** fixed = exact price; from = starting price; varies = quoted at the appointment. */
  priceType: "fixed" | "from" | "varies";
}

/** One appointment inside a booking group, placed back to back. */
export interface PlannedAppointment {
  service: Service;
  stylist: Stylist;
  start: Minutes;
  end: Minutes;
}
