const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const sourcePath = path.join(root, "lib/category-icons/src/index.ts");
const source = fs.readFileSync(sourcePath, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const runtimeModule = new Module(sourcePath, module);
runtimeModule.filename = sourcePath;
runtimeModule.paths = module.paths;
runtimeModule._compile(compiled, sourcePath);
const {
  hasApprovedCategoryIcon,
  getApprovedCategoryIconPath,
  resolveApprovedCategoryIconId,
  resolveCategoryIconId,
} = runtimeModule.exports;

const allocation = source.match(/const APPROVED_ICON_IDS = new Set\(\[([\s\S]*?)\]\)/);
assert.ok(allocation, "approved id allow-list is present");
const approvedIds = [...allocation[1].matchAll(/\d+/g)].map((id) => Number(id[0]));
assert.equal(approvedIds.length, 149, "expected the complete 149-id approved icon allocation");

const families = ["fachmeister", "mojmajstor", "werkbijons"];
const digest = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
for (const id of approvedIds) {
  const expectedPath = `/images/category-icons/${id}.svg`;
  assert.equal(getApprovedCategoryIconPath(id, "/"), expectedPath, `numeric resolver path for ${id}`);

  const files = families.map((family) =>
    path.join(root, "artifacts", family, "public/images/category-icons", `${id}.svg`));
  const content = files.map((file) => fs.readFileSync(file));
  const canonicalHash = digest(content[0]);
  for (let index = 1; index < content.length; index += 1) {
    assert.equal(digest(content[index]), canonicalHash, `country SVG hash mismatch: ${files[index]}`);
  }

  const svg = content[0].toString("utf8");
  assert.match(svg, /<svg\b[^>]*\bwidth="24"[^>]*\bheight="24"[^>]*\bviewBox="0 0 24 24"/, `SVG canvas ${id}`);
  assert.match(svg, /\bstroke=/, `SVG stroke ${id}`);
}

const categorySource = fs.readFileSync(path.join(root, "artifacts/fachmeister/src/lib/categories.ts"), "utf8");
const categoryIconSource = fs.readFileSync(path.join(root, "artifacts/fachmeister/src/lib/categoryIcons.tsx"), "utf8");
const localLineIconIds = new Set([...categoryIconSource.matchAll(/^\s*"([^"]+)":/gm)].map((match) => match[1]));
const categoryIds = [...categorySource.matchAll(/\{ id: "([^"]+)"/g)]
  .map((match) => match[1])
  .filter((id) => !["haz", "auto", "egyeb"].includes(id));
for (const id of categoryIds) {
  assert.ok(hasApprovedCategoryIcon(id) || localLineIconIds.has(id), `legacy category has an icon: ${id}`);
}

const catalog = JSON.parse(fs.readFileSync(
  path.join(root, "artifacts/werkbijons/src/data/category-catalog.nl.json"),
  "utf8",
));
const parentById = new Map(catalog.parents.map((parent) => [String(parent.id), parent]));
for (const parent of catalog.parents) {
  assert.ok(
    hasApprovedCategoryIcon(parent.id) || ["1049", "1050"].includes(String(parent.id)),
    `numeric parent has approved art or its established local icon: ${parent.id}`,
  );
}
const collisions = catalog.children.filter((child) =>
  parentById.has(String(child.id)) && String(child.id) !== String(child.parentId));
for (const child of collisions) {
  const parent = parentById.get(String(child.parentId));
  if (!parent || !hasApprovedCategoryIcon(parent.id)) continue;
  const resolved = resolveCategoryIconId({
    id: child.id,
    sourceSlug: child.sourceSlug,
    parentId: child.parentId,
    isChild: true,
  });
  assert.equal(resolved, Number(parent.id), `child ${child.id} must use its own parent ${parent.id}`);
}
assert.ok(collisions.length > 0, "category catalog includes the expected parent/child id collision cases");

const pickerFiles = [
  "artifacts/fachmeister/src/pages/HirdetesFeladasa.tsx",
  "artifacts/fachmeister/src/pages/MunkatKeresok.tsx",
  "artifacts/mojmajstor/src/pages/HirdetesFeladasa.tsx",
  "artifacts/mojmajstor/src/pages/MunkatKeresok.tsx",
];
for (const relativePath of pickerFiles) {
  const pickerSource = fs.readFileSync(path.join(root, relativePath), "utf8");
  assert.doesNotMatch(pickerSource, /<option[^>]*>[\s\S]*?\{(?:group|cat|item)\.emoji\}/, `plain category options: ${relativePath}`);
  assert.doesNotMatch(pickerSource, /<optgroup[^>]*label=\{`[^`]*group\.emoji/, `plain category group labels: ${relativePath}`);
}
for (const relativePath of pickerFiles.filter((file) => file.endsWith("HirdetesFeladasa.tsx"))) {
  const pickerSource = fs.readFileSync(path.join(root, relativePath), "utf8");
  assert.match(pickerSource, /<CategoryIcon id=\{form\.categorySlug\}/, `selected category preview: ${relativePath}`);
}
for (const relativePath of pickerFiles.filter((file) => file.endsWith("MunkatKeresok.tsx"))) {
  const pickerSource = fs.readFileSync(path.join(root, relativePath), "utf8");
  assert.doesNotMatch(pickerSource, /SPECIALTY_EMOJIS/, `category picker contains no specialty emoji map: ${relativePath}`);
  assert.match(pickerSource, /<CategoryIcon id=\{specialtyFilterIconId\}/, `selected filter preview: ${relativePath}`);
  assert.match(pickerSource, /<CategoryIcon id=\{(?:form\.specialty|formSpecialtyIconId)\}/, `selected form preview: ${relativePath}`);
}

assert.equal(resolveApprovedCategoryIconId("villanyszerelo"), 1, "legacy slug maps to its approved numeric icon");
assert.equal(
  getApprovedCategoryIconPath("villanyszerelo", "/fachmeister/"),
  "/fachmeister/images/category-icons/1.svg",
);
assert.equal(getApprovedCategoryIconPath(1049, "/"), null, "unmatched 1049 keeps its local line icon");
assert.equal(getApprovedCategoryIconPath(1050, "/"), null, "unmatched 1050 keeps its local line icon");
assert.equal(
  resolveCategoryIconId({ id: 13, parentId: 10, isChild: true }),
  10,
  "a child id overlapping another parent's approved id inherits its own parent icon",
);
assert.equal(
  resolveCategoryIconId({ id: 13, sourceSlug: "unmapped-child", parentId: 10, isChild: true }),
  10,
  "unapproved child ids do not collide with unrelated approved parents",
);

console.log(`Validated ${approvedIds.length} approved icon paths, country-copy hashes, SVG structure, and child mapping.`);