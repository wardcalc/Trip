import { addExpense, deleteExpense, renameMembers } from "@/app/actions";
import { Badge, Empty, PageHeader, SectionTitle, Stat, formatDate, styles } from "@/components/ui";
import { EXPENSE_CATEGORIES, categoryLabel, formatUZS } from "@/lib/format";
import { buildLegs, computeBalances, getTripData, perPersonCost } from "@/lib/trip";

export const dynamic = "force-dynamic";

const CATEGORY_TONE: Record<string, "sky" | "rose" | "violet" | "amber" | "emerald" | "stone"> = {
  transport: "sky",
  entry: "rose",
  stay: "violet",
  food: "amber",
  shopping: "emerald",
  other: "stone",
};

export default async function ExpensesPage() {
  const data = await getTripData();
  const n = data.memberCount;
  const legs = buildLegs(data);
  const balances = computeBalances(data.members, data.expenses);
  const lastDay = Math.max(...data.days.map((d) => d.dayNumber));

  const transportPerPerson = legs.reduce((sum, l) => sum + (l.selected?.perPerson ?? 0), 0);
  const entryPerPerson = data.places.reduce((sum, p) => sum + (p.entryFee ?? 0), 0);
  const staysPerPerson = data.stays.reduce((sum, s) => sum + perPersonCost(s.costPerNight, "per_car", n), 0);
  const plannedPerPerson = transportPerPerson + entryPerPerson + staysPerPerson;

  const byCategory = EXPENSE_CATEGORIES.map((c) => ({
    ...c,
    total: data.expenses.filter((e) => e.category === c.value).reduce((sum, e) => sum + e.amount, 0),
  })).filter((c) => c.total > 0);

  return (
    <main className={styles.page}>
      <PageHeader
        eyebrow="Money"
        title="Budget & split between 3 friends"
        description="Log what you actually pay (train tickets, taxis, entry tickets, food). Every expense is split equally, and the app shows who owes whom. The planned budget below uses the transport you chose, all listed entry fees and the stays you added."
      />

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Planned per person" value={formatUZS(plannedPerPerson)} tone="sky" hint="Transport + entry + stays" />
        <Stat label="Logged spending" value={formatUZS(balances.total)} tone="emerald" hint={`${data.expenses.length} expense(s)`} />
        <Stat label="Each friend's share" value={formatUZS(balances.share)} tone="violet" hint={`Logged total ÷ ${n}`} />
        <Stat label="Transport planned" value={formatUZS(transportPerPerson)} tone="amber" hint="Selected options, per person" />
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Planned budget */}
        <section className={`${styles.card} p-6`}>
          <SectionTitle>Planned budget / person</SectionTitle>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-stone-600">Transport (chosen)</dt>
              <dd className="font-semibold">{formatUZS(transportPerPerson)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone-600">Entry fees (all listed spots)</dt>
              <dd className="font-semibold">{formatUZS(entryPerPerson)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone-600">Night stays (your entries)</dt>
              <dd className="font-semibold">{formatUZS(staysPerPerson)}</dd>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-3 text-base">
              <dt className="font-bold">Total / person</dt>
              <dd className="font-bold text-teal-800">{formatUZS(plannedPerPerson)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-stone-500">
            Food, shopping and local rides are not in the plan. Log them below as you go.
          </p>
          {byCategory.length > 0 && (
            <div className="mt-5 space-y-2 border-t border-stone-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Logged by category</p>
              {byCategory.map((c) => (
                <div key={c.value} className="flex justify-between text-sm">
                  <span className="text-stone-700">{c.label}</span>
                  <span className="font-semibold">{formatUZS(c.total)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Balances */}
        <section className={`${styles.card} p-6 lg:col-span-2`}>
          <SectionTitle>Who paid & who owes</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-3">
            {balances.rows.map((row) => (
              <div key={row.id} className="rounded-xl bg-stone-50 p-4 ring-1 ring-stone-200">
                <p className="font-semibold text-stone-900">{row.name}</p>
                <p className="mt-1 text-xs text-stone-600">Paid {formatUZS(row.paid)}</p>
                <p className="text-xs text-stone-600">Share {formatUZS(row.share)}</p>
                <p className={`mt-2 text-sm font-bold ${row.net >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                  {row.net >= 0 ? `+${formatUZS(row.net)}` : `−${formatUZS(-row.net)}`}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Settle up</p>
            {balances.settlements.length === 0 ? (
              <p className="mt-2 text-sm text-stone-600">
                {balances.total === 0 ? "Nothing logged yet." : "Everyone is square. Nothing to settle."}
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {balances.settlements.map((s, i) => (
                  <li key={i} className="flex items-center justify-between rounded-xl bg-amber-50 px-4 py-3 text-sm ring-1 ring-amber-200">
                    <span>
                      <strong>{s.from}</strong> pays <strong>{s.to}</strong>
                    </span>
                    <span className="font-bold text-amber-900">{formatUZS(s.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {/* Add expense */}
        <section className={`${styles.card} p-6 lg:col-span-1`}>
          <SectionTitle>Add an expense</SectionTitle>
          <form action={addExpense} className="space-y-3">
            <div>
              <label className={styles.label} htmlFor="e-title">What was it?</label>
              <input id="e-title" name="title" required placeholder="Afrosiyob tickets to Samarkand" className={styles.input} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={styles.label} htmlFor="e-amount">Amount (UZS)</label>
                <input id="e-amount" name="amount" required inputMode="numeric" placeholder="600000" className={styles.input} />
              </div>
              <div>
                <label className={styles.label} htmlFor="e-day">Day</label>
                <select id="e-day" name="dayNumber" className={styles.input} defaultValue="">
                  <option value="">—</option>
                  {data.days.map((d) => (
                    <option key={d.id} value={d.dayNumber}>
                      Day {d.dayNumber}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className={styles.label} htmlFor="e-cat">Category</label>
              <select id="e-cat" name="category" className={styles.input} defaultValue="transport">
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={styles.label} htmlFor="e-paid">Paid by</label>
              <select id="e-paid" name="paidById" className={styles.input} defaultValue="">
                <option value="">Not yet / unknown</option>
                {data.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className={styles.btn + " w-full"}>
              Save expense
            </button>
            <p className="text-xs text-stone-500">The amount is split equally between all {n} friends.</p>
          </form>

          <div className="mt-8 border-t border-stone-100 pt-6">
            <SectionTitle>Friends' names</SectionTitle>
            <form action={renameMembers} className="space-y-2">
              {data.members.map((m) => (
                <div key={m.id}>
                  <label className="sr-only" htmlFor={`m-${m.id}`}>
                    Name for member {m.id}
                  </label>
                  <input id={`m-${m.id}`} name={`member_${m.id}`} defaultValue={m.name} className={styles.input} />
                </div>
              ))}
              <button type="submit" className={styles.btnSoft}>
                Save names
              </button>
            </form>
          </div>
        </section>

        {/* Expense list */}
        <section className={`${styles.card} overflow-x-auto p-0 lg:col-span-2`}>
          <div className="p-6 pb-0">
            <SectionTitle>Expense log</SectionTitle>
          </div>
          {data.expenses.length === 0 ? (
            <div className="p-6">
              <Empty>No expenses yet. Add your first train ticket or taxi.</Empty>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-stone-100 text-sm">
              <thead className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-4 py-3">Expense</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Day</th>
                  <th className="px-4 py-3">Paid by</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Each</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {data.expenses.map((e) => {
                  const payer = data.members.find((m) => m.id === e.paidById);
                  return (
                    <tr key={e.id} className="hover:bg-stone-50/70">
                      <td className="px-4 py-3 font-medium text-stone-900">{e.title}</td>
                      <td className="px-4 py-3">
                        <Badge tone={CATEGORY_TONE[e.category] ?? "stone"}>{categoryLabel(e.category)}</Badge>
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {e.dayNumber ? `Day ${e.dayNumber}` : "—"}
                        {e.dayNumber && e.dayNumber <= lastDay ? (
                          <span className="block text-xs text-stone-400">
                            {formatDate(data.days.find((d) => d.dayNumber === e.dayNumber)?.travelDate)}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-stone-600">{payer?.name ?? "—"}</td>
                      <td className="px-4 py-3 text-right font-semibold">{formatUZS(e.amount)}</td>
                      <td className="px-4 py-3 text-right text-stone-600">{formatUZS(e.amount / n)}</td>
                      <td className="px-4 py-3 text-right">
                        <form action={deleteExpense}>
                          <input type="hidden" name="expenseId" value={e.id} />
                          <button type="submit" className={styles.btnDanger}>
                            Delete
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </main>
  );
}
