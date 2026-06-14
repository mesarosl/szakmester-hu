import { pgTable, serial, text, integer, boolean, timestamp, varchar, doublePrecision, check } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const fagyi_recipes = pgTable("fagyi_recipes", {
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

export const fagyi_stores = pgTable("fagyi_stores", {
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
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
});

export const fagyi_banners = pgTable("fagyi_banners", {
  id: varchar("id", { length: 64 }).primaryKey(),
  type: text("type").notNull(),
  image: text("image").notNull(),
  link: text("link"),
  alt: text("alt"),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at"),
});

export const fagyi_newsletter_subscribers = pgTable("fagyi_newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  subscribedAt: timestamp("subscribed_at").notNull().defaultNow(),
});

export const fagyi_recipe_ratings = pgTable(
  "fagyi_recipe_ratings",
  {
    id: serial("id").primaryKey(),
    recipeId: integer("recipe_id").notNull().references(() => fagyi_recipes.id, { onDelete: "cascade" }),
    stars: integer("stars").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [check("stars_range", sql`${t.stars} >= 1 AND ${t.stars} <= 5`)]
);
