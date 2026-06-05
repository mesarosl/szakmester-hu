import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Star, MapPin, IceCream, Map, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const slides = [
  { id: 1, gradient: "from-[#EB4770] to-[#F5A83D]", emoji: "🍦", title: "Epres Csoda", subtitle: "A nyár legédesebb pillanatai" },
  { id: 2, gradient: "from-[#94D1BD] to-[#2EC4B6]", emoji: "🌿", title: "Hűsítő Menta", subtitle: "Frissítő élmény minden falatban" },
  { id: 3, gradient: "from-[#F5A83D] to-[#E9C46A]", emoji: "🍋", title: "Napsugár Citrom", subtitle: "Pezsdítő ízorgia" },
  { id: 4, gradient: "from-[#8338EC] to-[#3A86FF]", emoji: "🫐", title: "Erdei Áfonya", subtitle: "A természet ajándéka" },
  { id: 5, gradient: "from-[#FFB5A7] to-[#FCD5CE]", emoji: "🍑", title: "Édes Barack", subtitle: "Klasszikus kedvenc" },
  { id: 6, gradient: "from-[#6D597A] to-[#355070]", emoji: "🍫", title: "Dupla Csoki", subtitle: "Az igazi kényeztetés" },
];

const categories = [
  { name: "Gelato", color: "bg-[#EB4770]" },
  { name: "Sorbet", color: "bg-[#94D1BD]" },
  { name: "Parfé", color: "bg-[#F5A83D]" },
  { name: "Granita", color: "bg-[#2EC4B6]" },
  { name: "Vegán", color: "bg-[#8338EC]" },
  { name: "Keto", color: "bg-[#3A86FF]" },
  { name: "Klasszikus", color: "bg-[#E9C46A]" },
];

const flavors = [
  { emoji: "🍓", name: "Eper", bg: "bg-[#FFB5A7]", text: "text-[#EB4770]" },
  { emoji: "🍫", name: "Csoki", bg: "bg-[#E5E5E5]", text: "text-[#6D597A]" },
  { emoji: "🍋", name: "Citrom", bg: "bg-[#FEFAE0]", text: "text-[#F5A83D]" },
  { emoji: "🌿", name: "Menta", bg: "bg-[#D8F3DC]", text: "text-[#2EC4B6]" },
  { emoji: "🫐", name: "Áfonya", bg: "bg-[#E0AAFF]", text: "text-[#8338EC]" },
  { emoji: "🍑", name: "Barack", bg: "bg-[#FFD6A5]", text: "text-[#E76F51]" },
];

const shops = [
  { name: "Gelato Rosa", location: "Budapest", rating: 4.9, gradient: "from-[#FF9A9E] to-[#FECFEF]" },
  { name: "Levendula Kézműves", location: "Szeged", rating: 4.8, gradient: "from-[#A18CD1] to-[#FBC2EB]" },
  { name: "Fragola", location: "Debrecen", rating: 4.7, gradient: "from-[#84FAB0] to-[#8FD3F4]" },
];

