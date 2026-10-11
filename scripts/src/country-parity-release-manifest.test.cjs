const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const {
  allowedStaticRoutes,
  collectCompleteMediaInventory,
  parseEntryAssets,
  replaceEntryAssets,
} = require("./country-parity-release-manifest.cjs");
const {
  WERKBIJONS_STATIC_ROUTES,
  dependencyRemotes,
  scanLocalMediaInventory,
} = require("./country-release-baseline.cjs");
const { allowedTarget } = require("./loopia-targeted-release.cjs");

test("entry parser requires exactly one root JS and CSS reference", () => {
  const html = '<link rel="stylesheet" href="/assets/app-old.css"><script src="/assets/app-old.js"></script>';
  assert.deepEqual(parseEntryAssets(html, "fixture"), {
    js: "/assets/app-old.js",
    css: "/assets/app-old.css",
  });
  assert.throws(
    () => parseEntryAssets(`${html}<script src="/assets/extra.js"></script>`, "fixture"),
    /exactly one JS entry reference/,
  );
});

test("visual entry promotion changes only bundle URL values and preserves inline route/meta hooks", () => {
  const oldAssets = { js: "/assets/app-oldhash.js", css: "/assets/app-oldhash.css" };
  const newAssets = { js: "/assets/app-newhash.js", css: "/assets/app-newhash.css" };
  const original = [
    '<!doctype html><html lang="nl"><head>',
    '<meta name="description" content="live metadata stays">',
    `<link rel="stylesheet" href="${oldAssets.css}" crossorigin>`,
    '</head><body><script>window.liveRedirect="/#route";</script>',
    `<script type="module" src="${oldAssets.js}"></script></body></html>`,
  ].join("");
  const expected = original
    .replace(oldAssets.css, newAssets.css)
    .replace(oldAssets.js, newAssets.js);
  assert.equal(replaceEntryAssets(original, oldAssets, newAssets, "fixture"), expected);
});

test("entry promotion refuses a non-baseline bundle before altering live HTML", () => {
  const html = '<link rel="stylesheet" href="/assets/other.css"><script src="/assets/app-old.js"></script>';
  assert.throws(
    () => replaceEntryAssets(
      html,
      { js: "/assets/app-old.js", css: "/assets/app-old.css" },
      { js: "/assets/app-new.js", css: "/assets/app-new.css" },
      "fixture",
    ),
    /exact reviewed CSS baseline/,
  );
});

test("existing shared presentation assets survive exact bundle promotion", () => {
  const oldAssets = { js: "/assets/app-oldhash.js", css: "/assets/app-oldhash.css" };
  const newAssets = { js: "/assets/app-newhash.js", css: "/assets/app-newhash.css" };
  const original = '<link rel="stylesheet" href="/css/master-finder-slider.css?v=4">'
    + '<script defer src="/js/platform-shell-v1.js?v=5"></script>'
    + '<script src="/php/content-protection/content-protection.js"></script>'
    + '<link rel="modulepreload" href="/assets/lazy-chunk.js">'
    + `<link rel="stylesheet" href="${oldAssets.css}"><script type="module" src="${oldAssets.js}"></script>`;
  const updated = replaceEntryAssets(original, oldAssets, newAssets, "live shared fixture");
  assert.equal(updated, original.replace(oldAssets.js, newAssets.js).replace(oldAssets.css, newAssets.css));
  assert.deepEqual(parseEntryAssets(updated, "promoted fixture"), newAssets);
});

test("unreviewed asset paths remain forbidden", () => {
  const entry = '<link rel="stylesheet" href="/assets/main.css"><script src="/assets/main.js"></script>';
  for (const extra of [
    '<script src="/admin/private.js"></script>',
    '<script src="/js/../private.js"></script>',
    '<script src="https://other.test/injected.js"></script>',
  ]) assert.throws(() => parseEntryAssets(entry + extra, "unsafe fixture"), /Unreviewed/);
});

test("WerkBijOns manifest tracks exactly the reviewed root and route entry scope", () => {
  assert.equal(allowedStaticRoutes.length, 22);
  assert.equal(new Set(allowedStaticRoutes).size, 22);
  assert.ok(allowedStaticRoutes.includes("categorieen"));
  assert.ok(allowedStaticRoutes.includes("registratie/opdrachtgever"));
  assert.deepEqual(WERKBIJONS_STATIC_ROUTES, allowedStaticRoutes);
  for (const route of allowedStaticRoutes) {
    assert.equal(allowedTarget("werkbijons", `${route}/index.html`), true);
  }
});

test("snapshot asset discovery accepts only bounded local asset dependencies", () => {
  assert.deepEqual(
    dependencyRemotes(Buffer.from('url("/images/hero.avif"); import("/assets/chunk.mjs"); url("/fonts/site.woff2")')),
    ["images/hero.avif", "assets/chunk.mjs", "fonts/site.woff2"],
  );
  assert.throws(
    () => dependencyRemotes(Buffer.from('url("/images/../outside.jpg")')),
    /Unsafe asset dependency/,
  );
});

test("snapshot inventory includes every local dynamic flag/image/font without a literal reference", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "country-media-snapshot-test-"));
  try {
    for (const [relative, content] of [
      ["flags/hu.svg", "<svg/>"],
      ["flags/de.svg", "<svg/>"],
      ["images/hero.webp", "image"],
      ["fonts/site.woff2", "font"],
      ["favicon.svg", "<svg/>"],
      ["robots.txt", "not a media asset"],
    ]) {
      const file = path.join(root, relative);
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, content);
    }
    assert.deepEqual(await scanLocalMediaInventory(root), [
      "favicon.svg",
      "flags/de.svg",
      "flags/hu.svg",
      "fonts/site.woff2",
      "images/hero.webp",
    ]);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test("build media inventory includes dynamic media roots and rejects media outside its allowlist", async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "country-media-build-test-"));
  try {
    for (const relative of [
      "assets/generated-hero.png",
      "flags/hu.svg",
      "images/hero.webp",
      "fonts/site.woff2",
      "favicon.svg",
      "data/catalog.json",
    ]) {
      const file = path.join(root, relative);
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, relative);
    }
    const inventory = await collectCompleteMediaInventory(
      "fachmeister",
      { directory: root },
      new Map([["assets/generated-hero.png", path.join(root, "assets/generated-hero.png")]]),
    );
    assert.deepEqual([...inventory.keys()].sort(), [
      "assets/generated-hero.png",
      "favicon.svg",
      "flags/hu.svg",
      "fonts/site.woff2",
      "images/hero.webp",
    ]);

    const unreviewed = path.join(root, "controller-media/hidden.svg");
    await fs.mkdir(path.dirname(unreviewed), { recursive: true });
    await fs.writeFile(unreviewed, "<svg/>");
    await assert.rejects(
      collectCompleteMediaInventory("fachmeister", { directory: root }, new Map()),
      /outside the reviewed visual inventory roots/,
    );
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});