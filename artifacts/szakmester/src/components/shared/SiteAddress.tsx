import { useSiteConfig } from "@/hooks/useSiteConfig";

export function SiteAddress() {
  const config = useSiteConfig();
  return <span data-site-address>{config.address}</span>;
}
