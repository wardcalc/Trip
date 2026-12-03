import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

// Each day of the trip (Day 1 .. Day 6)
export const tripDays = pgTable("trip_days", {
  id: serial("id").primaryKey(),
  dayNumber: integer("day_number").notNull().unique(),
  title: text("title").notNull(),
  route: text("route").notNull(),
  summary: text("summary").notNull(),
  overnightCity: text("overnight_city"),
  travelDate: text("travel_date"), // YYYY-MM-DD, editable by the user
});

// Cities / areas we explore
export const destinations = pgTable("destinations", {
  id: serial("id").primaryKey(),
  dayNumber: integer("day_number").notNull(),
  name: text("name").notNull(),
  region: text("region").notNull(),
  summary: text("summary").notNull(),
  imageUrl: text("image_url"),
  cheapestTip: text("cheapest_tip"),
  bestTip: text("best_tip"),
  sortOrder: integer("sort_order").notNull().default(0),
});

// Spots to visit inside a destination
export const places = pgTable("places", {
  id: serial("id").primaryKey(),
  destinationId: integer("destination_id")
    .notNull()
    .references(() => destinations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url"),
  entryFee: integer("entry_fee"), // UZS per person. null = unknown (check at gate), 0 = free
  entryNote: text("entry_note"),
  hours: text("hours"),
  timeNeeded: text("time_needed"),
  tip: text("tip"),
  visited: boolean("visited").notNull().default(false),
  isUserAdded: boolean("is_user_added").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

// A movement from one place to another (e.g. Bukhara -> Jizzakh)
export const legs = pgTable("legs", {
  id: serial("id").primaryKey(),
  dayNumber: integer("day_number").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  fromPlace: text("from_place").notNull(),
  toPlace: text("to_place").notNull(),
  notes: text("notes"),
});

// Transport choices for a leg: trains (with timings), taxis, shuttles, etc.
export const transportOptions = pgTable("transport_options", {
  id: serial("id").primaryKey(),
  legId: integer("leg_id")
    .notNull()
    .references(() => legs.id, { onDelete: "cascade" }),
  mode: text("mode").notNull(), // train | shared_taxi | taxi | shuttle | car_hire | combo | included
  title: text("title").notNull(),
  provider: text("provider"),
  departTime: text("depart_time"),
  arriveTime: text("arrive_time"),
  durationMin: integer("duration_min"),
  price: integer("price"), // UZS
  priceType: text("price_type").notNull().default("per_person"), // per_person | per_car
  notes: text("notes"),
  isSelected: boolean("is_selected").notNull().default(false),
  isUserAdded: boolean("is_user_added").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

// Night stays added by the user
export const stays = pgTable("stays", {
  id: serial("id").primaryKey(),
  dayNumber: integer("day_number").notNull(),
  city: text("city").notNull(),
  name: text("name").notNull(),
  costPerNight: integer("cost_per_night"), // UZS, total for the room/apartment
  contact: text("contact"),
  notes: text("notes"),
  booked: boolean("booked").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// The three friends
export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

// Money spent (split equally between all members)
export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  dayNumber: integer("day_number"),
  category: text("category").notNull(), // transport | entry | stay | food | shopping | other
  title: text("title").notNull(),
  amount: integer("amount").notNull(), // UZS
  paidById: integer("paid_by_id").references(() => members.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
