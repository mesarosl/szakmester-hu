import { pgTable, serial, text, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";

export const palacsinta_recipes = pgTable("palacsinta_recipes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  metaDescription: text("meta_description").notNull().default(""),
  category: text("category").notNull(),
  difficulty: text("difficulty").notNull().default(""),
  time: text("time").notNull().default(""),
  servings: integer("servings").notNull().default(4),
  image: text("image").notNull().default(""),
  hasVideo: boolean("has_video").notNull().default(false),
  keywords: text("keywords").array().notNull().default([]),
  ingredients: text("ingredients").array().default([]),
  steps: text("steps").array().default([]),
});

export const palacsinta_stores = pgTable("palacsinta_stores", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  county: text("county").notNull().default(""),
  city: text("city").notNull().default(""),
  address: text("address").notNull().default(""),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  facebook: text("facebook"),
  instagram: text("instagram"),
  tiktok: text("tiktok"),
  whatsapp: text("whatsapp"),
  viber: text("viber"),
  description: text("description").notNull().default(""),
  rating: text("rating"),
  hours: text("hours"),
  image: text("image"),
});

export const palacsinta_banners = pgTable("palacsinta_banners", {
  id: varchar("id", { length: 64 }).primaryKey(),
  type: text("type").notNull(),
  image: text("image").notNull(),
  link: text("link"),
  alt: text("alt"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const palacsinta_newsletter_subscribers = pgTable("palacsinta_newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  subscribedAt: timestamp("subscribed_at").notNull().defaultNow(),
});

export const palacsinta_advertising_requests = pgTable("palacsinta_advertising_requests", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  contactName: text("contact_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  adType: text("ad_type").notNull(),
  budget: text("budget"),
  message: text("message").notNull(),
  receivedAt: timestamp("received_at").notNull().defaultNow(),
});
