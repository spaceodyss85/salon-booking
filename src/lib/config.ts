/** Salon-wide settings. */
export const SALON = {
  name: "House of Reagan",
  tagline: "Whimsical, funky & upscale hair salon in SoHo, NYC.",
  address: "456 Broadway, 4th Floor, New York, NY 10013",
  hours: "Open every day, 9am\u20139pm",
  /** IANA time zone the salon operates in. Used to hide slots already in the past. */
  timeZone: "America/New_York",
  /** Reagan's platform fee on every transaction, in basis points (500 = 5%). */
  platformFeeBps: 500,
  /** Slot grid for start times, in minutes. */
  slotStepMin: 15,
  /** How many days ahead clients can book. */
  bookingWindowDays: 21,
};
