import { pgTable, text, serial, integer, timestamp, boolean, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const szakmesterCategoriesTable = pgTable("szakmester_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCategorySchema = createInsertSchema(szakmesterCategoriesTable).omit({ id: true, createdAt: true });
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof szakmesterCategoriesTable.$inferSelect;

export const szakmesterMastersTable = pgTable("szakmester_masters", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  city: text("city").notNull(),
  county: text("county").notNull(),
  phone: text("phone"),
  email: text("email"),
  description: text("description").notNull(),
  image: text("image"),
  views: integer("views").notNull().default(0),
  packageDays: integer("package_days").notNull().default(60),
  packageStart: text("package_start"),
  packageEnd: text("package_end"),
  zipCode: text("zip_code"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMasterSchema = createInsertSchema(szakmesterMastersTable).omit({ id: true, createdAt: true, views: true });
export type InsertMaster = z.infer<typeof insertMasterSchema>;
export type Master = typeof szakmesterMastersTable.$inferSelect;

export const szakmesterJobsTable = pgTable("szakmester_jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  city: text("city").notNull(),
  county: text("county").notNull(),
  latitude: real("latitude"),
  longitude: real("longitude"),
  startDate: text("start_date").notNull(),
  deadline: text("deadline").notNull(),
  posterName: text("poster_name").notNull(),
  phone: text("phone"),
  email: text("email"),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  isPublic: boolean("is_public").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertJobSchema = createInsertSchema(szakmesterJobsTable).omit({ id: true, createdAt: true, isPublic: true, images: true });
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof szakmesterJobsTable.$inferSelect;

export const szakmesterJobSeekersTable = pgTable("szakmester_job_seekers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  county: text("county").notNull(),
  city: text("city").notNull(),
  birthYear: integer("birth_year").notNull(),
  specialty: text("specialty").notNull(),
  workHistory: text("work_history").notNull(),
  phone: text("phone"),
  email: text("email"),
  isApproved: boolean("is_approved").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertJobSeekerSchema = createInsertSchema(szakmesterJobSeekersTable).omit({ id: true, createdAt: true, isApproved: true });
export type InsertJobSeeker = z.infer<typeof insertJobSeekerSchema>;
export type JobSeeker = typeof szakmesterJobSeekersTable.$inferSelect;

export const szakmesterInsuranceLeadsTable = pgTable("szakmester_insurance_leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  insuranceType: text("insurance_type"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertInsuranceLeadSchema = createInsertSchema(szakmesterInsuranceLeadsTable).omit({ id: true, createdAt: true });
export type InsertInsuranceLead = z.infer<typeof insertInsuranceLeadSchema>;
export type InsuranceLead = typeof szakmesterInsuranceLeadsTable.$inferSelect;
