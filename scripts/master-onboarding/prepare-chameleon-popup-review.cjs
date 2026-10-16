"use strict";
// Owner's popup preview only; never uploads account code, databases or public listings.
const fs = require("node:fs/promises");
const path = require("node:path");
const { Readable } = require("node:stream");
const sharp = require("../node_modules/sharp");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const source = "artifacts/mockup-sandbox/public/reviews/master-profile-chameleon";
const output = "generated-artifacts/master-profile-chameleon";
const remote = "/szakmester.hu/public_html/latvanytervek/mester-felugro-20261016";
const url = "https://www.szakmester.hu/latvanytervek/mester-felugro-20261016/";

(async () => {
  await fs.mkdir(source + "/images", { recursive: true });
  const assets = [
    ["szakmester-logo.png", "artifacts/szakmester/public/assets/logos/szakmester_light.png", "logo"],
    ["work-1.webp", "artifacts/mockup-sandbox/public/images/hu-master-preview-work.webp", "photo"],
    ["work-2.webp", "artifacts/szakmester/public/images/master-finder-scenes/szakmester-magyarorszag-villanyszerelo-1024.webp", "photo"],
    ["work-3.webp", "artifacts/szakmester/public/images/prof-villanyszerelo.png", "photo"],
  ];
  for (const [name, file, kind] of assets) {
    const image = sharp(file);
    const bytes = kind === "logo"
      ? await image.trim().resize({ width: 450, withoutEnlargement: true }).png().toBuffer()
      : await image.resize({ width: 1000, height: 700, fit: "cover", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    await fs.writeFile(source + "/images/" + name, bytes);
  }
  if (process.argv.includes("--assets-only")) { console.log("Prepared local optimized preview images"); return; }
  const files = ["images/szakmester-logo.png", "images/work-1.webp", "images/work-2.webp", "images/work-3.webp", "popup.css", "popup.js", "index.html"];
  for (const name of files) {
    const bytes = await fs.readFile(source + "/" + name);
    if (name === "index.html" && !bytes.includes(Buffer.from("noindex"))) throw Error("Preview must not be indexed");
    await fs.mkdir(path.dirname(output + "/" + name), { recursive: true });
    await fs.writeFile(output + "/" + name, bytes);
  }
  console.log("Prepared isolated popup review");
  if (!process.argv.includes("--upload")) return;
  let client = await connect();
  try {
    await client.ensureDir(remote + "/images");
    for (const name of files) {
      const bytes = await fs.readFile(output + "/" + name);
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const previous = await read(client, remote + "/" + name);
          if (!previous || sha(previous) !== sha(bytes)) await client.uploadFrom(Readable.from(bytes), remote + "/" + name);
          if (sha(await read(client, remote + "/" + name)) !== sha(bytes)) throw Error("Popup preview checksum mismatch: " + name);
          console.log("Verified " + name);
          break;
        } catch (error) {
          if (attempt === 2) throw error;
          client.close();
          client = await connect();
        }
      }
    }
  } finally { client.close(); }
  console.log(url);
})().catch(error => { console.error(error.message); process.exitCode = 1; });
