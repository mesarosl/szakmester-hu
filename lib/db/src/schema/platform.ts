/**
 * Platform-wide multi-country tables
 * Supports: HU, HR, RS, ME, SI, BA, AT, DE (+ future expansion)
 */
import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

// ── Countries ─────────────────────────────────────────────────────────────────
export const platformCountriesTable = pgTable("platform_countries", {
  id:          serial("id").primaryKey(),
  code:        text("code").notNull().unique(),          // 'hu','hr','rs','me','si','ba','at','de'
  nameLocal:   text("name_local").notNull(),             // 'Hrvatska', 'Srbija', etc.
  nameHu:      text("name_hu").notNull(),                // Magyar neve
  nameEn:      text("name_en").notNull(),                // English name
  flagEmoji:   text("flag_emoji").notNull(),             // '🇭🇷'
  script:      text("script").notNull().default("latin"),// 'latin' | 'cyrillic' | 'both'
  platform:    text("platform").notNull(),               // 'szakmester' | 'fachmeister' | 'mojmajstor'
  urlPath:     text("url_path").notNull(),               // '/hr', '/rs', '/' (hu)
  isActive:    boolean("is_active").notNull().default(false),
  sortOrder:   integer("sort_order").notNull().default(0),
  createdAt:   timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type PlatformCountry = typeof platformCountriesTable.$inferSelect;

// ── Regions (counties / Bundesländer / županije / etc.) ──────────────────────
export const platformRegionsTable = pgTable("platform_regions", {
  id:          serial("id").primaryKey(),
  countryCode: text("country_code").notNull(),           // FK-like ref to platform_countries.code
  code:        text("code").notNull().unique(),           // 'hr-zg', 'at-wien', 'de-by'
  nameLocal:   text("name_local").notNull(),             // Local language name
  nameHu:      text("name_hu"),                          // Hungarian name (optional)
  nameEn:      text("name_en"),                          // English name
  nameDe:      text("name_de"),                          // German name (for AT/DE)
  regionType:  text("region_type").notNull().default("county"), // 'county'|'bundesland'|'canton'|'okrug'
  sortOrder:   integer("sort_order").notNull().default(0),
  isActive:    boolean("is_active").notNull().default(true),
  createdAt:   timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type PlatformRegion = typeof platformRegionsTable.$inferSelect;

// ── Cities ────────────────────────────────────────────────────────────────────
export const platformCitiesTable = pgTable("platform_cities", {
  id:          serial("id").primaryKey(),
  countryCode: text("country_code").notNull(),
  regionCode:  text("region_code").notNull(),            // matches platform_regions.code
  nameLocal:   text("name_local").notNull(),
  nameHu:      text("name_hu"),
  population:  integer("population"),
  isCapital:   boolean("is_capital").notNull().default(false),
  sortOrder:   integer("sort_order").notNull().default(0),
  createdAt:   timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type PlatformCity = typeof platformCitiesTable.$inferSelect;

// ── Cross-border advertise regions (premium feature) ─────────────────────────
// Stored as jsonb array on masters/seekers, but also tracked here for analytics
export const platformAdvertiseRegionsTable = pgTable("platform_advertise_regions", {
  id:           serial("id").primaryKey(),
  entityType:   text("entity_type").notNull(),  // 'master' | 'seeker' | 'job'
  entityId:     integer("entity_id").notNull(),
  countryCode:  text("country_code").notNull(),
  regionCode:   text("region_code"),            // null = entire country
  isPremium:    boolean("is_premium").notNull().default(true),
  createdAt:    timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type PlatformAdvertiseRegion = typeof platformAdvertiseRegionsTable.$inferSelect;

// ── Platform content (cross-site articles, tips, banners) ────────────────────
export const platformContentTable = pgTable("platform_content", {
  id:           serial("id").primaryKey(),
  contentType:  text("content_type").notNull(),  // 'article' | 'tip' | 'banner'
  sourceId:     integer("source_id").notNull(),  // ID from the source table
  sourceSite:   text("source_site").notNull(),   // 'szakmester' | 'fachmeister' | 'mojmajstor'
  targetSite:   text("target_site").notNull(),   // which site to show it on
  status:       text("status").notNull().default("pending"), // 'pending' | 'approved' | 'rejected'
  approvedBy:   text("approved_by"),
  approvedAt:   timestamp("approved_at", { withTimezone: true }),
  rejectedAt:   timestamp("rejected_at", { withTimezone: true }),
  rejectReason: text("reject_reason"),
  createdAt:    timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type PlatformContent = typeof platformContentTable.$inferSelect;
