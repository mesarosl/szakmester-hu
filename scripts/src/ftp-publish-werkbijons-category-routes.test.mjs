import test from "node:test";
import assert from "node:assert/strict";
import {
  categoryPaths,
  parseAssetReferences,
  replaceAssetReferences,
  replaceReviewedEntry,
  staticEntryTargetRemotes,
  validateCatalog,
  validateRouteProbe,
} from "./ftp-publish-werkbijons-category-routes.mjs";

const tinyCatalog = {
  groups: [{ id: "groep-1", name: "Bouw" }],
  parents: [{
    id: "parent-1",
    name: "Installatie",
    urlSlug: "installatie",
    sourceSlug: "installation",
  }],
  children: [{
    id: "child-1",
    parentId: "parent-1",
    name: "Loodgieter",
    urlSlug: "loodgieter",
    sourceSlug: "plumber",
  }],
};

test("catalog validation returns one flattened, catalog-derived probe contract", () => {
  const { probe } = validateCatalog(tinyCatalog);

  assert.deepEqual(probe, {
    parentSlug: "installatie",
    childSlug: "loodgieter",
    parentCanonical: "installatie",
    childCanonical: "loodgieter",
  });
  assert.equal(validateRouteProbe(probe), probe);
});

test("the flattened probe supplies valid index, parent, child and canonical paths", () => {
  const { probe } = validateCatalog(tinyCatalog);

  assert.deepEqual(categoryPaths(probe), {
    index: "/categorieen/",
    parent: "/categorieen/installatie/",
    child: "/categorieen/installatie/loodgieter/",
    parentCanonical: "https://www.werkbijons.eu/categorieen/installatie/",
    childCanonical: "https://www.werkbijons.eu/categorieen/installatie/loodgieter/",
  });
});

test("the former nested probe shape is rejected rather than silently producing bad routes", () => {
  assert.throws(
    () => validateRouteProbe({
      parent: { urlSlug: "installatie" },
      child: { urlSlug: "loodgieter" },
    }),
    /Category route probe is missing canonical parent\/child slugs/,
  );
});

test("static entry allowlist is the exact fixed 22-route build manifest", () => {
  const remotes = staticEntryTargetRemotes();
  assert.equal(remotes.length, 22);
  assert.deepEqual(remotes.slice(16, 19), [
    "registratie/vakman/index.html",
    "registratie/werkzoekende/index.html",
    "registratie/opdrachtgever/index.html",
  ]);
  assert.deepEqual(remotes.slice(-3), [
    "advertenties/contact/index.html",
    "advertenties/communityregels/index.html",
    "tips/wielen-wisselen/index.html",
  ]);
  assert.equal(new Set(remotes).size, 22);
});

test("static entry promotion replaces only the two reviewed bundle URLs", () => {
  const oldAssets = {
    js: "/assets/index-oldhash.js",
    css: "/assets/index-oldhash.css",
  };
  const newAssets = {
    js: "/assets/index-newhash.js",
    css: "/assets/index-newhash.css",
  };
  const original = [
    "<!doctype html>",
    "<html lang='nl'><head><title>Route metadata stays</title>",
    `<link rel="stylesheet" href='${oldAssets.css}' crossorigin>`,
    "</head><body><div id=\"root\"></div>",
    `<script type="module" src='${oldAssets.js}'></script></body></html>`,
  ].join("\n");
  const expected = original
    .replace(oldAssets.css, newAssets.css)
    .replace(oldAssets.js, newAssets.js);

  assert.equal(
    replaceAssetReferences(original, oldAssets, newAssets, "fixture static entry"),
    expected,
  );
  assert.deepEqual(parseAssetReferences(expected, "updated fixture static entry"), newAssets);
});

