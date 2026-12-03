import { count, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  destinations,
  legs,
  members,
  places,
  transportOptions,
  tripDays,
} from "@/db/schema";
import {
  SEED_DAYS,
  SEED_DESTINATIONS,
  SEED_LEGS,
  SEED_MEMBERS,
} from "@/lib/seed-data";

let seeded = false;

/**
 * Inserts the default trip plan once (when the database is empty).
 * A table lock makes sure concurrent first requests don't insert twice.
 */
export async function ensureSeed() {
  if (seeded) return;

  await db.transaction(async (tx) => {
    await tx.execute(sql`LOCK TABLE trip_days IN SHARE ROW EXCLUSIVE MODE`);

    const [{ value }] = await tx.select({ value: count() }).from(tripDays);
    if (Number(value) > 0) return;

    await tx.insert(tripDays).values(SEED_DAYS);

    await tx.insert(members).values(
      SEED_MEMBERS.map((name, index) => ({ name, sortOrder: index + 1 })),
    );

    for (const [index, destination] of SEED_DESTINATIONS.entries()) {
      const [created] = await tx
        .insert(destinations)
        .values({
          dayNumber: destination.dayNumber,
          name: destination.name,
          region: destination.region,
          summary: destination.summary,
          imageUrl: destination.imageUrl,
          cheapestTip: destination.cheapestTip,
          bestTip: destination.bestTip,
          sortOrder: index + 1,
        })
        .returning({ id: destinations.id });

      if (destination.places.length > 0) {
        await tx.insert(places).values(
          destination.places.map((place, placeIndex) => ({
            ...place,
            destinationId: created.id,
            sortOrder: placeIndex + 1,
          })),
        );
      }
    }

    for (const [index, leg] of SEED_LEGS.entries()) {
      const [createdLeg] = await tx
        .insert(legs)
        .values({
          dayNumber: leg.dayNumber,
          sortOrder: index + 1,
          fromPlace: leg.fromPlace,
          toPlace: leg.toPlace,
          notes: leg.notes,
        })
        .returning({ id: legs.id });

      if (leg.options.length > 0) {
        await tx.insert(transportOptions).values(
          leg.options.map((option, optionIndex) => ({
            ...option,
            legId: createdLeg.id,
            sortOrder: optionIndex + 1,
          })),
        );
      }
    }
  });

  seeded = true;
}
