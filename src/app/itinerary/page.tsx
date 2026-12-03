import Link from "next/link";
import { updateTravelDate } from "@/app/actions";
import { Badge, Empty, PageHeader, PlaceImage, formatDate, styles } from "@/components/ui";
import { formatDuration, formatUZS, MODE_META } from "@/lib/format";
import { buildLegs, getTripData } from "@/lib/trip";

export const dynamic = "force-dynamic";

export default async function ItineraryPage() {
  const data = await getTripData();
  const legs = buildLegs(data);
  const lastDay = Math.max(...data.days.map((d) => d.dayNumber));

  return (
    <main className={styles.page}>
      <PageHeader
        eyebrow="Plan"
        title="Day-by-day itinerary"
        description="Each day shows the travel legs, the places to explore and where you sleep. Set your travel dates, choose transport, and add your night stays."
        actions={
          <Link href="/transport" className={styles.btn}>
            Choose transport →
          </Link>
        }
      />

      <div className="space-y-6">
        {data.days.map((day) => {
          const dayLegs = legs.filter((l) => l.dayNumber === day.dayNumber);
          const dayDestinations = data.destinations.filter((d) => d.dayNumber === day.dayNumber);
          const dayStays = data.stays.filter((s) => s.dayNumber === day.dayNumber);
          const isHomeDay = day.dayNumber === lastDay;

          return (
            <section
              id={`day-${day.dayNumber}`}
              key={day.id}
              className={`${styles.card} scroll-mt-24 overflow-hidden`}
            >
              <header className="flex flex-col gap-4 border-b border-stone-100 bg-gradient-to-r from-teal-50 via-white to-amber-50 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="teal">Day {day.dayNumber}</Badge>
                    <Badge tone="stone">{formatDate(day.travelDate)}</Badge>
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-stone-900">{day.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-stone-600">{day.summary}</p>
                </div>
                <form action={updateTravelDate} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="dayNumber" value={day.dayNumber} />
                  <label className="sr-only" htmlFor={`date-${day.dayNumber}`}>
                    Travel date
                  </label>
                  <input
                    id={`date-${day.dayNumber}`}
                    type="date"
                    name="date"
                    defaultValue={day.travelDate ?? ""}
                    className={styles.inputBase}
                  />
                  <button type="submit" className={styles.btnSoft}>
                    Save date
                  </button>
                </form>
              </header>

              <div className="grid gap-6 p-6 lg:grid-cols-3">
                {/* Legs and destinations */}
                <div className="space-y-6 lg:col-span-2">
                  <div>
                    <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-500">Travel</h3>
                    {dayLegs.length === 0 && <Empty>No travel this day. Enjoy the stay.</Empty>}
                    <div className="space-y-3">
                      {dayLegs.map((leg) => {
                        const selected = leg.selected;
                        return (
                          <div key={leg.id} className="rounded-xl bg-stone-50 p-4 ring-1 ring-stone-200">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-semibold text-stone-900">
                                {leg.fromPlace} → {leg.toPlace}
                              </p>
                              {selected ? (
                                <Badge tone="emerald">
                                  {MODE_META[selected.mode]?.icon} {MODE_META[selected.mode]?.label ?? selected.mode}
                                </Badge>
                              ) : (
                                <Badge tone="amber">⏳ Not chosen yet</Badge>
                              )}
                            </div>
                            {selected ? (
                              <p className="mt-2 text-sm text-stone-700">
                                {selected.title}
                                {selected.departTime ? ` · dep ${selected.departTime}` : ""}
                                {selected.arriveTime ? ` · arr ${selected.arriveTime}` : ""}
                                {selected.durationMin ? ` · ${formatDuration(selected.durationMin)}` : ""}
                                {" · "}
                                <span className="font-semibold">
                                  {selected.mode === "included" ? "Included" : `${formatUZS(selected.perPerson)} / person`}
                                </span>
                              </p>
                            ) : (
                              <p className="mt-2 text-xs text-stone-500">
                                {leg.options.length} options available with cheapest and fastest highlighted.
                              </p>
                            )}
                            <div className="mt-3">
                              <Link href={`/transport#leg-${leg.id}`} className={styles.btnSoft}>
                                {selected ? "Change choice" : "Compare & choose"}
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-500">
                      Places to explore
                    </h3>
                    {dayDestinations.length === 0 && (
                      <Empty>No sightseeing planned for this day. It's a travel day.</Empty>
                    )}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {dayDestinations.map((dest) => {
                        const placeCount = data.places.filter((p) => p.destinationId === dest.id).length;
                        const visitedCount = data.places.filter((p) => p.destinationId === dest.id && p.visited).length;
                        return (
                          <Link
                            key={dest.id}
                            href={`/destinations/${dest.id}`}
                            className="group flex gap-3 rounded-xl bg-white p-3 ring-1 ring-stone-200 transition hover:-translate-y-0.5 hover:shadow-md"
                          >
                            <PlaceImage src={dest.imageUrl} alt={dest.name} className="h-20 w-24 shrink-0 rounded-lg" emoji="🏙️" />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-stone-900 group-hover:text-teal-800">{dest.name}</p>
                              <p className="truncate text-xs text-stone-500">{dest.region}</p>
                              <p className="mt-1 text-xs text-stone-600">
                                {visitedCount}/{placeCount} spots visited
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Night stay + tips */}
                <aside className="space-y-4">
                  <div className="rounded-xl bg-sky-50 p-4 ring-1 ring-sky-100">
                    <p className="text-xs font-semibold uppercase tracking-wide text-sky-800">Night stay</p>
                    <p className="mt-1 text-lg font-bold text-stone-900">{day.overnightCity ?? "—"}</p>
                    {isHomeDay ? (
                      <p className="mt-2 text-sm text-stone-600">Trip ends. You're home in Bukhara.</p>
                    ) : dayStays.length > 0 ? (
                      <ul className="mt-2 space-y-2 text-sm">
                        {dayStays.map((s) => (
                          <li key={s.id} className="rounded-lg bg-white p-2 ring-1 ring-sky-100">
                            <span className="font-semibold">{s.name}</span>
                            {s.booked && <span className="ml-2 text-xs text-emerald-700">✓ booked</span>}
                            {s.costPerNight !== null && (
                              <p className="text-xs text-stone-600">{formatUZS(s.costPerNight)} per night</p>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-sm text-stone-600">You'll add this one yourself.</p>
                    )}
                    {!isHomeDay && (
                      <Link href="/stays" className={`${styles.btnSoft} mt-3`}>
                        {dayStays.length ? "Manage stay" : "Add night stay"}
                      </Link>
                    )}
                  </div>

                  {dayDestinations.some((d) => d.cheapestTip || d.bestTip) && (
                    <div className="rounded-xl bg-amber-50 p-4 ring-1 ring-amber-100">
                      <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">Tips for this day</p>
                      <ul className="mt-2 space-y-2 text-sm text-stone-700">
                        {dayDestinations.map((d) => (
                          <li key={d.id}>
                            <p className="font-semibold text-stone-900">{d.name}</p>
                            {d.cheapestTip && <p className="text-xs">💰 {d.cheapestTip}</p>}
                            {d.bestTip && <p className="text-xs">⭐ {d.bestTip}</p>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </aside>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
