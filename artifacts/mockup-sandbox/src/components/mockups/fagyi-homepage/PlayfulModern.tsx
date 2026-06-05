import React, { useState } from 'react';
import { Search, MapPin, Star, Heart, ArrowRight, IceCream, TrendingUp, Sparkles, Navigation, Menu, X } from 'lucide-react';

export function PlayfulModern() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Minden");

  const categories = ["Minden", "Gyümölcsös", "Csokoládés", "Vegán", "Különleges", "Klasszikus"];

  const recipes = [
    { id: 1, name: "Sós Karamell", emoji: "🧂", color: "bg-orange-100", textColor: "text-orange-600", likes: 342, author: "Gábor" },
    { id: 2, name: "Pisztácia", emoji: "💚", color: "bg-green-100", textColor: "text-green-600", likes: 890, author: "Anna" },
    { id: 3, name: "Epres Sajttorta", emoji: "🍓", color: "bg-pink-100", textColor: "text-pink-600", likes: 521, author: "Lilla" },
    { id: 4, name: "Mangó Sorbet", emoji: "🥭", color: "bg-yellow-100", textColor: "text-yellow-600", likes: 213, author: "Péter" },
    { id: 5, name: "Fekete Szezám", emoji: "🖤", color: "bg-slate-200", textColor: "text-slate-700", likes: 456, author: "Nóra" },
    { id: 6, name: "Levendula", emoji: "💜", color: "bg-purple-100", textColor: "text-purple-600", likes: 678, author: "Kata" },
  ];

  const shops = [
    { id: 1, name: "Gelarto Rosa", location: "Budapest, V. kerület", rating: 4.8, img: "https://images.unsplash.com/photo-1557142046-c704a3adf364?auto=format&fit=crop&w=600&q=80" },
    { id: 2, name: "Fazekas Cukrászda", location: "Budapest, XVI. kerület", rating: 4.9, img: "https://images.unsplash.com/photo-1579954115545-a95591f28bfc?auto=format&fit=crop&w=600&q=80" },
    { id: 3, name: "Erdős és Fiai", location: "Budapest, XI. kerület", rating: 4.7, img: "https://images.unsplash.com/photo-1563805042-7684c8a9e9cb?auto=format&fit=crop&w=600&q=80" }
  ];

  return (
    <div className="font-['Plus_Jakarta_Sans',sans-serif] min-h-screen text-slate-800 overflow-hidden bg-[#FAFAFA]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        
        .glass-card {
          background: rgba(255, 255, 255, 0.6);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.05);
        }
        
        .blob-bg {
          position: absolute;
          filter: blur(80px);
          z-index: 0;
          opacity: 0.6;
          border-radius: 50%;
          animation: float 10s infinite ease-in-out alternate;
        }

        @keyframes float {
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, -50px) scale(1.1); }
          100% { transform: translate(-20px, 20px) scale(0.9); }
        }

        .gradient-text {
          background: linear-gradient(135deg, #EB4770, #F5A83D);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `}</style>

      {/* Background Blobs */}
      <div className="blob-bg w-[600px] h-[600px] bg-[#EB4770]/20 -top-[200px] -left-[100px]"></div>
      <div className="blob-bg w-[500px] h-[500px] bg-[#94D1BD]/30 top-[100px] -right-[150px]" style={{ animationDelay: '2s' }}></div>
      <div className="blob-bg w-[400px] h-[400px] bg-[#F5A83D]/20 top-[800px] left-[20%]"></div>

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto glass-card rounded-full px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-[#EB4770] flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-[#EB4770]/30 transform hover:scale-105 transition-transform cursor-pointer">
              F.
            </div>
            <span className="font-extrabold text-xl tracking-tight">fagyi<span className="text-[#EB4770]">.com</span></span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8 font-semibold text-sm">
            <a href="#" className="hover:text-[#EB4770] transition-colors relative group">
              Receptek
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#EB4770] transition-all group-hover:w-full"></span>
            </a>
            <a href="#" className="hover:text-[#94D1BD] transition-colors relative group">
              Fagyizók
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#94D1BD] transition-all group-hover:w-full"></span>
            </a>
            <a href="#" className="hover:text-[#F5A83D] transition-colors relative group">
              Közösség
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#F5A83D] transition-all group-hover:w-full"></span>
            </a>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <button className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center hover:bg-white shadow-sm transition-all hover:scale-105 text-slate-600">
              <Search size={18} />
            </button>
            <button className="px-6 py-2.5 rounded-full bg-[#EB4770] text-white font-bold text-sm shadow-lg shadow-[#EB4770]/30 hover:shadow-[#EB4770]/50 hover:-translate-y-0.5 transition-all">
              Belépés
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden w-10 h-10 rounded-full bg-white/80 flex items-center justify-center shadow-sm" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <main className="relative z-10 pt-32 pb-20 px-6 max-w-7xl mx-auto">
        
        {/* Bento Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-24">
          {/* Main Hero Card */}
          <div className="lg:col-span-8 glass-card rounded-[2rem] p-8 md:p-12 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-[#F5A83D]/40 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
            
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 shadow-sm mb-6">
                <Sparkles size={16} className="text-[#EB4770]" />
                <span className="text-sm font-bold text-[#EB4770]">Fedezd fel a nyár ízeit!</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.1] mb-6 tracking-tight">
                Készítsd el <br />
                életed <span className="gradient-text">fagyiját</span>
              </h1>
              
              <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-md font-medium">
                Magyarország legnagyobb kézműves fagylalt receptgyűjteménye és fagyizó keresője.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="px-8 py-4 rounded-full bg-[#111] text-white font-bold text-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 group">
                  Receptek böngészése
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="px-8 py-4 rounded-full bg-white text-slate-800 font-bold text-lg hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 shadow-sm border border-slate-100">
                  <MapPin size={20} className="text-[#94D1BD]" />
                  Fagyizók a közelemben
                </button>
              </div>
            </div>
          </div>

          {/* Secondary Hero Cards */}
          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-6">
            <div className="col-span-2 sm:col-span-1 lg:col-span-1 glass-card rounded-[2rem] p-8 flex flex-col justify-between relative overflow-hidden group cursor-pointer hover:-translate-y-1 transition-transform">
              <div className="w-14 h-14 rounded-full bg-[#EB4770]/10 flex items-center justify-center mb-4">
                <IceCream size={28} className="text-[#EB4770]" />
              </div>
              <div>
                <h3 className="text-4xl font-extrabold text-slate-800 mb-1">999+</h3>
                <p className="font-semibold text-slate-500">Kipróbált recept</p>
              </div>
            </div>
            
            <div className="col-span-2 sm:col-span-1 lg:col-span-1 glass-card rounded-[2rem] p-8 flex flex-col justify-between bg-gradient-to-br from-[#94D1BD] to-[#7AB8A3] text-white relative overflow-hidden group cursor-pointer hover:-translate-y-1 transition-transform border-none">
              <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center mb-4 backdrop-blur-md">
                <TrendingUp size={28} className="text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-1">Top Fagyizók</h3>
                <p className="font-medium text-white/80">Közösségi értékelések alapján</p>
              </div>
              <div className="absolute -right-4 -bottom-4 w-32 h-32 bg-white/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500"></div>
            </div>
          </div>
        </section>

        {/* Trending Recipes */}
        <section className="mb-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Trending receptek 🔥</h2>
              
              {/* Category Pills */}
              <div className="flex flex-wrap gap-3">
                {categories.map(cat => (
                  <button 
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-5 py-2.5 rounded-full font-bold text-sm transition-all duration-300 ${
                      activeCategory === cat 
                        ? 'bg-[#111] text-white shadow-lg' 
                        : 'bg-white/60 hover:bg-white text-slate-600 shadow-sm border border-white/40'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            
            <button className="hidden md:flex items-center gap-2 font-bold text-slate-500 hover:text-slate-800 transition-colors group">
              Összes recept
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-all">
                <ArrowRight size={16} />
              </div>
            </button>
          </div>

          {/* Asymmetric Recipe Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe, i) => (
              <div 
                key={recipe.id}
                className={`glass-card rounded-[2rem] p-6 flex flex-col justify-between cursor-pointer group hover:-translate-y-2 transition-all duration-300 hover:shadow-xl hover:shadow-${recipe.color.split('-')[1]}-100/50 ${
                  i === 0 ? 'lg:row-span-2 lg:col-span-2 h-full min-h-[300px]' : 
                  i === 3 ? 'lg:col-span-2' : ''
                }`}
              >
                <div className="flex justify-between items-start mb-12">
                  <div className={`w-16 h-16 rounded-2xl ${recipe.color} flex items-center justify-center text-3xl shadow-sm group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300`}>
                    {recipe.emoji}
                  </div>
                  <button className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center text-slate-400 hover:text-[#EB4770] hover:bg-white shadow-sm transition-all">
                    <Heart size={18} />
                  </button>
                </div>
                
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 mb-2">
                    <span>By {recipe.author}</span>
                    <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                    <span className="flex items-center gap-1"><Heart size={12} className="fill-current text-[#EB4770]" /> {recipe.likes}</span>
                  </div>
                  <h3 className={`text-2xl font-extrabold ${i === 0 ? 'md:text-4xl mb-4' : 'mb-2'} text-slate-800 group-hover:${recipe.textColor} transition-colors`}>
                    {recipe.name}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Ice Cream Shops */}
        <section className="mb-24">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-3xl md:text-4xl font-extrabold">Kézműves Fagyizók 📍</h2>
            <button className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-sm hover:shadow-md transition-all text-slate-800 hover:bg-slate-50">
              <ArrowRight size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {shops.map(shop => (
              <div key={shop.id} className="glass-card rounded-[2rem] overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-white">
                <div className="h-48 overflow-hidden relative">
                  <img src={shop.img} alt={shop.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  <div className="absolute top-4 right-4 px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full flex items-center gap-1 shadow-sm">
                    <Star size={14} className="fill-[#F5A83D] text-[#F5A83D]" />
                    <span className="font-bold text-sm">{shop.rating}</span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-2 text-slate-800 group-hover:text-[#94D1BD] transition-colors">{shop.name}</h3>
                  <div className="flex items-center gap-2 text-slate-500 font-medium text-sm">
                    <MapPin size={16} />
                    {shop.location}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Stats Section with big numbers */}
        <section className="py-20 rounded-[3rem] glass-card bg-gradient-to-r from-white/60 to-white/40 border border-white relative overflow-hidden mb-24 text-center">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] mix-blend-overlay pointer-events-none"></div>
          
          <h2 className="text-3xl font-extrabold mb-16 relative inline-block">
            Közösségünk számokban
            <div className="absolute -bottom-3 left-0 w-full h-3 bg-[#F5A83D]/30 -rotate-2 rounded-full"></div>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-0 max-w-4xl mx-auto relative z-10">
            <div>
              <div className="text-5xl md:text-6xl font-extrabold text-[#EB4770] mb-2 tracking-tighter">999+</div>
              <div className="text-lg font-bold text-slate-600">Recept</div>
            </div>
            <div>
              <div className="text-5xl md:text-6xl font-extrabold text-[#94D1BD] mb-2 tracking-tighter">450</div>
              <div className="text-lg font-bold text-slate-600">Fagyizó</div>
            </div>
            <div>
              <div className="text-5xl md:text-6xl font-extrabold text-[#F5A83D] mb-2 tracking-tighter">12K</div>
              <div className="text-lg font-bold text-slate-600">Aktív Tag</div>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 pt-16 pb-8 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#EB4770] flex items-center justify-center text-white font-bold text-lg">
                  F.
                </div>
                <span className="font-extrabold text-xl tracking-tight">fagyi.com</span>
              </div>
              <p className="text-slate-500 font-medium max-w-sm mb-6">
                Magyarország első számú fagylalt felfedező platformja. Találd meg a legjobb recepteket és helyeket egy gombnyomással.
              </p>
              <div className="flex gap-4">
                {/* Social icons placeholder */}
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:bg-[#EB4770] hover:text-white transition-colors cursor-pointer">
                    <Heart size={18} />
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-6">Felfedezés</h4>
              <ul className="space-y-4 text-slate-500 font-medium">
                <li><a href="#" className="hover:text-[#EB4770] transition-colors">Receptek</a></li>
                <li><a href="#" className="hover:text-[#94D1BD] transition-colors">Fagyizók</a></li>
                <li><a href="#" className="hover:text-[#F5A83D] transition-colors">Toplisták</a></li>
                <li><a href="#" className="hover:text-slate-800 transition-colors">Közösség</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-lg mb-6">Információ</h4>
              <ul className="space-y-4 text-slate-500 font-medium">
                <li><a href="#" className="hover:text-slate-800 transition-colors">Rólunk</a></li>
                <li><a href="#" className="hover:text-slate-800 transition-colors">Kapcsolat</a></li>
                <li><a href="#" className="hover:text-slate-800 transition-colors">Adatvédelem</a></li>
                <li><a href="#" className="hover:text-slate-800 transition-colors">ÁSZF</a></li>
              </ul>
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-slate-100 text-slate-400 font-medium text-sm">
            <p>© 2025 fagyi.com — Minden jog fenntartva.</p>
            <p className="flex items-center gap-1 mt-4 md:mt-0">Készült <Heart size={14} className="text-[#EB4770] fill-[#EB4770]" /> Budapesten</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
