import { useQuery } from "@tanstack/react-query";

interface Banner {
  id: string;
  type: "leaderboard" | "rectangle";
  image: string;
  link?: string;
  alt?: string;
  active: boolean;
}

interface AdZoneProps {
  type: "leaderboard" | "rectangle";
  className?: string;
}

export function AdZone({ type, className }: AdZoneProps) {
  const { data: banners } = useQuery<Banner[]>({
    queryKey: ["banners"],
    queryFn: async () => {
      const res = await fetch("/palacsinta-api/banners");
      if (!res.ok) return [];
      return res.json();
    },
  });

  if (!banners) return null;

  const activeBanners = banners.filter(b => b.active && b.type === type);
  if (activeBanners.length === 0) return null;

  const banner = activeBanners[Math.floor(Math.random() * activeBanners.length)];

  const content = (
    <img 
      src={banner.image} 
      alt={banner.alt || "Advertisement"} 
      className={`w-full h-auto object-cover ${type === 'rectangle' ? 'max-w-[300px]' : 'max-w-[728px] mx-auto'}`}
    />
  );

  return (
    <div className={`my-8 flex justify-center w-full ${className || ''}`}>
      {banner.link ? (
        <a href={banner.link} target="_blank" rel="noopener noreferrer" className="block hover:opacity-90 transition-opacity">
          {content}
        </a>
      ) : (
        content
      )}
    </div>
  );
}
