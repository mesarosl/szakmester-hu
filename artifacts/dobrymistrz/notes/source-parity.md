# DobryMistrz.pl source-parity notes

## Changed

- Country: Poland (`dobrymistrz.pl`)
- Public shell: localized the original Szakmester header/navigation/footer structure and visual hierarchy for the Polish locale. Preserved Polish routes, information copy, paused account access and native Polish service catalog.
- Homepage sequence now follows the original source home hierarchy: primary slider and status/banner bands, country-specific source map/search, promotions, counts, work board, workflow, audience, master area, pricing information and the preserved Polish informational sections. The map finder uses the existing original shared script (SHA-256 `cf2df3b55d807d0123918d2cb2b42fbfb29ebeb6fcb51c106a493299601d8610`) and Poland's existing `map-finder-config.json`; the PL prelaunch config disables public-profile results and uses Polish province/category data.
- The registered user/contact/legal details and service states remain Polish-only; no Hungarian user records or contact/legal operator statements were introduced.

## Remaining parity work

- The Polish homepage is not a full port of every live Szakmester feature. Native map-search controls and route-aware configuration are wired; API-backed profile results remain deliberately paused. Native ad/promotions, API-backed listings, insurance lead, and transaction-enabled pricing/package flows are not ported.
- Search criteria remain a paused informational surface and do not call a search API. Registration/login remain paused; no fake account actions were added.
- The common primary navigation order was also aligned in fachmeister.eu, mojmajstor.eu, werkbijons.eu and masterbun.ro. Their remaining functional parity still requires checking against native catalogs, routes, region data and API contracts.
- Desktop and mobile Polish previews were inspected after fixing the shrink-wrapped hero. This verifies the changed layout, not full platform parity.
- A shared preview-only asset prefix fix applies to all five countries; root-based Loopia production entries remain unchanged.
