import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Play, MapPin, Clock, ArrowRight, Star, IceCream, Mail } from 'lucide-react';

const BASE = 'https://73006825-d544-4a8e-aea3-289a901b3e8d-00-bwbgv0m9zvb.riker.replit.dev';

const SLIDES = [
  { img: `${BASE}/images/hero-eper-waffle-tolcser.webp`, title: 'A nyár íze', sub: 'Friss epres fagylalt ropogós waffle tölcsérben — 4 hozzávaló, végtelen öröm', accent: '#f43f5e', tag: null, video: false },
  { img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.webp`, title: 'Krémes tökéletesség', sub: 'Bourbon vanília · tojássárgája · tejszín — a klasszikus crème anglaise fagylalt titka', accent: '#f59e0b', tag: 'Videós recept', video: true },
  { img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/gelato_olaszfagylalt_jegkrem_hazikeszitesu_hideg_desszert_fagyi.com.webp`, title: 'Szicíliai pisztácia', sub: 'Eredeti bronte pisztáciából, sóval és olívaolajjal — az igazi olasz gelato', accent: '#16a34a', tag: 'Gelato', video: false },
  { img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/csokoladefagyi_jegkremcsokoladebol_fagyi_hideg_desszert_fagyi.com.webp`, title: 'Csokis szenvedély', sub: 'Valrhona étcsokoládé · espresso · tengeri só — az igazi csokifüggőknek', accent: '#92400e', tag: 'Videós recept', video: true },
  { img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/malnasfagyi_jegkremmalnabol_fagyi_hideg_desszert_fagyi.com.webp`, title: 'Bogyós nyárköszöntő', sub: 'Friss málnából gép nélkül is elkészíthető — gyors, krémes, ellenállhatatlan', accent: '#db2777', tag: null, video: false },
  { img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/hotfudgesundae_fagyi_jegkrem_melegcsoki_sundae_hideg_desszert_fagyi.com.webp`, title: 'Retró sundae csoda', sub: 'Meleg fudge szósz · tejszínhab · pirított mogyoró — egy gombócon minden egybe ér', accent: '#b45309', tag: 'Videós recept', video: true },
  { img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/aranytolcser_fagyi_luxus_jegkrem_arany_csillogo_tolcser_fagyi.com.webp`, title: 'Arany tölcséres álom', sub: 'Prémium ehető arany · szürke waffle · csillogó gombóc — mert te megérdemled', accent: '#d97706', tag: 'Prémium', video: false },
  { img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.webp`, title: 'Kávés reggeli csoda', sub: 'Ceremonial espresso · mascarpone · barnacukor — egy kanálban az egész Olaszország', accent: '#1c1917', tag: 'Videós recept', video: true },
];

const RECIPES = [
  { id: 1, title: 'Klasszikus Vaníliás Fagylalt', cat: 'Klasszikus Fagylalt', time: '40 perc', diff: 'Közepes', img: `${BASE}/images/recipe-1.webp`, hasVideo: true },
  { id: 2, title: 'Frissítő Epres Sorbet', cat: 'Sorbet', time: '15 perc', diff: 'Könnyű', img: `${BASE}/images/recipe-2.webp`, hasVideo: true },
  { id: 3, title: 'Sűrű Csokis Parfé', cat: 'Parfé', time: '45 perc', diff: 'Haladó', img: `${BASE}/images/recipe-3.webp`, hasVideo: false },
  { id: 4, title: 'Olasz Pisztácia Gelato', cat: 'Gelato', time: '35 perc', diff: 'Közepes', img: `${BASE}/images/recipe-4.webp`, hasVideo: true },
  { id: 5, title: 'Keto Csokoládé Fagylalt', cat: 'Keto', time: '20 perc', diff: 'Könnyű', img: `${BASE}/images/recipe-5.webp`, hasVideo: false },
  { id: 6, title: 'Citromos Levendula Sorbet', cat: 'Sorbet', time: '15 perc', diff: 'Könnyű', img: `${BASE}/images/recipe-6.webp`, hasVideo: false },
];

const FLAVORS = [
  { name: 'Vanília', emoji: '🍦', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/vaniliaiz_fagylalt_jegkrem_bourbon_hideg_desszert_fagyi.com.webp`, accent: 'rgba(180,120,30,0.6)' },
  { name: 'Csokoládé', emoji: '🍫', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/csokoladeiz_fagylalt_jegkrem_etcsokolade_hideg_desszert_fagyi.com.webp`, accent: 'rgba(100,50,10,0.7)' },
  { name: 'Eper', emoji: '🍓', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/eperiz_fagylalt_jegkrem_friss_eper_hideg_desszert_fagyi.com.webp`, accent: 'rgba(200,30,60,0.6)' },
  { name: 'Pisztácia', emoji: '🌿', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/pisztaciaiz_fagylalt_jegkrem_olasz_hideg_desszert_fagyi.com.webp`, accent: 'rgba(30,120,60,0.6)' },
  { name: 'Citrom', emoji: '🍋', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/citromiz_fagylalt_jegkrem_citrusos_frissito_hideg_desszert_fagyi.com.webp`, accent: 'rgba(180,170,20,0.6)' },
  { name: 'Málna', emoji: '🫐', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/malnaiz_fagylalt_jegkrem_bogyos_hideg_desszert_fagyi.com.webp`, accent: 'rgba(180,30,120,0.6)' },
  { name: 'Karamell', emoji: '🍬', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/karamelliz_fagylalt_jegkrem_karamellos_hideg_desszert_fagyi.com.webp`, accent: 'rgba(200,100,20,0.6)' },
  { name: 'Kókusz', emoji: '🥥', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/kokusziz_fagylalt_jegkrem_tropikus_hideg_desszert_fagyi.com.webp`, accent: 'rgba(20,140,160,0.6)' },
];

const VIDEO_GALLERY = [
  { title: 'Vaníliás fagylalt készítése', sub: 'Crème anglaise alap lépésről lépésre', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/vaniliasfagyi_jegkremvaniliabol_fagyi_hideg_desszert_fagyi.com.webp`, dur: '8:24' },
  { title: 'Hot Fudge Sundae titka', sub: 'Meleg csokoládé szósz és tejszínhab', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/hotfudgesundae_fagyi_jegkrem_melegcsoki_sundae_hideg_desszert_fagyi.com.webp`, dur: '5:12' },
  { title: 'Espresso Gelato – Milano stílus', sub: 'Autentikus olasz kávégelato recept', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/espressogelato_olaszfagyi_jegkremespressobol_kavesgelato_fagyi.com.webp`, dur: '11:05' },
  { title: 'Csokis szenvedély – Valrhona', sub: 'Prémium étcsokoládéval, tengeri sóval', img: `${BASE}/images/fagylalt_receptek_jegkrem_fagyi/csokoladefagyi_jegkremcsokoladebol_fagyi_hideg_desszert_fagyi.com.webp`, dur: '7:38' },
];

