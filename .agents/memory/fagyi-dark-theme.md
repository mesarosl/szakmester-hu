---
name: Fagyi dark espresso theme
description: fagyi.com uses a dark espresso premium theme site-wide; coral primary is kept for CTAs, gold accent for decorative text/borders.
---

## Theme decision

User approved the "Prémium & Elegáns" dark mockup and asked it to be applied to the real site.

The theme was applied by updating `artifacts/fagyi/src/index.css` `:root` variables:
- `--background`: dark espresso (hsl 20 44% 7% ≈ #1A0F0A)
- `--foreground`: cream (hsl 30 100% 97% ≈ #FFF8F0)
- `--card`: dark card surface (hsl 20 45% 11% ≈ #2A1A10)
- `--accent`: gold (hsl 38 58% 58% ≈ #D4A853) — used for labels, borders, hover states
- `--primary`: coral pink kept (hsl 345 80% 60% ≈ #f43f5e) — used for buttons, CTAs, newsletter section
- `--muted-foreground`: warm grey (hsl 30 40% 65%)

**Why:** User explicitly asked to "build in every component and image" from the PremiumFull mockup into the real site. Dark theme with gold accent is the approved direction.

**How to apply:** When adding new UI components to fagyi.com, use `bg-card` (not `bg-white`), `text-accent` (gold, for labels/highlights), `text-primary` (coral, for CTAs). Never hardcode white backgrounds.
