# Master-finder slider

Authoritative portable sources are `master-finder-slider.js` and `master-finder-slider.css`. Preview pages load the published copies at `./js/master-finder-slider.js`; the script resolves its stylesheet and artwork relative to that deployed JS URL.

## Artwork manifest

Required manifest URL: `images/master-finder-scenes/assets.json`, relative to the current site root. It is shared per site and has this shape:

```json
{
  "home": { "image": "site-home-1536.webp", "small": "site-home-640.webp" },
  "auto": { "image": "site-auto-1536.webp", "small": "site-auto-640.webp" },
  "services": { "image": "site-services-1536.webp", "small": "site-services-640.webp" }
}
```

Use each country's native filenames in its own manifest. Missing or invalid manifests are reported to the console and the slider is skipped; the pre-existing search stays untouched. The large home image is always rendered with `object-fit: contain`, so every cell of its 5-by-2 montage remains visible. Menu thumbnails use cropped previews alongside localized professional-selection guidance. Clicking a group switches the montage without unexpectedly scrolling away.

## Local sync / regression check

After editing the authoritative files, mirror JS and CSS into each site's `public` tree for its static preview:

```sh
for site in szakmester fachmeister dobrymistrz masterbun werkbijons mastrolavoro mojmajstor; do
  cp scripts/master-finder-slider/master-finder-slider.js "artifacts/$site/public/js/master-finder-slider.js"
  cp scripts/master-finder-slider/master-finder-slider.css "artifacts/$site/public/css/master-finder-slider.css"
done
node scripts/master-finder-slider/test.cjs
```

The checked-in publish workflow remains the owner of production mirroring. Cheap scope, route, and manifest regression check: `node scripts/master-finder-slider/test.cjs`.
