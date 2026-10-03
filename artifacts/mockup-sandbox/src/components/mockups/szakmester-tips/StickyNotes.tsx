import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, Clock3, X } from "lucide-react";
import { useArticles, useSeo } from "./_preview-data";
import { PaperSurface } from "./_PaperSurface";
import "./_group.css";
import "./sticky-notes.css";

const basePath = "/tippek-trukkok";

export function StickyNotes() {
  const { items, loading, error } = useArticles();
  const [activeId, setActiveId] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const selected = activeId ? items.find((article) => String(article.id) === activeId) : undefined;

  useSeo({
    title: "Tippek és trükkök | Szakmester.hu",
    description: "Hasznos tanácsok a felújítás tervezéséhez és a megfelelő szakember kiválasztásához.",
    canonical: basePath,
  });

  useEffect(() => {
    if (!selected) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveId(null);
      if (event.key === "Tab") {
        // The sample dialog has one interactive element: its close button.
        event.preventDefault();
        closeRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      triggerRef.current?.focus();
    };
  }, [selected]);

  return (
    <section className="sn-section" aria-labelledby="sn-heading" data-tips-preview="true">
      <div className="sn-wrap">
        <header className="sn-header">
          <div className="sn-heading-copy">
            <p className="sn-eyebrow"><span className="sn-eyebrow-line" /> Szakmester tudástár</p>
            <h2 id="sn-heading">Tippek és trükkök<span className="sn-heading-period">.</span></h2>
            <p className="sn-subtitle">Apró, hasznos kapaszkodók a nyugodtabb felújításhoz — az első kérdéstől az utolsó papírig.</p>
          </div>
          <span className="sn-demo-badge"><span aria-hidden="true" /> Látványterv · mintatartalom</span>
        </header>

        {loading && (
          <div className="sn-loading" role="status" aria-label="Tippek betöltése">
            {Array.from({ length: 6 }, (_, index) => <div className="sn-skeleton" key={index} />)}
          </div>
        )}
        {!loading && error && (
          <div className="sn-message sn-error" role="alert">
            <BookOpen aria-hidden="true" />
            <div><strong>A tippek most nem érhetők el.</strong><p>Kérjük, próbálja újra később.</p></div>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <div className="sn-message" role="status"><BookOpen aria-hidden="true" /><p>Az új tanácsok itt jelennek meg, amint közzétesszük őket.</p></div>
        )}
        {!loading && !error && items.length > 0 && (
          <div className="sn-grid">
            {items.slice(0, 6).map((article, index) => (
              <article className={`sn-note sn-note-${index + 1}`} key={article.id}>
                <PaperSurface variant={index} />
                <span className="sn-note-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <p className="sn-category">{article.category}</p>
                <h3>{article.title}</h3>
                {article.excerpt && <p className="sn-tip">{article.excerpt}</p>}
                <div className="sn-note-bottom">
                  <span className="sn-read-time"><Clock3 aria-hidden="true" /> {article.readMins} perc</span>
                  <button
                    className="sn-read"
                    type="button"
                    onClick={(event) => {
                      triggerRef.current = event.currentTarget;
                      setActiveId(String(article.id));
                    }}
                    data-article-href={`${basePath}/${encodeURIComponent(String(article.id))}`}
                    aria-haspopup="dialog"
                  >
                    Elolvasom <ArrowRight aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        <div className="sn-footer"><span className="sn-footer-rule" /><span>Jó munka. Tiszta megállapodás.</span><span className="sn-footer-rule" /></div>
      </div>

      {selected && (
        <div className="sn-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveId(null); }}>
          <section className="sn-dialog" role="dialog" aria-modal="true" aria-labelledby="sn-dialog-title" aria-describedby="sn-dialog-excerpt">
            <button ref={closeRef} className="sn-close" onClick={() => setActiveId(null)} type="button" aria-label="Cikk bezárása"><X aria-hidden="true" /></button>
            <p className="sn-dialog-kicker">{selected.category} <span /> <Clock3 aria-hidden="true" /> {selected.readMins} perc olvasás</p>
            <h2 id="sn-dialog-title">{selected.title}</h2>
            <p className="sn-dialog-lead" id="sn-dialog-excerpt">{selected.excerpt}</p>
            <div className="sn-dialog-paper">
              <p>{selected.excerpt}</p>
              <p>Érdemes ezt még a munka kezdete előtt átbeszélni a szakemberrel. Írják le a közös döntést, hogy később mindketten ugyanahhoz a megállapodáshoz tudjanak visszatérni.</p>
              <p>A pár perc egyeztetés sok félreértéstől kímélheti meg — és segít abban, hogy a munka kiszámíthatóan haladjon.</p>
            </div>
            <div className="sn-dialog-foot"><Check aria-hidden="true" /> Mintaolvasmány · látványterv tartalma</div>
          </section>
        </div>
      )}
    </section>
  );
}