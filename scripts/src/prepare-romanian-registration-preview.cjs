/* Localize captured public HU form code; never publish accounts or PHP handlers. */
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const ts = require("typescript");
const { translate } = require("./romania-mirror-localizer.cjs");
const root = path.resolve(__dirname, "../..");
const sourceName = "master-onboarding-2e5ad35149119522.js";
const cssName = "master-onboarding-349189013b6105c4.css";
const counties = [
  "Alba", "Arad", "Argeș", "Bacău", "Bihor", "Bistrița-Năsăud", "Botoșani",
  "Brașov", "Brăila", "București", "Buzău", "Caraș-Severin", "Călărași",
  "Cluj", "Constanța", "Covasna", "Dâmbovița", "Dolj", "Galați", "Giurgiu",
  "Gorj", "Harghita", "Hunedoara", "Ialomița", "Iași", "Ilfov", "Maramureș",
  "Mehedinți", "Mureș", "Neamț", "Olt", "Prahova", "Satu Mare", "Sălaj",
  "Sibiu", "Suceava", "Teleorman", "Timiș", "Tulcea", "Vaslui", "Vâlcea", "Vrancea",
];
function localizeGeography(source) {
  const tree = ts.createSourceFile(sourceName, source, ts.ScriptTarget.Latest, true);
  const edits = [];
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(tree) === "HU_REGIONS") {
      edits.push({ start: node.initializer.getStart(tree), end: node.initializer.end, text: JSON.stringify(counties) });
      return;
    }
    // International country identifiers stay original; only the home-country
    // default/comparison values are injected for the Romanian counterpart.
    if (ts.isVariableDeclaration(node) && node.name.getText(tree) === "COUNTRIES") return;
    if (ts.isStringLiteral(node) && node.text === "HU") {
      edits.push({ start: node.getStart(tree), end: node.end, text: '"RO"' });
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  for (const edit of edits.sort((a, b) => b.start - a.start)) {
    source = source.slice(0, edit.start) + edit.text + source.slice(edit.end);
  }
  return source;
}
function run() {
  const reference = path.join(root, "artifacts/masterbun/reference/hu-live");
  const source = fs.readFileSync(path.join(reference, "js", sourceName), "utf8");
  const locale = JSON.parse(fs.readFileSync(path.join(root, "scripts/src/locales/master-onboarding.ro.json"), "utf8"));
  const identifiers = {};
  const sourceTree = ts.createSourceFile(sourceName, source, ts.ScriptTarget.Latest, true);
  const languageLabels = new Set(["magyar", "szerb", "holland", "olasz", "lengyel"]);
  function keepIdentifiers(node) {
    if (ts.isStringLiteral(node) && /^[a-z][a-z0-9_.:/@-]*$/.test(node.text) && !languageLabels.has(node.text)) {
      identifiers[node.text] = node.text;
    }
    ts.forEachChild(node, keepIdentifiers);
  }
  keepIdentifiers(sourceTree);
  const result = translate(localizeGeography(source), sourceName, false, {
    ...locale,
    "Magyarország": "Ungaria", "magyar": "maghiară",
    "SZAK": "MASTER", "MESTER": "BUN", "Szakmester.hu": "MasterBun.ro",
    "Szakmester": "MasterBun",
    "A magyar adatlap mellett": "Pe lângă fișa din România",
    ...identifiers,
  });
  // This is display text inside a template attribute, not an account identifier.
  result.code = result.code.replace(/\bplaceholder=(\\?["'])nev@vallalkozas\.hu\1/g, "placeholder=$1nume@firma.ro$1");
  const tree = ts.createSourceFile(sourceName, result.code, ts.ScriptTarget.Latest, true);
  if (tree.parseDiagnostics.length) throw Error("Localized original form has a syntax error");
  const publicDir = path.join(root, "artifacts/masterbun/public");
  fs.writeFileSync(path.join(publicDir, "js/master-onboarding-form-v1.js"), result.code);
  fs.copyFileSync(path.join(reference, "css", cssName), path.join(publicDir, "css/master-onboarding-form-v1.css"));
  fs.writeFileSync(path.join(root, "artifacts/masterbun/review/registration-preview-source.json"), JSON.stringify({
    source: "https://www.szakmester.hu/js/" + sourceName,
    sourceSha256: crypto.createHash("sha256").update(source).digest("hex"),
    translatedLiterals: result.translated,
    homeCountry: "RO", counties: counties.length,
    mode: "Preview only; account endpoints denied by development middleware",
    liveRegistrationActivated: false,
  }, null, 2) + "\n");
  console.log(JSON.stringify({ translatedLiterals: result.translated, originalFlowRetained: true, homeCountry: "RO", published: false }));
}
if (require.main === module) run();
module.exports = { localizeGeography, run };
