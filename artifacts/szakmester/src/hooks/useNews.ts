import { useEffect, useState } from "react";

export type NewsItem = {
  id: number;
  type: "news" | "offer" | "notice";
  title: string;
  body: string;
  mediaType: "none" | "image" | "video";
  mediaPath: string;
  linkLabel: string;
  linkUrl: string;
  expiresAt: string;
  createdAt: string;
};

function parseNews(value: unknown): NewsItem[] {
  if (!Array.isArray(value)) throw new Error("Érvénytelen hírválasz.");
  return value.filter((row) =>
    row !== null && typeof row === "object" && Number.isInteger(row.id) &&
    ["news", "offer", "notice"].includes(row.type) &&
     typeof row.title === "string" && typeof row.body === "string" &&
     typeof row.linkLabel === "string" && typeof row.linkUrl === "string" &&
     typeof row.expiresAt === "string" && typeof row.createdAt === "string")
    .map((row) => ({
      ...row,
      mediaType: row.mediaType === "image" || row.mediaType === "video" ? row.mediaType : "none",
      mediaPath: typeof row.mediaPath === "string" ? row.mediaPath : "",
    } as NewsItem));
}

export function useNews() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}php/news.php`, { cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const news = parseNews(await response.json());
        if (active) { setItems(news); setError(false); }
      } catch {
        if (import.meta.env.DEV) {
          try {
            const response = await fetch(`${import.meta.env.BASE_URL}data/news-default.json`);
            if (!response.ok) throw new Error("Az alapadatok nem érhetők el.");
            const news = parseNews(await response.json());
            if (active) { setItems(news); setError(false); }
          } catch {
            if (active) setError(true);
          }
        } else if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    const timer = window.setInterval(() => { void load(); }, 60_000);
    window.addEventListener("focus", load);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, []);

  return { items, loading, error };
}