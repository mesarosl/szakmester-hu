import { db } from "@workspace/db";
import {
  fagyi_recipes,
  fagyi_stores,
  fagyi_banners,
  fagyi_newsletter_subscribers,
} from "@workspace/db/schema";
import { and, eq, ilike, or, sql } from "drizzle-orm";

export function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: unknown }).code === "23505"
  );
}

export type Store = typeof fagyi_stores.$inferSelect;
export type Banner = Omit<typeof fagyi_banners.$inferSelect, "type" | "createdAt" | "expiresAt"> & {
  type: "leaderboard" | "rectangle";
  createdAt: string;
  expiresAt: string | null;
};
export type Recipe = typeof fagyi_recipes.$inferSelect;

export const storeStorage = {
  getAll: (): Promise<Store[]> =>
    db.select().from(fagyi_stores).orderBy(fagyi_stores.id),

  getByName: async (name: string): Promise<Store | null> => {
    const [row] = await db
      .select()
      .from(fagyi_stores)
      .where(eq(fagyi_stores.name, name.trim()));
    return row ?? null;
  },

  insert: async (data: Omit<Store, "id">): Promise<Store> => {
    const [row] = await db.insert(fagyi_stores).values(data).returning();
    return row!;
  },

  update: async (id: number, data: Partial<Omit<Store, "id">>): Promise<Store | null> => {
    const [row] = await db
      .update(fagyi_stores)
      .set(data)
      .where(eq(fagyi_stores.id, id))
      .returning();
    return row ?? null;
  },

  delete: async (id: number): Promise<boolean> => {
    const result = await db
      .delete(fagyi_stores)
      .where(eq(fagyi_stores.id, id))
      .returning({ id: fagyi_stores.id });
    return result.length > 0;
  },
};

function mapBanner(r: typeof fagyi_banners.$inferSelect): Banner {
  return {
    ...r,
    type: r.type as "leaderboard" | "rectangle",
    createdAt: r.createdAt.toISOString(),
    expiresAt: r.expiresAt ? r.expiresAt.toISOString() : null,
  };
}

export const bannerStorage = {
  getAll: async (): Promise<Banner[]> => {
    const rows = await db.select().from(fagyi_banners).orderBy(fagyi_banners.createdAt);
    return rows.map(mapBanner);
  },

  getActive: async (): Promise<Banner[]> => {
    const now = new Date();
    const rows = await db.select().from(fagyi_banners).orderBy(fagyi_banners.createdAt);
    return rows
      .filter((r) => r.active && (!r.expiresAt || r.expiresAt > now))
      .map(mapBanner);
  },

  insert: async (data: Omit<Banner, "createdAt"> & { createdAt?: string }): Promise<Banner> => {
    const [row] = await db
      .insert(fagyi_banners)
      .values({
        ...data,
        createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      })
      .returning();
    return mapBanner(row!);
  },

  update: async (id: string, data: Partial<Omit<Banner, "id" | "createdAt">>): Promise<Banner | null> => {
    const payload: Record<string, unknown> = { ...data };
    if (typeof data.expiresAt === "string") payload.expiresAt = new Date(data.expiresAt);
    else if (data.expiresAt === null) payload.expiresAt = null;
    const [row] = await db
      .update(fagyi_banners)
      .set(payload)
      .where(eq(fagyi_banners.id, id))
      .returning();
    if (!row) return null;
    return mapBanner(row);
  },

  delete: async (id: string): Promise<boolean> => {
    const result = await db
      .delete(fagyi_banners)
      .where(eq(fagyi_banners.id, id))
      .returning({ id: fagyi_banners.id });
    return result.length > 0;
  },
};

export type NewsletterSubscriber = Omit<typeof fagyi_newsletter_subscribers.$inferSelect, "subscribedAt"> & {
  subscribedAt: string;
};

export const newsletterStorage = {
  getAll: async (): Promise<NewsletterSubscriber[]> => {
    const rows = await db.select().from(fagyi_newsletter_subscribers).orderBy(fagyi_newsletter_subscribers.id);
    return rows.map((r) => ({ ...r, subscribedAt: r.subscribedAt.toISOString() }));
  },

  insertIfNew: async (email: string, name?: string): Promise<boolean> => {
    try {
      await db
        .insert(fagyi_newsletter_subscribers)
        .values({ email: email.toLowerCase().trim(), name: name?.trim() ?? null })
        .onConflictDoNothing();
      return true;
    } catch {
      return false;
    }
  },
};

export const recipeStorage = {
  getAll: (): Promise<Recipe[]> =>
    db.select().from(fagyi_recipes).orderBy(fagyi_recipes.id),

  search: ({ search, category }: { search: string; category: string }): Promise<Recipe[]> => {
    const conditions = [];
    if (category && category !== "Összes") {
      conditions.push(eq(fagyi_recipes.category, category));
    }
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(fagyi_recipes.title, pattern),
          ilike(fagyi_recipes.description, pattern),
          sql`array_to_string(${fagyi_recipes.keywords}, ' ') ilike ${pattern}`
        )
      );
    }
    const where = conditions.length > 0 ? and(...conditions) : undefined;
    return db.select().from(fagyi_recipes).where(where).orderBy(fagyi_recipes.id);
  },

  getBySlug: async (slug: string): Promise<Recipe | null> => {
    const [row] = await db
      .select()
      .from(fagyi_recipes)
      .where(eq(fagyi_recipes.slug, slug));
    return row ?? null;
  },

  insert: async (data: Omit<Recipe, "id">): Promise<Recipe> => {
    const [row] = await db.insert(fagyi_recipes).values(data).returning();
    return row!;
  },

  update: async (id: number, data: Partial<Omit<Recipe, "id">>): Promise<Recipe | null> => {
    const [row] = await db
      .update(fagyi_recipes)
      .set(data)
      .where(eq(fagyi_recipes.id, id))
      .returning();
    return row ?? null;
  },

  delete: async (id: number): Promise<boolean> => {
    const result = await db
      .delete(fagyi_recipes)
      .where(eq(fagyi_recipes.id, id))
      .returning({ id: fagyi_recipes.id });
    return result.length > 0;
  },
};
