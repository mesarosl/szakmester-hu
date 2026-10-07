import { useEffect, useState } from "react";

export type PublicArticle = {
  id: number;
  title: string;
  category: string;
  excerpt: string;
  contentHtml: string;
  image: string;
  readMins: number;
  createdAt: string;
};

function parseArticles(value: unknown): PublicArticle[] {
  if (!Array.isArray(value)) throw new Error("Érvénytelen cikkválasz.");
  return value.map((row) => {
    if (!row || typeof row !== "object" || !Number.isInteger(row.id)
      || typeof row.title !== "string" || typeof row.category !== "string"
      || typeof row.excerpt !== "string" || typeof row.contentHtml !== "string"
      || typeof row.image !== "string" || !Number.isInteger(row.readMins)
      || typeof row.createdAt !== "string") throw new Error("Érvénytelen cikkadat.");
    return row as PublicArticle;
  });
}

export function useArticles() {
  const [items, setItems] = useState<PublicArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [localPreview, setLocalPreview] = useState(false);

  useEffect(() => {
    if (import.meta.env.DEV) {
      // A Vite előnézet nem futtatja a Loopia PHP végpontját.
      setLocalPreview(true);
      setLoading(false);
      return;
    }
    let active = true;
    const load = async () => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}php/articles.php`, { cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const articles = parseArticles(await response.json());
        if (active) { setItems(articles); setError(false); setLocalPreview(false); }
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    window.addEventListener("focus", load);
    return () => { active = false; window.removeEventListener("focus", load); };
  }, []);

  return { items, loading, error, localPreview };
}