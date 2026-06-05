import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, MapPin, ArrowRight, IceCream, Star } from 'lucide-react';

const slides = [
  { id: 1, title: 'A nyár íze', subtitle: 'Kézműves epres csodák', gradient: 'linear-gradient(135deg, #ff6b8a, #ff4757)', emoji: '🍓' },
  { id: 2, title: 'Krémes tökéletesség', subtitle: 'Klasszikus madagaszkári vanília', gradient: 'linear-gradient(135deg, #ffd89b, #f9a825)', emoji: '🍦' },
  { id: 3, title: 'Zöld arany', subtitle: 'Szicíliai pisztácia gelato', gradient: 'linear-gradient(135deg, #11998e, #38ef7d)', emoji: '🌿' },
  { id: 4, title: 'Édes bűnbeesés', subtitle: 'Dupla étcsokoládé álom', gradient: 'linear-gradient(135deg, #3d1c02, #8B4513)', emoji: '🍫' },
  { id: 5, title: 'Erdei varázs', subtitle: 'Málnás-szedres frissítő', gradient: 'linear-gradient(135deg, #fc5c7d, #6a3093)', emoji: '🍇' },
  { id: 6, title: 'Sós karamell', subtitle: 'Az édes és sós harmóniája', gradient: 'linear-gradient(135deg, #c79081, #dfa579)', emoji: '🍮' },
  { id: 7, title: 'Trópusi napfény', subtitle: 'Mangó és maracuja sorbet', gradient: 'linear-gradient(135deg, #f7971e, #ffd200)', emoji: '🥭' },
  { id: 8, title: 'Kávészünet', subtitle: 'Intenzív espresso jégkrém', gradient: 'linear-gradient(135deg, #1a1a2e, #16213e)', emoji: '☕' },
];

const categories = [
  { name: 'Klasszikus', emoji: '🍦' },
  { name: 'Gelato', emoji: '🇮🇹' },
  { name: 'Gyümölcs', emoji: '🍓' },
  { name: 'Vegán', emoji: '🌱' },
  { name: 'Keto', emoji: '🥑' },
  { name: 'Parfé', emoji: '🧁' },
  { name: 'Sorbet', emoji: '❄️' },
  { name: 'Gyerekeknek', emoji: '👶' },
  { name: 'Alkoholos', emoji: '🥃' },
  { name: 'Prémium', emoji: '💎' },
];

const recipes = [
  { name: 'Vaníliás Fagylalt', emoji: '🍦', bg: '#fdfbfb', bg2: '#ebedee', color: '#92400e', cat: 'Klasszikus' },
  { name: 'Olasz Gelato', emoji: '🇮🇹', bg: '#84fab0', bg2: '#8fd3f4', color: '#065f46', cat: 'Olasz' },
  { name: 'Csokis Fagylalt', emoji: '🍫', bg: '#434343', bg2: '#000000', color: '#fef3c7', cat: 'Csokoládé' },
  { name: 'Eper Parfé', emoji: '🍓', bg: '#ff0844', bg2: '#ffb199', color: '#fff1f2', cat: 'Gyümölcsös' },
  { name: 'Citromos Sorbet', emoji: '🍋', bg: '#f6d365', bg2: '#fda085', color: '#7c2d12', cat: 'Frissítő' },
  { name: 'Matcha Gelato', emoji: '🍵', bg: '#0ba360', bg2: '#3cba92', color: '#ecfdf5', cat: 'Különleges' },
];

const flavors = [
  { name: 'Eper', emoji: '🍓', bg: '#ffe4e6', border: '#fecdd3' },
  { name: 'Csoki', emoji: '🍫', bg: '#e7e5e4', border: '#d6d3d1' },
  { name: 'Menta', emoji: '🌿', bg: '#d1fae5', border: '#a7f3d0' },
  { name: 'Citrom', emoji: '🍋', bg: '#fef9c3', border: '#fde68a' },
  { name: 'Áfonya', emoji: '🫐', bg: '#e0e7ff', border: '#c7d2fe' },
  { name: 'Barack', emoji: '🍑', bg: '#ffedd5', border: '#fed7aa' },
  { name: 'Matcha', emoji: '🍵', bg: '#dcfce7', border: '#bbf7d0' },
  { name: 'Mogyoró', emoji: '🥜', bg: '#fef3c7', border: '#fde68a' },
];

