import {
  pgTable,
  serial,
  integer,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const tiersTable = pgTable("tiers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  priceNgn: integer("price_ngn").notNull(),
  periodMonths: integer("period_months").notNull().default(12),
  description: text("description").notNull(),
  features: text("features").array().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const membershipsTable = pgTable("memberships", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id),
  tierId: integer("tier_id")
    .notNull()
    .references(() => tiersTable.id),
  membershipId: text("membership_id").notNull().unique(), // GTH-YYYY-NNNNN
  status: text("status").notNull().default("active"), // pending | active | suspended | expired
  startedAt: timestamp("started_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  renewsAt: timestamp("renews_at", { withTimezone: true }).notNull(),
});

export const paymentsTable = pgTable("payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id),
  amountNgn: integer("amount_ngn").notNull(),
  description: text("description").notNull(),
  reference: text("reference").notNull(),
  status: text("status").notNull().default("success"), // success | failed | refunded
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id),
  date: text("date").notNull(), // YYYY-MM-DD
  slot: text("slot").notNull(), // morning | afternoon | full_day
  space: text("space").notNull(), // hot_desk | meeting_room | private_office
  status: text("status").notNull().default("booked"), // booked | checked_in | cancelled
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Tier = typeof tiersTable.$inferSelect;
export type Membership = typeof membershipsTable.$inferSelect;
export type Payment = typeof paymentsTable.$inferSelect;
export type Booking = typeof bookingsTable.$inferSelect;
