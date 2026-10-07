import { ExternalLink, Globe2 } from "lucide-react";

const sisterSites = [
  { flags: ["hu"], name: "szakmester.hu", country: "Ungaria", url: "https://www.szakmester.hu/" },
  { flags: ["at"], name: "fachmeister.eu/at", country: "Austria", url: "https://www.fachmeister.eu/at" },
  { flags: ["de"], name: "fachmeister.eu/de", country: "Germania", url: "https://www.fachmeister.eu/de" },
  { flags: ["nl"], name: "werkbijons.eu", country: "Țările de Jos", url: "https://www.werkbijons.eu/" },
  { flags: ["hr"], name: "mojmajstor.eu/hr", country: "Croația", url: "https://www.mojmajstor.eu/hr" },
  { flags: ["rs"], name: "mojmajstor.eu/rs", country: "Serbia", url: "https://www.mojmajstor.eu/rs" },
  { flags: ["si"], name: "mojmajstor.eu/si", country: "Szlovénia", url: "https://www.mojmajstor.eu/si" },
  { flags: ["ba"], name: "mojmajstor.eu/ba", country: "Bosnia și Herțegovina", url: "https://www.mojmajstor.eu/ba" },
  { flags: ["me"], name: "mojmajstor.eu/me", country: "Muntenegru", url: "https://www.mojmajstor.eu/me" },
  { flags: ["mk"], name: "mojmajstor.eu/mk", country: "Macedonia de Nord", url: "https://www.mojmajstor.eu/mk" },
  { flags: ["ro"], name: "masterbun.ro", country: "România", current: true },
  { flags: ["pl"], name: "dobrymistrz.pl", country: "Polonia", url: "https://dobrymistrz.pl/" },
  { flags: ["it"], name: "mastrolavoro.it", country: "Italia", url: "https://mastrolavoro.it/" },
];

export function SisterPlatforms() {
  return (
    <section className="border-t border-gray-100 bg-gradient-to-b from-[#f8faff] to-white py-7 md:py-10" aria-labelledby="sister-platforms-heading">
      <div className="container mx-auto px-4">
        <div className="mb-6 text-center">
          <span className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#1e3a8a]/10 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-[#1e3a8a]">
            <Globe2 className="h-3.5 w-3.5" /> Platforme partenere
          </span>
          <h2 id="sister-platforms-heading" className="text-xl font-black text-[#0f1f4a] md:text-2xl">
            Platformele noastre din țările vecine
          </h2>
        </div>

        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {sisterSites.map((site) => {
            const content = (
              <>
                <span className="flex h-6 items-center justify-center gap-1" aria-hidden="true">
                  {site.flags.map(code => (
                    <img key={code} src={`${import.meta.env.BASE_URL}flags/${code}.svg`} alt="" width="32" height="24" loading="eager"
                      className="h-6 w-8 rounded-sm border border-slate-200 object-cover shadow-sm" />
                  ))}
                </span>
                <span className="text-center text-[11px] font-black leading-tight text-[#0f1f4a] [overflow-wrap:anywhere]">{site.name}</span>
                <span className="text-center text-[10px] leading-tight text-slate-500">{site.country}</span>
                {site.current
                  ? <span className="rounded-full bg-[#1e3a8a] px-2 py-0.5 text-[9px] font-bold text-white">Sunteți aici</span>
                  : <ExternalLink className="h-3 w-3 text-slate-400 transition-colors group-hover:text-[#1e3a8a]" aria-hidden="true" />}
              </>
            );
            const classes = `group flex min-h-24 flex-col items-center justify-center gap-1 rounded-xl border-2 bg-white p-2 transition-all duration-200 ${site.current ? "border-[#1e3a8a] shadow-sm" : "border-slate-100 hover:border-[#1e3a8a] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e3a8a]"}`;
            return site.current
              ? <div key={site.name} className={classes} aria-current="page">{content}</div>
              : <a key={site.name} href={site.url} target="_blank" rel="noopener noreferrer" className={classes} aria-label={`${site.name} – ${site.country}, se deschide într-o filă nouă`}>{content}</a>;
          })}
        </div>
        <p className="mt-4 text-center text-xs text-slate-500">
          În curând: <a href="https://www.werkbijons.eu" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#1e3a8a] underline underline-offset-2">werkbijons.eu</a> (Țările de Jos)
        </p>
      </div>
    </section>
  );
}