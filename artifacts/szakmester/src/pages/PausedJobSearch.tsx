import { Link } from "wouter";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Clock3 } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import { CATEGORY_BASE_PATH } from "@/lib/category-paths";
import { JOB_BASE_PATH } from "@/lib/job-paths";
import { JobPostingPresentation } from "@/components/home/JobPostingPresentation";
import { JobBoardHeroCopy } from "@/components/munkaborze/JobBoardHeroCopy";
import "./PausedJobSearch.css";

export function PausedJobSearch() {
  useSeo({
    title: "Munkabörze – munkák szűrése | Szakmester.hu",
    description: "Munkabörze-hirdetések szűrési szempontjai szakembereknek. A nyilvános hirdetések megjelenítése jelenleg szünetel.",
    canonical: JOB_BASE_PATH,
  });

  return (
    <main className="job-search">
      <JobBoardHeroCopy />
      <div className="job-search__prelude" id="job-guide"><JobPostingPresentation /></div>
      <header className="job-search__hero">
        <div className="job-search__container">
          <Link href={CATEGORY_BASE_PATH} className="job-search__back" data-testid="link-back-categories">
            <ArrowLeft size={16} aria-hidden="true" /> Kategóriák böngészése
          </Link>
          <div className="job-search__hero-grid">
            <div>
              <p className="job-search__eyebrow">SZAKMESTER.HU / MUNKABÖRZE</p>
              <h1 data-testid="text-job-search-heading">A következő munka<br /><em>a részleteknél kezdődik.</em></h1>
              <p className="job-search__lead">
                Állítsa össze, milyen feladatok érdeklik szakma és helyszín alapján. A nyilvános munkabörze-hirdetések megjelenítése jelenleg szünetel.
              </p>
            </div>
            <div className="job-search__blueprint" aria-hidden="true">
              <span className="job-search__blueprint-index">01 / MUNKABÖRZE</span>
              <span className="job-search__blueprint-symbol"><BriefcaseBusiness size={36} strokeWidth={1.35} /></span>
              <span className="job-search__blueprint-caption">PONTOS SZEMPONTOK.<br />EGYÉRTELMŰ ÁLLAPOT.</span>
            </div>
          </div>
        </div>
      </header>

      <div className="job-search__container job-search__body">
        <section className="job-search__availability" aria-labelledby="job-availability-title" role="status" data-testid="status-jobs-paused">
          <span className="job-search__availability-icon"><Clock3 size={26} strokeWidth={1.7} aria-hidden="true" /></span>
          <div>
            <p className="job-search__kicker">JELENLEGI ÁLLAPOT</p>
            <h2 id="job-availability-title">Most nem jelennek meg munkák.</h2>
            <p>Jelenleg <strong>0 nyilvános munkabörze-hirdetés</strong> jelenik meg. A közzététel szünetel, ezért a fenti feltételek mellett sem láthatók találatok. Feladatok és hirdetői elérhetőségek nem érhetők el ezen az oldalon.</p>
          </div>
          <Link href={CATEGORY_BASE_PATH} className="job-search__browse" data-testid="link-browse-categories">
            Kategóriák böngészése <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}