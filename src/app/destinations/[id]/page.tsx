import Link from "next/link";
import { notFound } from "next/navigation";
import { addPlace, deletePlace, togglePlaceVisited } from "@/app/actions";
import { Badge, Empty, PageHeader, PlaceImage, SectionTitle, Stat, styles } from "@/components/ui";
import { formatDuration, formatUZS, MODE_META } from "@/lib/format";
import { buildLegs, getTripData } from "@/lib/trip";

export const dynamic = "force-dynamic";

function feeBadge(fee: number | null) {
  if (fee === null) return <Badge tone="amber">Fee: check at gate</Badge>;
  if (fee === 0) return <Badge tone="emerald">Free entry</Badge>;
  return <Badge tone="rose">Entry {formatUZS(fee)}</Badge>;
}

export default async function DestinationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id)) notFound();

  const data = await getTripData();
  const dest = data.destinations.find((d) => d.id === id);
  if (!dest) notFound();

  const spots = data.places.filter((p) => p.destinationId === dest.id);
  const legs = buildLegs(data).filter(
    (leg) =>
      leg.toPlace === dest.name ||
      leg.fromPlace === dest.name ||
      dest.name.startsWith(leg.toPlace) ||
      dest.name.startsWith(leg.fromPlace),
  );
  const visited = spots.filter((p) => p.visited).length;
  const paidPerPerson = spots.reduce((sum, p) => sum + (p.entryFee ?? 0), 0);
  const unknownFees = spots.filter((p) => p.entryFee === null).length;
  const sameDay = data.days.find((d) => d.dayNumber === dest.dayNumber);

  return (
    <main>
      <section className="relative h-72 w-full overflow-hidden bg-stone-900 sm:h-96">
        <PlaceImage src={dest.imageUrl} alt={dest.name} className="absolute inset-0 h-full w-full opacity-90" emoji="🏙️" />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-900/30 to-transparent" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-8 text-white sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="teal">Day {dest.dayNumber}</Badge>
            {sameDay && <Badge tone="stone">{sameDay.title}</Badge>}
          </div>
          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">{dest.name}</h1>
          <p className="mt-1 text-sm text-stone-200">{dest.region}</p>
        </div>
      </section>

      <div className={styles.page}>
        <Link href="/destinations" className="text-sm font-semibold text-teal-700 hover:underline">
          ← All places
        </Link>

        <div className="mt-4 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="text-base leading-7 text-stone-700">{dest.summary}</p>
          </div>
          <div className="space-y-3">
            {dest.cheapestTip && (
              <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900 ring-1 ring-emerald-200">
                <p className="font-semibold">💰 Cheapest way</p>
                <p className="mt-1 text-xs leading-5">{dest.cheapestTip}</p>
              </div>
            )}
            {dest.bestTip && (
              <div className="rounded-xl bg-sky-50 p-4 text-sm text-sky-900 ring-1 ring-sky-200">
                <p className="font-semibold">⭐ Best tip</p>
                <p className="mt-1 text-xs leading-5">{dest.bestTip}</p>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <section className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Stat label="Spots" value={spots.length} tone="sky" hint={`${visited} visited`} />
          <Stat label="Entry fees (all paid spots)" value={formatUZS(paidPerPerson)} tone="rose" hint="Per person, if you visit everything" />
          <Stat label="Fees to check at gate" value={unknownFees} tone="amber" hint="We don't have a confirmed price" />
          <Stat label="Transport links" value={legs.length} tone="violet" hint="Legs to / from this stop" />
        </section>

        {/* Transport links */}
        {legs.length > 0 && (
          <section className="mt-10">
            <SectionTitle>Getting here & leaving</SectionTitle>
            <div className="grid gap-3 md:grid-cols-2">
              {legs.map((leg) => (
                <Link
                  key={leg.id}
                  href={`/transport#leg-${leg.id}`}
                  className={`${styles.card} flex items-center justify-between gap-3 p-4 transition hover:-translate-y-0.5`}
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Day {leg.dayNumber}</p>
                    <p className="font-semibold text-stone-900">
                      {leg.fromPlace} → {leg.toPlace}
                    </p>
                    <p className="mt-1 text-xs text-stone-600">
                      {leg.selected
                        ? `${MODE_META[leg.selected.mode]?.icon ?? ""} ${leg.selected.title}${
                            leg.selected.durationMin ? ` · ${formatDuration(leg.selected.durationMin)}` : ""
                          }`
                        : `${leg.options.length} options · not chosen yet`}
                    </p>
                  </div>
                  <div className="text-right">
                    {leg.selected ? (
                      <Badge tone="emerald">{leg.selected.mode === "included" ? "Included" : `${formatUZS(leg.selected.perPerson)} p.p.`}</Badge>
                    ) : (
                      <Badge tone="amber">Choose</Badge>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Places */}
        <section className="mt-10">
          <SectionTitle
            aside={
              <span className="text-xs text-stone-500">
                Fees are per person. Prices are 2026 reports; confirm at the gate.
              </span>
            }
          >
            Spots to visit ({spots.length})
          </SectionTitle>

          {spots.length === 0 && <Empty>No spots yet. Add your own below.</Empty>}

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {spots.map((p) => (
              <article key={p.id} className={`${styles.card} flex flex-col overflow-hidden ${p.visited ? "opacity-90" : ""}`}>
                <div className="relative h-44">
                  <PlaceImage src={p.imageUrl} alt={p.name} className="h-full w-full" emoji="📍" />
                  {p.visited && (
                    <div className="absolute right-3 top-3">
                      <Badge tone="emerald">✓ Visited</Badge>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div>
                    <h3 className="text-base font-bold text-stone-900">{p.name}</h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {feeBadge(p.entryFee)}
                      {p.isUserAdded && <Badge tone="violet">Added by you</Badge>}
                    </div>
                  </div>
                  <p className="text-sm leading-6 text-stone-600">{p.description}</p>

                  <dl className="grid grid-cols-1 gap-2 text-xs text-stone-600">
                    {p.hours && (
                      <div>
                        <dt className="inline font-semibold text-stone-700">Hours: </dt>
                        <dd className="inline">{p.hours}</dd>
                      </div>
                    )}
                    {p.timeNeeded && (
                      <div>
                        <dt className="inline font-semibold text-stone-700">Time needed: </dt>
                        <dd className="inline">{p.timeNeeded}</dd>
                      </div>
                    )}
                    {p.entryNote && (
                      <div className="rounded-lg bg-stone-50 p-2 ring-1 ring-stone-200">
                        <dt className="font-semibold text-stone-700">Entry details</dt>
                        <dd>{p.entryNote}</dd>
                      </div>
                    )}
                    {p.tip && (
                      <div className="rounded-lg bg-amber-50 p-2 ring-1 ring-amber-100">
                        <dt className="font-semibold text-amber-900">Tip</dt>
                        <dd className="text-amber-900">{p.tip}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                    <form action={togglePlaceVisited}>
                      <input type="hidden" name="placeId" value={p.id} />
                      <button type="submit" className={p.visited ? styles.btnGhost : styles.btnSoft}>
                        {p.visited ? "Mark as not visited" : "Mark as visited"}
                      </button>
                    </form>
                    {p.isUserAdded && (
                      <form action={deletePlace}>
                        <input type="hidden" name="placeId" value={p.id} />
                        <button type="submit" className={styles.btnDanger}>
                          Delete
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Add a spot */}
        <section className={`${styles.card} mt-10 p-6`}>
          <SectionTitle>Add your own spot</SectionTitle>
          <form action={addPlace} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input type="hidden" name="destinationId" value={dest.id} />
            <div>
              <label className={styles.label} htmlFor="p-name">Name</label>
              <input id="p-name" name="name" required placeholder="e.g. Local museum" className={styles.input} />
            </div>
            <div>
              <label className={styles.label} htmlFor="p-fee">Entry fee (UZS, per person)</label>
              <input id="p-fee" name="entryFee" inputMode="numeric" placeholder="0 = free, empty = unknown" className={styles.input} />
            </div>
            <div>
              <label className={styles.label} htmlFor="p-time">Time needed</label>
              <input id="p-time" name="timeNeeded" placeholder="1 h" className={styles.input} />
            </div>
            <div className="sm:col-span-2">
              <label className={styles.label} htmlFor="p-desc">What is it?</label>
              <input id="p-desc" name="description" placeholder="Short description" className={styles.input} />
            </div>
            <div>
              <label className={styles.label} htmlFor="p-hours">Opening hours</label>
              <input id="p-hours" name="hours" placeholder="09:00–18:00" className={styles.input} />
            </div>
            <div>
              <label className={styles.label} htmlFor="p-note">Entry note</label>
              <input id="p-note" name="entryNote" placeholder="Ticket info, where to pay" className={styles.input} />
            </div>
            <div>
              <label className={styles.label} htmlFor="p-tip">Tip</label>
              <input id="p-tip" name="tip" placeholder="Cheapest way / best time" className={styles.input} />
            </div>
            <div>
              <label className={styles.label} htmlFor="p-img">Image URL (optional)</label>
              <input id="p-img" name="imageUrl" placeholder="https://…" className={styles.input} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <button type="submit" className={styles.btn}>
                Add spot
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
