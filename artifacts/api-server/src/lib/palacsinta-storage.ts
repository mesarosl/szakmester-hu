import { db } from "@workspace/db";
import {
  palacsinta_recipes,
  palacsinta_stores,
  palacsinta_banners,
  palacsinta_newsletter_subscribers,
  palacsinta_advertising_requests,
} from "@workspace/db/schema";
import { eq } from "drizzle-orm";

export function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: unknown }).code === "23505"
  );
}

export type PalacsintaStore = typeof palacsinta_stores.$inferSelect;
export type PalacsintaBanner = Omit<typeof palacsinta_banners.$inferSelect, "type" | "createdAt"> & {
  type: "leaderboard" | "rectangle";
  createdAt: string;
};
export type PalacsintaRecipe = typeof palacsinta_recipes.$inferSelect;
export type PalacsintaNewsletterSubscriber = Omit<typeof palacsinta_newsletter_subscribers.$inferSelect, "subscribedAt"> & {
  subscribedAt: string;
};
export type PalacsintaAdvertisingRequest = Omit<typeof palacsinta_advertising_requests.$inferSelect, "receivedAt"> & {
  receivedAt: string;
};

export const palacsintaStoreStorage = {
  getAll: (): Promise<PalacsintaStore[]> =>
    db.select().from(palacsinta_stores).orderBy(palacsinta_stores.id),

  getByName: async (name: string): Promise<PalacsintaStore | null> => {
    const [row] = await db
      .select()
      .from(palacsinta_stores)
      .where(eq(palacsinta_stores.name, name.trim()));
    return row ?? null;
  },

  insert: async (data: Omit<PalacsintaStore, "id">): Promise<PalacsintaStore> => {
    const [row] = await db.insert(palacsinta_stores).values(data).returning();
    return row!;
  },

  update: async (id: number, data: Partial<Omit<PalacsintaStore, "id">>): Promise<PalacsintaStore | null> => {
    const [row] = await db
      .update(palacsinta_stores)
      .set(data)
      .where(eq(palacsinta_stores.id, id))
      .returning();
    return row ?? null;
  },

  delete: async (id: number): Promise<boolean> => {
    const result = await db
      .delete(palacsinta_stores)
      .where(eq(palacsinta_stores.id, id))
      .returning({ id: palacsinta_stores.id });
    return result.length > 0;
  },
};

export const palacsintaBannerStorage = {
  getAll: async (): Promise<PalacsintaBanner[]> => {
    const rows = await db.select().from(palacsinta_banners).orderBy(palacsinta_banners.createdAt);
    return rows.map((r) => ({
      ...r,
      type: r.type as "leaderboard" | "rectangle",
      createdAt: r.createdAt.toISOString(),
    }));
  },

  insert: async (data: Omit<PalacsintaBanner, "createdAt"> & { createdAt?: string }): Promise<PalacsintaBanner> => {
    const [row] = await db
      .insert(palacsinta_banners)
      .values({ ...data, createdAt: data.createdAt ? new Date(data.createdAt) : new Date() })
      .returning();
    return { ...row!, type: row!.type as "leaderboard" | "rectangle", createdAt: row!.createdAt.toISOString() };
  },

  update: async (id: string, data: Partial<Omit<PalacsintaBanner, "id" | "createdAt">>): Promise<PalacsintaBanner | null> => {
    const [row] = await db
      .update(palacsinta_banners)
      .set(data)
      .where(eq(palacsinta_banners.id, id))
      .returning();
    if (!row) return null;
    return { ...row, type: row.type as "leaderboard" | "rectangle", createdAt: row.createdAt.toISOString() };
  },

  delete: async (id: string): Promise<boolean> => {
    const result = await db
      .delete(palacsinta_banners)
      .where(eq(palacsinta_banners.id, id))
      .returning({ id: palacsinta_banners.id });
    return result.length > 0;
  },
};

export const palacsintaRecipeStorage = {
  getById: async (id: number): Promise<PalacsintaRecipe | null> => {
    const [row] = await db.select().from(palacsinta_recipes).where(eq(palacsinta_recipes.id, id));
    return row ?? null;
  },

  getAll: (): Promise<PalacsintaRecipe[]> =>
    db.select().from(palacsinta_recipes).orderBy(palacsinta_recipes.id),

  getBySlug: async (slug: string): Promise<PalacsintaRecipe | null> => {
    const [row] = await db
      .select()
      .from(palacsinta_recipes)
      .where(eq(palacsinta_recipes.slug, slug));
    return row ?? null;
  },

  insert: async (data: Omit<PalacsintaRecipe, "id">): Promise<PalacsintaRecipe> => {
    const [row] = await db.insert(palacsinta_recipes).values(data).returning();
    return row!;
  },

  update: async (id: number, data: Partial<Omit<PalacsintaRecipe, "id">>): Promise<PalacsintaRecipe | null> => {
    const [row] = await db
      .update(palacsinta_recipes)
      .set(data)
      .where(eq(palacsinta_recipes.id, id))
      .returning();
    return row ?? null;
  },

  delete: async (id: number): Promise<boolean> => {
    const result = await db
      .delete(palacsinta_recipes)
      .where(eq(palacsinta_recipes.id, id))
      .returning({ id: palacsinta_recipes.id });
    return result.length > 0;
  },
};

export const palacsintaNewsletterStorage = {
  getAll: async (): Promise<PalacsintaNewsletterSubscriber[]> => {
    const rows = await db.select().from(palacsinta_newsletter_subscribers).orderBy(palacsinta_newsletter_subscribers.id);
    return rows.map((r) => ({ ...r, subscribedAt: r.subscribedAt.toISOString() }));
  },

  insertIfNew: async (email: string): Promise<{ isNew: boolean }> => {
    const normalized = email.toLowerCase().trim();
    const existing = await db
      .select({ id: palacsinta_newsletter_subscribers.id })
      .from(palacsinta_newsletter_subscribers)
      .where(eq(palacsinta_newsletter_subscribers.email, normalized));
    if (existing.length > 0) return { isNew: false };
    await db.insert(palacsinta_newsletter_subscribers).values({ email: normalized });
    return { isNew: true };
  },
};

export const palacsintaAdvertisingStorage = {
  getAll: async (): Promise<PalacsintaAdvertisingRequest[]> => {
    const rows = await db.select().from(palacsinta_advertising_requests).orderBy(palacsinta_advertising_requests.id);
    return rows.map((r) => ({ ...r, receivedAt: r.receivedAt.toISOString() }));
  },

  insert: async (data: Omit<PalacsintaAdvertisingRequest, "id" | "receivedAt">): Promise<PalacsintaAdvertisingRequest> => {
    const [row] = await db.insert(palacsinta_advertising_requests).values(data).returning();
    return { ...row!, receivedAt: row!.receivedAt.toISOString() };
  },
};
