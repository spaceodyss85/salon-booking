import Link from "next/link";
import { SALON } from "@/lib/config";
import { servicesFor, stylists } from "@/lib/data";
import { formatDuration, formatMoney } from "@/lib/dates";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{SALON.name}</h1>
        <p className="text-muted">{SALON.tagline}</p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        {stylists.map((stylist) => {
          const days = DAY_NAMES.filter((_, i) => stylist.hours[i as keyof typeof stylist.hours] !== null);
          return (
            <article key={stylist.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-soft text-lg font-semibold text-accent">
                  {stylist.name[0]}
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{stylist.name}</h2>
                  <p className="text-sm text-muted">{stylist.bio}</p>
                  <p className="mt-1 text-xs text-muted">Works {days.join(", ")}</p>
                </div>
              </div>
              <ul className="divide-y divide-line">
                {servicesFor(stylist.id).map((service) => (
                  <li key={service.id} className="flex items-center justify-between gap-3 py-2">
                    <div>
                      <div className="font-medium">{service.name}</div>
                      <div className="text-xs text-muted">{formatDuration(service.durationMin)}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm">{formatMoney(service.priceCents)}</span>
                      <Link
                        href={`/book?services=${service.id}`}
                        className="rounded-full border border-accent px-3 py-1 text-xs font-medium text-accent hover:bg-accent-soft"
                      >
                        Book
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </section>
    </div>
  );
}