const shops = [
  { name: 'Gelarto Rosa', location: 'Budapest, Szent István tér', rating: '4.9', emoji: '🌹', bg: '#fff1f2', bg2: '#fce7f3' },
  { name: 'Levendula Kézműves', location: 'Szeged, Dóm tér', rating: '4.8', emoji: '💜', bg: '#f5f3ff', bg2: '#ede9fe' },
  { name: 'Hisztéria Cremeria', location: 'Balatonfüred, Tagore', rating: '4.7', emoji: '🌊', bg: '#ecfeff', bg2: '#cffafe' },
];

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,600&display=swap');
  .fd-serif { font-family: 'Playfair Display', serif; }
  .fd-hide-scroll::-webkit-scrollbar { display: none; }
  .fd-hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }
  .fd-hero-clip { clip-path: polygon(0 0, 100% 0, 100% 92%, 0 100%); }
  .fd-card-hover { transition: transform 0.4s ease, box-shadow 0.4s ease; }
  .fd-card-hover:hover { transform: translateY(-8px); }
`;

export function ImprovedDesign() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCurrent(p => (p + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, []);

  const prev = () => setCurrent(p => (p - 1 + slides.length) % slides.length);
  const next = () => setCurrent(p => (p + 1) % slides.length);

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: '#FFFCF5', color: '#2E241F', overflowX: 'hidden', minHeight: '100vh' }}>
      <style>{css}</style>

      {/* NAV */}
      <nav style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 50, padding: '24px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff' }}>
        <div className="fd-serif" style={{ fontSize: 28, fontWeight: 700, fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: 8, textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
          <IceCream size={28} style={{ color: '#F5A83D' }} />
          fagyi.com
        </div>
        <div style={{ display: 'flex', gap: 32, fontWeight: 500, fontSize: 15, textShadow: '0 1px 4px rgba(0,0,0,0.2)' }}>
          {['Receptek', 'Fagyizók', 'Magazin', 'Rólunk'].map(l => (
            <a key={l} href="#" style={{ color: '#fff', textDecoration: 'none' }}>{l}</a>
          ))}
        </div>
        <button style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.35)', color: '#fff', padding: '10px 24px', borderRadius: 999, fontWeight: 600, cursor: 'pointer', fontSize: 14 }}>
          Belépés
        </button>
      </nav>

      {/* HERO SLIDER */}
      <header className="fd-hero-clip" style={{ position: 'relative', height: '88vh', minHeight: 600, overflow: 'hidden' }}>
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            style={{
              position: 'absolute', inset: 0,
              background: slide.gradient,
              opacity: i === current ? 1 : 0,
              zIndex: i === current ? 10 : 0,
              transition: 'opacity 1s ease',
            }}
          >
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '28px 28px' }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 80px', paddingTop: 80, zIndex: 20 }}>
              <div style={{ maxWidth: 520, background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 32, padding: '48px 52px', boxShadow: '0 32px 64px rgba(0,0,0,0.18)' }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>{slide.emoji}</div>
                <h1 className="fd-serif" style={{ fontSize: 58, fontWeight: 800, color: '#fff', marginBottom: 14, lineHeight: 1.1, textShadow: '0 4px 12px rgba(0,0,0,0.25)' }}>
                  {slide.title}
                </h1>
                <p style={{ fontSize: 20, color: 'rgba(255,255,255,0.9)', marginBottom: 32, fontWeight: 500 }}>{slide.subtitle}</p>
                <button style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#2E241F', color: '#fff', padding: '16px 32px', borderRadius: 999, fontWeight: 700, fontSize: 16, border: 'none', cursor: 'pointer', boxShadow: '0 8px 24px rgba(46,36,31,0.4)' }}>
                  Recept megtekintése <ArrowRight size={20} />
                </button>
              </div>
            </div>
            <div style={{ position: 'absolute', right: 80, top: '50%', transform: 'translateY(-30%)', fontSize: 220, opacity: 0.25, zIndex: 5, userSelect: 'none', filter: 'drop-shadow(0 0 40px rgba(0,0,0,0.2))' }}>
              {slide.emoji}
            </div>
          </div>
        ))}

        {/* Controls */}
        <div style={{ position: 'absolute', bottom: 40, left: 0, right: 0, zIndex: 30, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '0 80px' }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={prev} style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.4)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <ChevronLeft size={22} />
            </button>
            <button onClick={next} style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.4)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
              <ChevronRight size={22} />
            </button>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                onClick={() => setCurrent(i)}
                style={{
                  width: 72, height: 44, borderRadius: 12, border: i === current ? '2px solid #fff' : '2px solid transparent',
                  background: slide.gradient, cursor: 'pointer', fontSize: 20,
                  transform: i === current ? 'scale(1.1)' : 'scale(1)',
                  transition: 'all 0.3s ease', opacity: i === current ? 1 : 0.6,
                  boxShadow: i === current ? '0 4px 16px rgba(0,0,0,0.3)' : 'none',
                }}
              >
                {slide.emoji}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* CATEGORY PILLS */}
      <section style={{ background: '#fff', borderRadius: '40px 40px 0 0', marginTop: -32, position: 'relative', zIndex: 20, padding: '32px 0 24px', boxShadow: '0 -8px 32px rgba(0,0,0,0.06)' }}>
        <div className="fd-hide-scroll" style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: '4px 48px 12px' }}>
          {categories.map((cat, i) => (
            <button key={i} style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8, padding: '10px 22px', borderRadius: 999, background: '#FFFCF5', border: '1.5px solid #d4f0e8', color: '#2E241F', fontWeight: 600, fontSize: 15, cursor: 'pointer', whiteSpace: 'nowrap', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
              <span style={{ fontSize: 18 }}>{cat.emoji}</span>
              {cat.name}
            </button>
          ))}
        </div>
      </section>

      {/* RECIPES */}
      <section style={{ background: '#fff', padding: '48px 80px 80px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 40 }}>
          <div>
            <h2 className="fd-serif" style={{ fontSize: 48, fontWeight: 800, color: '#2E241F', marginBottom: 10 }}>Legjobb Receptek</h2>
            <p style={{ fontSize: 18, color: 'rgba(46,36,31,0.65)', maxWidth: 480 }}>Otthon is elkészítheted a legfinomabb kézműves fagylaltokat.</p>
          </div>
          <a href="#" style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#EB4770', fontWeight: 700, fontSize: 16, textDecoration: 'none' }}>
            Összes recept <ArrowRight size={18} />
          </a>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gridTemplateRows: 'auto auto', gap: 20 }}>
          {/* Featured */}
          <div className="fd-card-hover" style={{ gridColumn: '1 / 3', gridRow: '1 / 3', borderRadius: 32, overflow: 'hidden', position: 'relative', minHeight: 440, cursor: 'pointer', background: `linear-gradient(135deg, ${recipes[0].bg}, ${recipes[0].bg2})`, boxShadow: '0 8px 32px rgba(235,71,112,0.12)' }}>
            <div style={{ position: 'absolute', top: 20, left: 20 }}>
              <span style={{ background: 'rgba(255,255,255,0.92)', padding: '6px 16px', borderRadius: 999, fontSize: 13, fontWeight: 700, color: '#EB4770', textTransform: 'uppercase', letterSpacing: 1 }}>{recipes[0].cat}</span>
            </div>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 140 }}>{recipes[0].emoji}</div>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '32px 36px', background: 'linear-gradient(to top, rgba(46,36,31,0.7), transparent)' }}>
              <h3 className="fd-serif" style={{ fontSize: 34, fontWeight: 800, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>{recipes[0].name}</h3>
              <div style={{ display: 'flex', gap: 20, color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: 8, fontWeight: 500 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Star size={14} fill="currentColor" /> 4.9</span>
                <span>30 perc</span>
                <span>Könnyű</span>
              </div>
            </div>
          </div>

          {/* Smaller cards */}
          {recipes.slice(1).map((r, i) => (
            <div key={i} className="fd-card-hover" style={{ borderRadius: 24, overflow: 'hidden', position: 'relative', height: 200, cursor: 'pointer', background: `linear-gradient(135deg, ${r.bg}, ${r.bg2})`, boxShadow: '0 4px 16px rgba(0,0,0,0.06)' }}>
              <div style={{ position: 'absolute', top: 14, left: 14 }}>
                <span style={{ background: 'rgba(255,255,255,0.88)', padding: '4px 12px', borderRadius: 999, fontSize: 11, fontWeight: 700, color: '#2E241F', textTransform: 'uppercase', letterSpacing: 0.8 }}>{r.cat}</span>
              </div>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72 }}>{r.emoji}</div>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '16px 20px', background: 'linear-gradient(to top, rgba(0,0,0,0.55), transparent)' }}>
                <h3 className="fd-serif" style={{ fontSize: 20, fontWeight: 700, color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.3)' }}>{r.name}</h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FLAVOR GALLERY */}
      <section style={{ background: '#2E241F', padding: '72px 80px', clipPath: 'polygon(0 5%, 100% 0, 100% 95%, 0 100%)' }}>
        <h2 className="fd-serif" style={{ fontSize: 42, fontWeight: 800, color: '#fff', textAlign: 'center', marginBottom: 52 }}>Népszerű Ízvilágok</h2>
        <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 40 }}>
          {flavors.map((f, i) => (
            <div key={i} className="fd-card-hover" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
              <div style={{ width: 88, height: 88, borderRadius: '50%', background: f.bg, border: `4px solid ${f.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}>
                {f.emoji}
              </div>
              <span style={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600, fontSize: 14, letterSpacing: 0.5 }}>{f.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* STATS BAR */}
      <section style={{ background: 'linear-gradient(90deg, #EB4770, #ff6b8a)', padding: '64px 80px', boxShadow: '0 8px 40px rgba(235,71,112,0.35)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0, textAlign: 'center', divideColor: 'rgba(255,255,255,0.2)' }}>
          {[['999', 'Recept'], ['50+', 'Fagyizó'], ['18', 'Kategória'], ['10 000+', 'Olvasó']].map(([n, l], i) => (
            <div key={i} style={{ padding: '8px 24px', borderLeft: i > 0 ? '1px solid rgba(255,255,255,0.25)' : 'none' }}>
              <div className="fd-serif" style={{ fontSize: 56, fontWeight: 800, color: '#fff', lineHeight: 1 }}>{n}</div>
              <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: 2, fontWeight: 600, marginTop: 8 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* SHOPS */}
      <section style={{ background: '#FFFCF5', padding: '80px 80px' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 className="fd-serif" style={{ fontSize: 48, fontWeight: 800, color: '#2E241F', marginBottom: 12 }}>Legjobb Fagyizók</h2>
          <p style={{ fontSize: 18, color: 'rgba(46,36,31,0.6)', maxWidth: 500, margin: '0 auto' }}>Fedezd fel a legkiválóbb kézműves fagylaltozókat országszerte.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28 }}>
          {shops.map((shop, i) => (
            <div key={i} className="fd-card-hover" style={{ borderRadius: 28, overflow: 'hidden', background: '#fff', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', border: '1px solid rgba(0,0,0,0.04)', cursor: 'pointer' }}>
              <div style={{ height: 180, background: `linear-gradient(135deg, ${shop.bg}, ${shop.bg2})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, position: 'relative' }}>
                {shop.emoji}
                <div style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(255,255,255,0.92)', padding: '5px 12px', borderRadius: 999, display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 700 }}>
                  <Star size={13} fill="#F5A83D" style={{ color: '#F5A83D' }} /> {shop.rating}
                </div>
              </div>
              <div style={{ padding: '28px 32px' }}>
                <h3 className="fd-serif" style={{ fontSize: 24, fontWeight: 800, color: '#2E241F', marginBottom: 10 }}>{shop.name}</h3>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, color: 'rgba(46,36,31,0.55)', fontSize: 15, marginBottom: 24 }}>
                  <MapPin size={16} style={{ color: '#EB4770', marginTop: 2, flexShrink: 0 }} />
                  {shop.location}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0ede6', paddingTop: 16 }}>
                  <span style={{ color: '#94D1BD', fontWeight: 700, fontSize: 14 }}>Kézműves</span>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#FFFCF5', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2E241F' }}>
                    <ArrowRight size={16} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ position: 'relative', padding: '96px 80px', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #EB4770, #c2365a, #2E241F)' }} />
        <div style={{ position: 'absolute', top: -80, right: -80, width: 400, height: 400, background: '#F5A83D', borderRadius: '50%', filter: 'blur(80px)', opacity: 0.25 }} />
        <div style={{ position: 'absolute', bottom: -80, left: -80, width: 400, height: 400, background: '#94D1BD', borderRadius: '50%', filter: 'blur(80px)', opacity: 0.25 }} />
        <div style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 24 }}>🍦</div>
          <h2 className="fd-serif" style={{ fontSize: 60, fontWeight: 800, color: '#fff', marginBottom: 20, textShadow: '0 4px 16px rgba(0,0,0,0.25)', lineHeight: 1.1 }}>
            Fedezd fel a Fagylalt Világát
          </h2>
          <p style={{ fontSize: 20, color: 'rgba(255,255,255,0.8)', maxWidth: 560, margin: '0 auto 48px', fontWeight: 500, lineHeight: 1.6 }}>
            Merülj el a receptekben, találd meg a kedvenc fagyizódat, vagy oszd meg saját kreációidat!
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
            <button style={{ padding: '18px 40px', background: '#fff', color: '#EB4770', borderRadius: 999, fontWeight: 800, fontSize: 17, border: 'none', cursor: 'pointer', boxShadow: '0 8px 32px rgba(255,255,255,0.25)' }}>
              Receptek Böngészése
            </button>
            <button style={{ padding: '18px 40px', background: 'rgba(255,255,255,0.12)', color: '#fff', borderRadius: 999, fontWeight: 700, fontSize: 17, border: '2px solid rgba(255,255,255,0.45)', cursor: 'pointer', backdropFilter: 'blur(10px)' }}>
              Fagyizók Térképe
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: '#1A1412', color: 'rgba(255,255,255,0.55)', padding: '48px 80px', textAlign: 'center' }}>
        <div className="fd-serif" style={{ fontSize: 26, fontWeight: 700, color: '#fff', marginBottom: 20, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
          <IceCream size={22} style={{ color: '#EB4770' }} />
          fagyi.com
        </div>
        <p style={{ marginBottom: 20, fontSize: 15 }}>Ahol a fagylalt szeretete összehoz minket.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 28, marginBottom: 24, fontSize: 14 }}>
          {['Rólunk', 'Kapcsolat', 'Adatvédelem', 'Hirdetés'].map(l => (
            <a key={l} href="#" style={{ color: 'rgba(255,255,255,0.55)', textDecoration: 'none' }}>{l}</a>
          ))}
        </div>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>© 2024 fagyi.com. Minden jog fenntartva.</p>
      </footer>
    </div>
  );
}
