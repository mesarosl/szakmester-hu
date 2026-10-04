/* Reuse approved country taxonomy; never synthesize categories or write owner data. */
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../..");
async function moduleData(file) {
  const vite = require.resolve("vite", { paths: [path.join(root, "artifacts/szakmester")] });
  const esbuild = require(require.resolve("esbuild", { paths: [path.dirname(vite)] }));
  const result = esbuild.buildSync({ entryPoints: [path.join(root, file)], bundle: true, write: false, platform: "node", format: "esm", logLevel: "silent" });
  return import("data:text/javascript;base64," + Buffer.from(result.outputFiles[0].text).toString("base64"));
}
module.exports = async function subcategoryRuntime() {
  const [fach, balk] = await Promise.all([
    moduleData("artifacts/fachmeister/src/data/country-taxonomy.ts"),
    moduleData("artifacts/mojmajstor/src/lib/country-catalogue.ts"),
  ]);
  const row = (id, parentId, name, aliases) => ({ id: String(id), parentId: String(parentId), name, aliases: (aliases || []).filter(Boolean).map(String) });
  const data = {};
  for (const code of ["de", "at"]) data[code] = fach.childCategories.map(child => row(child.id, child.parentId, child[code], [child.slug]));
  for (const locale of ["si", "hr", "ba", "me", "mk", "rs-lat", "rs-cyr"]) {
    data[locale] = balk.COUNTRY_CATEGORIES.flatMap(parent => parent.children.map(child =>
      row(child.id, parent.id, child.names[locale], [child.slug, ...(locale.startsWith("rs") ? [child.names["rs-lat"], child.names["rs-cyr"]] : [])])));
  }
  for (const code of ["nl", "ro", "pl"]) {
    const site = { nl: "werkbijons", ro: "masterbun", pl: "dobrymistrz" }[code];
    const catalog = JSON.parse(fs.readFileSync(path.join(root, `artifacts/${site}/src/data/category-catalog.${code}.json`), "utf8"));
    data[code] = catalog.children.map(child => row(child.id, child.parentId, child.name, [child.sourceSlug]));
  }
  return "window.NetworkMapFinderSubcategories=" + JSON.stringify(data) + ";\n";
};