const STORES = [
  { name: 'Gelato Mio Budapest', city: 'Budapest', address: '1051 Budapest, Sas utca 12.', rating: '4.9', hours: 'H–V: 10:00–21:00', desc: 'Az igazi olasz életérzés a bazilika árnyékában. Kézműves fagyijaink friss tejből és prémium pisztáciából készülnek.' },
  { name: 'Hűsítő Cseppek', city: 'Debrecen', address: '4024 Debrecen, Piac utca 45.', rating: '4.8', hours: 'H–V: 11:00–20:00', desc: 'Családi fagyizónk évtizedek óta várja a debrecenieket. Helyi gyümölcsökből készült sorbetjeink legendásak.' },
  { name: 'Fagyi Kert', city: 'Pécs', address: '7621 Pécs, Király utca 9.', rating: '4.7', hours: 'K–V: 10:30–21:30', desc: 'Medgyes-diós és levendulás különlegességek egy gyönyörű, belső udvaros teraszon.' },
];

const Gold = '#D4A853';
const Bg = '#1A0F0A';
const TextLight = '#FFF8F0';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;1,500&family=Inter:wght@300;400;500;600&display=swap');
  .pf-serif { font-family: 'Playfair Display', Georgia, serif; }
  .pf-sans { font-family: 'Inter', system-ui, sans-serif; }
  .gold-grad { background: linear-gradient(to right, #D4A853, #F9DF9F); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
  .pf-card:hover .pf-img { transform: scale(1.06); }
  .pf-img { transition: transform 0.7s ease; }
  .pf-card { transition: box-shadow 0.3s ease, transform 0.3s ease; }
  .pf-card:hover { transform: translateY(-4px); box-shadow: 0 20px 60px rgba(212,168,83,0.15); }
  .pf-hide-scroll::-webkit-scrollbar { display: none; }
  .pf-hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }
  .pf-vcard:hover .pf-overlay { opacity: 1; }
  .pf-overlay { opacity: 0; transition: opacity 0.3s; }
`;

// Logo SVG inline
const Logo = () => (
  <svg width="36" height="36" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ borderRadius: 8 }}>
    <rect width="180" height="180" rx="36" fill="#FF3C00"/>
    <text x="90" y="130" textAnchor="middle" fontSize="110" fill="white">🍦</text>
  </svg>
);

export function PremiumFull() {
  const [slide, setSlide] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setProgress(0);
    const step = 100 / (7000 / 50);
    const prog = setInterval(() => setProgress(p => Math.min(p + step, 100)), 50);
    const timer = setInterval(() => { setSlide(s => (s + 1) % SLIDES.length); setProgress(0); }, 7000);
    return () => { clearInterval(prog); clearInterval(timer); };
  }, [slide]);

  const s = SLIDES[slide];

  return (
    <div className="pf-sans" style={{ background: Bg, color: TextLight, minHeight: '100vh', overflowX: 'hidden' }}>
      <style>{css}</style>

      {/* ── NAV ── */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, padding: '16px 48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(26,15,10,0.88)', backdropFilter: 'blur(16px)', borderBottom: `1px solid ${Gold}18` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Logo />
          <span className="pf-serif" style={{ fontSize: 22, fontWeight: 700, color: Gold, letterSpacing: 3, textTransform: 'uppercase' }}>fagyi.com</span>
        </div>
        <div style={{ display: 'flex', gap: 36, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', color: `${TextLight}cc` }}>
          {['Receptek', 'Fagyizók', 'Ízek', 'Magazin', 'Hirdetés'].map(l => (
            <a key={l} href="#" style={{ color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.color = Gold)}
              onMouseLeave={e => (e.currentTarget.style.color = `${TextLight}cc`)}>{l}</a>
          ))}
        </div>
        <button style={{ padding: '10px 28px', border: `1px solid ${Gold}60`, background: 'transparent', color: Gold, borderRadius: 999, fontSize: 13, letterSpacing: 2, textTransform: 'uppercase', cursor: 'pointer' }}>
          Belépés
        </button>
      </nav>

      {/* ── HERO SLIDER ── */}
      <section style={{ position: 'relative', height: '88vh', minHeight: 640, overflow: 'hidden' }}>
        {SLIDES.map((sl, i) => (
          <div key={i} style={{ position: 'absolute', inset: 0, opacity: i === slide ? 1 : 0, transition: 'opacity 1.2s ease', zIndex: i === slide ? 5 : 0 }}>
            <img src={sl.img} alt={sl.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(26,15,10,0.97) 0%, rgba(26,15,10,0.5) 50%, rgba(26,15,10,0.1) 100%)' }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(26,15,10,0.5) 0%, transparent 60%)' }} />
          </div>
        ))}

        {/* Content */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 20, display: 'flex', alignItems: 'center', padding: '0 80px', paddingTop: 80 }}>
          <div style={{ maxWidth: 680 }}>
            {s.tag && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 20, padding: '6px 18px', borderRadius: 999, fontSize: 12, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', background: `${s.accent}cc`, border: '1px solid rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)' }}>
                {s.video && <Play size={12} fill="white" />}
                {s.tag}
              </div>
            )}
            <h1 className="pf-serif" style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.1, marginBottom: 20, color: TextLight }}>
              {s.title.split(' ').map((word, i, arr) => i === arr.length - 1
                ? <span key={i} style={{ fontStyle: 'italic', color: s.accent }}> {word}</span>
                : <span key={i}>{word} </span>
              )}
            </h1>
            <p style={{ fontSize: 18, color: `${TextLight}cc`, marginBottom: 36, lineHeight: 1.7, maxWidth: 540 }}>{s.sub}</p>
            <div style={{ display: 'flex', gap: 14 }}>
              <button style={{ padding: '16px 36px', borderRadius: 999, background: s.accent, color: '#fff', fontWeight: 700, fontSize: 15, border: 'none', cursor: 'pointer', boxShadow: `0 0 40px -8px ${s.accent}` }}>
                {s.video ? '▶ Videós recept' : 'Recept megtekintése'}
              </button>
              <button style={{ padding: '16px 36px', borderRadius: 999, background: 'rgba(255,255,255,0.08)', color: TextLight, fontWeight: 500, fontSize: 15, border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer', backdropFilter: 'blur(8px)' }}>
                Fagyizót keresek
              </button>
            </div>
          </div>
        </div>

        {/* Slide counter */}
        <div style={{ position: 'absolute', top: 96, right: 48, zIndex: 30, fontSize: 12, color: `${TextLight}66`, fontFamily: 'monospace', background: 'rgba(0,0,0,0.3)', padding: '4px 14px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.1)' }}>
          {slide + 1} / {SLIDES.length}
        </div>

        {/* Arrows */}
        {[['left', '←', () => setSlide(s => (s - 1 + SLIDES.length) % SLIDES.length)], ['right', '→', () => setSlide(s => (s + 1) % SLIDES.length)]].map(([side, icon, fn]) => (
          <button key={side as string} onClick={fn as () => void} style={{ position: 'absolute', [side as string]: 24, top: '50%', transform: 'translateY(-50%)', zIndex: 30, width: 48, height: 48, borderRadius: '50%', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(6px)' }}>
            {icon as string}
          </button>
        ))}

        {/* Bottom progress + dots */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 30 }}>
          <div style={{ height: 3, background: 'rgba(255,255,255,0.1)' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: s.accent, transition: 'width 0.05s linear' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, padding: '16px 0' }}>
            {SLIDES.map((sl, i) => (
              <button key={i} onClick={() => setSlide(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                {sl.video
                  ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 24, height: 24, borderRadius: '50%', border: `1px solid ${i === slide ? '#fff' : 'rgba(255,255,255,0.35)'}`, background: i === slide ? 'rgba(255,255,255,0.15)' : 'transparent' }}>
                      <Play size={10} fill="white" style={{ opacity: i === slide ? 1 : 0.5 }} />
                    </span>
                  : <span style={{ display: 'block', borderRadius: 999, background: i === slide ? s.accent : 'rgba(255,255,255,0.35)', width: i === slide ? 24 : 10, height: 10, transition: 'all 0.3s' }} />
                }
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section style={{ background: `${Gold}15`, borderTop: `1px solid ${Gold}30`, borderBottom: `1px solid ${Gold}30`, padding: '28px 80px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', textAlign: 'center' }}>
          {[['999', 'Recept'], ['50+', 'Fagyizó'], ['18', 'Kategória'], ['10 000+', 'Olvasó']].map(([n, l], i) => (
            <div key={i} style={{ padding: '8px 24px', borderLeft: i > 0 ? `1px solid ${Gold}30` : 'none' }}>
              <div className="pf-serif gold-grad" style={{ fontSize: 40, fontWeight: 800, lineHeight: 1 }}>{n}</div>
              <div style={{ fontSize: 11, color: `${TextLight}77`, textTransform: 'uppercase', letterSpacing: 2, marginTop: 6 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURED RECIPES ── */}
      <section style={{ padding: '80px 80px 64px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 48 }}>
          <div>
            <p style={{ fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', color: Gold, marginBottom: 10 }}>Válogatott receptek</p>
            <h2 className="pf-serif" style={{ fontSize: 48, fontWeight: 800, color: TextLight }}>Legjobb Receptek</h2>
            <p style={{ color: `${TextLight}88`, marginTop: 10, fontSize: 16, maxWidth: 480 }}>Készíts kézműves fagylaltot otthon! Válogatott receptjeinkkel garantált a siker.</p>
          </div>
          <a href="#" style={{ display: 'flex', alignItems: 'center', gap: 6, color: Gold, fontWeight: 600, textDecoration: 'none', fontSize: 14, letterSpacing: 1 }}>
            Összes recept <ArrowRight size={16} />
          </a>
        </div>

        {/* Row 1 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24, marginBottom: 32 }}>
          {RECIPES.slice(0, 3).map(r => (
            <div key={r.id} className="pf-card" style={{ borderRadius: 20, overflow: 'hidden', background: '#2A1A10', border: `1px solid ${Gold}20`, cursor: 'pointer' }}>
              <div style={{ height: 220, overflow: 'hidden', position: 'relative' }}>
                <img src={r.img} alt={r.title} className="pf-img" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(26,15,10,0.85)', backdropFilter: 'blur(6px)', padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700, color: Gold, border: `1px solid ${Gold}40` }}>{r.diff}</div>
                {r.hasVideo && (
                  <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)', padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Play size={10} fill="white" /> Videós
                  </div>
                )}
              </div>
              <div style={{ padding: '20px 24px 24px' }}>
                <p style={{ fontSize: 11, color: Gold, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>{r.cat}</p>
                <h3 className="pf-serif" style={{ fontSize: 20, fontWeight: 700, color: TextLight, marginBottom: 10 }}>{r.title}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: `${TextLight}66`, fontSize: 13, marginBottom: 18 }}>
                  <Clock size={13} /> {r.time} elkészítés
                </div>
                <div style={{ textAlign: 'center', padding: '10px', borderRadius: 12, border: `1px solid ${Gold}40`, color: Gold, fontSize: 13, fontWeight: 600, letterSpacing: 1 }}>
                  Mutasd a receptet →
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* AD ZONE – leaderboard */}
        <div style={{ margin: '0 0 32px', padding: '20px 32px', background: `${Gold}08`, border: `1px dashed ${Gold}30`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 60, height: 60, borderRadius: 12, background: `${Gold}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>🍦</div>
            <div>
              <p style={{ fontSize: 10, letterSpacing: 3, textTransform: 'uppercase', color: `${Gold}88`, marginBottom: 4 }}>Hirdetés · Kiemelt szponzor</p>
              <p className="pf-serif" style={{ fontSize: 18, fontWeight: 600, color: TextLight }}>Az Ön cégének neve itt jelenhet meg</p>
              <p style={{ fontSize: 13, color: `${TextLight}66` }}>Érjen el havonta <strong style={{ color: Gold }}>50 000+</strong> fagylaltrajongót!</p>
            </div>
          </div>
          <button style={{ padding: '12px 28px', border: `1px solid ${Gold}`, background: 'transparent', color: Gold, borderRadius: 999, fontWeight: 600, fontSize: 13, cursor: 'pointer', letterSpacing: 1 }}>
            Szponzorálok!
          </button>
        </div>

        {/* Row 2 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
          {RECIPES.slice(3).map(r => (
            <div key={r.id} className="pf-card" style={{ borderRadius: 20, overflow: 'hidden', background: '#2A1A10', border: `1px solid ${Gold}20`, cursor: 'pointer' }}>
              <div style={{ height: 220, overflow: 'hidden', position: 'relative' }}>
                <img src={r.img} alt={r.title} className="pf-img" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(26,15,10,0.85)', backdropFilter: 'blur(6px)', padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700, color: Gold, border: `1px solid ${Gold}40` }}>{r.diff}</div>
                {r.hasVideo && (
                  <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(0,0,0,0.7)', padding: '4px 12px', borderRadius: 999, fontSize: 11, color: '#fff', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Play size={10} fill="white" /> Videós
                  </div>
                )}
              </div>
              <div style={{ padding: '20px 24px 24px' }}>
                <p style={{ fontSize: 11, color: Gold, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 }}>{r.cat}</p>
                <h3 className="pf-serif" style={{ fontSize: 20, fontWeight: 700, color: TextLight, marginBottom: 10 }}>{r.title}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: `${TextLight}66`, fontSize: 13, marginBottom: 18 }}>
                  <Clock size={13} /> {r.time} elkészítés
                </div>
                <div style={{ textAlign: 'center', padding: '10px', borderRadius: 12, border: `1px solid ${Gold}40`, color: Gold, fontSize: 13, fontWeight: 600 }}>
                  Mutasd a receptet →
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <button style={{ padding: '16px 48px', borderRadius: 999, background: Gold, color: Bg, fontWeight: 800, fontSize: 15, border: 'none', cursor: 'pointer', letterSpacing: 1 }}>
            Összes recept megtekintése →
          </button>
        </div>
      </section>

      {/* ── ÍZVILÁG + SIDEBAR AD ── */}
      <section style={{ padding: '0 80px 80px', display: 'flex', gap: 48 }}>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', color: Gold, marginBottom: 10 }}>Fedezd fel</p>
          <h2 className="pf-serif" style={{ fontSize: 44, fontWeight: 800, color: TextLight, marginBottom: 8 }}>Ízvilág</h2>
          <p style={{ color: `${TextLight}88`, marginBottom: 32, fontSize: 16 }}>Milyen kedved van ma? Válaszd ki a kedvencedet!</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
            {FLAVORS.map((f, i) => (
              <div key={i} style={{ aspectRatio: '1', borderRadius: 16, overflow: 'hidden', position: 'relative', cursor: 'pointer' }}>
                <img src={f.img} alt={f.name} className="pf-img" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to bottom, ${f.accent} 0%, rgba(26,15,10,0.5) 100%)`, opacity: 0.55 }} />
                <div style={{ position: 'absolute', top: 8, left: 8, fontSize: 20 }}>{f.emoji}</div>
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '8px 12px', background: 'linear-gradient(to top, rgba(26,15,10,0.85), transparent)' }}>
                  <span className="pf-serif" style={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>{f.name}</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20 }}>
            <a href="#" style={{ color: Gold, fontWeight: 600, textDecoration: 'none', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              Összes íz felfedezése <ArrowRight size={14} />
            </a>
          </div>
        </div>

        {/* Sidebar Ad */}
        <div style={{ width: 280, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 80 }}>
          <div style={{ padding: '28px 24px', background: `${Gold}10`, border: `1px solid ${Gold}30`, borderRadius: 20, textAlign: 'center' }}>
            <p style={{ fontSize: 10, letterSpacing: 3, textTransform: 'uppercase', color: `${Gold}88`, marginBottom: 16 }}>Hirdetés</p>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🍧</div>
            <p className="pf-serif" style={{ fontSize: 16, fontWeight: 600, color: TextLight, marginBottom: 8 }}>Prémium Hirdetési Hely</p>
            <p style={{ fontSize: 12, color: `${TextLight}66`, marginBottom: 16, lineHeight: 1.6 }}>300×250 px téglalapszalag. Ideális márkatudatosság növelésre.</p>
            <button style={{ padding: '10px 20px', border: `1px solid ${Gold}`, background: 'transparent', color: Gold, borderRadius: 999, fontSize: 12, cursor: 'pointer' }}>Foglalj helyet</button>
          </div>
          <div style={{ padding: '28px 24px', background: '#2A1A10', border: `1px solid ${Gold}20`, borderRadius: 20, textAlign: 'center' }}>
            <p style={{ fontSize: 10, letterSpacing: 3, textTransform: 'uppercase', color: `${Gold}88`, marginBottom: 12 }}>Heti tipp</p>
            <div style={{ fontSize: 36, marginBottom: 12 }}>💡</div>
            <p className="pf-serif" style={{ fontSize: 15, fontWeight: 600, color: TextLight, marginBottom: 8 }}>Tökéletes gombócformázás</p>
            <p style={{ fontSize: 12, color: `${TextLight}66`, lineHeight: 1.6 }}>Mártsd a kanalat langyos vízbe, és így tökéletes gömböket kaphatsz.</p>
          </div>
        </div>
      </section>

      {/* ── VIDEO GALÉRIA ── */}
      <section style={{ padding: '72px 80px', background: '#120A06' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40 }}>
          <div>
            <p style={{ fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', color: Gold, marginBottom: 10 }}>Mozgóképes receptek</p>
            <h2 className="pf-serif" style={{ fontSize: 44, fontWeight: 800, color: TextLight }}>Videós Galéria</h2>
            <p style={{ color: `${TextLight}88`, marginTop: 8, fontSize: 16 }}>Nézd meg lépésről lépésre, hogyan készülnek a legjobb fagylaltok.</p>
          </div>
          <a href="#" style={{ display: 'flex', alignItems: 'center', gap: 6, color: Gold, fontWeight: 600, textDecoration: 'none', fontSize: 14 }}>
            Összes videó <ArrowRight size={16} />
          </a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 20 }}>
          {VIDEO_GALLERY.map((v, i) => (
            <div key={i} className="pf-vcard" style={{ borderRadius: 16, overflow: 'hidden', position: 'relative', cursor: 'pointer', aspectRatio: '16/10' }}>
              <img src={v.img} alt={v.title} className="pf-img" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(26,15,10,0.9), rgba(26,15,10,0.3))' }} />
              {/* Play button overlay */}
              <div className="pf-overlay" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(26,15,10,0.4)' }}>
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: Gold, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Play size={20} fill={Bg} style={{ color: Bg }} />
                </div>
              </div>
              {/* Duration badge */}
              <div style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.75)', padding: '3px 10px', borderRadius: 999, fontSize: 11, color: '#fff', fontFamily: 'monospace' }}>{v.dur}</div>
              {/* Play icon bottom */}
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '12px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <Play size={12} fill={Gold} style={{ color: Gold }} />
                  <span style={{ fontSize: 10, color: Gold, textTransform: 'uppercase', letterSpacing: 1.5 }}>Videós recept</span>
                </div>
                <p className="pf-serif" style={{ fontSize: 14, fontWeight: 600, color: TextLight, lineHeight: 1.3 }}>{v.title}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── LEADERBOARD AD 2 ── */}
      <section style={{ padding: '32px 80px', background: Bg }}>
        <div style={{ padding: '24px 40px', background: `${Gold}08`, border: `1px dashed ${Gold}25`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, minHeight: 100 }}>
          <div style={{ fontSize: 10, letterSpacing: 3, textTransform: 'uppercase', color: `${Gold}66` }}>Hirdetés — 728×90 leaderboard</div>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <span className="pf-serif" style={{ fontSize: 20, color: `${TextLight}44` }}>Az Ön hirdetése itt jelenhet meg</span>
          </div>
          <button style={{ padding: '10px 24px', border: `1px solid ${Gold}40`, background: 'transparent', color: Gold, borderRadius: 999, fontSize: 12, cursor: 'pointer', flexShrink: 0 }}>Hirdetés feladása</button>
        </div>
      </section>

      {/* ── STORES ── */}
      <section style={{ padding: '72px 80px', background: '#120A06' }}>
        <div style={{ textAlign: 'center', marginBottom: 52 }}>
          <p style={{ fontSize: 11, letterSpacing: 4, textTransform: 'uppercase', color: Gold, marginBottom: 10 }}>Felfedezésre vár</p>
          <h2 className="pf-serif" style={{ fontSize: 44, fontWeight: 800, color: TextLight, marginBottom: 12 }}>Kiemelt Üzleteink</h2>
          <p style={{ color: `${TextLight}88`, fontSize: 16, maxWidth: 480, margin: '0 auto' }}>Látogass el Magyarország legkiválóbb cukrászdáiba és fagyizóiba.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24, marginBottom: 40 }}>
          {STORES.map((st, i) => (
            <div key={i} className="pf-card" style={{ borderRadius: 20, background: '#2A1A10', border: `1px solid ${Gold}20`, padding: '28px 28px 24px', cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <h3 className="pf-serif" style={{ fontSize: 20, fontWeight: 700, color: TextLight, marginBottom: 4 }}>{st.name}</h3>
                  <p style={{ fontSize: 12, color: Gold, letterSpacing: 2, textTransform: 'uppercase' }}>{st.city}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: `${Gold}18`, padding: '4px 10px', borderRadius: 8, fontSize: 13, fontWeight: 700, color: Gold }}>
                  <Star size={12} fill={Gold} /> {st.rating}
                </div>
              </div>
              <p style={{ fontSize: 14, color: `${TextLight}77`, marginBottom: 12, lineHeight: 1.6 }}>{st.desc}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: `${TextLight}66`, marginBottom: 6 }}>
                <MapPin size={13} style={{ color: Gold, flexShrink: 0 }} /> {st.address}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: `${TextLight}66`, marginBottom: 20 }}>
                <Clock size={13} style={{ color: '#94D1BD', flexShrink: 0 }} /> {st.hours}
              </div>
              <div style={{ textAlign: 'center', padding: '10px', borderRadius: 12, border: `1px solid ${Gold}40`, color: Gold, fontSize: 13, fontWeight: 600 }}>
                Megnézem →
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center' }}>
          <button style={{ padding: '16px 48px', borderRadius: 999, background: TextLight, color: Bg, fontWeight: 800, fontSize: 15, border: 'none', cursor: 'pointer' }}>
            Térkép megnyitása
          </button>
        </div>
      </section>

      {/* ── NEWSLETTER ── */}
      <section style={{ padding: '80px 80px', background: `linear-gradient(135deg, #3D1A08, #1A0F0A)`, position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
        <div style={{ position: 'absolute', top: -100, left: '50%', transform: 'translateX(-50%)', width: 600, height: 600, background: `${Gold}12`, borderRadius: '50%', filter: 'blur(80px)' }} />
        <div style={{ position: 'relative', zIndex: 10 }}>
          <div style={{ marginBottom: 20 }}>
            <IceCream size={48} style={{ color: Gold }} />
          </div>
          <h2 className="pf-serif" style={{ fontSize: 52, fontWeight: 800, color: TextLight, marginBottom: 12 }}>Maradj Gombóc Közelben!</h2>
          <p style={{ fontSize: 18, color: `${TextLight}88`, maxWidth: 520, margin: '0 auto 40px', lineHeight: 1.7 }}>
            Iratkozz fel hírlevelünkre, hogy elsőként értesülj az új receptekről, szezonális ízekről és a legjobb hazai fagyizókról.
          </p>
          <div style={{ display: 'flex', gap: 12, maxWidth: 480, margin: '0 auto' }}>
            <input type="email" placeholder="E-mail címed..." style={{ flex: 1, padding: '16px 24px', borderRadius: 999, background: 'rgba(255,248,240,0.08)', border: `1px solid ${Gold}40`, color: TextLight, fontSize: 15, outline: 'none' }} />
            <button style={{ padding: '16px 28px', borderRadius: 999, background: Gold, color: Bg, fontWeight: 800, fontSize: 15, border: 'none', cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Mail size={16} /> Feliratkozom
            </button>
          </div>
          <p style={{ fontSize: 12, color: `${TextLight}44`, marginTop: 16 }}>Nincs spam. Bármikor leiratkozhatsz.</p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: '#0D0705', padding: '48px 80px 32px', borderTop: `1px solid ${Gold}15` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <Logo />
              <span className="pf-serif" style={{ fontSize: 20, fontWeight: 700, color: Gold, letterSpacing: 3, textTransform: 'uppercase' }}>fagyi.com</span>
            </div>
            <p style={{ fontSize: 13, color: `${TextLight}55`, maxWidth: 280, lineHeight: 1.7 }}>Magyarország legnagyobb fagylalt portálja. 999 recept, 50+ fagyizó, 18 kategória.</p>
          </div>
          {[
            ['Receptek', ['Klasszikus', 'Gelato', 'Sorbet', 'Parfé', 'Keto', 'Vegán']],
            ['Felfedezés', ['Fagyizók', 'Ízek', 'Magazin', 'Tippek']],
            ['Infó', ['Rólunk', 'Hirdetés', 'Kapcsolat', 'Adatvédelem']],
          ].map(([title, links]) => (
            <div key={title as string}>
              <p style={{ fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', color: Gold, marginBottom: 16 }}>{title as string}</p>
              {(links as string[]).map(l => (
                <a key={l} href="#" style={{ display: 'block', color: `${TextLight}55`, fontSize: 13, textDecoration: 'none', marginBottom: 10 }}>{l}</a>
              ))}
            </div>
          ))}
        </div>
        <div style={{ borderTop: `1px solid ${Gold}12`, paddingTop: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontSize: 12, color: `${TextLight}33` }}>© 2024 fagyi.com — Minden jog fenntartva.</p>
          <p style={{ fontSize: 12, color: `${TextLight}33` }}>Szeretettel készítve 🍦 Magyarországon</p>
        </div>
      </footer>
    </div>
  );
}
