"use client";

import { useMemo, useState } from "react";
import { findSlots, planSequence } from "@/lib/availability";
import { SALON } from "@/lib/config";
import { bookableStylists, getService, servicesFor, stylists } from "@/lib/data";
import { addDays, formatDate, formatDuration, formatMoney, formatPrice, formatTime } from "@/lib/dates";
import { splitBooking } from "@/lib/fees";
import type { DateString, Minutes, Service } from "@/lib/types";

type Step = "services" | "time" | "details" | "done";

interface Props {
  initialServiceIds: string[];
  initialStylistId?: string;
  today: DateString;
  nowMinutes: Minutes;
}

export function BookingFlow({ initialServiceIds, initialStylistId, today, nowMinutes }: Props) {
  const bookable = bookableStylists();
  const firstStylist = [initialStylistId, getService(initialServiceIds[0] ?? "")?.stylistId].find((id) =>
    bookable.some((s) => s.id === id),
  );
  const [filter, setFilter] = useState<string>(firstStylist ?? bookable[0].id);
  const [step, setStep] = useState<Step>(initialServiceIds.length ? "time" : "services");
  const [serviceIds, setServiceIds] = useState<string[]>(initialServiceIds);
  const [date, setDate] = useState<DateString | null>(null);
  const [start, setStart] = useState<Minutes | null>(null);
  const [client, setClient] = useState({ name: "", email: "", phone: "" });

  const selected = useMemo(() => serviceIds.map((id) => getService(id)!).filter(Boolean), [serviceIds]);

  // Slots for every day in the booking window, so days with nothing free can be greyed out.
  const days = useMemo(() => {
    return Array.from({ length: SALON.bookingWindowDays }, (_, i) => {
      const d = addDays(today, i);
      const slots = findSlots(d, selected, {
        stepMin: SALON.slotStepMin,
        notBefore: d === today ? nowMinutes : undefined,
      });
      return { date: d, slots };
    });
  }, [selected, today, nowMinutes]);

  const activeDate = date ?? days.find((d) => d.slots.length > 0)?.date ?? null;
  const activeSlots = days.find((d) => d.date === activeDate)?.slots ?? [];

  const changeServices = (ids: string[]) => {
    setServiceIds(ids);
    setStart(null); // a new combination means new times
  };

  const toggle = (id: string) =>
    changeServices(serviceIds.includes(id) ? serviceIds.filter((x) => x !== id) : [...serviceIds, id]);

  const move = (index: number, delta: number) => {
    const next = [...serviceIds];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    changeServices(next);
  };

  const totalMinutes = selected.reduce((sum, s) => sum + s.durationMin, 0);
  const totalCents = selected.reduce((sum, s) => sum + s.priceCents, 0);
  const isEstimate = selected.some((s) => s.priceType !== "fixed");

  return (
    <div className="space-y-6">
      <Steps step={step} />

      {step === "services" && (
        <div className="space-y-6">
          <h1 className="text-2xl font-semibold">Choose your services</h1>
          <p className="text-sm text-muted">
            Pick services from one stylist or several. They&apos;re booked back to back, in the order shown in your
            visit.
          </p>
          <div className="grid gap-4 md:grid-cols-[1fr_18rem]">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Stylists">
                {bookable.map((s) => {
                  const count = selected.filter((x) => x.stylistId === s.id).length;
                  return (
                    <button
                      key={s.id}
                      role="tab"
                      aria-selected={filter === s.id}
                      onClick={() => setFilter(s.id)}
                      className={`rounded-full border px-3 py-1 text-sm ${
                        filter === s.id ? "border-accent bg-accent text-white" : "border-line bg-white hover:border-accent"
                      }`}
                    >
                      {s.name}
                      {count > 0 && ` · ${count}`}
                    </button>
                  );
                })}
              </div>
              {bookable.filter((s) => s.id === filter).map((stylist) => (
                <div key={stylist.id} className="rounded-2xl border border-line bg-white p-4">
                  <h2 className="font-semibold">{stylist.fullName}</h2>
                  <p className="mb-3 text-sm text-muted">{stylist.bio}</p>
                  <ul className="space-y-2">
                    {servicesFor(stylist.id).map((s) => {
                      const on = serviceIds.includes(s.id);
                      return (
                        <li key={s.id}>
                          <button
                            onClick={() => toggle(s.id)}
                            aria-pressed={on}
                            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left ${
                              on ? "border-accent bg-accent-soft" : "border-line hover:border-accent"
                            }`}
                          >
                            <span>
                              <span className="block font-medium">{s.name}</span>
                              <span className="text-xs text-muted">{formatDuration(s.durationMin)}</span>
                            </span>
                            <span className="text-sm">
                              {formatPrice(s)}{" "}
                              <span className="ml-2 text-xs font-medium text-accent">{on ? "Added ✓" : "Add"}</span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>

            <aside className="h-fit space-y-3 rounded-2xl border border-line bg-white p-4 md:sticky md:top-4">
              <h2 className="font-semibold">Your visit</h2>
              {selected.length === 0 && <p className="text-sm text-muted">Nothing selected yet.</p>}
              <ol className="space-y-2">
                {selected.map((s, i) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
                    <span>
                      {i + 1}. {s.name}
                      <span className="block text-xs text-muted">with {stylistName(s)}</span>
                    </span>
                    <span className="flex gap-1">
                      <IconButton label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)}>
                        ↑
                      </IconButton>
                      <IconButton
                        label="Move later"
                        disabled={i === selected.length - 1}
                        onClick={() => move(i, 1)}
                      >
                        ↓
                      </IconButton>
                    </span>
                  </li>
                ))}
              </ol>
              {selected.length > 0 && (
                <div className="border-t border-line pt-3 text-sm">
                  <div className="flex justify-between">
                    <span>{formatDuration(totalMinutes)}</span>
                    <span className="font-semibold">
                      {isEstimate && "from "}
                      {formatMoney(totalCents)}
                    </span>
                  </div>
                </div>
              )}
              <button
                disabled={selected.length === 0}
                onClick={() => setStep("time")}
                className="w-full rounded-full bg-accent py-2 font-medium text-white disabled:opacity-40"
              >
                Choose a time
              </button>
            </aside>
          </div>
        </div>
      )}

      {step === "time" && (
        <div className="space-y-6">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-2xl font-semibold">Pick a day and time</h1>
            <button onClick={() => setStep("services")} className="text-sm text-accent underline">
              Change services
            </button>
          </div>
          <p className="text-sm text-muted">
            {selected.map((s) => `${s.name} with ${stylistName(s)}`).join(", then ")} ·{" "}
            {formatDuration(totalMinutes)}
          </p>

          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
            {days.map((d) => {
              const on = d.date === activeDate;
              const none = d.slots.length === 0;
              return (
                <button
                  key={d.date}
                  disabled={none}
                  onClick={() => {
                    setDate(d.date);
                    setStart(null);
                  }}
                  className={`shrink-0 rounded-xl border px-3 py-2 text-center text-sm ${
                    on ? "border-accent bg-accent text-white" : "border-line bg-white"
                  } disabled:opacity-35`}
                >
                  <span className="block">{formatDate(d.date, "short")}</span>
                  <span className={`text-xs ${on ? "text-white/80" : "text-muted"}`}>
                    {none ? "Full" : `${d.slots.length} times`}
                  </span>
                </button>
              );
            })}
          </div>

          {activeDate ? (
            <div className="space-y-3">
              <h2 className="font-semibold">{formatDate(activeDate)}</h2>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
                {activeSlots.map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setDate(activeDate);
                      setStart(m);
                    }}
                    className={`rounded-lg border py-2 text-sm ${
                      start === m && date === activeDate
                        ? "border-accent bg-accent text-white"
                        : "border-line bg-white hover:border-accent"
                    }`}
                  >
                    {formatTime(m)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="rounded-xl border border-line bg-white p-4 text-sm">
              No times work for this combination in the next {SALON.bookingWindowDays} days. Try fewer services or a
              different order.
            </p>
          )}

          {start !== null && date && (
            <div className="rounded-2xl border border-line bg-white p-4">
              <Timeline services={selected} start={start} />
              <button
                onClick={() => setStep("details")}
                className="mt-4 w-full rounded-full bg-accent py-2 font-medium text-white"
              >
                Continue
              </button>
            </div>
          )}
        </div>
      )}

      {step === "details" && date && start !== null && (
        <form
          className="grid gap-6 md:grid-cols-[1fr_20rem]"
          onSubmit={(e) => {
            e.preventDefault();
            setStep("done");
          }}
        >
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <h1 className="text-2xl font-semibold">Your details</h1>
              <button type="button" onClick={() => setStep("time")} className="text-sm text-accent underline">
                Change time
              </button>
            </div>
            <Field label="Name" value={client.name} onChange={(name) => setClient({ ...client, name })} />
            <Field
              label="Email"
              type="email"
              value={client.email}
              onChange={(email) => setClient({ ...client, email })}
            />
            <Field
              label="Mobile (for reminders)"
              type="tel"
              value={client.phone}
              onChange={(phone) => setClient({ ...client, phone })}
              required={false}
            />
            <p className="rounded-xl bg-accent-soft p-3 text-sm">
              Card payment isn&apos;t connected yet. In this preview, confirming shows what the booking and payment split
              will look like; nothing is charged or saved.
            </p>
          </div>
          <Summary services={selected} date={date} start={start}>
            <button type="submit" className="w-full rounded-full bg-accent py-2 font-medium text-white">
              Confirm booking
            </button>
          </Summary>
        </form>
      )}

      {step === "done" && date && start !== null && (
        <div className="mx-auto max-w-lg space-y-4 text-center">
          <h1 className="text-2xl font-semibold">You&apos;re booked, {client.name.split(" ")[0]}</h1>
          <p className="text-muted">
            Preview only: a confirmation would go to {client.email}
            {client.phone && ` and ${client.phone}`}.
          </p>
          <div className="text-left">
            <Summary services={selected} date={date} start={start} showSplit />
          </div>
        </div>
      )}
    </div>
  );
}

function shareLabel(services: Service[], cents: number) {
  if (services.every((s) => s.priceType === "varies")) return "Price varies";
  return (services.some((s) => s.priceType !== "fixed") ? "from " : "") + formatMoney(cents);
}

function stylistName(s: Service) {
  return stylists.find((x) => x.id === s.stylistId)?.name ?? "";
}

function Steps({ step }: { step: Step }) {
  const labels: [Step, string][] = [
    ["services", "Services"],
    ["time", "Time"],
    ["details", "Details"],
  ];
  const current = step === "done" ? 3 : labels.findIndex(([s]) => s === step);
  return (
    <ol className="flex gap-2 text-xs">
      {labels.map(([s, label], i) => (
        <li
          key={s}
          className={`rounded-full px-3 py-1 ${i <= current ? "bg-accent text-white" : "bg-accent-soft text-muted"}`}
        >
          {i + 1}. {label}
        </li>
      ))}
    </ol>
  );
}

function Timeline({ services, start }: { services: Service[]; start: Minutes }) {
  return (
    <ol className="space-y-2">
      {planSequence(services, start).map((a) => (
        <li key={a.service.id} className="flex justify-between gap-3 text-sm">
          <span>
            <span className="font-medium">{a.service.name}</span> with {a.stylist.name}
          </span>
          <span className="whitespace-nowrap text-muted">
            {formatTime(a.start)}–{formatTime(a.end)}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Summary({
  services,
  date,
  start,
  showSplit = false,
  children,
}: {
  services: Service[];
  date: DateString;
  start: Minutes;
  showSplit?: boolean;
  children?: React.ReactNode;
}) {
  const split = splitBooking(services, SALON.platformFeeBps);
  return (
    <aside className="h-fit space-y-4 rounded-2xl border border-line bg-white p-4">
      <div>
        <h2 className="font-semibold">{formatDate(date)}</h2>
      </div>
      <Timeline services={services} start={start} />
      <div className="space-y-1 border-t border-line pt-3 text-sm">
        {split.shares.map((share) => (
          <div key={share.stylist.id} className="flex justify-between">
            <span>
              {share.stylist.name}
              {share.stylist.platform === "glossgenius" && (
                <span className="text-xs text-muted"> · pay at appointment</span>
              )}
            </span>
            <span>{shareLabel(share.services, share.subtotalCents)}</span>
          </div>
        ))}
        <div className="flex justify-between pt-1 font-semibold">
          <span>Total</span>
          <span>
            {split.isEstimate && "from "}
            {formatMoney(split.totalCents)}
          </span>
        </div>
      </div>
      {showSplit && (
        <details className="rounded-xl bg-accent-soft p-3 text-sm" open>
          <summary className="cursor-pointer font-medium">Behind the scenes: payment split</summary>
          <table className="mt-2 w-full text-left">
            <thead className="text-xs text-muted">
              <tr>
                <th className="font-normal">Stylist</th>
                <th className="text-right font-normal">Charge</th>
                <th className="text-right font-normal">Salon fee</th>
                <th className="text-right font-normal">Stylist gets</th>
              </tr>
            </thead>
            <tbody>
              {split.shares.map((share) => (
                <tr key={share.stylist.id}>
                  <td>{share.stylist.name}</td>
                  <td className="text-right">{formatMoney(share.subtotalCents)}</td>
                  <td className="text-right">{formatMoney(share.platformFeeCents)}</td>
                  <td className="text-right">{formatMoney(share.stylistNetCents)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted">
            Salon fee is {SALON.platformFeeBps / 100}% of each charge, before card processing fees.
            {split.isEstimate && " Starting or variable prices are confirmed at the appointment, so final amounts may be higher."}
          </p>
        </details>
      )}
      {children}
    </aside>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = true,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-line bg-white px-3 py-2 outline-none focus:border-accent"
      />
    </label>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="h-7 w-7 rounded-full border border-line text-xs disabled:opacity-30"
    >
      {children}
    </button>
  );
}
