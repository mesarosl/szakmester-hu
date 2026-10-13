# Career country parity adapter

## Current release boundary

The prepared UI labels, routes and optimized country-named illustrations have
been generated and syntax/link checked. They are **not a completed live release**.
The initial asset preparation retains the Hungarian source document bodies and
question banks. The publisher refuses activation until native content and actual
rendered market-flow verification are recorded. A successful preparation or
upload alone must never be reported as full country-page parity.

## Integration contract

Load `career-country-parity-bootstrap-v1.js` **before** the localized toolkit,
layout and quiz UI scripts. The bootstrap reads native path/hash/hostname
routes, supports country-prefixed AT/DE paths and re-evaluates hash, History API
and popstate navigation. A country-specific wrapper should set the config before
loading the bootstrap; the bootstrap keeps supplied values and fills safe
defaults:

```js
window.__careerCountryParity = {
  country: "at",                 // hu, at, de, hr, si, ba, me, mk, rs, rsCyr, ro, pl, nl
  locale: "de-AT",               // native content locale; MAIN owns translations
  script: "lat",                 // "cyr" for Serbian Cyrillic deployments
  domain: "fachmeister.eu",
  brand: "Fachmeister.eu",       // exact native brand; do not translate/derive from HU
  basePath: "/fachmeister/",     // asset base directory, trailing slash optional
  workerPath: "/at/arbeitssuchende",
  registrationUrl: "https://fachmeister.eu/at/registrierung",
  imageMap: {},                  // reserved for MAIN's country asset mapping
  resourcesManifest: "job-seeker-resources/manifest.json",
  testsManifest: "job-seeker-tests/manifest.json",
  labels: { brandLine: "Fachmeister.eu · ..." }
};
```

`CareerCountryParity.isWorkerRoute()` is the shared route predicate for all
three localized modules. `CareerCountryParity.onRoute(callback)` returns an
unsubscribe function. Resource and test URLs resolve against `basePath`; only
the country-specific registration URL is used for the toolkit registration CTA.
`imageMap` remaps canonical relative asset names to localized relative asset
names before same-origin/base-path validation. The helper does not translate
strings or rewrite content. MAIN's AST-keyed
generator should localize the unchanged Hungarian template content, and pass
native brand, native route, URL and asset manifests in config.

The toolkit continues to construct the four accessible, keyboard-operable
career tabs, its document/resource library, interview guides and tips. It puts
the career tab hub ahead of the worker search as on live HU, without replacing
the worker search, filters, profile cards or results. The tests UI continues to
use the existing quiz engine and API, 35-question/18-second workflow, shuffled
session, interruption/no-score behavior and self-assessment/privacy copy. Only
the interruption marker is country-scoped. Resource manifest expectations
remain 10 CV + 5 letter items; quiz manifest expectations remain 20 categories.

For full live-HU parity the localized entrypoint must also load the canonical
`job-seeker-toolkit-v1.css`, `job-seeker-layout-v1.css`, and
`job-seeker-tests-v1.css`. The toolkit stylesheet defines the cream resource
canvas, navy/orange career hierarchy, typography and responsive states; the
layout stylesheet supplies legacy sibling order, and the tests stylesheet
styles the existing quiz UI. CSS copies/localization and linking remain MAIN's
publishing responsibility.

The layout helper preserves React-owned element parents and only uses its
existing sibling ordering/owned-node placement. It does not clone interactive
trees or move raw React nodes. Existing country/experience/desired filters,
120 fictional portraits, anonymous age-38 example and native origin logos stay
in the independent promo dataset and are not touched here.

## Files and boundaries

- `templates/job-seeker-toolkit-v1.js`: canonical HU toolkit with adapter route,
  manifest-base and registration hooks; HU copy remains the source for
  localization.
- `templates/job-seeker-layout-v1.js`: canonical layout with shared route hook.
- `templates/job-seeker-tests-ui-v1.js`: canonical test UI with shared route,
  manifest and country-scoped interrupted-session hooks.
- `career-country-parity-bootstrap-v1.js`: shared route/config adapter.
- `artifacts/szakmester/public/js/worker-promo-ads-v1.js`: minimal placement
  correction only; no promo data, countries or photos changed.

Do not edit account API, private data, quiz engine/question banks, promo data,
profile records, portraits, native translations, or publishing/deployment
configuration as part of integration.
