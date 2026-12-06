import type { DateString, Minutes } from "./types";

/** Weekday for a YYYY-MM-DD date, 0 = Sunday. Independent of the server's time zone. */
export function weekday(date: DateString): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export function addDays(date: DateString, days: number): DateString {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Current date and minute-of-day in the given IANA time zone. */
export function nowIn(timeZone: string, at: Date = new Date()): { date: DateString; minutes: Minutes } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(at)
      .map((p) => [p.type, p.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

export function formatTime(minutes: Minutes): string {
  const h24 = Math.floor(minutes / 60);
  const m = minutes % 60;
  const suffix = h24 >= 12 ? "pm" : "am";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")}${suffix}`;
}

export function formatDate(date: DateString, style: "short" | "long" = "long"): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: style === "long" ? "long" : "short",
    month: style === "long" ? "long" : "short",
    day: "numeric",
  });
}

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

/** Price label as the stylist publishes it: "$150.00", "$80.00+", "Free" or "Price varies". */
export function formatPrice(service: { priceCents: number; priceType: "fixed" | "from" | "varies" }): string {
  if (service.priceType === "varies") return "Price varies";
  if (service.priceCents === 0) return "Free";
  return formatMoney(service.priceCents) + (service.priceType === "from" ? "+" : "");
}
