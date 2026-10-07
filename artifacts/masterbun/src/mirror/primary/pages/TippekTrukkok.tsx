import { ArrowLeft, ArrowRight, BookOpen, Clock3 } from "lucide-react";
import { Link, useParams } from "wouter";
import { useSeo } from "@/mirror/primary/hooks/useSeo";
import { useArticles } from "@/mirror/primary/hooks/useArticles";

const basePath = "/tippek-trukkok";

export function TippekTrukkok() {
  const { id } = useParams<{ id?: string }>();
  const { items, loading, error, localPreview } = useArticles();
  const selected = id ? items.find((article) => String(article.id) === id) : undefined;

  useSeo({
    title: selected ? `${selected.title} | Tippek és trükkök | Szakmester.hu` : "Tippek és trükkök | Szakmester.hu",
    description: selected?.excerpt || "Hasznos tanácsok a Szakmester.hu szakmai tudástárában.",
    canonical: id ? `${basePath}/${encodeURIComponent(id)}` : basePath,
  });

  return (
    <main className="min-h-[70vh] bg-gradient-to-b from-blue-50 via-white to-white px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <header className="mb-9">
          {id && <Link href={basePath} className="mb-5 inline-flex items-center gap-2 font-semibold text-[#1e3a8a] hover:underline"><ArrowLeft className="h-4 w-4" /> Vissza a cikkekhez</Link>}
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#ea580c]">Szakmai tudástár</p>
          <h1 className="mt-3 text-3xl font-black text-[#0f1f4a] sm:text-4xl">{selected?.title || "Tippek és trükkök"}</h1>
          {selected && <p className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600"><span>{selected.category}</span><span className="inline-flex items-center gap-1"><Clock3 className="h-4 w-4" /> {selected.readMins} perc olvasás</span></p>}
        </header>

        {loading && <p role="status" className="rounded-2xl bg-white p-8 text-slate-600">Cikkek betöltése…</p>}
        {!loading && error && <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-red-800">A cikkek most nem tölthetők be. Kérjük, próbálja újra később.</p>}
        {!loading && !error && localPreview && <p role="status" className="rounded-2xl border border-blue-100 bg-white p-8 text-slate-600">A helyi előnézetben az éles admincikkek nem érhetők el. A közzétett cikkek az éles oldalon jelennek meg.</p>}
        {!loading && !error && !localPreview && id && !selected && <p role="status" className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">Ez a cikk nem érhető el vagy még nincs publikálva.</p>}
        {!loading && !error && !localPreview && selected && (
          <article className="max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {selected.image && <img src={selected.image} alt="" className="max-h-[440px] w-full object-cover" />}
            <div className="p-6 sm:p-10">
              {selected.excerpt && <p className="mb-7 text-lg font-medium leading-relaxed text-slate-700">{selected.excerpt}</p>}
              <div className="prose prose-slate max-w-none break-words prose-headings:text-[#0f1f4a] prose-a:text-[#1e3a8a]" dangerouslySetInnerHTML={{ __html: selected.contentHtml }} />
            </div>
          </article>
        )}
        {!loading && !error && !localPreview && !id && items.length === 0 && (
          <div className="max-w-3xl rounded-2xl border border-blue-100 bg-white px-6 py-12 text-center shadow-sm">
            <BookOpen className="mx-auto mb-5 h-12 w-12 text-[#1e3a8a]" />
            <p className="text-lg text-slate-600">Jelenleg nincsenek közzétett cikkek. Az új tippek itt jelennek meg, amint az adminban publikálják őket.</p>
          </div>
        )}
        {!loading && !error && !localPreview && !id && items.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((article) => (
              <article key={article.id} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                {article.image && <img src={article.image} alt="" loading="lazy" className="h-44 w-full object-cover" />}
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#ea580c]">{article.category}</p>
                  <h2 className="mt-2 text-xl font-black leading-snug text-[#0f1f4a]">{article.title}</h2>
                  {article.excerpt && <p className="mt-3 flex-1 text-slate-600">{article.excerpt}</p>}
                  <Link href={`${basePath}/${article.id}`} className="mt-6 inline-flex items-center gap-2 font-bold text-[#1e3a8a] hover:underline">Elolvasom <ArrowRight className="h-4 w-4" /></Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}