import source from "./public-member-parity.js?raw";
import "./public-member-parity.css";

/** Keep the artifact preview on the same read-only public source as its Loopia site. */
export function installMemberParityPreview(domain: string) {
  const script = document.createElement("script");
  script.dataset.memberPreviewOrigin = `https://www.${domain}`;
  script.dataset.memberParityStyleBundled = "true";
  script.textContent = source;
  document.head.append(script);
}
