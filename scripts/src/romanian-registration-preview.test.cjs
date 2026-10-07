const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

function formClass() {
  let Form;
  class Element {
    getAttribute(name) { return name === "base" ? "/masterbun/" : null; }
    querySelector() { return null; }
    querySelectorAll() { return []; }
  }
  vm.runInNewContext(fs.readFileSync("artifacts/masterbun/public/js/master-onboarding-form-v1.js", "utf8"), {
    HTMLElement: Element, URL, URLSearchParams, Set,
    document: { currentScript: { src: "https://preview.local/masterbun/js/master-onboarding-form-v1.js" } },
    window: { location: { href: "https://preview.local/masterbun/inregistrare/meserias", search: "", hash: "" } },
    customElements: { get: () => null, define: (_, value) => { Form = value; } },
  });
  return Form;
}

test("original form renders all six Romanian steps with original plan identifiers", () => {
  const Form = formClass();
  const form = new Form();
  form.state.preview = true;
  form.state.ready = true;
  form.state.categoriesState = "ready";
  assert.equal(form.state.draft.plan, "minimalista");
  assert.equal(form.state.draft.listings[0].country, "RO");
  for (const plan of ["minimalista", "profi", "maximalista"]) {
    form.state.draft.plan = plan;
    for (let step = 0; step <= 5; step++) {
      form.state.step = step;
      const html = form.stepContent();
      assert.ok(html.length > 100);
      assert.ok(form.stepTitle().length > 5);
      assert.ok(!/[őű]/i.test(html.replace(/<[^>]*>/g, " ")));
    }
  }
  form.state.step = 3;
  assert.ok(form.stepContent().includes("fișa din România"));
  form.listing.regionMode = "selected";
  assert.ok(form.stepContent().includes("București"));
});

test("literal localization and geography injection leave original code structure intact", () => {
  function structure(file) {
    const tree = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    const result = ts.transform(tree, [context => {
      function visit(node) {
        if (ts.isVariableDeclaration(node) && node.name.getText(tree) === "HU_REGIONS") {
          return ts.factory.updateVariableDeclaration(node, node.name, node.exclamationToken, node.type, ts.factory.createArrayLiteralExpression());
        }
        if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return ts.factory.createStringLiteral("TEXT");
        if (ts.isTemplateHead(node)) return ts.factory.createTemplateHead("TEXT");
        if (ts.isTemplateMiddle(node)) return ts.factory.createTemplateMiddle("TEXT");
        if (ts.isTemplateTail(node)) return ts.factory.createTemplateTail("TEXT");
        return ts.visitEachChild(node, visit, context);
      }
      return root => ts.visitNode(root, visit);
    }]);
    const output = ts.createPrinter({ removeComments: true }).printFile(result.transformed[0]);
    result.dispose();
    return output;
  }
  assert.equal(
    structure("artifacts/masterbun/public/js/master-onboarding-form-v1.js"),
    structure("artifacts/masterbun/reference/hu-live/js/master-onboarding-2e5ad35149119522.js"),
  );
});

test("preview denies account endpoints for reads and writes, with and without artifact prefix", async () => {
  const { romanianCategoryPreview } = await import(pathToFileURL(path.resolve("scripts/src/romanian-category-preview.mjs")).href);
  let handle;
  romanianCategoryPreview().configureServer({ config: { base: "/masterbun/" }, middlewares: { use: value => { handle = value; } } });
  for (const base of ["", "/masterbun"]) for (const file of ["master-onboarding", "worker-account"]) for (const method of ["GET", "POST"]) {
    const response = { statusCode: 200, setHeader() {}, end(value) { this.body = JSON.parse(value); } };
    handle({ method, url: `${base}/php/${file}.php?action=register` }, response, () => assert.fail("Account request escaped preview guard"));
    assert.equal(response.statusCode, 503);
    assert.ok(response.body.error.includes("previzualizare"));
    assert.equal(response.body.csrfToken, undefined);
  }
});

test("native hash registration links use the same alias resolver as clean links", () => {
  const source = fs.readFileSync("artifacts/masterbun/src/mirror/primary/AppStatic.tsx", "utf8");
  assert.ok(source.includes('"/inregistrare/meserias": "/regisztracio/mester"'));
  assert.ok(source.includes('resolveNativePath(hashLocation.split("?")[0])'));
});
