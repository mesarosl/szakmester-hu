const { test } = require("node:test");
const assert = require("node:assert/strict");
const sharp = require("../node_modules/sharp");
const { optimizeImage } = require("./optimize-image.cjs");
const policy = require("./owner-policy.json");

test("approved cadence is three tips on October 6–8, one from October 9; admin editing is required", () => {
  assert.equal(policy.startDate, "2026-10-06");
  assert.equal(policy.initialDays, 3);
  assert.equal(policy.initialTipsPerDay, 3);
  assert.equal(policy.ongoingTipsPerDay, 1);
  assert.equal(policy.automaticPublicationApproved, true);
  assert.equal(policy.adminEditingRequired, true);
  assert.equal(policy.scope, "each-functioning-country-site");
});
test("large images become small WebP files without private EXIF metadata", async () => {
  const source = await sharp({ create: { width: 3840, height: 2160, channels: 3,
    background: "#1e3a8a" } }).withMetadata().jpeg().toBuffer();
  const result = await optimizeImage(source);
  const metadata = await sharp(result.bytes).metadata();
  assert.equal(metadata.format, "webp");
  assert.ok(metadata.width <= 1200 && metadata.height <= 800);
  assert.ok(result.bytes.length <= 204800);
  assert.equal(metadata.exif, undefined);
  assert.equal(metadata.xmp, undefined);
  assert.equal(result.mime, "image/webp");
});
test("small images are not enlarged and invalid images cannot be published", async () => {
  const source = await sharp({ create: { width: 200, height: 100, channels: 3,
    background: "#f97316" } }).png().toBuffer();
  const result = await optimizeImage(source);
  assert.equal(result.width, 200);
  assert.equal(result.height, 100);
  await assert.rejects(optimizeImage(Buffer.from("not an image")));
  await assert.rejects(optimizeImage(Buffer.alloc(0)));
});
test("AVIF inputs also become publishable WebP images", async () => {
  const source = await sharp({ create: { width: 160, height: 90, channels: 3,
    background: "#f97316" } }).avif().toBuffer();
  const result = await optimizeImage(source);
  assert.equal((await sharp(result.bytes).metadata()).format, "webp");
  assert.equal(result.width, 160);
});
