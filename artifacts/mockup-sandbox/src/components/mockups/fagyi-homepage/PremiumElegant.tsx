import React from "react";
import { Play, ArrowRight, Star, ChevronRight, MapPin, Instagram, Facebook } from "lucide-react";

export function PremiumElegant() {
  return (
    <div className="min-h-screen bg-[#1A0F0A] text-[#FFF8F0] font-sans overflow-x-hidden selection:bg-[#D4A853] selection:text-[#1A0F0A]">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Inter:wght@300;400;500&display=swap');
        
        .font-serif {
          font-family: 'Playfair Display', serif;
        }
        .font-sans {
          font-family: 'Inter', sans-serif;
        }
        .gold-text-gradient {
          background: linear-gradient(to right, #D4A853, #F9DF9F);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-8 py-6 flex justify-between items-center backdrop-blur-md bg-[#1A0F0A]/80 border-b border-[#D4A853]/10">
        <div className="font-serif text-2xl tracking-widest font-semibold text-[#D4A853]">FAGYI.COM</div>
        <div className="hidden md:flex gap-10 text-sm tracking-widest uppercase text-[#FFF8F0]/80">
          <a href="#" className="hover:text-[#D4A853] transition-colors">Receptek</a>
          <a href="#" className="hover:text-[#D4A853] transition-colors">Fagyizók</a>
          <a href="#" className="hover:text-[#D4A853] transition-colors">Történet</a>
          <a href="#" className="hover:text-[#D4A853] transition-colors">Kapcsolat</a>
        </div>
        <button className="md:hidden text-[#D4A853]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center px-8 md:px-20 pt-20">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A0F0A]/0 via-[#1A0F0A]/50 to-[#1A0F0A]"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-[#D4A853]/10 to-transparent rounded-full blur-[120px]"></div>
        </div>
        
        <div className="relative z-10 max-w-4xl">
          <h1 className="font-serif text-5xl md:text-8xl leading-tight mb-8">
            <span className="block font-light italic text-[#FFF8F0]/80 mb-2 text-3xl md:text-5xl">Fedezd fel</span>
            A tökéletes <br/>
            <span className="gold-text-gradient font-bold">fagylalt élményt</span>
          </h1>
          <p className="text-lg md:text-xl text-[#FFF8F0]/70 max-w-xl mb-12 font-light leading-relaxed">
            Magyarország legkifinomultabb jégkrém és fagylalt gyűjteménye. Kézműves ízek, prémium fagyizók, végtelen inspiráció.
          </p>
          <button className="group relative px-8 py-4 bg-gradient-to-r from-[#D4A853] to-[#e66a5a] text-[#1A0F0A] font-semibold tracking-wider uppercase text-sm flex items-center gap-4 hover:shadow-[0_0_30px_rgba(212,168,83,0.3)] transition-all duration-300">
            Kezdés most
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y border-[#D4A853]/10 bg-[#1A0F0A]/50">
        <div className="container mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-center divide-y md:divide-y-0 md:divide-x divide-[#D4A853]/10">
            <div className="pt-8 md:pt-0">
              <div className="font-serif text-5xl text-[#D4A853] mb-2">999</div>
              <div className="text-sm tracking-widest uppercase text-[#FFF8F0]/60">Kézműves Recept</div>
            </div>
            <div className="pt-8 md:pt-0">
              <div className="font-serif text-5xl text-[#D4A853] mb-2">50+</div>
              <div className="text-sm tracking-widest uppercase text-[#FFF8F0]/60">Prémium Fagyizó</div>
            </div>
            <div className="pt-8 md:pt-0">
              <div className="font-serif text-5xl text-[#D4A853] mb-2">10k+</div>
              <div className="text-sm tracking-widest uppercase text-[#FFF8F0]/60">Napi Látogató</div>
            </div>
            <div className="pt-8 md:pt-0">
              <div className="font-serif text-5xl text-[#D4A853] mb-2">100%</div>
              <div className="text-sm tracking-widest uppercase text-[#FFF8F0]/60">Tiszta Élvezet</div>
            </div>
          </div>
        </div>
      </section>

      {/* Flavor Showcase */}
      <section className="py-32 overflow-hidden">
        <div className="px-8 md:px-20 mb-16 flex justify-between items-end">
          <div>
            <h2 className="font-serif text-4xl md:text-5xl mb-4">Az Évszak Ízei</h2>
            <p className="text-[#FFF8F0]/60 text-lg font-light">Különleges kreációk mestercukrászoktól.</p>
          </div>
          <button className="hidden md:flex items-center gap-2 text-[#D4A853] hover:text-[#FFF8F0] transition-colors uppercase tracking-widest text-sm">
            Összes megtekintése <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-8 px-8 md:px-20 overflow-x-auto hide-scrollbar pb-12 pt-4">
          {[
            { name: "Pisztácia & Szarvasgomba", desc: "Szicíliai pisztácia sós karamellel", colors: "from-[#4B5320] to-[#8A9A5B]" },
            { name: "Fekete Ribizli Bársony", desc: "Étcsokoládé és erdei gyümölcs", colors: "from-[#2A0800] to-[#5D1426]" },
            { name: "Madagaszkári Vanília", desc: "Tiszta bourbon vanília őrlemény", colors: "from-[#F3E5AB] to-[#C19A6B]" },
            { name: "Sáfrányos Narancs", desc: "Kandírozott narancs 24k arannyal", colors: "from-[#CC5500] to-[#E97451]" },
            { name: "Éjfekete Kávé", desc: "Etióp kávébab és kakaóbab töret", colors: "from-[#110B09] to-[#2B1B17]" },
          ].map((flavor, i) => (
            <div key={i} className="min-w-[280px] md:min-w-[360px] group cursor-pointer">
              <div className="w-full aspect-square rounded-full mb-8 relative p-1 bg-gradient-to-br from-[#D4A853]/50 to-transparent transition-transform duration-500 group-hover:scale-105">
                <div className={`w-full h-full rounded-full bg-gradient-to-br ${flavor.colors} shadow-2xl relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/20 mix-blend-overlay"></div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                </div>
              </div>
              <div className="text-center">
                <h3 className="font-serif text-2xl mb-2 group-hover:text-[#D4A853] transition-colors">{flavor.name}</h3>
                <p className="text-[#FFF8F0]/60 font-light text-sm">{flavor.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recipes Grid */}
      <section className="py-32 px-8 md:px-20 bg-[#140b07]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="font-serif text-4xl md:text-6xl mb-6">Fedezd fel a 999 receptet</h2>
            <div className="w-24 h-px bg-[#D4A853] mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="group relative bg-[#1A0F0A] border border-[#D4A853]/20 hover:border-[#D4A853]/60 transition-colors duration-500 p-8">
                <div className="absolute top-0 right-0 p-4">
                  <Star className="w-5 h-5 text-[#D4A853]/40 group-hover:text-[#D4A853] transition-colors" />
                </div>
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#D4A853]/20 to-transparent flex items-center justify-center mb-8">
                  <div className="w-12 h-12 rounded-full bg-[#1A0F0A] flex items-center justify-center">
                    <span className="font-serif text-[#D4A853]">0{item}</span>
                  </div>
                </div>
                <h3 className="font-serif text-2xl mb-4">Gesztenyés Püré Parfé</h3>
                <p className="text-[#FFF8F0]/60 font-light text-sm mb-8 leading-relaxed">
                  Tökéletes őszi desszert, amely magában hordozza a hagyományos magyar gesztenyepüré minden zamatát.
                </p>
                <div className="flex items-center gap-4 text-xs tracking-widest uppercase text-[#D4A853]">
                  <span>Megnézem</span>
                  <div className="w-8 h-px bg-[#D4A853] group-hover:w-16 transition-all duration-300"></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-16 text-center">
            <button className="px-10 py-4 border border-[#D4A853] text-[#D4A853] hover:bg-[#D4A853] hover:text-[#1A0F0A] transition-all uppercase tracking-widest text-sm">
              Minden Recept
            </button>
          </div>
        </div>
      </section>

      {/* Premium Shops */}
      <section className="py-32 px-8 md:px-20 relative">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#D4A853] via-transparent to-transparent"></div>
        </div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row gap-16 items-center">
            <div className="w-full md:w-1/3">
              <h2 className="font-serif text-4xl md:text-5xl leading-tight mb-6">Prémium Fagyizók</h2>
              <p className="text-[#FFF8F0]/60 font-light text-lg mb-8">
                Válogatott kézműves műhelyek, ahol a fagylaltkészítés igazi művészet. Látogass el a legjobbakhoz.
              </p>
              <button className="flex items-center gap-3 text-[#D4A853] hover:gap-5 transition-all uppercase tracking-widest text-sm">
                Térkép megnyitása <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            
            <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { name: "Gelarto Rosa", loc: "Budapest, V. kerület", tag: "Mestercukrászda" },
                { name: "Da Vinci Gelato", loc: "Pécs", tag: "Olasz Hagyomány" },
                { name: "Erdős és Fiai", loc: "Budapest, XI. kerület", tag: "Újhullámos" },
                { name: "Málna The Pastry Shop", loc: "Budapest, III. kerület", tag: "Prémium" }
              ].map((shop, i) => (
                <div key={i} className="p-6 bg-[#140b07] border-l-2 border-[#D4A853] hover:bg-[#D4A853]/5 transition-colors cursor-pointer group">
                  <div className="text-[10px] tracking-widest uppercase text-[#D4A853] mb-3">{shop.tag}</div>
                  <h3 className="font-serif text-2xl mb-2 group-hover:text-[#D4A853] transition-colors">{shop.name}</h3>
                  <div className="flex items-center gap-2 text-[#FFF8F0]/50 text-sm font-light">
                    <MapPin className="w-4 h-4" />
                    <span>{shop.loc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#110B09] pt-24 pb-12 px-8 md:px-20 border-t border-[#D4A853]/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
          <div className="md:col-span-2">
            <div className="font-serif text-3xl tracking-widest font-semibold text-[#D4A853] mb-6">FAGYI.COM</div>
            <p className="text-[#FFF8F0]/50 font-light max-w-sm mb-8">
              Az elegancia és a minőség találkozása. Fedezd fel Magyarország legkiválóbb kézműves fagylaltjait és jégkrém receptjeit.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full border border-[#D4A853]/30 flex items-center justify-center text-[#D4A853] hover:bg-[#D4A853] hover:text-[#110B09] transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full border border-[#D4A853]/30 flex items-center justify-center text-[#D4A853] hover:bg-[#D4A853] hover:text-[#110B09] transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-serif text-lg mb-6 text-[#FFF8F0]">Felfedezés</h4>
            <ul className="space-y-4 text-[#FFF8F0]/50 font-light text-sm">
              <li><a href="#" className="hover:text-[#D4A853] transition-colors">Összes Recept</a></li>
              <li><a href="#" className="hover:text-[#D4A853] transition-colors">Prémium Fagyizók</a></li>
              <li><a href="#" className="hover:text-[#D4A853] transition-colors">Készítési Útmutatók</a></li>
              <li><a href="#" className="hover:text-[#D4A853] transition-colors">Szezonális Ízek</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-serif text-lg mb-6 text-[#FFF8F0]">Információk</h4>
            <ul className="space-y-4 text-[#FFF8F0]/50 font-light text-sm">
              <li><a href="#" className="hover:text-[#D4A853] transition-colors">Rólunk</a></li>
              <li><a href="#" className="hover:text-[#D4A853] transition-colors">Kapcsolat</a></li>
              <li><a href="#" className="hover:text-[#D4A853] transition-colors">Adatkezelés</a></li>
              <li><a href="#" className="hover:text-[#D4A853] transition-colors">ÁSF</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto pt-8 border-t border-[#D4A853]/10 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-[#FFF8F0]/40 font-light tracking-wider">
          <p>&copy; {new Date().getFullYear()} Fagyi.com. Minden jog fenntartva.</p>
          <p>Készült szenvedéllyel és ízléssel.</p>
        </div>
      </footer>
    </div>
  );
}

export default PremiumElegant;
