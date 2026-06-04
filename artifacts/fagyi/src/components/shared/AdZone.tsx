import { useState, useEffect } from "react";

interface Banner {
  id: string;
  type: "leaderboard" | "rectangle";
  image: string;
  link?: string;
  alt?: string;
}

interface AdZoneProps {
  type: "leaderboard" | "rectangle";
  className?: string;
}

export function AdZone({ type, className = "" }: AdZoneProps) {
  const [banner, setBanner] = useState<Banner | null>(null);
  const isLeaderboard = type === "leaderboard";

  useEffect(() => {
    fetch("/api/banners")
      .then((r) => r.json())
      .then((all: Banner[]) => {
        const match = all.filter((b) => b.type === type);
        if (match.length > 0) setBanner(match[Math.floor(Math.random() * match.length)]);
      })
      .catch(() => null);
  }, [type]);

  if (banner) {
    const img = (
      <img
        src={banner.image}
        alt={banner.alt ?? "Hirdetés"}
        loading="lazy"
        className="w-full h-full object-contain"
      />
    );
    return (
      <div className={`w-full flex justify-center py-6 ${className}`} data-testid={`ad-zone-${type}`}>
        <div className={`overflow-hidden rounded-xl ${isLeaderboard ? "w-full max-w-[970px] h-[90px] md:h-[120px]" : "w-[300px] h-[250px]"}`}>
          {banner.link ? (
            <a href={banner.link} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
              {img}
            </a>
          ) : img}
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full flex justify-center py-6 ${className}`} data-testid={`ad-zone-${type}`}>
      <div
        className={`flex flex-col items-center justify-center bg-muted/50 border-2 border-dashed border-muted-foreground/30 rounded-xl relative overflow-hidden group hover:bg-muted/80 transition-colors ${isLeaderboard ? "w-full max-w-[970px] h-[90px] md:h-[120px]" : "w-[300px] h-[250px]"}`}
      >
        <div className="absolute inset-0 bg-[url('/images/textures/cubes.png')] opacity-10" />
        <span className="text-muted-foreground font-medium text-sm md:text-base flex items-center gap-2">
          🍦 Hirdetési terület
        </span>
        <a href="/kontakt" className="mt-2 text-primary font-bold text-xs md:text-sm hover:underline" data-testid="link-ad-inquiry">
          Hirdessen itt! → kontakt@fagyi.com
        </a>
        <span className="text-muted-foreground/50 text-[10px] absolute bottom-2 right-2">
          {isLeaderboard ? "728x90 / 970x90" : "300x250"}
        </span>
      </div>
    </div>
  );
}
