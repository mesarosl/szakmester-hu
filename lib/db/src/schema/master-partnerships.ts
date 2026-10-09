import { sql } from "drizzle-orm";
import {
  pgTable, pgEnum, serial, integer, varchar, text, boolean, timestamp,
  index, uniqueIndex, check,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { platformCountriesTable } from "./platform";
import { szakmesterMasterProfilesTable } from "./szakmester";

export const masterPartnershipStatus = pgEnum("master_partnership_status", [
  "pending", "accepted", "declined",
]);

// Numeric global references without changing opaque IDs or sessions on country hosts.
export const masterPartnershipMembersTable = pgTable("master_partnership_members", {
  id: serial("id").primaryKey(),
  countryCode: text("country_code").notNull()
    .references(() => platformCountriesTable.code, { onDelete: "restrict" }),
  issuerHost: varchar("issuer_host", { length: 255 }).notNull(),
  sourceAccountId: varchar("source_account_id", { length: 128 }).notNull(),
  masterProfileId: integer("master_profile_id")
    .references(() => szakmesterMasterProfilesTable.id, { onDelete: "set null" }),
  displayName: varchar("display_name", { length: 255 }).notNull(),
  logoUrl: text("logo_url"),
  isApproved: boolean("is_approved").notNull().default(false),
  isPublic: boolean("is_public").notNull().default(false),
  adExpiresAt: timestamp("ad_expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("master_partnership_members_namespace_unique")
    .on(t.countryCode, t.issuerHost, t.sourceAccountId),
  index("master_partnership_members_country_idx").on(t.countryCode),
  check("master_partnership_members_country_check", sql`${t.countryCode} ~ '^[a-z]{2}$'`),
  check("master_partnership_members_host_check",
    sql`${t.issuerHost} ~ '^[a-z0-9]+([.-][a-z0-9]+)*[.][a-z]{2,}$'`),
  check("master_partnership_members_source_check", sql`length(btrim(${t.sourceAccountId})) > 0`),
  check("master_partnership_members_name_check", sql`length(btrim(${t.displayName})) > 0`),
]);

export const masterPartnershipsTable = pgTable("master_partnerships", {
  id: serial("id").primaryKey(),
  inviterId: integer("inviter_id").notNull()
    .references(() => masterPartnershipMembersTable.id, { onDelete: "cascade" }),
  inviteeId: integer("invitee_id")
    .references(() => masterPartnershipMembersTable.id, { onDelete: "cascade" }),
  inviteContact: varchar("invite_contact", { length: 255 }).notNull(),
  status: masterPartnershipStatus("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }),
}, (t) => [
  index("master_partnerships_incoming_idx").on(t.inviteeId, t.status),
  index("master_partnerships_outgoing_idx").on(t.inviterId, t.status),
  check("master_partnerships_no_self_check", sql`${t.inviteeId} IS NULL OR ${t.inviterId} <> ${t.inviteeId}`),
  check("master_partnerships_contact_check", sql`length(btrim(${t.inviteContact})) BETWEEN 1 AND 255`),
  check("master_partnerships_acceptance_check",
    sql`(${t.status} = 'accepted' AND ${t.inviteeId} IS NOT NULL AND ${t.acceptedAt} IS NOT NULL)
      OR (${t.status} <> 'accepted' AND ${t.acceptedAt} IS NULL)`),
  uniqueIndex("master_partnerships_pending_contact_unique")
    .on(t.inviterId, sql`lower(btrim(${t.inviteContact}))`)
    .where(sql`${t.status} = 'pending'`),
  uniqueIndex("master_partnerships_active_pair_unique")
    .on(sql`least(${t.inviterId}, ${t.inviteeId})`, sql`greatest(${t.inviterId}, ${t.inviteeId})`)
    .where(sql`${t.inviteeId} IS NOT NULL AND ${t.status} IN ('pending', 'accepted')`),
]);

// Storage schemas, not public request contracts. Identity/approval/status are server-owned.
export const insertMasterPartnershipMemberSchema = createInsertSchema(masterPartnershipMembersTable)
  .omit({ id: true, createdAt: true, updatedAt: true });
export const insertMasterPartnershipSchema = createInsertSchema(masterPartnershipsTable)
  .omit({ id: true, createdAt: true, updatedAt: true });
export type MasterPartnershipMember = typeof masterPartnershipMembersTable.$inferSelect;
export type MasterPartnership = typeof masterPartnershipsTable.$inferSelect;
