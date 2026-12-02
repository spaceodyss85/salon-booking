import type { Service, Stylist, WeeklyHours } from "./types";

/*
 * Sample stylists and services for build step 1.
 * Replace with the real roster; later these move into the database (Supabase)
 * and are edited from the stylist and owner dashboards.
 */

const h = (startHour: number, endHour: number) => ({
  start: startHour * 60,
  end: endHour * 60,
});

const tueToSat: WeeklyHours = {
  0: null,
  1: null,
  2: h(9, 17),
  3: h(9, 17),
  4: h(11, 19),
  5: h(9, 17),
  6: h(9, 15),
};

export const stylists: Stylist[] = [
  {
    id: "maya",
    name: "Maya",
    bio: "Precision cuts and short styles.",
    platform: "square",
    hours: tueToSat,
  },
  {
    id: "jordan",
    name: "Jordan",
    bio: "Colour specialist: balayage, glossing and colour correction.",
    platform: "square",
    hours: { ...tueToSat, 1: h(10, 16), 6: null },
  },
  {
    id: "stella",
    name: "Stella",
    bio: "Blowouts, styling and treatments.",
    platform: "glossgenius",
    hours: { ...tueToSat, 2: null, 0: h(10, 15) },
  },
];

export const services: Service[] = [
  { id: "maya-cut", stylistId: "maya", name: "Haircut", durationMin: 45, priceCents: 8000 },
  { id: "maya-cut-style", stylistId: "maya", name: "Cut and style", durationMin: 60, priceCents: 9500 },
  { id: "maya-fringe", stylistId: "maya", name: "Fringe trim", durationMin: 15, priceCents: 2000 },
  { id: "jordan-colour", stylistId: "jordan", name: "All-over colour", durationMin: 90, priceCents: 15000 },
  { id: "jordan-balayage", stylistId: "jordan", name: "Balayage", durationMin: 150, priceCents: 20000 },
  { id: "jordan-gloss", stylistId: "jordan", name: "Gloss", durationMin: 30, priceCents: 6000 },
  { id: "stella-blowout", stylistId: "stella", name: "Blowout", durationMin: 45, priceCents: 5500 },
  { id: "stella-treatment", stylistId: "stella", name: "Deep conditioning treatment", durationMin: 30, priceCents: 4000 },
  { id: "stella-updo", stylistId: "stella", name: "Event updo", durationMin: 60, priceCents: 9000 },
];

export function getStylist(id: string): Stylist | undefined {
  return stylists.find((s) => s.id === id);
}

export function getService(id: string): Service | undefined {
  return services.find((s) => s.id === id);
}

export function servicesFor(stylistId: string): Service[] {
  return services.filter((s) => s.stylistId === stylistId);
}
