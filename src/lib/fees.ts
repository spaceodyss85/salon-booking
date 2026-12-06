import { getStylist } from "./data";
import type { Service, Stylist } from "./types";

export interface StylistShare {
  stylist: Stylist;
  services: Service[];
  subtotalCents: number;
  /** Reagan's platform fee on this stylist's charge (sent as Square's app fee later). */
  platformFeeCents: number;
  stylistNetCents: number;
}

export interface BookingSplit {
  shares: StylistShare[];
  totalCents: number;
  platformFeeCents: number;
  /** True when a service has a starting or variable price, so the final amount may be higher. */
  isEstimate: boolean;
}

/**
 * Split a booking into one charge per stylist, each carrying the platform fee.
 * The fee is rounded per charge, because each stylist is charged separately.
 * Card processing fees are not included yet (open question in the plan).
 */
export function splitBooking(services: Service[], feeBps: number): BookingSplit {
  const byStylist = new Map<string, Service[]>();
  for (const s of services) {
    byStylist.set(s.stylistId, [...(byStylist.get(s.stylistId) ?? []), s]);
  }
  const shares: StylistShare[] = [...byStylist.entries()].map(([stylistId, list]) => {
    const stylist = getStylist(stylistId);
    if (!stylist) throw new Error(`Unknown stylist ${stylistId}`);
    const subtotalCents = list.reduce((sum, s) => sum + s.priceCents, 0);
    const platformFeeCents = Math.round((subtotalCents * feeBps) / 10000);
    return { stylist, services: list, subtotalCents, platformFeeCents, stylistNetCents: subtotalCents - platformFeeCents };
  });
  return {
    shares,
    totalCents: shares.reduce((sum, s) => sum + s.subtotalCents, 0),
    platformFeeCents: shares.reduce((sum, s) => sum + s.platformFeeCents, 0),
    isEstimate: services.some((s) => s.priceType !== "fixed"),
  };
}
