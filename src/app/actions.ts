"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  expenses,
  legs,
  members,
  places,
  stays,
  transportOptions,
  tripDays,
} from "@/db/schema";

const VALID_MODES = ["train", "shared_taxi", "taxi", "shuttle", "car_hire", "combo", "included"];
const VALID_PRICE_TYPES = ["per_person", "per_car"];
const VALID_CATEGORIES = ["transport", "entry", "stay", "food", "shopping", "other"];

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function optionalText(formData: FormData, key: string): string | null {
  const value = text(formData, key);
  return value.length > 0 ? value : null;
}

function int(formData: FormData, key: string): number | null {
  const raw = text(formData, key).replace(/[\s,_]/g, "");
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? Math.round(value) : null;
}

function requiredInt(formData: FormData, key: string): number {
  const value = int(formData, key);
  if (value === null) throw new Error(`Missing number: ${key}`);
  return value;
}

function refreshAll() {
  revalidatePath("/", "layout");
}

// ---------- Trip days ----------

export async function updateTravelDate(formData: FormData) {
  const dayNumber = requiredInt(formData, "dayNumber");
  const date = text(formData, "date");
  await db
    .update(tripDays)
    .set({ travelDate: date || null })
    .where(eq(tripDays.dayNumber, dayNumber));
  refreshAll();
}

// ---------- Transport ----------

export async function selectTransport(formData: FormData) {
  const optionId = requiredInt(formData, "optionId");
  const [option] = await db
    .select({ legId: transportOptions.legId })
    .from(transportOptions)
    .where(eq(transportOptions.id, optionId));
  if (!option) return;

  await db.transaction(async (tx) => {
    await tx
      .update(transportOptions)
      .set({ isSelected: false })
      .where(eq(transportOptions.legId, option.legId));
    await tx
      .update(transportOptions)
      .set({ isSelected: true })
      .where(eq(transportOptions.id, optionId));
  });
  refreshAll();
}

export async function clearTransport(formData: FormData) {
  const legId = requiredInt(formData, "legId");
  await db
    .update(transportOptions)
    .set({ isSelected: false })
    .where(eq(transportOptions.legId, legId));
  refreshAll();
}

export async function addTransportOption(formData: FormData) {
  const legId = requiredInt(formData, "legId");
  const mode = text(formData, "mode");
  const title = text(formData, "title");
  if (!VALID_MODES.includes(mode) || !title) return;

  const priceType = VALID_PRICE_TYPES.includes(text(formData, "priceType"))
    ? text(formData, "priceType")
    : "per_person";

  await db.insert(transportOptions).values({
    legId,
    mode,
    title,
    provider: optionalText(formData, "provider"),
    departTime: optionalText(formData, "departTime"),
    arriveTime: optionalText(formData, "arriveTime"),
    durationMin: int(formData, "durationMin"),
    price: int(formData, "price"),
    priceType,
    notes: optionalText(formData, "notes"),
    isUserAdded: true,
    sortOrder: 100,
  });
  refreshAll();
}

export async function deleteTransportOption(formData: FormData) {
  const id = requiredInt(formData, "optionId");
  await db
    .delete(transportOptions)
    .where(eq(transportOptions.id, id));
  refreshAll();
}

export async function updateLegNotes(formData: FormData) {
  const legId = requiredInt(formData, "legId");
  await db.update(legs).set({ notes: optionalText(formData, "notes") }).where(eq(legs.id, legId));
  refreshAll();
}

// ---------- Places ----------

export async function togglePlaceVisited(formData: FormData) {
  const id = requiredInt(formData, "placeId");
  const [place] = await db
    .select({ visited: places.visited })
    .from(places)
    .where(eq(places.id, id));
  if (!place) return;
  await db.update(places).set({ visited: !place.visited }).where(eq(places.id, id));
  refreshAll();
}

export async function addPlace(formData: FormData) {
  const destinationId = requiredInt(formData, "destinationId");
  const name = text(formData, "name");
  const description = text(formData, "description") || "Added by you.";
  if (!name) return;

  const feeRaw = text(formData, "entryFee");
  const entryFee = feeRaw === "" ? null : int(formData, "entryFee");

  await db.insert(places).values({
    destinationId,
    name,
    description,
    entryFee,
    entryNote: optionalText(formData, "entryNote"),
    hours: optionalText(formData, "hours"),
    timeNeeded: optionalText(formData, "timeNeeded"),
    tip: optionalText(formData, "tip"),
    imageUrl: optionalText(formData, "imageUrl"),
    isUserAdded: true,
    sortOrder: 100,
  });
  refreshAll();
}

export async function deletePlace(formData: FormData) {
  const id = requiredInt(formData, "placeId");
  await db
    .delete(places)
    .where(eq(places.id, id));
  refreshAll();
}

// ---------- Stays ----------

export async function addStay(formData: FormData) {
  const dayNumber = requiredInt(formData, "dayNumber");
  const city = text(formData, "city");
  const name = text(formData, "name");
  if (!city || !name) return;

  await db.insert(stays).values({
    dayNumber,
    city,
    name,
    costPerNight: int(formData, "costPerNight"),
    contact: optionalText(formData, "contact"),
    notes: optionalText(formData, "notes"),
  });
  refreshAll();
}

export async function toggleStayBooked(formData: FormData) {
  const id = requiredInt(formData, "stayId");
  const [stay] = await db
    .select({ booked: stays.booked })
    .from(stays)
    .where(eq(stays.id, id));
  if (!stay) return;
  await db.update(stays).set({ booked: !stay.booked }).where(eq(stays.id, id));
  refreshAll();
}

export async function deleteStay(formData: FormData) {
  const id = requiredInt(formData, "stayId");
  await db.delete(stays).where(eq(stays.id, id));
  refreshAll();
}

// ---------- Expenses & members ----------

export async function addExpense(formData: FormData) {
  const title = text(formData, "title");
  const amount = int(formData, "amount");
  if (!title || amount === null || amount <= 0) return;

  const category = VALID_CATEGORIES.includes(text(formData, "category"))
    ? text(formData, "category")
    : "other";
  const dayRaw = text(formData, "dayNumber");
  const paidRaw = text(formData, "paidById");

  await db.insert(expenses).values({
    title,
    amount,
    category,
    dayNumber: dayRaw ? Number(dayRaw) : null,
    paidById: paidRaw ? Number(paidRaw) : null,
  });
  refreshAll();
}

export async function deleteExpense(formData: FormData) {
  const id = requiredInt(formData, "expenseId");
  await db.delete(expenses).where(eq(expenses.id, id));
  refreshAll();
}

export async function renameMembers(formData: FormData) {
  const rows = await db.select({ id: members.id }).from(members);
  for (const row of rows) {
    const name = text(formData, `member_${row.id}`);
    if (name) {
      await db.update(members).set({ name }).where(eq(members.id, row.id));
    }
  }
  refreshAll();
}
