import { addStay, deleteStay, toggleStayBooked } from "@/app/actions";
import { Badge, Empty, PageHeader, Stat, formatDate, styles } from "@/components/ui";
import { formatUZS } from "@/lib/format";
import { getTripData, perPersonCost } from "@/lib/trip";

export const dynamic = "force-dynamic";

const NIGHT_TIPS: Record<string, string> = {
  Jizzakh:
    "Jizzakh hotels are simple and cheap. Staying near the Central Bazaar makes the morning samsa and the early shared taxis easy.",
  Tashkent:
    "Stay near a metro station (Chorsu, Alisher Navoi or Kosmonavtlar) for cheap rides. Yandex Go is handy after dark.",
  Samarkand:
    "Stay in the old town (near Registan) so you can walk to the monuments. Places further out are cheaper but need taxis.",
};

export default async function StaysPage() {
  const data = await getTripData();
  const n = data.memberCount;
  const lastDay = Math.max(...data.days.map((d) => d.dayNumber));
  const nights = data.days.filter((d) => d.dayNumber < lastDay);

  const totalRoom = data.stays.reduce((sum, s) => sum + (s.costPerNight ?? 0), 0);
  const perPerson = data.stays.reduce((sum, s) => sum + perPersonCost(s.costPerNight, "per_car", n), 0);
  const booked = data.stays.filter((s) => s.booked).length;

  return (
    <main className={styles.page}>
      <PageHeader
        eyebrow="Accommodation"
        title="Night stays"
        description="You book the nights yourself. Add each hotel, guesthouse or apartment here with its price per night (for the whole room), so the budget and per-person split update automatically."
      />

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Nights in the plan" value={nights.length} tone="sky" hint={`${nights.map((n) => n.overnightCity).join(" · ")}`} />
        <Stat label="Stays added" value={data.stays.length} tone="violet" hint={`${booked} marked as booked`} />
        <Stat label="Room total (all nights)" value={formatUZS(totalRoom)} tone="amber" hint="Total price you enter" />
        <Stat label="Stays per person" value={formatUZS(perPerson)} tone="emerald" hint={`Room total ÷ ${n} friends`} />
      </section>

      <div className="mt-8 space-y-6">
        {nights.map((night) => {
          const nightStays = data.stays.filter((s) => s.dayNumber === night.dayNumber);
          const tip = NIGHT_TIPS[night.overnightCity ?? ""];
          return (
            <section key={night.id} id={`night-${night.dayNumber}`} className={`${styles.card} scroll-mt-24 overflow-hidden`}>
              <header className="flex flex-col gap-2 border-b border-stone-100 bg-gradient-to-r from-sky-50 to-white p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="sky">Night {night.dayNumber}</Badge>
                    <Badge tone="stone">Day {night.dayNumber} · {formatDate(night.travelDate)}</Badge>
                  </div>
                  <h2 className="mt-2 text-xl font-bold text-stone-900">{night.overnightCity}</h2>
                  {tip && <p className="mt-1 max-w-2xl text-sm text-stone-600">💡 {tip}</p>}
                </div>
                <Badge tone={nightStays.length ? "emerald" : "amber"}>
                  {nightStays.length ? `${nightStays.length} stay(s) added` : "No stay yet"}
                </Badge>
              </header>

              <div className="grid gap-6 p-6 lg:grid-cols-3">
                <div className="space-y-3 lg:col-span-2">
                  {nightStays.length === 0 && <Empty>Add the place you are sleeping at for this night.</Empty>}
                  {nightStays.map((s) => (
                    <div key={s.id} className="flex flex-col gap-3 rounded-xl bg-stone-50 p-4 ring-1 ring-stone-200 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="font-semibold text-stone-900">
                          {s.name} {s.booked && <span className="ml-1 text-xs text-emerald-700">✓ booked</span>}
                        </p>
                        <p className="mt-1 text-xs text-stone-600">
                          {s.costPerNight !== null
                            ? `${formatUZS(s.costPerNight)} room / night · ${formatUZS(perPersonCost(s.costPerNight, "per_car", n))} each`
                            : "Price not entered"}
                          {s.contact ? ` · ${s.contact}` : ""}
                        </p>
                        {s.notes && <p className="mt-1 text-xs text-stone-500">{s.notes}</p>}
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <form action={toggleStayBooked}>
                          <input type="hidden" name="stayId" value={s.id} />
                          <button type="submit" className={styles.btnSoft}>
                            {s.booked ? "Unmark booked" : "Mark booked"}
                          </button>
                        </form>
                        <form action={deleteStay}>
                          <input type="hidden" name="stayId" value={s.id} />
                          <button type="submit" className={styles.btnDanger}>
                            Delete
                          </button>
                        </form>
                      </div>
                    </div>
                  ))}
                </div>

                <form action={addStay} className="space-y-3 rounded-xl bg-white p-4 ring-1 ring-stone-200">
                  <p className="text-sm font-semibold text-stone-900">Add stay for night {night.dayNumber}</p>
                  <input type="hidden" name="dayNumber" value={night.dayNumber} />
                  <input type="hidden" name="city" value={night.overnightCity ?? ""} />
                  <div>
                    <label className={styles.label} htmlFor={`name-${night.dayNumber}`}>Hotel / guesthouse</label>
                    <input id={`name-${night.dayNumber}`} name="name" required placeholder="Name of the place" className={styles.input} />
                  </div>
                  <div>
                    <label className={styles.label} htmlFor={`cost-${night.dayNumber}`}>Room price per night (UZS)</label>
                    <input id={`cost-${night.dayNumber}`} name="costPerNight" inputMode="numeric" placeholder="e.g. 600000" className={styles.input} />
                  </div>
                  <div>
                    <label className={styles.label} htmlFor={`contact-${night.dayNumber}`}>Contact / booking link</label>
                    <input id={`contact-${night.dayNumber}`} name="contact" placeholder="+998… or link" className={styles.input} />
                  </div>
                  <div>
                    <label className={styles.label} htmlFor={`notes-${night.dayNumber}`}>Notes</label>
                    <input id={`notes-${night.dayNumber}`} name="notes" placeholder="Breakfast included, check-in 14:00…" className={styles.input} />
                  </div>
                  <button type="submit" className={styles.btn + " w-full"}>
                    Save stay
                  </button>
                </form>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