export function VibrantColorful() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden font-sans" style={{ fontFamily: "'Fredoka One', 'Nunito', sans-serif" }}>
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap');
        
        .rainbow-text {
          background: linear-gradient(to right, #EB4770, #F5A83D, #94D1BD, #3A86FF, #8338EC);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .blob-shape {
          border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%;
        }
      `}} />

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-4xl">🍦</span>
            <span className="text-2xl font-bold text-[#EB4770]" style={{ fontFamily: "'Fredoka One', cursive" }}>Fagyi.com</span>
          </div>
          <div className="hidden md:flex items-center gap-8 font-bold text-gray-600" style={{ fontFamily: "'Nunito', sans-serif" }}>
            <a href="#" className="hover:text-[#EB4770] transition-colors">Receptek</a>
            <a href="#" className="hover:text-[#94D1BD] transition-colors">Fagyizók</a>
            <a href="#" className="hover:text-[#F5A83D] transition-colors">Térkép</a>
            <Button className="bg-[#EB4770] hover:bg-[#D63E63] text-white rounded-full font-bold px-8 shadow-lg shadow-pink-200">
              Belépés
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Slider */}
      <div className="relative pt-20 h-[600px] md:h-[700px] overflow-hidden group">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={\`absolute inset-0 transition-opacity duration-1000 ease-in-out \${
              index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
            }\`}
          >
            <div className={\`w-full h-full bg-gradient-to-br \${slide.gradient} flex items-center justify-center relative overflow-hidden\`}>
              {/* Decorative blobs */}
              <div className="absolute top-20 left-20 w-64 h-64 bg-white/20 blur-3xl rounded-full mix-blend-overlay"></div>
              <div className="absolute bottom-20 right-20 w-96 h-96 bg-black/10 blur-3xl rounded-full mix-blend-overlay"></div>
              
              <div className="text-center px-4 relative z-20 flex flex-col items-center">
                <div className="text-[120px] md:text-[200px] leading-none mb-4 drop-shadow-2xl animate-bounce" style={{ animationDuration: '3s' }}>
                  {slide.emoji}
                </div>
                <h2 className="text-4xl md:text-7xl font-bold text-white mb-4 drop-shadow-lg" style={{ fontFamily: "'Fredoka One', cursive" }}>
                  {slide.title}
                </h2>
                <p className="text-xl md:text-2xl text-white/90 font-bold" style={{ fontFamily: "'Nunito', sans-serif" }}>
                  {slide.subtitle}
                </p>
              </div>
            </div>
          </div>
        ))}

        <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/50 backdrop-blur-sm text-white p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
          <ChevronLeft size={32} />
        </button>
        <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/30 hover:bg-white/50 backdrop-blur-sm text-white p-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
          <ChevronRight size={32} />
        </button>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={\`w-3 h-3 rounded-full transition-all \${i === currentSlide ? "bg-white scale-150" : "bg-white/50"}\`}
            />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-20 relative">
        
        {/* Floating Badges */}
        <div className="hidden lg:block absolute -left-10 top-40 bg-white p-4 rounded-3xl shadow-xl shadow-pink-100 rotate-[-10deg] animate-pulse" style={{ animationDuration: '4s' }}>
          <div className="flex items-center gap-3">
            <div className="bg-pink-100 p-3 rounded-2xl"><Heart className="text-[#EB4770]" /></div>
            <div>
              <p className="font-bold text-gray-800">Kedvencek</p>
              <p className="text-sm text-gray-500">Mentse el őket!</p>
            </div>
          </div>
        </div>

        {/* Headline */}
        <div className="text-center mb-16 relative">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 rainbow-text" style={{ fontFamily: "'Fredoka One', cursive" }}>
            999 Fagylalt Recept
          </h1>
          <p className="text-xl text-gray-600 font-bold max-w-2xl mx-auto" style={{ fontFamily: "'Nunito', sans-serif" }}>
            Fedezd fel Magyarország legnagyobb kézműves fagylalt receptgyűjteményét és találd meg a kedvenc fagyizód!
          </p>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-4 mb-24">
          {categories.map((cat, i) => (
            <button
              key={i}
              className={\`\${cat.color} text-white px-6 py-3 rounded-full font-bold text-lg hover:scale-105 hover:shadow-lg transition-transform duration-300\`}
              style={{ fontFamily: "'Nunito', sans-serif" }}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Flavors Grid */}
        <div className="mb-32">
          <div className="flex items-center justify-between mb-12">
            <h3 className="text-4xl font-bold text-gray-800" style={{ fontFamily: "'Fredoka One', cursive" }}>Ízgaléria</h3>
            <Button variant="ghost" className="text-[#EB4770] font-bold text-lg hover:bg-pink-50">Összes mutatása &rarr;</Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {flavors.map((flavor, i) => (
              <div key={i} className="group cursor-pointer">
                <div className={\`\${flavor.bg} aspect-square rounded-[2rem] flex items-center justify-center mb-4 transition-transform duration-500 group-hover:-translate-y-4 group-hover:shadow-xl\`}>
                  <span className="text-7xl drop-shadow-md group-hover:scale-110 transition-transform duration-500">{flavor.emoji}</span>
                </div>
                <h4 className={\`text-center text-xl font-bold \${flavor.text}\`} style={{ fontFamily: "'Fredoka One', cursive" }}>{flavor.name}</h4>
              </div>
            ))}
          </div>
        </div>

        {/* Best Shops */}
        <div className="mb-32 bg-[#FEFAE0] -mx-4 px-4 py-24 rounded-[3rem] md:rounded-[5rem]">
          <div className="max-w-7xl mx-auto">
            <h3 className="text-5xl font-bold text-center mb-16 text-[#F5A83D]" style={{ fontFamily: "'Fredoka One', cursive" }}>Legjobb Fagyizók</h3>
            <div className="grid md:grid-cols-3 gap-8">
              {shops.map((shop, i) => (
                <Card key={i} className="border-0 shadow-xl shadow-orange-100/50 rounded-3xl overflow-hidden hover:-translate-y-2 transition-transform duration-300">
                  <div className={\`h-48 bg-gradient-to-tr \${shop.gradient} flex items-center justify-center\`}>
                    <IceCream size={64} className="text-white/80" />
                  </div>
                  <CardContent className="p-8 bg-white text-center">
                    <h4 className="text-2xl font-bold text-gray-800 mb-2" style={{ fontFamily: "'Fredoka One', cursive" }}>{shop.name}</h4>
                    <div className="flex items-center justify-center gap-2 text-gray-500 mb-4 font-bold">
                      <MapPin size={18} className="text-[#94D1BD]" />
                      <span>{shop.location}</span>
                    </div>
                    <div className="flex justify-center mb-6">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} size={20} className={j < Math.floor(shop.rating) ? "text-[#F5A83D] fill-[#F5A83D]" : "text-gray-300"} />
                      ))}
                    </div>
                    <Button className="w-full bg-[#94D1BD] hover:bg-[#7ABCA8] text-white rounded-xl font-bold">
                      Megnézem
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {[
            { value: "999", label: "Recept", color: "text-[#EB4770]", bg: "bg-pink-100" },
            { value: "50+", label: "Fagyizó", color: "text-[#94D1BD]", bg: "bg-teal-100" },
            { value: "10k+", label: "Olvasó", color: "text-[#F5A83D]", bg: "bg-orange-100" },
          ].map((stat, i) => (
            <div key={i} className={\`\${stat.bg} rounded-[2rem] p-10 text-center transform transition-transform hover:scale-105\`}>
              <div className={\`text-6xl font-bold mb-2 \${stat.color}\`} style={{ fontFamily: "'Fredoka One', cursive" }}>{stat.value}</div>
              <div className="text-xl font-bold text-gray-700" style={{ fontFamily: "'Nunito', sans-serif" }}>{stat.label}</div>
            </div>
          ))}
        </div>

      </div>

      {/* Footer */}
      <footer className="bg-[#EB4770] text-white pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="text-6xl mb-6">🍦</div>
          <h2 className="text-4xl font-bold mb-8" style={{ fontFamily: "'Fredoka One', cursive" }}>Fagyi.com</h2>
          <div className="flex justify-center gap-8 mb-12 font-bold text-lg" style={{ fontFamily: "'Nunito', sans-serif" }}>
            <a href="#" className="hover:text-pink-200 transition-colors">Rólunk</a>
            <a href="#" className="hover:text-pink-200 transition-colors">Kapcsolat</a>
            <a href="#" className="hover:text-pink-200 transition-colors">Adatvédelem</a>
          </div>
          <p className="text-pink-200 font-bold">&copy; {new Date().getFullYear()} Fagyi.com. Minden jog fenntartva.</p>
        </div>
      </footer>
    </div>
  );
}
