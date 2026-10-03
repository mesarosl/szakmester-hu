import type { AnchorHTMLAttributes } from "react";

// Design-only sample articles. These are never sent to any admin or public feed.
export const previewArticles = [
  { id: "minta-1", category: "Tervezés", title: "Írja össze a feladatokat!", excerpt: "A pontos feladatlista segít, hogy a mester és Ön is ugyanarra gondoljon az ajánlat készítésekor.", readMins: 2 },
  { id: "minta-2", category: "Árajánlat", title: "Kérjen részletes ajánlatot!", excerpt: "Az anyagköltség és a munkadíj külön szerepeljen. Így az ajánlatokat könnyebb összehasonlítani.", readMins: 3 },
  { id: "minta-3", category: "Mesterválasztás", title: "Nézze meg a referenciákat!", excerpt: "Kérjen példákat hasonló munkákra, és egyeztessen a szakemberrel a korábbi tapasztalatairól.", readMins: 2 },
  { id: "minta-4", category: "Szervezés", title: "Rögzítsék a határidőket!", excerpt: "Beszéljék meg a kezdést, a várható befejezést és azt is, hogyan jeleznek egymásnak változás esetén.", readMins: 2 },
  { id: "minta-5", category: "Anyagválasztás", title: "Egyeztessen az anyagokról!", excerpt: "A beszerzés előtt tisztázzák a típust, a mennyiséget és azt, ki gondoskodik az anyagokról.", readMins: 3 },
  { id: "minta-6", category: "Átadás", title: "Őrizze meg a dokumentumokat!", excerpt: "A számlát, az ajánlatot és a garanciális dokumentumokat tartsa együtt, könnyen megtalálható helyen.", readMins: 2 },
].map(article => ({ ...article, image: "", contentHtml: `<p>${article.excerpt}</p>` }));

export function useArticles() {
  return { items: previewArticles, loading: false, error: null, localPreview: false };
}
export function useSeo(_options: unknown) {}
export function useParams<T>() { return {} as T; }
export function Link(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} onClick={event => {
    event.preventDefault();
    window.dispatchEvent(new CustomEvent("tips-preview-article", { detail: props.href }));
  }} />;
}