import { addTransportOption, clearTransport, deleteTransportOption, selectTransport, updateLegNotes } from "@/app/actions";
import { Badge, Empty, PageHeader, SectionTitle, Stat, styles } from "@/components/ui";
import { formatDuration, formatUZS, MODE_META } from "@/lib/format";
import { buildLegs, getTripData } from "@/lib/trip";

export const dynamic = "force-dynamic";

export default async function TransportPage() {
  const data = await getTripData();
  const legs = buildLegs(data);
  const n = data.memberCount;

  const chosen = legs.filter((l) => l.selected);
  const chosenPerPerson = chosen.reduce((sum, l) => sum + (l.selected?.perPerson ?? 0), 0);
  const trainOptions = legs.flatMap((leg) =>
    leg.options
      .filter((o) => o.mode === "train")
      .map((o) => ({ ...o, legLabel: `${leg.fromPlace} → ${leg.toPlace}`, day: leg.dayNumber })),
  );

  return (
    <main className={styles.page}>
      <PageHeader
        eyebrow="Plan"
        title="Transport, trains & taxis"
        description="Every leg of the trip has several ways to travel. Compare cost per person, duration and timings, then choose one. The app highlights the cheapest and fastest option. You can add your own train times and taxi prices to any leg."
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Legs decided" value={`${chosen.length} / ${legs.length}`} tone="emerald" hint="Choose one option per leg" />
        <Stat label="Transport per person" value={formatUZS(chosenPerPerson)} tone="sky" hint={`Split ${n} ways (per-car prices ÷ ${n})`} />
        <Stat label="Train options listed" value={trainOptions.length} tone="violet" hint="Timetables from published schedules (est.)" />
      </section>

      <div className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
        <strong>Heads-up:</strong> Afrosiyob and regional train times are taken from published timetables (2025–2026). Fares
        marked “est.” are planning estimates. Confirm on <span className="font-semibold">eticket.railway.uz</span> or with
        the operator before you pay. Trains in Uzbekistan often sell out 45–60 days ahead.
      </div>

      <div className="mt-8 space-y-8">
        {legs.map((leg) => (
          <section key={leg.id} id={`leg-${leg.id}`} className={`${styles.card} scroll-mt-24 overflow-hidden`}>
            <header className="flex flex-col gap-3 border-b border-stone-100 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="teal">Day {leg.dayNumber}</Badge>
                  {leg.selected ? (
                    <Badge tone="emerald">
                      ✓ Chosen: {MODE_META[leg.selected.mode]?.icon} {leg.selected.title}
                    </Badge>
                  ) : (
                    <Badge tone="amber">⏳ Choose one below</Badge>
                  )}
                </div>
                <h2 className="mt-2 text-xl font-bold text-stone-900">
                  {leg.fromPlace} → {leg.toPlace}
                </h2>
                {leg.notes && <p className="mt-1 max-w-3xl text-sm text-stone-600">{leg.notes}</p>}
              </div>
              {leg.selected && (
                <form action={clearTransport}>
                  <input type="hidden" name="legId" value={leg.id} />
                  <button type="submit" className={styles.btnGhost}>
                    Clear choice
                  </button>
                </form>
              )}
            </header>

            <div className="divide-y divide-stone-100">
              {leg.options.map((o) => {
                const meta = MODE_META[o.mode] ?? { label: o.mode, icon: "•" };
                const isCheapest = o.id === leg.cheapestId;
                const isFastest = o.id === leg.fastestId;
                return (
                  <article
                    key={o.id}
                    className={`grid gap-4 p-5 transition md:grid-cols-[1fr_auto] md:items-center ${o.isSelected ? "bg-emerald-50/50" : "hover:bg-stone-50/60"}`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-lg" aria-hidden>{meta.icon}</span>
                        <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">{meta.label}</span>
                        {o.isUserAdded && <Badge tone="violet">Added by you</Badge>}
                        {isCheapest && <Badge tone="emerald">💰 Cheapest</Badge>}
                        {isFastest && <Badge tone="sky">⚡ Fastest</Badge>}
                        {o.isSelected && <Badge tone="teal">✓ Selected</Badge>}
                      </div>
                      <p className="mt-1.5 font-semibold text-stone-900">{o.title}</p>
                      <p className="mt-1 text-sm text-stone-600">
                        {o.provider && <span>{o.provider} · </span>}
                        {o.departTime && <span>Depart <strong>{o.departTime}</strong></span>}
                        {o.arriveTime && <span> → Arrive <strong>{o.arriveTime}</strong></span>}
                        {o.durationMin ? <span> · {formatDuration(o.durationMin)}</span> : null}
                      </p>
                      {o.notes && <p className="mt-1 text-xs text-stone-500">{o.notes}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 md:flex-col md:items-end">
                      <div className="text-left md:text-right">
                        {o.mode === "included" ? (
                          <p className="text-lg font-bold text-emerald-700">Included</p>
                        ) : (
                          <>
                            <p className="text-lg font-bold text-stone-900">
                              {o.isPriced ? formatUZS(o.perPerson) : "—"}
                              <span className="text-xs font-medium text-stone-500"> / person</span>
                            </p>
                            {o.priceType === "per_car" && o.price ? (
                              <p className="text-xs text-stone-500">{formatUZS(o.price)} per car ÷ {n}</p>
                            ) : o.price ? (
                              <p className="text-xs text-stone-500">per person</p>
                            ) : (
                              <p className="text-xs text-stone-500">price not set</p>
                            )}
                          </>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <form action={selectTransport}>
                          <input type="hidden" name="optionId" value={o.id} />
                          <button
                            type="submit"
                            disabled={o.isSelected}
                            className={o.isSelected ? "rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white" : styles.btn}
                          >
                            {o.isSelected ? "✓ Chosen" : "Choose this"}
                          </button>
                        </form>
                        {o.isUserAdded && (
                          <form action={deleteTransportOption}>
                            <input type="hidden" name="optionId" value={o.id} />
                            <button type="submit" className={styles.btnDanger}>
                              Delete
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
              {leg.options.length === 0 && (
                <div className="p-5">
                  <Empty>No options yet. Add your own below.</Empty>
                </div>
              )}
            </div>

            <div className="grid gap-4 border-t border-stone-100 bg-stone-50/60 p-5 lg:grid-cols-2">
              <details className="group rounded-xl bg-white p-4 ring-1 ring-stone-200">
                <summary className="cursor-pointer select-none text-sm font-semibold text-teal-800">
                  + Add your own train time or taxi price
                </summary>
                <form action={addTransportOption} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input type="hidden" name="legId" value={leg.id} />
                  <div>
                    <label className={styles.label} htmlFor={`mode-${leg.id}`}>Type</label>
                    <select id={`mode-${leg.id}`} name="mode" className={styles.input} defaultValue="train">
                      <option value="train">🚆 Train</option>
                      <option value="shared_taxi">🚐 Shared taxi / minibus</option>
                      <option value="taxi">🚕 Taxi (car)</option>
                      <option value="shuttle">🚌 Shuttle bus</option>
                      <option value="car_hire">🚗 Car + driver</option>
                      <option value="combo">🔀 Train + taxi</option>
                    </select>
                  </div>
                  <div>
                    <label className={styles.label} htmlFor={`title-${leg.id}`}>Name / train number</label>
                    <input id={`title-${leg.id}`} name="title" required placeholder="e.g. Afrosiyob 767Ф" className={styles.input} />
                  </div>
                  <div>
                    <label className={styles.label} htmlFor={`provider-${leg.id}`}>Provider (optional)</label>
                    <input id={`provider-${leg.id}`} name="provider" placeholder="Uzbekistan Railways" className={styles.input} />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={styles.label} htmlFor={`dep-${leg.id}`}>Depart</label>
                      <input id={`dep-${leg.id}`} name="departTime" placeholder="14:58" className={styles.input} />
                    </div>
                    <div>
                      <label className={styles.label} htmlFor={`arr-${leg.id}`}>Arrive</label>
                      <input id={`arr-${leg.id}`} name="arriveTime" placeholder="17:45" className={styles.input} />
                    </div>
                  </div>
                  <div>
                    <label className={styles.label} htmlFor={`dur-${leg.id}`}>Duration (minutes)</label>
                    <input id={`dur-${leg.id}`} name="durationMin" inputMode="numeric" placeholder="165" className={styles.input} />
                  </div>
                  <div>
                    <label className={styles.label} htmlFor={`price-${leg.id}`}>Price (UZS)</label>
                    <input id={`price-${leg.id}`} name="price" inputMode="numeric" placeholder="180000" className={styles.input} />
                  </div>
                  <div>
                    <label className={styles.label} htmlFor={`pt-${leg.id}`}>Price is</label>
                    <select id={`pt-${leg.id}`} name="priceType" className={styles.input} defaultValue="per_person">
                      <option value="per_person">Per person</option>
                      <option value="per_car">Whole car (split {n} ways)</option>
                    </select>
                  </div>
                  <div>
                    <label className={styles.label} htmlFor={`notes-${leg.id}`}>Notes</label>
                    <input id={`notes-${leg.id}`} name="notes" placeholder="Platform, booking link…" className={styles.input} />
                  </div>
                  <div className="sm:col-span-2">
                    <button type="submit" className={styles.btn}>
                      Save option
                    </button>
                  </div>
                </form>
              </details>

              <div className="rounded-xl bg-white p-4 ring-1 ring-stone-200">
                <p className="text-sm font-semibold text-stone-900">Leg notes</p>
                <form action={updateLegNotes} className="mt-3 space-y-3">
                  <input type="hidden" name="legId" value={leg.id} />
                  <textarea
                    name="notes"
                    rows={3}
                    defaultValue={leg.notes ?? ""}
                    className={styles.input}
                    placeholder="Meeting point, luggage notes, driver contact…"
                  />
                  <button type="submit" className={styles.btnSoft}>
                    Save notes
                  </button>
                </form>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="mt-12">
        <SectionTitle>Train timetable (all suggested trains)</SectionTitle>
        <div className={`${styles.card} overflow-x-auto`}>
          <table className="min-w-full divide-y divide-stone-100 text-sm">
            <thead className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="px-4 py-3">Day</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Train</th>
                <th className="px-4 py-3">Depart</th>
                <th className="px-4 py-3">Arrive</th>
                <th className="px-4 py-3 text-right">Fare / person</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {trainOptions.map((t) => (
                <tr key={t.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">{t.day}</td>
                  <td className="px-4 py-3">{t.legLabel}</td>
                  <td className="px-4 py-3 font-medium text-stone-900">{t.title}</td>
                  <td className="px-4 py-3">{t.departTime ?? "—"}</td>
                  <td className="px-4 py-3">{t.arriveTime ?? "—"}</td>
                  <td className="px-4 py-3 text-right">{t.isPriced ? formatUZS(t.perPerson) : "—"}</td>
                  <td className="px-4 py-3">{t.isSelected ? <Badge tone="emerald">Chosen</Badge> : <Badge tone="stone">Option</Badge>}</td>
                </tr>
              ))}
              {trainOptions.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-stone-500">
                    No train options yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
