const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

function exportControl(admin, tab, data, loading = false, error = null) {
  const source = fs.readFileSync(`${__dirname}/../../${admin}/src/pages/Dashboard.tsx`, "utf8");
  const calls = [];
  let stateIndex = 0;
  const jsx = (type, props) => ({ type, props });
  const sandbox = {
    exports: {},
    require(name) {
      if (name === "react/jsx-runtime") return { jsx, jsxs: jsx };
      if (name === "react") return {
        useEffect() {},
        useState() { return [[data, loading, error][stateIndex++], () => {}]; },
      };
      if (name === "@tanstack/react-query") return { useQuery: () => ({ data, isLoading: loading, error }) };
      if (name.endsWith("/csv")) return { downloadCsv: (...args) => calls.push(args) };
      if (name.endsWith("/api")) return { api: {} };
      return new Proxy({}, { get: (_, key) => key });
    },
  };
  vm.runInNewContext(ts.transpileModule(`${source}\nexports.testTab = ${tab};`, {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS },
  }).outputText, sandbox);
  let button;
  function visit(node) {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    if (node.props?.children === "Export CSV") button = node.props;
    visit(node.props?.children);
  }
  visit(sandbox.exports.testTab());
  assert.ok(button, "Export CSV button appears above the list");
  return { button, calls };
}

const cases = [
  ["admin-panel", "NewsletterTab", { id: 1, email: "test@example.invalid", name: "Árvíz", subscribedAt: "2026-10-16" },
    "fagyi-newsletter", ["email", "name", "date"], ["test@example.invalid", "Árvíz", "2026-10-16"]],
  ["palacsinta-admin", "NewsletterTab", { id: 1, email: "test@example.invalid", subscribedAt: "2026-10-16" },
    "palacsinta-newsletter", ["email", "date"], ["test@example.invalid", "2026-10-16"]],
  ["palacsinta-admin", "AdvertisingTab", {
    id: 1, email: "test@example.invalid", companyName: 'Cég, "Kft."', contactName: "Árvíz",
    phone: null, adType: "banner", budget: null, message: "First\nSecond", receivedAt: "2026-10-16",
  }, "palacsinta-advertising-requests",
    ["email", "companyName", "contactName", "phone", "adType", "budget", "message", "date"],
    ["test@example.invalid", 'Cég, "Kft."', "Árvíz", null, "banner", null, "First\nSecond", "2026-10-16"]],
];

for (const [admin, tab, entry, filename, headers, row] of cases) {
  test(`${admin} ${tab}: one click exports every loaded row with the correct fields`, () => {
    const { button, calls } = exportControl(admin, tab, [entry, { ...entry, id: 2 }]);
    assert.equal(button.disabled, false);
    button.onClick();
    assert.deepEqual(JSON.parse(JSON.stringify(calls)), [[filename, headers, [row, row]]]);
  });

  test(`${admin} ${tab}: export is disabled while loading, on errors and when empty`, () => {
    for (const args of [[undefined, true, null], [[entry], false, new Error("Failed")], [[], false, null]]) {
      assert.equal(exportControl(admin, tab, ...args).button.disabled, true);
    }
  });
}
