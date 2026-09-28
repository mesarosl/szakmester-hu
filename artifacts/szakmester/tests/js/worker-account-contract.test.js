import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const js = readFileSync(new URL("../../public/js/worker-register-live-v2.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../../public/munkakereso-jelentkezes.php", import.meta.url), "utf8");

test("account POSTs send the CSRF token in both supported locations", () => {
  assert.match(js, /headers:\s*\{\s*"Content-Type":\s*"application\/json",\s*"X-CSRF-Token":\s*csrf\s*\}/);
  assert.match(js, /body:\s*JSON\.stringify\(\{\s*\.\.\.payload,\s*csrfToken:\s*csrf\s*\}\)/);
});

test("status and authenticated account responses use the account API keys", () => {
  assert.match(js, /result\.csrfToken/);
  assert.doesNotMatch(js, /\bresult\.csrf\b/);
  assert.match(js, /identity\s*=\s*result\.account/);
  assert.doesNotMatch(js, /result\.identity/);
});

test("signup supplies the required private contact fields and county", () => {
  for (const field of ["phone", "county", "city"]) {
    assert.match(js, new RegExp(`${field}: String\\(data\\.get\\("${field}"\\)`));
    assert.match(html, new RegExp(`<input name="${field}"[^>]*required|<select name="${field}"[^>]*required`));
  }
  assert.match(js, /registerForm\.elements\.county/);
});

test("email verification and reset links use the generated query keys", () => {
  assert.match(js, /search\.has\("worker_verify"\)/);
  assert.match(js, /search\.has\("worker_reset"\)/);
  assert.match(js, /clearAuthLink\("worker_verify"\)/);
  assert.match(js, /clearAuthLink\("worker_reset"\)/);
  assert.match(js, /newPassword:\s*password/);
});