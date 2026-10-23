"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { BLOCK, harden, inspectPayload } = require("./loopia-hardening.cjs");

test("preserves all original routing bytes and is idempotent", () => {
  const before = Buffer.from("# Existing rules\r\nRewriteEngine On\r\nRewriteRule ^ index.php [L]\r\n");
  const after = harden(before);
  assert.deepEqual(after.subarray(Buffer.byteLength(BLOCK)), before);
  assert.deepEqual(harden(after), after);
});
test("supports a site without an existing htaccess", () => {
  assert.equal(harden(Buffer.alloc(0)).toString(), BLOCK);
});
test("rejects duplicate, incomplete or misplaced managed blocks", () => {
  for (const value of [BLOCK + BLOCK, "# BEGIN MANAGED SECURITY BASELINE", "\n" + BLOCK]) {
    assert.throws(() => harden(Buffer.from(value)));
  }
});
test("recognises executable and double-extension media", () => {
  for (const name of ["uploads/shell.php", "media/x.PHTML", "images/x.php.jpg", "media/a.php8"]) {
    assert.ok(inspectPayload(name, Buffer.from("test")).length, name);
  }
});
test("recognises PHP hidden inside an image", () => {
  assert.ok(inspectPayload("images/a.jpg", Buffer.from("JPEG<?php echo 1;")).length);
  assert.ok(inspectPayload("images/a.jpg", Buffer.from("JPEG<?= 'code'; ?>")).length);
  assert.deepEqual(inspectPayload("images/a.webp", Buffer.from([0x3c, 0x3f, 0x3d, 0xe1, 0xd3, 0xf7])), []);
});
test("flags an obfuscated execution chain, not ordinary decoding", () => {
  assert.ok(inspectPayload("a.php", Buffer.from("eval(base64_decode($data));")).length);
  assert.deepEqual(inspectPayload("a.php", Buffer.from("$a = base64_decode($data);")), []);
});
test("flags automatic PHP includes but not a normal PHP setting", () => {
  assert.ok(inspectPayload(".user.ini", Buffer.from("auto_prepend_file=evil.php")).length);
  assert.deepEqual(inspectPayload(".user.ini", Buffer.from("memory_limit=128M")), []);
});
test("does not flag ordinary source files or photographs", () => {
  for (const name of ["php/profile.php", "images/worker.webp", "media/video.mp4"]) {
    assert.deepEqual(inspectPayload(name, Buffer.from("ordinary content")), []);
  }
});
