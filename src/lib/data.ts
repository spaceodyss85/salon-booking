import type { Service, Stylist, WeeklyHours } from "./types";

/*
 * House of Reagan roster, from houseofreagan.nyc and each stylist's booking page
 * (collected 2026-12-06). Prices and durations are copied as published.
 * Later these move into the database and are edited from the dashboards.
 */

/** Salon hours: every day, 9am–9pm. Real availability will come from each stylist's calendar. */
const open9to9 = { start: 9 * 60, end: 21 * 60 };
const everyDay: WeeklyHours = {
  0: open9to9,
  1: open9to9,
  2: open9to9,
  3: open9to9,
  4: open9to9,
  5: open9to9,
  6: open9to9,
};

export const stylists: Stylist[] = [
  { id: "reagan", name: "Reagan", fullName: "Reagan Baker-Jaillet", bio: "Founder. Cutting, styling, extensions.", platform: "square", hours: everyDay },
  { id: "disco", name: "Disco", fullName: "Douglas “Disco” Cornwall", bio: "Colorist.", platform: "square", hours: everyDay },
  { id: "stella", name: "Stella", fullName: "Stella Winkelmann", bio: "Cutting, styling.", platform: "glossgenius", hours: everyDay },
  { id: "alexa", name: "Alexa", fullName: "Alexa Schuring", bio: "Color, blonding.", platform: "unknown", hours: everyDay },
  { id: "konnor", name: "Konnor", fullName: "Konnor Ryan", bio: "Styling, color.", platform: "unknown", hours: everyDay },
  { id: "michael", name: "Michael", fullName: "Michael Vasquez", bio: "Cutting, styling, color, extensions.", platform: "unknown", hours: everyDay },
  { id: "danny", name: "Danny", fullName: "Danny LaRiviere", bio: "Cutting, styling.", platform: "square", hours: everyDay },
  { id: "iris", name: "Iris", fullName: "Iris Delgado", bio: "Color.", platform: "unknown", hours: everyDay },
  { id: "steph", name: "Steph", fullName: "Stephanie Faustino", bio: "Extensions, blowouts.", platform: "square", hours: everyDay },
  { id: "lindsey", name: "Lindsey", fullName: "Lindsey Niebler", bio: "Color, cutting.", platform: "glossgenius", hours: everyDay },
];

type Row = [name: string, durationMin: number, price: number | "varies", from?: "from"];

function list(stylistId: string, rows: Row[]): Service[] {
  return rows.map(([name, durationMin, price, from]) => ({
    id: `${stylistId}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`,
    stylistId,
    name,
    durationMin,
    priceCents: price === "varies" ? 0 : Math.round(price * 100),
    priceType: price === "varies" ? "varies" : from ? "from" : "fixed",
  }));
}

export const services: Service[] = [
  ...list("reagan", [
    ["Consultation", 30, 50],
    ["Women's haircut", 60, 285],
    ["Men's haircut", 60, 210],
    ["Blowout", 60, 160],
    ["Event style", 80, 300, "from"],
    ["Weft extensions (one row)", 120, 350, "from"],
    ["Tape-in extensions", 120, 500],
    ["Kids haircut (12 and under)", 30, 150],
    ["Bang trim", 15, 50],
    ["Clear gloss", 30, 65],
    ["Bedroom Hair™", 60, 250],
    ["Virtual consultation", 30, 100],
  ]),
  ...list("disco", [
    ["Gloss", 60, 125],
    ["Single process", 90, 175],
    ["Single with hairline highlight", 90, 250],
    ["Face frame highlight", 90, 200],
    ["Partial highlight", 120, 300],
    ["Full highlight", 150, 400],
    ["Single process with partial", 120, 375],
    ["Single process with full highlight", 120, 475],
    ["Double process", 150, 400],
    ["Double process touch up", 120, 275],
    ["Corrective color / tint back", 120, 400],
    ["K18 blow-dry", 60, 100],
    ["Keratin full treatment", 180, 400],
    ["Keratin touch up", 120, 200],
    ["Perm", 150, 350],
  ]),
  ...list("stella", [
    ["Haircut", 75, 200, "from"],
    ["Barbering", 60, 150, "from"],
    ["Blowout", 45, 125, "from"],
    ["Event styling", 60, 200, "from"],
    ["K18 leave-in molecular repair mask", 10, 50],
    ["Smart Tab removal", 60, 100],
    ["Smart Tab extensions consultation", 15, 50],
  ]),
  ...list("danny", [
    ["Haircut", 60, 150],
    ["Beard trim", 20, 45],
    ["Cleanup / bang trim", 15, 35],
    ["Blowout", 30, 75],
    ["Consultation", 10, 0],
    ["Gloss", 30, 100],
    ["Grey blending", 30, 100],
    ["Single process (root touch up)", 80, 170],
    ["Single process + all over gloss", 105, 220],
    ["Highlights | face frame", 120, 200],
    ["Highlights | half", 180, 270],
    ["Highlights | full", 195, 350],
    ["Double process", 150, "varies"],
    ["Vivids & fashion color", 210, "varies"],
    ["Keratin (short top only)", 105, 250],
    ["Keratin (short)", 120, 350],
    ["Keratin (medium)", 140, 475],
    ["Keratin (long)", 150, 625],
    ["Makeup application", 75, 350],
  ]),
  ...list("steph", [
    ["Gloss", 30, 60, "from"],
    ["Blowout", 60, 80, "from"],
    ["Extension blowout", 90, 120, "from"],
    ["Single process", 120, 160, "from"],
    ["Hand-tied weft move up", 60, 100, "from"],
    ["Hand-tied weft install", 180, 350, "from"],
  ]),
  ...list("lindsey", [
    ["Haircut", 60, 150],
    ["Bang trim", 20, 25],
    ["Gloss", 45, 125],
    ["Root gloss", 10, 90],
    ["Single process retouch", 90, 150],
    ["All over single process", 90, 200],
    ["Partial highlight", 90, 250],
    ["Half highlight", 150, 325],
    ["Full highlight", 180, 425],
    ["Tint back", 90, 350],
    ["Repair and hydration treatment", 45, 125],
    ["Olaplex", 10, 50],
    ["K18 treatment add-on", 15, 50],
    ["K-18 heat protector", 5, 30],
    ["Malibu brightening treatment", 10, 50],
    ["20 minute head massage add-on", 20, 50],
    ["Extra foil", 10, 15],
    ["Bridal trial / bride", 60, 200],
    ["Bridal trial / other", 60, 150],
    ["Bridal hair / bride", 90, 350],
    ["Bridal hair / mother", 90, 250],
    ["Bridal hair / bridesmaids", 60, 200],
  ]),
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

/** Stylists clients can book online now (those with a published service list). */
export function bookableStylists(): Stylist[] {
  return stylists.filter((s) => servicesFor(s.id).length > 0);
}
