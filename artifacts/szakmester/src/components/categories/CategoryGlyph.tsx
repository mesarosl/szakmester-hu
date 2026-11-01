import { BriefcaseBusiness, Building2, CarFront, House } from "lucide-react";
import { useEffect, useState } from "react";

type CategoryIcon = { name: string; source: string; src: string };
let cachedIcons: Record<string, CategoryIcon> | null = null;
let iconRequest: Promise<Record<string, CategoryIcon>> | null = null;
function loadIcons() {
  if (cachedIcons) return Promise.resolve(cachedIcons);
  if (!iconRequest) {
    iconRequest = fetch(`${import.meta.env.BASE_URL}data/hu-category-icons.json`)
      .then(async response => {
        if (!response.ok) throw new Error(`Category icons HTTP ${response.status}`);
        const data = await response.json() as { icons: CategoryIcon[] };
        cachedIcons = Object.fromEntries(data.icons.map(entry => [entry.source, entry]));
        return cachedIcons;
      });
  }
  return iconRequest;
}

/** Displays the approved monochrome category icons, with legacy-data compatibility. */
export function CategoryGlyph({
  icon,
  size = 24,
  className = "",
}: {
  icon?: string;
  size?: number;
  className?: string;
}) {
  const [icons, setIcons] = useState(cachedIcons);
  useEffect(() => {
    let active = true;
    loadIcons().then(value => { if (active) setIcons(value); })
      .catch(error => console.warn("A magyar szakmaikonok betöltése nem sikerült:", error));
    return () => { active = false; };
  }, []);
  const named = icon ? icons?.[icon] : undefined;
  if (icon && (/^icons\/categories\/\d+\.svg$/.test(icon) ||
      /^\/images\/category-extension\/catalogue\.svg#[a-z0-9-]+$/.test(icon))) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-lg border border-[#bdcbdc] bg-white ${className}`}
        style={{ width: size + 16, height: size + 16 }}
      >
        <img src={`${import.meta.env.BASE_URL}${(named?.src ?? icon).replace(/^\//, "")}`} width={size} height={size} alt={named ? `${named.name} szakmaikon` : ""} />
      </span>
    );
  }
  return <span aria-hidden="true" className={className}>{icon ?? ""}</span>;
}

export function CategoryGroupGlyph({ group }: { group: string }) {
  const Icon = group === "auto" ? CarFront : BriefcaseBusiness;
  return (
    <span aria-hidden="true" className={`inline-flex h-8 ${group === "haz" ? "w-10 gap-0.5" : "w-8"} items-center justify-center rounded-lg border border-[#bdcbdc] bg-white`}>
      {group === "haz" ? (
        <>
          <House size={16} color="#1a3156" strokeWidth={1.7} />
          <Building2 size={16} color="#1a3156" strokeWidth={1.7} />
        </>
      ) : (
        <Icon size={20} color="#1a3156" strokeWidth={1.7} />
      )}
    </span>
  );
}