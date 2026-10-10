# Public layout width correction

Public shell, navigation containers, primary section shells, shared illustrations, and footer content use the shared `--platform-public-content-width: 1360px` frame. At a 1440px desktop viewport this replaces the SOS shell's 1180px frame (123px side offsets) and reconciles the React/Tailwind 1280px, header 1310px, and editorial 1160px shells. At 2560px the content remains deliberately capped at 1360px; at mobile widths it follows a 16px minimum responsive gutter. Form and editorial content stay nested in their existing card/column structure.

Before-change live measurements from Chromium at 1440px CSS viewport: SOS header/body/footer = 1180px at x=123; the story wrapper = 1040px at x=193. The live React homepage had a 1280px container at x=73, a 1310px header content wrap at x=58, and 1160px editorial shells at x=133. At 2560px, the fixed SOS shell remained 1180px at x=683 while the homepage still mixed 1280px/1310px/1160px widths. The mobile browser layout width was 375px at a 390px viewport; the SOS shell was 359px at x=8.

The approved SOS replacement illustration is styled as one full-shell, intrinsic-aspect-ratio strip; CSS does not crop, stretch, or split its scenes. The approved three-scene asset and view markup remain separately owned. No services, forms, routes, or menu items are changed.

The public Webshop `.ws-wrap` outer frame also follows the shared token. Product/search reading blocks remain constrained by their existing 340px sidebar and 440px empty-state copy widths. The private native `premium-shop` dashboard shell and its 1180px account workspace are intentionally excluded.

The central shared-shell CSS source is `artifacts/szakmester/public/css/platform-shell-v1.css`, consumed by `scripts/src/release-platform-shell.cjs` and mirrored under each country artifact. Italy is a local-only mirror and is not part of the six-host publication set.
