import Link from "next/link";
import { SALON } from "@/lib/config";
import { servicesFor, stylists } from "@/lib/data";
import { formatDuration, formatPrice } from "@/lib/dates";

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">{SALON.name}</h1>
        <p className="text-muted">{SALON.tagline}</p>
        <p className="text-sm text-muted">
          {SALON.address} · {SALON.hours}
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        {stylists.map((stylist) => {
          const list = servicesFor(stylist.id);
          return (
            <article key={stylist.id} className="rounded-2xl border border-line bg-white p-5">
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-soft text-lg font-semibold text-accent">
                  {stylist.name[0]}
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{stylist.fullName}</h2>
                  <p className="text-sm text-muted">{stylist.bio}</p>
                </div>
              </div>
              {list.length === 0 ? (
                <p className="rounded-xl bg-accent-soft p-3 text-sm text-muted">Online booking coming soon.</p>
              ) : (
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between text-sm">
                    <span className="text-muted">{list.length} services</span>
                    <span className="flex items-center gap-3">
                      <span className="text-accent group-open:hidden">Show prices</span>
                      <span className="hidden text-accent group-open:inline">Hide prices</span>
                      <Link
                        href={`/book?stylist=${stylist.id}`}
                        className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-white hover:opacity-90"
                      >
                        Book {stylist.name}
                      </Link>
                    </span>
                  </summary>
                  <ul className="mt-3 divide-y divide-line">
                    {list.map((service) => (
                      <li key={service.id} className="flex items-center justify-between gap-3 py-2">
                        <div>
                          <div className="font-medium">{service.name}</div>
                          <div className="text-xs text-muted">{formatDuration(service.durationMin)}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="whitespace-nowrap text-sm">{formatPrice(service)}</span>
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
                </details>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
