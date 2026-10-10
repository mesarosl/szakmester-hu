# Public layout width correction

The shared public content frame is 1360px maximum, with a responsive 16px-to-40px gutter. It aligns the common header/navigation containers, main outer section shells, shared illustrations, and footer while preserving internal reading/form columns. At 1440px it brings the old 1180px SOS and 1160px editorial shells into line with existing 1280px/1310px public wrappers; at 2560px it stays capped to avoid overlong content. Mobile keeps the existing compact flow.

Live baseline measured before the change: Szakmester SOS shell/header/footer 1180px at x=123 and story wrapper 1040px at x=193 in a 1440px browser; the homepage mixed 1280px container, 1310px header wrap, and 1160px editorial shell. At 2560px the fixed SOS shell was still 1180px. The same shared CSS mirror and cache key are carried here; localized page copy and country behavior are untouched.
