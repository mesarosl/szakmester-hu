const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

// Exercise the real form handlers without authenticating or writing recipe data.
const source = fs.readFileSync(`${__dirname}/../src/pages/RecipesTab.tsx`, "utf8");
function formHarness() {
  const state = [];
  let cursor = 0;
  const jsx = (type, props) => ({ type, props });
  const react = {
    useState(initial) {
      const index = cursor++;
      if (!(index in state)) state[index] = initial;
      return [state[index], (value) => { state[index] = value; }];
    },
    useEffect() {},
  };
  const sandbox = {
    exports: {},
    require(name) {
      if (name === "react") return react;
      if (name === "react/jsx-runtime") return { jsx, jsxs: jsx };
      if (name === "@tanstack/react-query") return {
        useQueryClient: () => ({}),
        useQuery: () => ({ data: [recipe] }),
        useMutation: () => ({}),
      };
      if (name === "@/lib/api") return { api: {}, RECIPE_CATEGORIES: [] };
      if (name === "@/hooks/use-toast") return { useToast: () => ({ toast() {} }) };
      return new Proxy({}, { get: (_, key) => key });
    },
  };
  vm.runInNewContext(ts.transpileModule(source, {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS },
  }).outputText, sandbox);
  function render() {
    cursor = 0;
    const nodes = [];
    function visit(node) {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node || typeof node !== "object") return;
      nodes.push(node);
      visit(node.props?.children);
    }
    visit(sandbox.exports.default());
    return nodes;
  }
  return {
    find: (predicate) => render().find(predicate),
    input: (name) => render().find(node => node.props?.name === name),
    newRecipe: () => render().find(node => node.props?.onClick &&
      Array.isArray(node.props.children) && node.props.children.includes(" Új Recept")).props.onClick(),
  };
}
const recipe = { id: 1, title: "Régi recept", slug: "eredeti-url", keywords: [], ingredients: [], steps: [] };
const change = (input, value) => input.props.onChange({ target: { value } });

test("new recipe slugs follow titles, normalize Hungarian accents and separators", () => {
  const form = formHarness();
  form.newRecipe();
  for (const [title, slug] of [
    ["Klasszikus Palacsinta", "klasszikus-palacsinta"],
    [" Árvíztűrő TÜKRÖSFÚRÓGÉP! ", "arvizturo-tukrosfurogep"],
    ["Túrós / mákos___palacsinta", "turos-makos-palacsinta"],
    ["", ""],
  ]) {
    change(form.input("title"), title);
    assert.equal(form.input("slug").props.value, slug);
  }
});

test("manual overrides survive title changes and new dialogs reset the override", () => {
  const form = formHarness();
  form.newRecipe();
  change(form.input("title"), "Első recept");
  change(form.input("slug"), "egyedi-url");
  change(form.input("title"), "Második recept");
  assert.equal(form.input("slug").props.value, "egyedi-url");
  form.newRecipe();
  assert.equal(form.input("slug").props.value, "");
  change(form.input("title"), "Új recept");
  assert.equal(form.input("slug").props.value, "uj-recept");
});

test("editing preserves the existing slug but still allows explicit overrides", () => {
  const form = formHarness();
  form.find(node => node.props?.onClick &&
    node.props.children?.type === "Edit").props.onClick();
  assert.equal(form.input("slug").props.value, "eredeti-url");
  change(form.input("title"), "Javított cím");
  assert.equal(form.input("slug").props.value, "eredeti-url");
  change(form.input("slug"), "uj-kezi-url");
  change(form.input("title"), "Másik cím");
  assert.equal(form.input("slug").props.value, "uj-kezi-url");
});
