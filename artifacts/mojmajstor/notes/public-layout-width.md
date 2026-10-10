# Public layout width correction

The shared public content frame is 1360px maximum, with a responsive 16px-to-40px gutter. It aligns common header/navigation containers, main outer section shells, shared illustrations, and footer while preserving internal reading/form columns. At 1440px it brings the old 1180px SOS and 1160px editorial shells into line with existing 1280px/1310px wrappers; at 2560px it stays capped to avoid overlong content. Mobile retains its existing compact flow.

Live Szakmester baseline before the change: SOS shell/header/footer 1180px at x=123 and story wrapper 1040px at x=193 in a 1440px browser; homepage shells were mixed at 1280px, 1310px, and 1160px. At 2560px the SOS remained 1180px wide. This is a shell-only correction; country selection, locale copy, and existing functionality are unchanged.

The public Webshop outer `.ws-wrap` also follows the shared token while internal copy stays constrained. The private native premium-shop account workspace is not widened.
