import "./_group.css";
import "./_modern.css";
import { useEffect, useRef, useState } from "react";
import { Check, ShieldCheck, Sparkles, Crown, Gift, ArrowUpRight, X, HardHat, PauseCircle } from "lucide-react";
import pricing from "./_pricing.json";

type Plan = { name: string; slug: string; description: string; features: string[] };
const data = pricing as { plans: Plan[]; lucky: Plan };
const icons = [ShieldCheck, Sparkles, Crown, Gift];
const markers = ["01", "02", "03", "04"];
const preparationNote = "A részletes csomagleírás előkészítés alatt áll. Az alábbiak a jelenleg feltüntetett információk.";

export function Modern() {
  const [active, setActive] = useState<Plan | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!active) return;
    closeButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "Tab") {
        event.preventDefault();
        closeButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.documentElement.dataset.packageModalOpen = "";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      delete document.documentElement.dataset.packageModalOpen;
    };
  }, [active]);

  useEffect(() => {
    if (!active) opener.current?.focus();
  }, [active]);

  const plans = [...data.plans, data.lucky];
  const openDetails = (plan: Plan, button: HTMLButtonElement) => {
    opener.current = button;
    setActive(plan);
  };

  return (
    <main className="package-preview-shell modern-shell">
      <section className="modern-pricing" aria-label="Szakmester csomagok">
        <header className="modern-heading">
          <div className="modern-heading-copy">
            <div className="modern-kicker"><span className="modern-kicker-mark"><HardHat aria-hidden="true" /></span> Szakmester.hu <span className="modern-kicker-rule" /> ÁRJEGYZÉK</div>
            <h1>Szakmester<br /> <em>csomagok</em></h1>
            <p>A rögzített csomagleírások és a csomagokhoz tartozó lehetőségek. A regisztráció szünete nem teszi elérhetetlenné ezt a tájékoztatót.</p>
          </div>
          <div className="modern-heading-aside">
            <span className="modern-aside-index">TÁJÉKOZTATÓ <b> / 04</b></span>
            <span className="modern-aside-art" aria-hidden="true"><span /><span /><span /><span /></span>
            <span className="modern-aside-note">Négy csomag.<br />Világos lehetőségek.</span>
          </div>
        </header>

        <div className="modern-section-line"><span>CSOMAGOK</span><span>01 — 04</span></div>
        <div className="modern-grid">
          {plans.map((plan, index) => {
            const Icon = icons[index];
            const lucky = index === 3;
            return (
              <article key={plan.slug} className={`modern-card ${lucky ? "modern-card-lucky" : ""}`} aria-labelledby={`modern-${plan.slug}`} onClick={(event) => {
                if (event.target instanceof Element && event.target.closest("button, a")) return;
                if (window.getSelection()?.toString()) return;
                const button = event.currentTarget.querySelector<HTMLButtonElement>("button");
                if (button) openDetails(plan, button);
              }}>
                <div className="modern-card-top">
                  <span className="modern-number">{markers[index]}</span>
                  <span className="modern-icon"><Icon aria-hidden="true" /></span>
                </div>
                <div className="modern-card-copy">
                  <h2 id={`modern-${plan.slug}`}>{plan.name}</h2>
                  <p>{plan.description}</p>
                </div>
                <div className="modern-card-features">
                  <div className="modern-feature-label"><span /> A CSOMAG TARTALMA</div>
                  <ul>{plan.features.map((feature, i) => <li key={`${plan.slug}-${i}`}><Check aria-hidden="true" /><span>{feature}</span></li>)}</ul>
                </div>
                {lucky && <p className="modern-paused"><PauseCircle aria-hidden="true" /> A nyilvános regisztráció jelenleg átmenetileg szünetel; ez a lehetőség most nem igényelhető.</p>}
                <button className="modern-details" type="button" onClick={(event) => openDetails(plan, event.currentTarget)} aria-haspopup="dialog" aria-label={`Csomag részletei: ${plan.name}`}>
                  <span>Részletek</span><ArrowUpRight aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>

        <footer className="modern-footer">
          <span className="modern-footer-emblem"><ShieldCheck aria-hidden="true" /></span>
          <p>{preparationNote}</p>
          <span className="modern-footer-status"><i /> REGISZTRÁCIÓ SZÜNETEL</span>
        </footer>
      </section>

      {active && (
        <div className="modern-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setActive(null); }}>
          <section className="modern-modal" role="dialog" aria-modal="true" aria-labelledby="modern-modal-title" aria-describedby="modern-modal-note">
            <div className="modern-modal-top"><span>CSOMAGISMERTETŐ <b> / SZAKMESTER.HU</b></span><button ref={closeButton} type="button" onClick={() => setActive(null)} aria-label="Részletek bezárása"><X aria-hidden="true" /></button></div>
            <span className="modern-modal-mark">{markers[plans.findIndex((plan) => plan.slug === active.slug)]}</span>
            <h2 id="modern-modal-title">{active.name}</h2>
            <p className="modern-modal-description">{active.description}</p>
            <p id="modern-modal-note" className="modern-modal-note">{preparationNote}</p>
            <div className="modern-feature-label"><span /> A CSOMAG TARTALMA</div>
            <ul className="modern-modal-list">{active.features.map((feature, i) => <li key={i}><Check aria-hidden="true" /><span>{feature}</span></li>)}</ul>
            {active.slug === data.lucky.slug && <p className="modern-modal-paused">A nyilvános regisztráció jelenleg átmenetileg szünetel; ez a lehetőség most nem igényelhető.</p>}
          </section>
        </div>
      )}
    </main>
  );
}