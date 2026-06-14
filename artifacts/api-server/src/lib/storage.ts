import { db } from "@workspace/db";
import {
  fagyi_recipes,
  fagyi_stores,
  fagyi_banners,
  fagyi_newsletter_subscribers,
  fagyi_recipe_ratings,
} from "@workspace/db/schema";
import { and, avg, count, eq, ilike, or, sql } from "drizzle-orm";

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
export type Recipe = typeof fagyi_recipes.$inferSelect & {
  averageRating: number;
  ratingCount: number;
};

async function attachRatings(recipes: (typeof fagyi_recipes.$inferSelect)[]): Promise<Recipe[]> {
  if (recipes.length === 0) return [];
  const ids = recipes.map((r) => r.id);
  const stats = await db
    .select({
      recipeId: fagyi_recipe_ratings.recipeId,
      avg: avg(fagyi_recipe_ratings.stars),
      cnt: count(fagyi_recipe_ratings.id),
    })
    .from(fagyi_recipe_ratings)
    .where(sql`${fagyi_recipe_ratings.recipeId} = ANY(ARRAY[${sql.join(ids.map((id) => sql`${id}`), sql`, `)}]::int[])`)
    .groupBy(fagyi_recipe_ratings.recipeId);

  const map = new Map(stats.map((s) => [s.recipeId, { avg: Number(s.avg ?? 0), cnt: Number(s.cnt) }]));
  return recipes.map((r) => ({
    ...r,
    averageRating: map.get(r.id)?.avg ?? 0,
    ratingCount: map.get(r.id)?.cnt ?? 0,
  }));
}

export const ratingStorage = {
  addRating: async (recipeId: number, stars: number): Promise<void> => {
    await db.insert(fagyi_recipe_ratings).values({ recipeId, stars });
  },

  getSummary: async (recipeId: number): Promise<{ averageRating: number; ratingCount: number }> => {
    const [row] = await db
      .select({
        avg: avg(fagyi_recipe_ratings.stars),
        cnt: count(fagyi_recipe_ratings.id),
      })
      .from(fagyi_recipe_ratings)
      .where(eq(fagyi_recipe_ratings.recipeId, recipeId));
    return {
      averageRating: Number(row?.avg ?? 0),
      ratingCount: Number(row?.cnt ?? 0),
    };
  },
};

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
  getAll: async (): Promise<Recipe[]> => {
    const rows = await db.select().from(fagyi_recipes).orderBy(fagyi_recipes.id);
    return attachRatings(rows);
  },

  search: async ({ search, category }: { search: string; category: string }): Promise<Recipe[]> => {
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
    const rows = await db.select().from(fagyi_recipes).where(where).orderBy(fagyi_recipes.id);
    return attachRatings(rows);
  },

  getBySlug: async (slug: string): Promise<Recipe | null> => {
    const [row] = await db
      .select()
      .from(fagyi_recipes)
      .where(eq(fagyi_recipes.slug, slug));
    if (!row) return null;
    const [withRating] = await attachRatings([row]);
    return withRating ?? null;
  },

  insert: async (data: Omit<typeof fagyi_recipes.$inferSelect, "id">): Promise<Recipe> => {
    const [row] = await db.insert(fagyi_recipes).values(data).returning();
    const [withRating] = await attachRatings([row!]);
    return withRating!;
  },

  update: async (id: number, data: Partial<Omit<typeof fagyi_recipes.$inferSelect, "id">>): Promise<Recipe | null> => {
    const [row] = await db
      .update(fagyi_recipes)
      .set(data)
      .where(eq(fagyi_recipes.id, id))
      .returning();
    if (!row) return null;
    const [withRating] = await attachRatings([row]);
    return withRating ?? null;
  },

  delete: async (id: number): Promise<boolean> => {
    const result = await db
      .delete(fagyi_recipes)
      .where(eq(fagyi_recipes.id, id))
      .returning({ id: fagyi_recipes.id });
    return result.length > 0;
  },
};
