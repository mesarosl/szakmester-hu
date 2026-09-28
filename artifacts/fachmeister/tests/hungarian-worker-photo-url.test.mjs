import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  isCanonicalWorkerPhotoUrl,
  WORKER_PHOTO_URL_PATTERN,
} from "../src/lib/hungarian-worker-photo-url.ts";

const opaqueId = "abcdefghijklmnopqrstuvwxyz123456";
const canonicalUrl = `https://www.szakmester.hu/php/worker-photo.php?id=${opaqueId}`;

test("accepts only the canonical public-worker photo URL", () => {
  assert.equal(isCanonicalWorkerPhotoUrl(canonicalUrl), true);
});

test("rejects insecure, alternate-host, and alternate-path photo URLs", () => {
  for (const url of [
    `http://www.szakmester.hu/php/worker-photo.php?id=${opaqueId}`,
    `https://szakmester.hu/php/worker-photo.php?id=${opaqueId}`,
    `https://example.com/php/worker-photo.php?id=${opaqueId}`,
    `https://www.szakmester.hu:443/php/worker-photo.php?id=${opaqueId}`,
    `https://www.szakmester.hu@evil.example/php/worker-photo.php?id=${opaqueId}`,
    `https://www.szakmester.hu/php/other.php?id=${opaqueId}`,
  ]) {
    assert.equal(isCanonicalWorkerPhotoUrl(url), false, url);
  }
});

test("rejects extra parameters, fragments, encoded IDs, and invalid IDs", () => {
  for (const url of [
    `${canonicalUrl}&redirect=https://example.com`,
    `${canonicalUrl}#image`,
    canonicalUrl.replace(opaqueId, `%61${opaqueId.slice(1)}`),
    `https://www.szakmester.hu/php/worker-photo.php?id=${opaqueId.slice(1)}`,
    `https://www.szakmester.hu/php/worker-photo.php?id=${"x".repeat(32)}.`,
  ]) {
    assert.equal(isCanonicalWorkerPhotoUrl(url), false, url);
  }
});

test("the standalone importer uses the same exact URL pattern", async () => {
  const source = await readFile(
    new URL("../public/js/hungarian-worker-crossmarket-live-v1.js", import.meta.url),
    "utf8",
  );
  assert.ok(source.includes(`const workerPhotoPattern = ${WORKER_PHOTO_URL_PATTERN.toString()};`));
});