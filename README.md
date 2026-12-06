# Salon booking

One booking site for a booth-rental salon. Clients book services with one or
more stylists, back to back, and pay in one checkout. Each stylist keeps their
own calendar and payments, and the salon owner receives a 5% platform fee.

## Status: build step 1

- Real House of Reagan roster in `src/lib/data.ts`: all 10 chair renters, with
  services, durations and prices copied from each stylist's public booking page
  (December 2026). Alexa, Konnor, Michael and Iris have no public price list
  yet, so they show "Online booking coming soon".
- Booking flow at `/book`: pick services from several stylists, reorder them,
  choose a day and time, enter details, see the confirmation and payment split.
- Hours are the salon's 9am–9pm every day. Busy times are sample data
  (`sampleBusy` in `src/lib/availability.ts`) until calendars are connected.
- Nothing is saved or charged yet.

| Stylist | Booking platform today |
| --- | --- |
| Reagan, Disco, Danny, Steph | Square |
| Stella, Lindsey | GlossGenius |
| Alexa, Konnor, Michael, Iris | Not public (Instagram or email) |

Next steps from the project plan: Square OAuth and availability sync, Google
Calendar sync for Stella, all-or-nothing reservations, Square checkout with the
5% app fee, then notifications and dashboards.

## Where things live

| File | What it does |
| --- | --- |
| `src/lib/config.ts` | Salon name, time zone, platform fee, booking window |
| `src/lib/data.ts` | Stylists, working hours, services and prices |
| `src/lib/availability.ts` | Finds start times where every service fits back to back |
| `src/lib/fees.ts` | Splits a booking into one charge per stylist with the platform fee |
| `src/app/book/BookingFlow.tsx` | The client booking screens |

## Run it

Requires Node.js 20 or later.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # availability and fee tests
```