test("shared entry reconciliation makes only the two asset and three approved metadata changes", () => {
  const oldAssets = {
    js: "/assets/index-oldhash.js",
    css: "/assets/index-oldhash.css",
  };
  const newAssets = {
    js: "/assets/index-newhash.js",
    css: "/assets/index-newhash.css",
  };
  const oldMetadata = {
    description: "Old shared description",
    ogDescription: "Old shared description",
    twitterDescription: "Old Twitter status",
  };
  const newMetadata = {
    description: "New shared description",
    ogDescription: "New shared description",
    twitterDescription: "New Twitter status",
  };
  const original = [
    "<!doctype html>",
    "<html lang='nl'><head><title>Keep this title</title>",
    `<meta name="description" content="${oldMetadata.description}" data-retain="description attribute">`,
    `<meta property='og:description' content='${oldMetadata.ogDescription}' data-retain='property attribute'>`,
    `<meta name='twitter:description' content='${oldMetadata.twitterDescription}'>`,
    `<link rel="stylesheet" href='${oldAssets.css}' crossorigin>`,
    "</head><body>",
    `<p>${oldMetadata.description}; ${oldMetadata.twitterDescription}</p>`,
    `<script type="module" src='${oldAssets.js}'></script></body></html>`,
  ].join("\n");
  const expected = original
    .replace(oldAssets.css, newAssets.css)
    .replace(oldAssets.js, newAssets.js)
    .replace(`content="${oldMetadata.description}"`, `content="${newMetadata.description}"`)
    .replace(`content='${oldMetadata.ogDescription}'`, `content='${newMetadata.ogDescription}'`)
    .replace(`content='${oldMetadata.twitterDescription}'`, `content='${newMetadata.twitterDescription}'`);

  const updated = replaceReviewedEntry(
    original,
    oldAssets,
    newAssets,
    oldMetadata,
    newMetadata,
    "fixture shared entry",
  );
  assert.equal(updated, expected);
  assert.ok(updated.includes(`<p>${oldMetadata.description}; ${oldMetadata.twitterDescription}</p>`));
});

test("shared entry reconciliation rejects wrong, missing, or duplicated old metadata", () => {
  const oldAssets = {
    js: "/assets/index-oldhash.js",
    css: "/assets/index-oldhash.css",
  };
  const newAssets = {
    js: "/assets/index-newhash.js",
    css: "/assets/index-newhash.css",
  };
  const oldMetadata = {
    description: "Old description",
    ogDescription: "Old Open Graph description",
    twitterDescription: "Old Twitter description",
  };
  const newMetadata = {
    description: "New description",
    ogDescription: "New Open Graph description",
    twitterDescription: "New Twitter description",
  };
  const entry = [
    `<meta name="description" content="${oldMetadata.description}">`,
    `<meta property="og:description" content="${oldMetadata.ogDescription}">`,
    `<meta name="twitter:description" content="${oldMetadata.twitterDescription}">`,
    `<link rel="stylesheet" href="${oldAssets.css}">`,
    `<script src="${oldAssets.js}"></script>`,
  ].join("\n");

  assert.throws(
    () => replaceReviewedEntry(
      entry.replace(oldMetadata.description, "unexpected description"),
      oldAssets,
      newAssets,
      oldMetadata,
      newMetadata,
      "wrong-old-value fixture",
    ),
    /exact reviewed old description value/,
  );
  assert.throws(
    () => replaceReviewedEntry(
      entry.replace(`<meta name="description" content="${oldMetadata.description}">`, ""),
      oldAssets,
      newAssets,
      oldMetadata,
      newMetadata,
      "missing-field fixture",
    ),
    /exactly one description metadata tag/,
  );
  assert.throws(
    () => replaceReviewedEntry(
      entry.replace(
        `<meta name="description" content="${oldMetadata.description}">`,
        `<meta name="description" content="${oldMetadata.description}">\n<meta name="description" content="${oldMetadata.description}">`,
      ),
      oldAssets,
      newAssets,
      oldMetadata,
      newMetadata,
      "duplicated-field fixture",
    ),
    /exactly one description metadata tag/,
  );
});

test("static entry promotion rejects missing, extra, or unreviewed bundle references", () => {
  const oldAssets = {
    js: "/assets/index-oldhash.js",
    css: "/assets/index-oldhash.css",
  };
  const newAssets = {
    js: "/assets/index-newhash.js",
    css: "/assets/index-newhash.css",
  };
  const withExtra = [
    `<link rel="stylesheet" href="${oldAssets.css}">`,
    `<script src="${oldAssets.js}"></script>`,
    '<script src="/assets/other-unreviewed.js"></script>',
  ].join("\n");

  assert.throws(
    () => replaceAssetReferences(withExtra, oldAssets, newAssets, "fixture static entry"),
    /Unreviewed JavaScript or CSS asset reference/,
  );
  assert.throws(
    () => replaceAssetReferences(
      `<link href="${oldAssets.css}"><script src="/assets/index-otherhash.js"></script>`,
      oldAssets,
      newAssets,
      "fixture static entry",
    ),
    /does not use the exact reviewed JS asset/,
  );
});