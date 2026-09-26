import { BriefcaseBusiness, CarFront, House } from "lucide-react";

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
  if (icon && /^icons\/categories\/\d+\.svg$/.test(icon)) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-lg border border-[#bdcbdc] bg-white ${className}`}
        style={{ width: size + 16, height: size + 16 }}
      >
        <img src={`${import.meta.env.BASE_URL}${icon}`} width={size} height={size} alt="" />
      </span>
    );
  }
  return <span aria-hidden="true" className={className}>{icon ?? ""}</span>;
}

export function CategoryGroupGlyph({ group }: { group: string }) {
  const Icon = group === "haz" ? House : group === "auto" ? CarFront : BriefcaseBusiness;
  return (
    <span aria-hidden="true" className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#bdcbdc] bg-white">
      <Icon size={20} color="#1a3156" strokeWidth={1.7} />
    </span>
  );
}