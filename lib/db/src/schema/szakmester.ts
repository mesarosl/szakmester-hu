import { pgTable, text, serial, integer, timestamp, boolean, real, jsonb, uniqueIndex, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const szakmesterCategoriesTable = pgTable("szakmester_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").notNull(),
  group: text("group").notNull().default("egyeb"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  shortDescription: text("short_description").notNull().default(""),
  longDescription: text("long_description").notNull().default(""),
  metaTitle: text("meta_title").notNull().default(""),
  metaDescription: text("meta_description").notNull().default(""),
  nameHu: text("name_hu").notNull().default(""),
  namePl: text("name_pl").notNull().default(""),
  nameDe: text("name_de").notNull().default(""),
  localizedNames: jsonb("localized_names").notNull().default({}),
  localizations: jsonb("localizations").notNull().default({}),
  expansionKey: text("expansion_key"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("szakmester_categories_expansion_key_unique").on(table.expansionKey),
  index("szakmester_categories_name_idx").on(table.name),
  index("szakmester_categories_name_hu_idx").on(table.nameHu),
  index("szakmester_categories_name_pl_idx").on(table.namePl),
  index("szakmester_categories_name_de_idx").on(table.nameDe),
  index("szakmester_categories_localized_names_gin").using("gin", table.localizedNames),
  index("szakmester_categories_active_sort_idx").on(table.isActive, table.sortOrder, table.id),
]);

// Additive hierarchy: existing category IDs, slugs and the three groups stay intact.
export const szakmesterSubcategoriesTable = pgTable("szakmester_subcategories", {
  id: serial("id").primaryKey(),
  parentId: integer("parent_id").notNull().references(() => szakmesterCategoriesTable.id),
  slug: text("slug").notNull(),
  name: text("name").notNull(),
  shortDescription: text("short_description").notNull().default(""),
  longDescription: text("long_description").notNull().default(""),
  metaTitle: text("meta_title").notNull().default(""),
  metaDescription: text("meta_description").notNull().default(""),
  localizedNames: jsonb("localized_names").notNull().default({}),
  localizations: jsonb("localizations").notNull().default({}),
  expansionKey: text("expansion_key"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
}, (table) => [
  uniqueIndex("szakmester_subcategory_parent_slug").on(table.parentId, table.slug),
  uniqueIndex("szakmester_subcategories_expansion_key_unique").on(table.expansionKey),
  index("szakmester_subcategories_slug_idx").on(table.slug),
  index("szakmester_subcategories_name_idx").on(table.name),
  index("szakmester_subcategories_localized_names_gin").using("gin", table.localizedNames),
  index("szakmester_subcategories_active_sort_idx").on(table.isActive, table.sortOrder, table.id),
]);

export const insertSubcategorySchema = createInsertSchema(szakmesterSubcategoriesTable).omit({ id: true });
export type Subcategory = typeof szakmesterSubcategoriesTable.$inferSelect;

export const insertCategorySchema = createInsertSchema(szakmesterCategoriesTable).omit({ id: true, createdAt: true });
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof szakmesterCategoriesTable.$inferSelect;

export const szakmesterMastersTable = pgTable("szakmester_masters", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  city: text("city").notNull(),
  county: text("county").notNull(),
  countryCode: text("country_code").notNull().default("hu"),           // origin country
  advertiseRegions: jsonb("advertise_regions").$type<{country:string;region?:string}[]>().default([]), // premium cross-border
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
  facebook: text("facebook"),
  instagram: text("instagram"),
  tiktok: text("tiktok"),
  youtube: text("youtube"),
  website: text("website"),
  whatsapp: text("whatsapp"),
  viber: text("viber"),
  likes: integer("likes").notNull().default(0),
  isApproved: boolean("is_approved").notNull().default(true),
  highlightColor: text("highlight_color"),
  dailyViews: integer("daily_views").notNull().default(0),
  dailyViewsDate: text("daily_views_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMasterSchema = createInsertSchema(szakmesterMastersTable).omit({ id: true, createdAt: true, views: true, likes: true });
export type InsertMaster = z.infer<typeof insertMasterSchema>;
export type Master = typeof szakmesterMastersTable.$inferSelect;

export const szakmesterJobsTable = pgTable("szakmester_jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  city: text("city").notNull(),
  county: text("county").notNull(),
  countryCode: text("country_code").notNull().default("hu"),
  zipCode: text("zip_code"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  startDate: text("start_date").notNull(),
  deadline: text("deadline").notNull(),
  posterName: text("poster_name").notNull(),
  phone: text("phone"),
  email: text("email"),
  whatsappPhone: text("whatsapp_phone"),
  viberPhone: text("viber_phone"),
  facebook: text("facebook"),
  instagram: text("instagram"),
  tiktok: text("tiktok"),
  linkedin: text("linkedin"),
  youtube: text("youtube"),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  isPublic: boolean("is_public").notNull().default(false),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
  approvedBy: text("approved_by"),
  rejectedAt: timestamp("rejected_at", { withTimezone: true }),
  rejectionReasons: text("rejection_reasons").array(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
  contactRemovedAt: timestamp("contact_removed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertJobSchema = createInsertSchema(szakmesterJobsTable).omit({
  id: true, createdAt: true, isPublic: true, images: true,
  approvedAt: true, approvedBy: true, rejectedAt: true, rejectionReasons: true, deletedAt: true, contactRemovedAt: true,
});
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Job = typeof szakmesterJobsTable.$inferSelect;

export const szakmesterJobSeekersTable = pgTable("szakmester_job_seekers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  county: text("county").notNull(),
  city: text("city").notNull(),
  countryCode: text("country_code").notNull().default("hu"),
  advertiseRegions: jsonb("advertise_regions").$type<{country:string;region?:string}[]>().default([]),
  birthYear: integer("birth_year").notNull(),
  specialty: text("specialty").notNull(),
  workHistory: text("work_history").notNull(),
  workType: text("work_type").default("full"),
  phone: text("phone"),
  email: text("email"),
  whatsapp: text("whatsapp"),
  viber: text("viber"),
  contactPreference: text("contact_preference").default("phone"),
  bio: text("bio"),
  availableFrom: text("available_from"),
  availableTo: text("available_to"),
  likes: integer("likes").notNull().default(0),
  isApproved: boolean("is_approved").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertJobSeekerSchema = createInsertSchema(szakmesterJobSeekersTable).omit({ id: true, createdAt: true, isApproved: true, likes: true });
export type InsertJobSeeker = z.infer<typeof insertJobSeekerSchema>;
export type JobSeeker = typeof szakmesterJobSeekersTable.$inferSelect;

export const szakmesterTipsTable = pgTable("szakmester_tips", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  category: text("category").notNull(),
  readTime: text("read_time").notNull().default("5 perc"),
  imageUrl: text("image_url"),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTipSchema = createInsertSchema(szakmesterTipsTable).omit({ id: true, createdAt: true });
export type InsertTip = z.infer<typeof insertTipSchema>;
export type Tip = typeof szakmesterTipsTable.$inferSelect;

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

export const szakmesterCategoryPagesTable = pgTable("szakmester_category_pages", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  groupLabel: text("group_label").notNull().default(""),
  shortDescription: text("short_description").notNull().default(""),
  description: text("description").notNull().default(""),
  servicesOffered: text("services_offered").notNull().default(""),
  avgPrice: text("avg_price").notNull().default(""),
  metaTitle: text("meta_title").notNull().default(""),
  metaDescription: text("meta_description").notNull().default(""),
  keywords: text("keywords").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCategoryPageSchema = createInsertSchema(szakmesterCategoryPagesTable).omit({ id: true, updatedAt: true });
export type InsertCategoryPage = z.infer<typeof insertCategoryPageSchema>;
export type CategoryPage = typeof szakmesterCategoryPagesTable.$inferSelect;

export const szakmesterUsersTable = pgTable("szakmester_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("mester"),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  companyName: text("company_name"),
  taxNumber: text("tax_number"),
  bankAccount: text("bank_account"),
  zipCode: text("zip_code"),
  city: text("city"),
  county: text("county"),
  address: text("address"),
  isVerified: boolean("is_verified").notNull().default(false),
  verifyToken: text("verify_token"),
  verifyTokenExpiry: timestamp("verify_token_expiry", { withTimezone: true }),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(szakmesterUsersTable).omit({ id: true, createdAt: true, isVerified: true, verifyToken: true, verifyTokenExpiry: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type SzakmesterUser = typeof szakmesterUsersTable.$inferSelect;

export const szakmesterMasterProfilesTable = pgTable("szakmester_master_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => szakmesterUsersTable.id, { onDelete: "cascade" }),
  displayName: text("display_name"),
  logo: text("logo"),
  categorySlug: text("category_slug"),
  description: text("description"),
  zipCode: text("zip_code"),
  city: text("city"),
  county: text("county"),
  phone: text("phone"),
  whatsapp: text("whatsapp"),
  viber: text("viber"),
  website: text("website"),
  facebook: text("facebook"),
  instagram: text("instagram"),
  tiktok: text("tiktok"),
  youtube: text("youtube"),
  workingHoursWeekday: text("working_hours_weekday"),
  workingHoursWeekend: text("working_hours_weekend"),
  referenceImages: jsonb("reference_images").$type<string[]>().notNull().default([]),
  latitude: real("latitude"),
  longitude: real("longitude"),
  isPublic: boolean("is_public").notNull().default(false),
  isApproved: boolean("is_approved").notNull().default(false),
  likes: integer("likes").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type MasterProfile = typeof szakmesterMasterProfilesTable.$inferSelect;

export const szakmesterWorkerProfilesTable = pgTable("szakmester_worker_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => szakmesterUsersTable.id, { onDelete: "cascade" }),
  displayName: text("display_name"),
  profileImage: text("profile_image"),
  birthYear: integer("birth_year"),
  specialty: text("specialty"),
  workType: text("work_type").default("full"),
  phone: text("phone"),
  whatsapp: text("whatsapp"),
  viber: text("viber"),
  contactPreference: text("contact_preference").default("phone"),
  bio: text("bio"),
  availableFrom: text("available_from"),
  availableTo: text("available_to"),
  isPublic: boolean("is_public").notNull().default(true),
  likes: integer("likes").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type WorkerProfile = typeof szakmesterWorkerProfilesTable.$inferSelect;

export const szakmesterSubscriptionsTable = pgTable("szakmester_subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => szakmesterUsersTable.id, { onDelete: "cascade" }),
  packageDays: integer("package_days").notNull(),
  startDate: timestamp("start_date", { withTimezone: true }).notNull().defaultNow(),
  endDate: timestamp("end_date", { withTimezone: true }).notNull(),
  isPaid: boolean("is_paid").notNull().default(false),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  amountHuf: integer("amount_huf"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Subscription = typeof szakmesterSubscriptionsTable.$inferSelect;

export const szakmesterLikesTable = pgTable("szakmester_likes", {
  id: serial("id").primaryKey(),
  targetType: text("target_type").notNull(),
  targetId: integer("target_id").notNull(),
  ipAddress: text("ip_address").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Like = typeof szakmesterLikesTable.$inferSelect;

export const szakmesterBannersTable = pgTable("szakmester_banners", {
  id: serial("id").primaryKey(),
  type: text("type").notNull().default("leaderboard"),
  placement: text("placement").notNull().default("home"),
  image: text("image").notNull(),
  link: text("link"),
  alt: text("alt"),
  isActive: boolean("is_active").notNull().default(true),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type SzakmesterBanner = typeof szakmesterBannersTable.$inferSelect;

export const szakmesterArticlesTable = pgTable("szakmester_articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  content: text("content").notNull(),
  excerpt: text("excerpt"),
  image: text("image"),
  category: text("category").notNull().default("tipp"),
  isPublished: boolean("is_published").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertArticleSchema = createInsertSchema(szakmesterArticlesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertArticle = z.infer<typeof insertArticleSchema>;
export type Article = typeof szakmesterArticlesTable.$inferSelect;

export const szakmesterSuggestedCategoriesTable = pgTable("szakmester_suggested_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  group: text("group").notNull().default("egyeb"),
  icon: text("icon").notNull().default("📌"),
  suggestedByEmail: text("suggested_by_email"),
  suggestedByName: text("suggested_by_name"),
  status: text("status").notNull().default("pending"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
});

export type SuggestedCategory = typeof szakmesterSuggestedCategoriesTable.$inferSelect;
