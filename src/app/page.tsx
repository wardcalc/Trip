import Link from "next/link";
import { buildLegs, computeBalances, getTripData, perPersonCost } from "@/lib/trip";
import { formatDuration, formatUZS, MODE_META } from "@/lib/format";
import { Badge, Empty, SectionTitle, Stat, styles, formatDate } from "@/components/ui";

export const dynamic = "force-dynamic";

const ROUTE = ["Bukhara", "Jizzakh", "Zaamin", "Jizzakh", "Tashkent", "Amirsoy", "Tashkent", "Samarkand", "Qarshi", "Bukhara"];

export default async function DashboardPage() {
  const data = await getTripData();
  const legs = buildLegs(data);
  const n = data.memberCount;

  const visited = data.places.filter((p) => p.visited).length;
  const decided = legs.filter((l) => l.selected).length;
  const transportPerPerson = legs.reduce((sum, l) => sum + (l.selected?.perPerson ?? 0), 0);
  const entryPerPerson = data.places.reduce((sum, p) => sum + (p.entryFee ?? 0), 0);
  const unknownFees = data.places.filter((p) => p.entryFee === null).length;
  const staysPerPerson = data.stays.reduce((sum, s) => sum + perPersonCost(s.costPerNight, "per_car", n), 0);
  const plannedPerPerson = transportPerPerson + entryPerPerson + staysPerPerson;
  const balances = computeBalances(data.members, data.expenses);
  const nights = data.days.filter((d) => d.dayNumber < data.days.length).length;
  const staysBooked = data.stays.filter((s) => s.booked).length;

  const pendingLegs = legs.filter((l) => !l.selected);
  const nightsWithoutStay = data.days
    .filter((d) => d.dayNumber < data.days.length)
    .filter((d) => !data.stays.some((s) => s.dayNumber === d.dayNumber));

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-stone-900 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-40"
          style={{ backgroundImage: "url(https://images.pexels.com/photos/16796303/pexels-photo-16796303.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1800)" }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-gradient-to-br from-teal-900/90 via-teal-800/70 to-amber-900/60" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200">
            Trip of 6 days · 5 nights · 3 friends from Bukhara
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Zaamin, Tashkent, Amirsoy & Samarkand — planned, priced and organised.
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
            {ROUTE.map((stop, i) => (
              <span key={`${stop}-${i}`} className="flex items-center gap-2">
                <span className="rounded-full bg-white/15 px-3 py-1 font-medium ring-1 ring-white/20">{stop}</span>
                {i < ROUTE.length - 1 && <span className="text-amber-200">→</span>}
              </span>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/transport" className={styles.btn}>
              Pick transport & train times
            </Link>
            <Link
              href="/destinations"
              className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/30 transition hover:bg-white/20"
            >
              Browse places & entry fees
            </Link>
            <Link
              href="/itinerary"
              className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/30 transition hover:bg-white/20"
            >
              Day-by-day itinerary
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.page}>
        {/* Stats */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat
            label="Transport decided"
            value={`${decided} / ${legs.length} legs`}
            hint={pendingLegs.length ? `${pendingLegs.length} still to choose` : "All legs chosen"}
            tone={pendingLegs.length ? "amber" : "emerald"}
          />
          <Stat
            label="Planned cost / person"
            value={formatUZS(plannedPerPerson)}
            hint={`Transport ${formatUZS(transportPerPerson)} · Entry ${formatUZS(entryPerPerson)}`}
            tone="sky"
          />
          <Stat
            label="Spots visited"
            value={`${visited} / ${data.places.length}`}
            hint={`${unknownFees} spots: fee to check at gate`}
            tone="violet"
          />
          <Stat
            label="Shared spending logged"
            value={formatUZS(balances.total)}
            hint={`${formatUZS(balances.share)} each (split ${n} ways)`}
            tone="emerald"
          />
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Next steps */}
          <div className={`${styles.card} p-6 lg:col-span-1`}>
            <SectionTitle>Next steps</SectionTitle>
            <ul className="space-y-3 text-sm">
              {pendingLegs.slice(0, 6).map((leg) => (
                <li key={leg.id} className="flex items-start justify-between gap-3 rounded-xl bg-amber-50/60 p-3 ring-1 ring-amber-100">
                  <div>
                    <p className="font-semibold text-stone-900">
                      Day {leg.dayNumber}: {leg.fromPlace} → {leg.toPlace}
                    </p>
                    <p className="text-xs text-stone-600">{leg.options.length} options · pick one</p>
                  </div>
                  <Link href={`/transport#leg-${leg.id}`} className={styles.btnSoft}>
                    Choose
                  </Link>
                </li>
              ))}
              {nightsWithoutStay.map((d) => (
                <li key={`night-${d.dayNumber}`} className="flex items-start justify-between gap-3 rounded-xl bg-sky-50/60 p-3 ring-1 ring-sky-100">
                  <div>
                    <p className="font-semibold text-stone-900">Night {d.dayNumber} · {d.overnightCity}</p>
                    <p className="text-xs text-stone-600">No stay added yet (you book this yourself)</p>
                  </div>
                  <Link href="/stays" className={styles.btnSoft}>
                    Add
                  </Link>
                </li>
              ))}
              {pendingLegs.length === 0 && nightsWithoutStay.length === 0 && (
                <li className="rounded-xl bg-emerald-50 p-3 text-emerald-800 ring-1 ring-emerald-100">
                  Transport is chosen for every leg and every night has a stay. You're ready to go!
                </li>
              )}
            </ul>
            <div className="mt-5 rounded-xl bg-stone-50 p-3 text-xs text-stone-600 ring-1 ring-stone-200">
              Stays booked: <strong>{staysBooked}</strong> of {data.stays.length} added · Nights in plan: {nights}
            </div>
          </div>

          {/* Day timeline */}
          <div className="lg:col-span-2">
            <SectionTitle
              aside={
                <Link href="/itinerary" className="text-sm font-semibold text-teal-700 hover:underline">
                  Full itinerary →
                </Link>
              }
            >
              Day by day
            </SectionTitle>
            <div className="grid gap-4 sm:grid-cols-2">
              {data.days.map((day) => {
                const dayLegs = legs.filter((l) => l.dayNumber === day.dayNumber);
                const dayPlaces = data.destinations.filter((d) => d.dayNumber === day.dayNumber);
                return (
                  <Link
                    key={day.id}
                    href={`/itinerary#day-${day.dayNumber}`}
                    className={`${styles.card} group p-5 transition hover:-translate-y-0.5 hover:shadow-md`}
                  >
                    <div className="flex items-center justify-between">
                      <Badge tone="teal">Day {day.dayNumber}</Badge>
                      <span className="text-xs text-stone-500">{formatDate(day.travelDate)}</span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-stone-900 group-hover:text-teal-800">{day.title}</h3>
                    <p className="mt-1 text-xs text-stone-500">{day.route}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {dayLegs.map((leg) => (
                        <Badge key={leg.id} tone={leg.selected ? "emerald" : "amber"}>
                          {leg.selected ? MODE_META[leg.selected.mode]?.icon : "⏳"} {leg.fromPlace} → {leg.toPlace}
                          {leg.selected?.durationMin ? ` · ${formatDuration(leg.selected.durationMin)}` : ""}
                        </Badge>
                      ))}
                      {dayPlaces.map((d) => (
                        <Badge key={d.id} tone="sky">
                          📍 {d.name}
                        </Badge>
                      ))}
                    </div>
                    <p className="mt-3 text-xs text-stone-500">
                      Night: <span className="font-medium text-stone-700">{day.overnightCity ?? "—"}</span>
                    </p>
                  </Link>
                );
              })}
            </div>
            {data.days.length === 0 && <Empty>No days yet.</Empty>}
          </div>
        </section>

        {/* Budget summary */}
        <section className={`${styles.card} mt-8 p-6`}>
          <SectionTitle
            aside={
              <Link href="/expenses" className="text-sm font-semibold text-teal-700 hover:underline">
                Open budget →
              </Link>
            }
          >
            Who owes whom
          </SectionTitle>
          {balances.total === 0 ? (
            <p className="text-sm text-stone-600">
              No shared expenses yet. Add train tickets, taxis and entry fees on the Budget page and the app will split them three ways.
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {balances.rows.map((row) => (
                <li key={row.id} className="rounded-xl bg-stone-50 p-4 ring-1 ring-stone-200">
                  <p className="text-sm font-semibold text-stone-900">{row.name}</p>
                  <p className="mt-1 text-xs text-stone-600">Paid {formatUZS(row.paid)} · share {formatUZS(row.share)}</p>
                  <p className={`mt-2 text-sm font-semibold ${row.net >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                    {row.net >= 0 ? `Gets back ${formatUZS(row.net)}` : `Owes ${formatUZS(-row.net)}`}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
