import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, MapPin, ArrowRight, IceCream, Star, Award, Heart } from 'lucide-react';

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
  { name: 'Vaníliás Fagylalt', emoji: '🍦', gradient: 'from-[#fdfbfb] to-[#ebedee]', color: 'text-amber-700', cat: 'Klasszikus' },
  { name: 'Gelato', emoji: '🇮🇹', gradient: 'from-[#84fab0] to-[#8fd3f4]', color: 'text-emerald-800', cat: 'Olasz' },
  { name: 'Csokis Fagylalt', emoji: '🍫', gradient: 'from-[#434343] to-[#000000]', color: 'text-amber-100', cat: 'Csokoládé' },
  { name: 'Eper Parfé', emoji: '🍓', gradient: 'from-[#ff0844] to-[#ffb199]', color: 'text-rose-100', cat: 'Gyümölcsös' },
  { name: 'Citromos Sorbet', emoji: '🍋', gradient: 'from-[#f6d365] to-[#fda085]', color: 'text-orange-900', cat: 'Frissítő' },
  { name: 'Matcha Gelato', emoji: '🍵', gradient: 'from-[#0ba360] to-[#3cba92]', color: 'text-emerald-100', cat: 'Különleges' },
];

const flavors = [
  { name: 'Eper', emoji: '🍓', color: 'bg-rose-100 border-rose-200' },
  { name: 'Csoki', emoji: '🍫', color: 'bg-stone-200 border-stone-300' },
  { name: 'Menta', emoji: '🌿', color: 'bg-emerald-100 border-emerald-200' },
  { name: 'Citrom', emoji: '🍋', color: 'bg-yellow-100 border-yellow-200' },
  { name: 'Áfonya', emoji: '🫐', color: 'bg-indigo-100 border-indigo-200' },
  { name: 'Barack', emoji: '🍑', color: 'bg-orange-100 border-orange-200' },
  { name: 'Matcha', emoji: '🍵', color: 'bg-green-100 border-green-200' },
  { name: 'Mogyoró', emoji: '🥜', color: 'bg-amber-100 border-amber-200' },
];

const shops = [
  { name: 'Gelarto Rosa', location: 'Budapest, Szent István tér', rating: '4.9', emoji: '🌹', gradient: 'from-rose-50 to-pink-100' },
  { name: 'Levendula Kézműves', location: 'Szeged, Dóm tér', rating: '4.8', emoji: '💜', gradient: 'from-purple-50 to-indigo-100' },
  { name: 'Hisztéria Cremeria', location: 'Balatonfüred, Tagore', rating: '4.7', emoji: '🌊', gradient: 'from-cyan-50 to-blue-100' },
];

