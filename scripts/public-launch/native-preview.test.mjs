import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { isNativePreviewPath, previewHtml, previewHeaders, preventPhpSource } from "./native-preview.mjs";

test("only explicit native routes enter the isolated PHP runtime", () => {
  assert.equal(isNativePreviewPath("/registration.php?country=hu&role=master"), true);
  assert.equal(isNativePreviewPath("/php/email-registration-api.php?action=status"), true);
  assert.equal(isNativePreviewPath("/php/private-credentials.php"), false);
  assert.equal(isNativePreviewPath("/registration.php/source"), false);
});

test("native HTML stays under the artifact without rewriting external links", () => {
  const html = '<a href="/">Kezdőlap</a><script src="/js/form.js"></script><form action="/php/save.php"><div data-api="/php/status.php"></div></form><a href="//example.org/">Külső</a><a href="https://www.szakmester.hu/">Éles</a>';
  const result = previewHtml(html, "/szakmester");
  assert.match(result, /href="\/szakmester\/"/);
  assert.match(result, /src="\/szakmester\/js\/form.js"/);
  assert.match(result, /action="\/szakmester\/php\/save.php"/);
  assert.match(result, /data-api="\/szakmester\/php\/status.php"/);
  assert.match(result, /href="\/\/example.org\/"/);
  assert.match(result, /href="https:\/\/www.szakmester.hu\/"/);
  assert.equal(previewHtml(result, "/szakmester"), result);
});

test("development-only headers permit the IDE and keep nonce and same-origin restrictions", () => {
  const original = { "x-frame-options": "DENY", "content-security-policy": "default-src 'self'; style-src 'self' 'nonce-test'; frame-ancestors 'none'; form-action 'self'", location: "/registration.php?country=hu" };
  const changed = previewHeaders(original, "/szakmester");
  assert.equal(changed["x-frame-options"], undefined);
  assert.match(changed["content-security-policy"], /nonce-test/);
  assert.match(changed["content-security-policy"], /form-action 'self'/);
  assert.match(changed["content-security-policy"], /https:\/\/replit.com/);
  assert.equal(changed.location, "/szakmester/registration.php?country=hu");
  assert.equal(original["x-frame-options"], "DENY");
});

test("PHP source and raw imports cannot be returned as successful preview pages", async () => {
  const server = http.createServer((req, res) => preventPhpSource(req, res, () => {
    if (req.url.startsWith("/php/json.php")) {
      res.setHeader("Content-Type", "application/json");
      res.end('{"ok":true}');
    } else {
      res.writeHead(200);
      res.end("<?php echo 'DO_NOT_EXPOSE';");
    }
  }, () => req.url.startsWith("/php/json.php")));
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const leaked = await fetch(base + "/registration.php");
    assert.equal(leaked.status, 503);
    assert.doesNotMatch(await leaked.text(), /DO_NOT_EXPOSE|<\?php/);
    const raw = await fetch(base + "/registration.php?raw");
    assert.equal(raw.status, 403);
    assert.doesNotMatch(await raw.text(), /DO_NOT_EXPOSE|<\?php/);
    for (const path of ["/php/core%2ephp", "/php/core%252ephp", "/@fs/private.php"]) {
      const encoded = await fetch(base + path);
      assert.equal(encoded.status, 503);
      assert.doesNotMatch(await encoded.text(), /DO_NOT_EXPOSE|<\?php/);
    }
    const json = await fetch(base + "/php/json.php");
    assert.equal(json.status, 200);
    assert.deepEqual(await json.json(), { ok: true });
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
});
