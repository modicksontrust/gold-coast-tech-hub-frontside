import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  date,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

// Applicant status lifecycle per the Summit brief
export const APPLICANT_STATUSES = [
  "pending_review",
  "approved",
  "active",
  "completed",
  "dismissed",
  "rejected",
] as const;
export type ApplicantStatus = (typeof APPLICANT_STATUSES)[number];

export const COHORT_STATUSES = [
  "draft",
  "open",
  "in_progress",
  "completed",
  "archived",
] as const;

export const cohortsTable = pgTable("summit_cohorts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  state: text("state").notNull(),
  startDate: date("start_date", { mode: "string" }),
  endDate: date("end_date", { mode: "string" }),
  status: text("status").notNull().default("draft"), // COHORT_STATUSES
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const sponsorBatchesTable = pgTable("summit_sponsor_batches", {
  id: serial("id").primaryKey(),
  sponsorName: text("sponsor_name").notNull(),
  codeCount: integer("code_count").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const sponsorCodesTable = pgTable("summit_sponsor_codes", {
  id: serial("id").primaryKey(),
  batchId: integer("batch_id")
    .notNull()
    .references(() => sponsorBatchesTable.id),
  code: text("code").notNull().unique(),
  redeemedByApplicantId: integer("redeemed_by_applicant_id"),
  redeemedAt: timestamp("redeemed_at", { withTimezone: true }),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const applicantsTable = pgTable("summit_applicants", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id),
  cohortId: integer("cohort_id").references(() => cohortsTable.id),
  // Personal details
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull().unique(),
  state: text("state").notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  educationLevel: text("education_level").notNull(),
  techExposure: text("tech_exposure").notNull(),
  portraitPath: text("portrait_path").notNull(),
  bio: text("bio").notNull(),
  cvPath: text("cv_path").notNull(),
  areaOfInterest: text("area_of_interest").notNull(),
  // Bank details
  bankName: text("bank_name").notNull(),
  bankAccountName: text("bank_account_name").notNull(),
  bankAccountNumber: text("bank_account_number").notNull(),
  // Medical
  medicalCondition: text("medical_condition").notNull().default("None"),
  allergies: text("allergies").notNull().default("None"),
  // Sponsorship
  sponsorshipType: text("sponsorship_type").notNull(), // sponsored | self_sponsored
  sponsorCodeId: integer("sponsor_code_id").references(
    () => sponsorCodesTable.id,
  ),
  howDidYouHear: text("how_did_you_hear"),
  acceptedTermsAt: timestamp("accepted_terms_at", {
    withTimezone: true,
  }).notNull(),
  status: text("status").notNull().default("pending_review"), // APPLICANT_STATUSES
  reviewNote: text("review_note"),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const emergencyContactsTable = pgTable("summit_emergency_contacts", {
  id: serial("id").primaryKey(),
  applicantId: integer("applicant_id")
    .notNull()
    .references(() => applicantsTable.id),
  name: text("name").notNull(),
  relationship: text("relationship").notNull(),
  phone: text("phone").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// Stubbed notifications log (no provider connected yet)
export const summitNotificationsTable = pgTable("summit_notifications", {
  id: serial("id").primaryKey(),
  applicantId: integer("applicant_id")
    .notNull()
    .references(() => applicantsTable.id),
  channel: text("channel").notNull(), // email | sms
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull().default("stubbed"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const insertApplicantSchema = createInsertSchema(applicantsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertApplicant = z.infer<typeof insertApplicantSchema>;
export type Applicant = typeof applicantsTable.$inferSelect;
export type EmergencyContact = typeof emergencyContactsTable.$inferSelect;
export type Cohort = typeof cohortsTable.$inferSelect;
export type SponsorBatch = typeof sponsorBatchesTable.$inferSelect;
export type SponsorCode = typeof sponsorCodesTable.$inferSelect;
