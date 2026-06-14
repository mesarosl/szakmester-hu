import { useState } from "react";
import { MapPin, Star, Eye, Globe, Phone, MessageCircle, Facebook, Instagram } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Master } from "@workspace/api-client-react";
import { Link } from "wouter";

export function MasterCard({ master }: { master: Master }) {
  const [showContact, setShowContact] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group flex flex-col">
      {/* Header image / avatar */}
      <div className="h-44 bg-gradient-to-br from-[#1e3a8a]/5 to-[#f97316]/5 relative overflow-hidden">
        {master.image ? (
          <img
            src={master.image}
            alt={master.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#1e3a8a] to-[#1e40af] flex items-center justify-center text-white text-3xl font-black shadow-lg">
              {master.name.charAt(0)}
            </div>
          </div>
        )}
        {/* Rating badge */}
        <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow text-sm font-bold text-amber-500">
          <Star className="w-3.5 h-3.5 fill-current" />
          <span>4.9</span>
        </div>
        {/* Verified badge */}
        <div className="absolute top-3 left-3 bg-green-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wide">
          ✓ Ellenőrzött
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-black text-[#0f1f4a] line-clamp-1 group-hover:text-[#1e3a8a] transition-colors">
          {master.name}
        </h3>
        <Badge className="w-fit mt-2 bg-[#1e3a8a]/8 text-[#1e3a8a] border-[#1e3a8a]/20 font-semibold text-xs">
          {master.category}
        </Badge>

        <div className="mt-3 flex items-center gap-1.5 text-sm text-gray-500">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-[#f97316]" />
          <span className="line-clamp-1">{master.city}, {master.county} megye</span>
        </div>

        {/* Social + web links */}
        <div className="mt-3 flex items-center gap-2">
          <a
            href={`https://facebook.com`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center hover:bg-blue-700 transition-colors"
            title="Facebook"
          >
            <Facebook className="w-3.5 h-3.5 text-white fill-white" />
          </a>
          <a
            href={`https://instagram.com`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center hover:opacity-90 transition-opacity"
            title="Instagram"
          >
            <Instagram className="w-3.5 h-3.5 text-white" />
          </a>
          <a
            href={`#`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-7 h-7 rounded-full bg-[#1e3a8a] flex items-center justify-center hover:bg-[#1e40af] transition-colors"
            title="Weboldal"
          >
            <Globe className="w-3.5 h-3.5 text-white" />
          </a>
          <div className="ml-auto flex items-center gap-1 text-xs text-gray-400">
            <Eye className="w-3 h-3" />
            <span>{master.views.toLocaleString("hu-HU")}</span>
          </div>
        </div>

        {/* Contact form toggle */}
        {showContact && (
          <div className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
            <div className="text-xs font-bold text-[#1e3a8a] mb-2">Direkt kapcsolat:</div>
            <a
              href={`tel:+36306547123`}
              className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-[#f97316] transition-colors mb-1.5"
            >
              <Phone className="w-4 h-4 text-[#f97316]" />
              0630 654 7123
            </a>
            <a
              href={`mailto:info@szakmester.hu`}
              className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-[#f97316] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#f97316]" />
              Üzenet küldése
            </a>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 pb-5 mt-auto flex gap-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1 border-[#1e3a8a] text-[#1e3a8a] hover:bg-[#1e3a8a] hover:text-white font-bold text-xs h-9"
          onClick={() => setShowContact(!showContact)}
        >
          <Phone className="w-3.5 h-3.5 mr-1" />
          {showContact ? "Bezárás" : "Kapcsolat"}
        </Button>
        <Link href={`/szakmesterek/${master.id}`} className="flex-1">
          <Button
            size="sm"
            className="w-full bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold text-xs h-9"
          >
            Profil →
          </Button>
        </Link>
      </div>
    </div>
  );
}
