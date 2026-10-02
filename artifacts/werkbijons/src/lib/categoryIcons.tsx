import { Grid3x3, Wrench } from "lucide-react";
import {
  getApprovedCategoryIconPath,
  resolveCategoryIconId,
} from "../../../../lib/category-icons/src";

export function CategoryIcon({
  id,
  sourceSlug,
  parentId,
  parentSlug,
  isChild = false,
  size = 22,
  className = "",
}: {
  id?: string | number;
  sourceSlug?: string;
  parentId?: string | number;
  parentSlug?: string;
  isChild?: boolean;
  size?: number;
  className?: string;
}) {
  const resolvedId = resolveCategoryIconId({ id, sourceSlug, parentId, parentSlug, isChild });
  const src = resolvedId === null
    ? null
    : getApprovedCategoryIconPath(resolvedId, import.meta.env.BASE_URL);
  if (src) return <img src={src} width={size} height={size} alt="" className={className} aria-hidden="true" />;

  // 1049 and 1050 are valid country categories, but no standalone approved
  // numeric icon exists for them. Keep their established local line art.
  const localIconId = isChild ? parentId : id;
  const LegacyIcon = Number(localIconId) === 1049
    ? Grid3x3
    : Number(localIconId) === 1050 ? Wrench : null;
  if (!LegacyIcon) return null;
  return <LegacyIcon size={size} stroke="#1a3156" strokeWidth={1.7} fill="none" className={className} aria-hidden="true" />;
}