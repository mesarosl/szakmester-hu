# Master-finder slider

Authoritative portable sources are `master-finder-slider.js` and `master-finder-slider.css`. The compatibility script mounts separately beside the native React finder and inserts one owned section immediately before its existing search hero. It never moves or recreates search/form nodes. Asset and stylesheet URLs resolve relative to the script URL; preview category links inherit the artifact base path.

## Trade photography manifest

`images/master-finder-scenes/assets.json` must provide eight approved entries in each group. Every entry has a stable key, localized label, descriptive `.webp` basenames (relative to `images/master-finder-scenes`), and a site-relative native category link:

```json
{
  "trades": {
    "home": [
      { "key": "approved-key", "label": "Approved trade label", "image": "approved-large.webp", "small": "approved-small.webp", "href": "/native-category-base/native-slug" }
    ],
    "auto": [],
    "services": []
  },
  "tradesByLanguage": {
    "srLatn": { "home": [], "auto": [], "services": [] },
    "srCyrl": { "home": [], "auto": [], "services": [] },
    "hr": { "home": [], "auto": [], "services": [] }
  },
  "tradesByRegion": {
    "at": { "home": [], "auto": [], "services": [] },
    "de": { "home": [], "auto": [], "services": [] },
    "rs-lat": { "home": [], "auto": [], "services": [] },
    "rs-cyr": { "home": [], "auto": [], "services": [] },
    "hr": { "home": [], "auto": [], "services": [] },
    "ba": { "home": [], "auto": [], "services": [] },
    "si": { "home": [], "auto": [], "services": [] },
    "me": { "home": [], "auto": [], "services": [] },
    "mk": { "home": [], "auto": [], "services": [] }
  },
  "home": { "image": "site-home-1536.webp", "small": "site-home-640.webp" },
  "auto": { "image": "site-auto-1536.webp", "small": "site-auto-640.webp" },
  "services": { "image": "site-services-1536.webp", "small": "site-services-640.webp" }
}
```

The abbreviated arrays above are schema illustrations only; production must use the approved eight-record arrays supplied per site and language. The existing group montage images supply the three persistent category-card photos. Serbian/Croatian overrides are optional; the default `trades` records are used when an override is absent. Italy's established prelaunch state is not activated by this finder update.

Optional `tradesByRegion` rotations take precedence over language-level and root trade arrays only when the current pathname or hash begins with a recognized country token. Tokens map as follows: `/at` → `at`, `/de` → `de`, `/srbija` or `/rs-lat` → `rs-lat`, `/rs-cyr` → `rs-cyr`, `/hr` or `/hrvatska` → `hr`, `/bosna` → `ba`, `/slovenija` → `si`, `/crna-gora` → `me`, and `/makedonija` → `mk`. `/sr` and `/rs` select `rs-lat` or `rs-cyr` from the detected Serbian script. A route without a recognized region continues to use `tradesByLanguage`, then root `trades`.

The eight photo selectors rotate every five seconds. After the eighth photo (40 seconds), the next group is selected in home → auto → services → home order. Manual photo or group navigation resets the same five-second clock; hover, keyboard focus, hidden tabs, explicit pause, reduced-motion preference, and page teardown suspend or clean up that clock. Missing or incomplete trade rotations are reported and do not fall back to invented or montage-only trade data. A stale inline montage bootstrap is ignored as a render source; `assets.json` is always fetched so it cannot mask the full rotation manifest.

## Regression check

```sh
node scripts/master-finder-slider/test.cjs
```

Only the targeted publishing owner should mirror these sources to the six market previews and production. Do not copy to the unrelated Munkabörze or Kategóriák sliders.
