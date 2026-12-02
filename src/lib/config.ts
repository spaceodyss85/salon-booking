/** Salon-wide settings. Placeholders until the real name and branding are decided. */
export const SALON = {
  name: "The Salon",
  tagline: "Book one stylist or several, back to back, in one visit.",
  /** IANA time zone the salon operates in. Used to hide slots already in the past. */
  timeZone: "America/New_York",
  /** Reagan's platform fee on every transaction, in basis points (500 = 5%). */
  platformFeeBps: 500,
  /** Slot grid for start times, in minutes. */
  slotStepMin: 15,
  /** How many days ahead clients can book. */
  bookingWindowDays: 21,
};
