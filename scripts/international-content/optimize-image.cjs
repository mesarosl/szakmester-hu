"use strict";
const sharp = require("../node_modules/sharp");
const { images: policy } = require("./owner-policy.json");

/** No unprocessed original is returned or eligible for publication. */
async function optimizeImage(input) {
  if (!Buffer.isBuffer(input) || !input.length || input.length > 12 * 1024 * 1024) {
    throw new Error("INVALID_IMAGE_INPUT");
  }
  const source = sharp(input, { limitInputPixels: 25000000, failOn: "warning" });
  const original = await source.metadata();
  const supported = ["jpeg", "png", "webp", "avif"].includes(original.format)
    || (original.format === "heif" && original.compression === "av1");
  if (!supported
      || !original.width || !original.height || (original.pages || 1) > 1) {
    throw new Error("UNSUPPORTED_IMAGE");
  }
  for (const quality of [85, 80, 75]) {
    const { data, info } = await source.clone().rotate()
      .resize({
        width: policy.maxWidth, height: policy.maxHeight,
        fit: "inside", withoutEnlargement: policy.doNotEnlarge
      })
      .toColourspace("srgb")
      .webp({ quality, effort: 6 })
      .toBuffer({ resolveWithObject: true });
    if (data.length <= policy.maxBytes) {
      return { bytes: data, mime: "image/webp", extension: ".webp",
        width: info.width, height: info.height, quality };
    }
  }
  // Fail instead of quietly publishing a huge file or an excessively degraded image.
  throw new Error("IMAGE_CANNOT_MEET_PUBLICATION_LIMITS");
}
module.exports = { optimizeImage };