export function ImprovedDesign() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFCF5] font-['Inter',sans-serif] text-[#2E241F] overflow-x-hidden">
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,500;1,600&display=swap');
        
        .font-serif { font-family: 'Playfair Display', serif; }
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        .text-shadow-sm { text-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .text-shadow-md { text-shadow: 0 4px 8px rgba(0,0,0,0.2); }
        
        .hero-clip { clip-path: polygon(0 0, 100% 0, 100% 90%, 0 100%); }
        .section-clip { clip-path: polygon(0 5%, 100% 0, 100% 95%, 0 100%); }
        
        .blob-pattern {
          background-image: url("data:image/svg+xml,%3Csvg width='200' height='200' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M45,-76C58.3,-67.2,69,-52.5,76.5,-36.5C84,-20.5,88.3,-3.3,85.2,12.5C82.1,28.3,71.5,42.7,58.5,53.4C45.5,64.1,30,71.1,13.7,74.5C-2.7,77.9,-19.9,77.8,-35.1,72.1C-50.3,66.4,-63.5,55.1,-71.4,40.9C-79.3,26.7,-81.9,9.5,-78.9,-6.2C-75.9,-21.9,-67.4,-36.1,-55.1,-46.8C-42.8,-57.5,-26.8,-64.7,-10.8,-69.5C5.2,-74.3,20.4,-76.8,31.7,-80.7L45,-76Z' transform='translate(100 100) scale(1.1)' fill='%23EB4770' fill-opacity='0.03'/%3E%3C/svg%3E");
        }
      `}} />

      {/* Navigation (simplified) */}
      <nav className="absolute top-0 left-0 right-0 z-50 p-6 flex justify-between items-center text-white">
        <div className="font-serif text-3xl font-bold italic text-shadow-sm flex items-center gap-2">
          <IceCream className="text-[#F5A83D]" size={32} />
          fagyi.com
        </div>
        <div className="hidden md:flex gap-8 font-medium tracking-wide text-shadow-sm">
          <a href="#" className="hover:text-[#F5A83D] transition-colors">Receptek</a>
          <a href="#" className="hover:text-[#F5A83D] transition-colors">Fagyizók</a>
          <a href="#" className="hover:text-[#F5A83D] transition-colors">Magazin</a>
        </div>
        <button className="bg-white/20 backdrop-blur-md border border-white/40 px-6 py-2 rounded-full font-medium hover:bg-white hover:text-[#EB4770] transition-all">
          Belépés
        </button>
      </nav>

      {/* 1. HERO SLIDER */}
      <header className="relative h-[85vh] min-h-[600px] w-full overflow-hidden hero-clip">
        {slides.map((slide, idx) => (
          <div 
            key={slide.id}
            className={\`absolute inset-0 transition-opacity duration-1000 ease-in-out \${idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}\`}
            style={{ background: slide.gradient }}
          >
            {/* Ambient pattern */}
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
            
            <div className="container mx-auto h-full flex items-center px-6 relative z-20">
              <div className="w-full md:w-1/2 lg:w-2/5 mt-16 md:mt-0">
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 md:p-12 rounded-3xl shadow-[0_32px_64px_rgba(0,0,0,0.15)] transform transition-transform duration-700 translate-y-0">
                  <div className="text-5xl mb-4">{slide.emoji}</div>
                  <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-white font-bold mb-4 leading-tight drop-shadow-md">
                    {slide.title}
                  </h1>
                  <p className="text-white/90 text-lg md:text-xl mb-8 font-medium">
                    {slide.subtitle}
                  </p>
                  <button className="group bg-[#2E241F] text-white px-8 py-4 rounded-full font-semibold flex items-center gap-3 hover:bg-[#EB4770] transition-all duration-300 shadow-lg shadow-[#2E241F]/30 hover:shadow-[#EB4770]/40">
                    Recept megtekintése
                    <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Slider Controls */}
        <div className="absolute bottom-10 left-0 right-0 z-30 container mx-auto px-6 flex items-end justify-between">
          <div className="flex gap-4">
            <button 
              onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
              className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-[#EB4770] transition-colors border border-white/30"
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
              className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-[#EB4770] transition-colors border border-white/30"
            >
              <ChevronRight size={24} />
            </button>
          </div>
          
          <div className="hidden md:flex gap-3">
            {slides.map((slide, idx) => (
              <button 
                key={slide.id}
                onClick={() => setCurrentSlide(idx)}
                className={\`relative overflow-hidden rounded-lg w-20 h-12 transition-all duration-300 \${idx === currentSlide ? 'ring-2 ring-white scale-110 shadow-lg' : 'opacity-60 hover:opacity-100'}\`}
                style={{ background: slide.gradient }}
              >
                <div className="absolute inset-0 flex items-center justify-center text-xl">
                  {slide.emoji}
                </div>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* 3. CATEGORY PILLS SECTION */}
      <section className="py-12 bg-white relative z-10 -mt-10 rounded-t-[40px] shadow-sm">
        <div className="container mx-auto px-6">
          <div className="flex overflow-x-auto hide-scrollbar gap-4 pb-4 px-2 snap-x">
            {categories.map((cat, i) => (
              <button key={i} className="snap-start flex-none flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFFCF5] border border-[#94D1BD]/30 hover:border-[#94D1BD] hover:bg-[#94D1BD]/10 text-[#2E241F] font-medium transition-all shadow-sm hover:shadow-md">
                <span className="text-xl">{cat.emoji}</span>
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. RECIPE CARDS SECTION */}
      <section className="py-20 blob-pattern relative">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#2E241F] mb-4">Legjobb Receptek</h2>
              <p className="text-lg text-[#2E241F]/70 max-w-2xl">Készítsd el otthon a legfinomabb kézműves fagylaltokat mesterszakácsaink receptjei alapján.</p>
            </div>
            <a href="#" className="hidden md:flex items-center gap-2 text-[#EB4770] font-semibold hover:text-[#d4365d] transition-colors">
              Összes recept <ArrowRight size={20} />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Featured Card */}
            <div className="md:col-span-2 md:row-span-2 group cursor-pointer">
              <div className="relative h-full min-h-[400px] rounded-[32px] overflow-hidden shadow-[0_8px_30px_rgba(235,71,112,0.15)] group-hover:shadow-[0_20px_40px_rgba(235,71,112,0.25)] transition-all duration-500 transform group-hover:-translate-y-2">
                <div className={\`absolute inset-0 bg-gradient-to-br \${recipes[0].gradient}\`}></div>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-t from-[#EB4770]/80 to-transparent transition-opacity duration-500 z-10"></div>
                
                <div className="absolute top-6 left-6 z-20">
                  <span className="px-4 py-2 bg-white/90 backdrop-blur-sm rounded-full text-sm font-bold text-[#EB4770] uppercase tracking-wide">
                    {recipes[0].cat}
                  </span>
                </div>
                
                <div className="absolute inset-0 flex items-center justify-center text-[120px] transform group-hover:scale-110 transition-transform duration-700 z-0">
                  {recipes[0].emoji}
                </div>
                
                <div className="absolute bottom-0 left-0 right-0 p-8 z-20 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <h3 className="font-serif text-3xl font-bold text-white mb-2 drop-shadow-md">{recipes[0].name}</h3>
                  <div className="flex items-center gap-4 text-white/90 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                    <span className="flex items-center gap-1"><Star size={16} fill="currentColor" /> 4.9</span>
                    <span>30 perc</span>
                    <span>Könnyű</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Smaller Cards */}
            {recipes.slice(1).map((recipe, idx) => (
              <div key={idx} className="group cursor-pointer">
                <div className="relative h-64 rounded-[24px] overflow-hidden shadow-[0_8px_20px_rgba(0,0,0,0.06)] group-hover:shadow-[0_16px_30px_rgba(148,209,189,0.3)] transition-all duration-500 transform group-hover:-translate-y-2">
                  <div className={\`absolute inset-0 bg-gradient-to-br \${recipe.gradient}\`}></div>
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-t from-[#2E241F]/80 to-transparent transition-opacity duration-500 z-10"></div>
                  
                  <div className="absolute top-4 left-4 z-20">
                    <span className="px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-xs font-bold text-[#2E241F] uppercase tracking-wider">
                      {recipe.cat}
                    </span>
                  </div>
                  
                  <div className="absolute inset-0 flex items-center justify-center text-[80px] transform group-hover:scale-110 transition-transform duration-700 z-0">
                    {recipe.emoji}
                  </div>
                  
                  <div className="absolute bottom-0 left-0 right-0 p-6 z-20 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    <h3 className={\`font-serif text-xl font-bold \${recipe.color} group-hover:text-white transition-colors duration-300 drop-shadow-sm\`}>{recipe.name}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FLAVOR GALLERY */}
      <section className="py-16 bg-[#2E241F] section-clip text-white relative mt-10">
        <div className="container mx-auto px-6 pt-12 pb-8">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-center mb-12">Népszerű Ízvilágok</h2>
          <div className="flex flex-wrap justify-center gap-6 md:gap-10">
            {flavors.map((flavor, i) => (
              <div key={i} className="flex flex-col items-center gap-3 group cursor-pointer">
                <div className={\`w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center text-4xl border-4 \${flavor.color} shadow-lg transform group-hover:scale-110 group-hover:-translate-y-2 transition-all duration-300\`}>
                  {flavor.emoji}
                </div>
                <span className="font-medium tracking-wide group-hover:text-[#F5A83D] transition-colors">{flavor.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. STATS BAR */}
      <section className="bg-gradient-to-r from-[#EB4770] to-[#ff6b8a] py-16 relative z-10 shadow-xl">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-white/20">
            <div className="p-4">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2 font-serif">999</div>
              <div className="text-white/80 font-medium uppercase tracking-wider text-sm">Recept</div>
            </div>
            <div className="p-4">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2 font-serif">50+</div>
              <div className="text-white/80 font-medium uppercase tracking-wider text-sm">Fagyizó</div>
            </div>
            <div className="p-4">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2 font-serif">18</div>
              <div className="text-white/80 font-medium uppercase tracking-wider text-sm">Kategória</div>
            </div>
            <div className="p-4">
              <div className="text-4xl md:text-5xl font-bold text-white mb-2 font-serif">10k+</div>
              <div className="text-white/80 font-medium uppercase tracking-wider text-sm">Olvasó</div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ICE CREAM SHOPS SECTION */}
      <section className="py-24 bg-[#FFFCF5] relative">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-[#2E241F] mb-4">Legjobb Fagyizók</h2>
            <p className="text-lg text-[#2E241F]/70 max-w-2xl mx-auto">Fedezd fel a legkiválóbb kézműves fagylaltozókat országszerte.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {shops.map((shop, i) => (
              <div key={i} className="group cursor-pointer rounded-[32px] overflow-hidden bg-white shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(148,209,189,0.2)] transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
                <div className={\`h-48 bg-gradient-to-br \${shop.gradient} flex items-center justify-center text-6xl relative overflow-hidden\`}>
                  <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPgo8cmVjdCB3aWR0aD0iOCIgaGVpZ2h0PSI4IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMSIvPgo8cGF0aCBkPSJNMCAwTDggOFpNOCAwTDAgOFoiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLW9wYWNpdHk9IjAuMDUiLz4KPC9zdmc+')]"></div>
                  <div className="transform group-hover:scale-110 transition-transform duration-500">
                    {shop.emoji}
                  </div>
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1 text-sm font-bold text-[#2E241F]">
                    <Star size={14} fill="#F5A83D" className="text-[#F5A83D]" /> {shop.rating}
                  </div>
                </div>
                <div className="p-8">
                  <h3 className="font-serif text-2xl font-bold text-[#2E241F] mb-3">{shop.name}</h3>
                  <div className="flex items-start gap-2 text-[#2E241F]/60 mb-6">
                    <MapPin size={18} className="mt-1 text-[#EB4770] flex-shrink-0" />
                    <span>{shop.location}</span>
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                    <span className="text-[#94D1BD] font-semibold">Kézműves</span>
                    <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-[#2E241F] group-hover:bg-[#EB4770] group-hover:text-white transition-colors">
                      <ArrowRight size={18} className="-rotate-45 group-hover:rotate-0 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CTA SECTION */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#EB4770] via-[#c2365a] to-[#2E241F]"></div>
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#F5A83D] rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#94D1BD] rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        
        <div className="container mx-auto px-6 relative z-10 text-center">
          <IceCream size={64} className="text-white/80 mx-auto mb-8 animate-bounce" />
          <h2 className="font-serif text-5xl md:text-6xl font-bold text-white mb-6 drop-shadow-lg">
            Fedezd fel a Fagylalt Világát
          </h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto mb-12 font-medium">
            Merülj el a receptekben, találd meg a kedvenc fagyizódat, vagy oszd meg saját kreációidat a közösséggel!
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button className="px-8 py-4 bg-white text-[#EB4770] rounded-full font-bold text-lg hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] hover:-translate-y-1 transition-all duration-300">
              Receptek Böngészése
            </button>
            <button className="px-8 py-4 bg-transparent border-2 border-white/50 text-white rounded-full font-bold text-lg hover:bg-white/10 hover:border-white transition-all duration-300 backdrop-blur-sm">
              Fagyizók Térképe
            </button>
          </div>
        </div>
      </section>

      {/* Simplified Footer */}
      <footer className="bg-[#1A1412] text-white/60 py-12">
        <div className="container mx-auto px-6 text-center">
          <div className="font-serif text-2xl font-bold text-white mb-6 flex justify-center items-center gap-2">
            <IceCream className="text-[#EB4770]" size={24} />
            fagyi.com
          </div>
          <p className="mb-6">Ahol a fagylalt szeretete összehoz minket.</p>
          <div className="flex justify-center gap-6 mb-8 text-sm">
            <a href="#" className="hover:text-white transition-colors">Rólunk</a>
            <a href="#" className="hover:text-white transition-colors">Kapcsolat</a>
            <a href="#" className="hover:text-white transition-colors">Adatvédelem</a>
          </div>
          <p className="text-xs">&copy; 2024 fagyi.com. Minden jog fenntartva.</p>
        </div>
      </footer>
    </div>
  );
}
