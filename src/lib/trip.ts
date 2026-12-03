import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import {
  destinations,
  expenses,
  legs,
  members,
  places,
  stays,
  transportOptions,
  tripDays,
} from "@/db/schema";
import { ensureSeed } from "@/lib/seed";

export async function getTripData() {
  await ensureSeed();

  const [days, dests, placeRows, legRows, optionRows, stayRows, memberRows, expenseRows] =
    await Promise.all([
      db.select().from(tripDays).orderBy(asc(tripDays.dayNumber)),
      db
        .select()
        .from(destinations)
        .orderBy(asc(destinations.dayNumber), asc(destinations.sortOrder), asc(destinations.id)),
      db.select().from(places).orderBy(asc(places.sortOrder), asc(places.id)),
      db.select().from(legs).orderBy(asc(legs.dayNumber), asc(legs.sortOrder), asc(legs.id)),
      db
        .select()
        .from(transportOptions)
        .orderBy(asc(transportOptions.sortOrder), asc(transportOptions.id)),
      db.select().from(stays).orderBy(asc(stays.dayNumber), asc(stays.id)),
      db.select().from(members).orderBy(asc(members.sortOrder), asc(members.id)),
      db.select().from(expenses).orderBy(desc(expenses.createdAt), desc(expenses.id)),
    ]);

  return {
    days: days,
    destinations: dests,
    places: placeRows,
    legs: legRows,
    options: optionRows,
    stays: stayRows,
    members: memberRows,
    expenses: expenseRows,
    memberCount: Math.max(memberRows.length, 1),
  };
}

export type TripData = Awaited<ReturnType<typeof getTripData>>;

/** Cost per person for an option. Per-car prices are split between the members. */
export function perPersonCost(
  price: number | null | undefined,
  priceType: string,
  memberCount: number,
): number {
  if (price === null || price === undefined) return 0;
  if (priceType === "per_car") return Math.round(price / Math.max(memberCount, 1));
  return price;
}

/** Attaches options to each leg and tags the cheapest and fastest choice. */
export function buildLegs(data: TripData) {
  const n = data.memberCount;

  return data.legs.map((leg) => {
    const options = data.options
      .filter((o) => o.legId === leg.id)
      .map((o) => ({
        ...o,
        perPerson: perPersonCost(o.price, o.priceType, n),
        isPriced: o.mode !== "included" && o.price !== null && o.price > 0,
      }))
      .sort((a, b) => {
        // included options last, then by price per person, then by sort order
        if (a.mode === "included" && b.mode !== "included") return 1;
        if (b.mode === "included" && a.mode !== "included") return -1;
        if (a.perPerson !== b.perPerson) return a.perPerson - b.perPerson;
        return a.sortOrder - b.sortOrder;
      });

    const priced = options.filter((o) => o.isPriced);
    const cheapest = priced.length
      ? priced.reduce((best, o) => (o.perPerson < best.perPerson ? o : best))
      : null;

    const timed = options.filter((o) => o.mode !== "included" && o.durationMin !== null);
    const fastest = timed.length
      ? timed.reduce((best, o) => ((o.durationMin ?? 0) < (best.durationMin ?? 0) ? o : best))
      : null;

    const selected = options.find((o) => o.isSelected) ?? null;

    return {
      ...leg,
      options,
      cheapestId: cheapest?.id ?? null,
      fastestId: fastest?.id ?? null,
      selected,
    };
  });
}

export type LegWithOptions = ReturnType<typeof buildLegs>[number];

/** Who paid what, and the minimum number of payments to settle up. */
export function computeBalances(
  memberRows: { id: number; name: string }[],
  expenseRows: { amount: number; paidById: number | null }[],
) {
  const n = Math.max(memberRows.length, 1);
  const total = expenseRows.reduce((sum, e) => sum + e.amount, 0);
  const share = total / n;

  const rows = memberRows.map((m) => {
    const paid = expenseRows
      .filter((e) => e.paidById === m.id)
      .reduce((sum, e) => sum + e.amount, 0);
    return { id: m.id, name: m.name, paid, share, net: paid - share };
  });

  const debtors = rows
    .filter((r) => r.net < -0.5)
    .map((r) => ({ name: r.name, amount: -r.net }));
  const creditors = rows
    .filter((r) => r.net > 0.5)
    .map((r) => ({ name: r.name, amount: r.net }));

  const settlements: { from: string; to: string; amount: number }[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);
    settlements.push({
      from: debtors[i].name,
      to: creditors[j].name,
      amount: Math.round(amount),
    });
    debtors[i].amount -= amount;
    creditors[j].amount -= amount;
    if (debtors[i].amount < 0.5) i++;
    if (creditors[j].amount < 0.5) j++;
  }

  return { total, share, rows, settlements };
}
