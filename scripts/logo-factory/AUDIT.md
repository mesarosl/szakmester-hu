# Uppercase native branding compliance audit

## Current fabric extension

The owner requested exactly seven official garment colors: WHITE, GREEN, BLUE,
GREY, BLACK, YELLOW, ORANGE. Dark slogan assets serve BLACK/BLUE/GREEN/GREY;
light slogan assets serve WHITE/YELLOW; the added black-white asset with a black
uppercase slogan serves ORANGE. HU uses the exact filename
szakmester_on_orange_fabric.png. International templates retain native branding.

The current catalog contains 60 transparent images across twelve contexts,
including one orange-fabric image per context. Existing artwork and filenames
remain byte-identical. Seven explicit color/download cards are added above the
existing catalog; admin and moderator access use the same protected board.
Pixel checks confirm only solid black/white foreground colors and true alpha
for the new orange artwork. All seven template mapping tests pass.

Fabric release verified nine existing Loopia roots and four existing management
boards. Protected admin/moderator entry points, credentials and stored data
remained unchanged. HU and RO signed-in pages each show exactly seven correct
selectors, with matching live PNG hashes, alpha and 300-dpi metadata. An actual
HU browser click downloads the exact orange-fabric file; the seven-color board
also passes the mobile overflow check. Previously blocked IT/Frisspiac/
Frischmarkt HTTP hosting paths are not claimed repaired by this asset release.

The earlier verification counts below describe the preceding uppercase release.

## Source review

Reviewed the complete generator, including all catalog rows, constructor context,
asset lookup, cache checks, locking, staging, glyph bounds, transparent canvas,
brand/domain/slogan drawing, registered mark, DPI and CLI entry point.

Changes from the supplied mandate:

- One shared uppercase brand/slogan authority; no independently translated strings.
- Unicode lowercase rejection, including accented Latin, Greek and Cyrillic.
- Production PHP uses HTTP_HOST, not Accept-Language or forwarded headers.
- Existing active aliases remain explicit; no DNS or public-country activation.
- Dutch visible branding is WERKBIJONS; the domain is werkbijons.eu and existing filenames remain stable.
- Exact owner spelling PRACUJMĘ RAZEM! is preserved without grammatical correction.
- Central HU management retains all country cards; other existing management
  nodes select native assets from their own host context.
- 48 central PNG variants: 12 contexts × plain/slogan × light/dark.
- Explicit .RS, legacy .EU, Croatian .HR and Austrian contexts.
- Assets are downloadable only if current manifest row and SHA256 match the PNG.
  Same dimensions alone are not evidence; failed regeneration cannot expose
  stale/mixed-case images.
- Existing authentication is retained for admins and active moderators.
  The moderator entry redirects to the existing protected management page.
- Existing country-wrapper redirects retain the selected logo tab, and PNG/CSS
  links account for nested admin paths.
- The approved original-logo alias is also disabled when the current catalog
  cannot verify its identical native source image.

## Exact matrix

| Requested hosts | Brand | Exact slogan |
|---|---|---|
| szakmester.hu, mesterek-szakemberek.hu | SZAKMESTER® | DOLGOZZUNK EGYÜTT! |
| mojmajstor.rs | MOJMAJSTOR® | DA, RADIMO ZAJEDNO! |
| mojmajstor.hr | MOJMAJSTOR® | DA, RADIMO SKUPA! |
| beraber.eu | BERABER® | BERABER ÇALIŞALIM! |
| manitaspro.eu | MANITASPRO® | ¡TRABAJEMOS JUNTOS! |
| mesterbun.ro, frisspiac.ro | MASTERBUN® | HAI SĂ LUCRĂM ÎMPREUNĂ! |
| dobrymistrz.pl | DOBRYMISTRZ® | PRACUJMĘ RAZEM! |
| mastrolavoro.it | MASTROLAVORO® | LAVORIAMO INSIEME! |
| werkbijons.eu | WERKBIJONS® | LATEN WE SAMENWERKEN! |
| fachmeister.eu, frischmarkt.eu | FACHMEISTER® | ARBEITEN WIR ZUSAMMEN! |
| explicit Austrian hosts/routes | FACHMEISTER® | PACKEN WIR'S GEMEINSAM AN! |

Existing masterbun.ro and mojmajstor.eu are explicit, tested aliases.
The five uppercase future-language entries remain dormant.

## Folder audit — no skipped configured path

All 14 requested domains, two existing aliases and four Austrian host variants
were inspected through FTP before release.

Existing roots: szakmester.hu, fachmeister.eu, mojmajstor.eu, masterbun.ro,
dobrymistrz.pl, werkbijons.eu, mastrolavoro.it, frisspiac.ro, frischmarkt.eu.

No separate existing root: mesterek-szakemberek.hu, mojmajstor.rs,
mojmajstor.hr, beraber.eu, manitaspro.eu, mesterbun.ro, werkbijons.eu,
at.fachmeister.eu, austria.fachmeister.eu, at.frischmarkt.eu,
austria.frischmarkt.eu. Their tokens and native asset selections are prepared,
but this audit does not create or activate those deployments.

Four existing admin apps: HU, Fachmeister, Mojmajstor EU, Masterbun.
Missing management apps are not silently created.

## Verification and release evidence

- PHP matrix/security tests: all 14 hosts, aliases, exact row host/domain label,
  Austrian overrides, dormant seeds, Unicode rejection and 48 catalog entries.
- DOM tests: all 20 host cases, desktop/mobile header, footer and transparent text;
  original React elements/text nodes and editable content preserved.
- TTF cmap checks: every active uppercase glyph exists in Inter and Caveat.
- PNG checks: 4200 px, 300 dpi, actual transparent and visible pixels.
- Integrity regression: valid assets available; same-size mutation, old manifest
  and failed regeneration disable stale downloads.
- Existing source TypeScript check and visible primary-page screenshot.
- FTP release receipts: staged hashes, drift checks, protected auth/data hashes.
- Actual signed-in HU browser: all 48 country variants/hash checks and real
  original-logo download click pass. Nested DE/SI wrapper path tests pass.

Upload success and live HTTP verification are separate results. The previously
reported Italian, Frisspiac and Frischmarkt endpoint 404s must not be described as
successful public rendering merely because their FTP readbacks pass.

Live HTTP token checks pass for HU, DE, Mojmajstor EU, RO, PL and NL. IT,
Frisspiac and Frischmarkt still return HTTP 404 for the PHP token endpoint.

Final live browser header checks confirm the exact six available native slogans,
including the corrected Dutch WERKBIJONS wordmark. The Romanian signed-in management page
offers four native PNGs with exact live file hashes.

The German and Mojmajstor actual country login routes did not accept the
available central secret. Their existing authentication was not changed.
Those private shells are verified by source/readback, role rendering, asset
paths and anonymous redirects, not by a confirmed live signed-in session.

Release evidence: 20 requested/configured roots inspected; nine existing roots
updated with exact readbacks; four existing admin/moderator shells integrated.
Eleven absent roots remain configuration-only, with no country activation.
