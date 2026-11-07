"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

for (const file of [
  "scripts/master-b2b/public.js",
  "artifacts/szakmester/public/js/master-b2b.js",
]) {
  const source = fs.readFileSync(file, "utf8");
  assert.match(source, /let categoriesLoading = true;/);
  assert.equal((source.match(/categoriesLoading = false;/g) || []).length, 2,
    "Success and failure must both finish the loading state.");
  const match = source.match(/const updateFormEnabled = \(\) => \{[\s\S]*?\n    \};/);
  assert.ok(match, "The production form-state handler must exist.");
  const context = {
    categoriesLoading: true, categoriesAvailable: false, context: null,
    account: null, editingId: null, form: {}, loginPrompt: {},
    fields: { title: {}, description: {} }, consent: {}, saveButton: {},
    filter: {}, quotaNotice: {},
    setNotice(element, text, kind = "error") { Object.assign(element, { text, kind }); },
  };
  vm.createContext(context);
  vm.runInContext(match[0].replace("const updateFormEnabled", "globalThis.updateFormEnabled"), context);
  context.updateFormEnabled();
  assert.match(context.quotaNotice.text, /betöltése folyamatban/);
  assert.doesNotMatch(context.quotaNotice.text, /nem érhető el|nem használható/);
  assert.equal(context.saveButton.disabled, true);

  context.account = { id: "fixture" };
  context.context = { limit: 3, used: 0, tier: "profi" };
  context.updateFormEnabled();
  assert.match(context.quotaNotice.text, /betöltése folyamatban/,
    "A faster account response must not turn a pending category request into an outage.");

  context.categoriesLoading = false;
  context.categoriesAvailable = true;
  context.updateFormEnabled();
  assert.equal(context.saveButton.disabled, false);
  assert.equal(context.quotaNotice.kind, "good");

  context.account = null;
  context.categoriesAvailable = false;
  context.updateFormEnabled();
  assert.match(context.quotaNotice.text, /SQL-forrása jelenleg nem érhető el/);
  assert.equal(context.saveButton.disabled, true);
  console.log("PASS", file, "pending, account-first, ready, and real-failure states");
}
