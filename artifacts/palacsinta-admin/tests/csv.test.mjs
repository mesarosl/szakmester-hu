import assert from "node:assert/strict";
import { test } from "node:test";

// Both standalone admin bundles must follow the same CSV contract.
for (const admin of ["admin-panel", "palacsinta-admin"]) {
  const { createCsv, downloadCsv } = await import(`../../${admin}/src/lib/csv.ts`);

  test(`${admin}: CSV preserves Unicode, quotes, commas, multiline fields and empty values`, () => {
    assert.equal(createCsv(["email", "name", "date"], [
      ["test@example.invalid", 'Árvíz, "Tűrő"\nTükör', "2026-10-16T10:20:30Z"],
      ["other@example.invalid", null, undefined],
    ]), '\uFEFF"email","name","date"\r\n"test@example.invalid","Árvíz, ""Tűrő""\nTükör","2026-10-16T10:20:30Z"\r\n"other@example.invalid","",""\r\n');
    assert.equal(createCsv(["email", "date"], []), '\uFEFF"email","date"\r\n');
  });

  test(`${admin}: spreadsheet formulas are neutralized, including whitespace prefixes`, () => {
    for (const value of ["=1+1", "+123", "-1", "@SUM(A1)", "  =1", "\t=1", "\n=1", "\r=1"]) {
      assert.equal(createCsv(["value"], [[value]]), `\uFEFF"value"\r\n"'${value}"\r\n`);
    }
  });

  test(`${admin}: download uses a dated CSV file, UTF-8 blob and delayed cleanup`, async () => {
    const saved = { document: globalThis.document, create: URL.createObjectURL, revoke: URL.revokeObjectURL, timeout: globalThis.setTimeout };
    let blob, clicked = false, removed = false, appended = false, cleanup, delay, revoked;
    const anchor = { click() { clicked = true; }, remove() { removed = true; } };
    try {
      globalThis.document = {
        createElement(tag) { assert.equal(tag, "a"); return anchor; },
        body: { appendChild(node) { assert.equal(node, anchor); appended = true; } },
      };
      URL.createObjectURL = value => { blob = value; return "blob:csv-test"; };
      URL.revokeObjectURL = value => { revoked = value; };
      globalThis.setTimeout = (fn, ms) => { cleanup = fn; delay = ms; };
      downloadCsv("newsletter", ["email", "date"], [["test@example.invalid", "2026-10-16"]]);
      assert.equal(anchor.download, `newsletter-${new Date().toISOString().slice(0, 10)}.csv`);
      assert.equal(anchor.href, "blob:csv-test");
      assert.ok(appended && clicked && removed);
      assert.equal(blob.type, "text/csv;charset=utf-8");
      assert.equal((await blob.arrayBuffer()).byteLength > 3, true);
      assert.equal(revoked, undefined);
      assert.equal(delay, 1000);
      cleanup();
      assert.equal(revoked, "blob:csv-test");
    } finally {
      globalThis.document = saved.document;
      URL.createObjectURL = saved.create;
      URL.revokeObjectURL = saved.revoke;
      globalThis.setTimeout = saved.timeout;
    }
  });
}
