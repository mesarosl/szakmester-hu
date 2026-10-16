"use strict";
// Isolated visual review: never touches production accounts or existing print templates.
const fs = require("node:fs/promises");
const { Readable } = require("node:stream");
const sharp = require("../node_modules/sharp");
const QRCode = require("../node_modules/qrcode");
const { connect, read, sha } = require("../daily-tips/remote.cjs");

const source = "scripts/master-onboarding/print-materials-review.html";
const output = "generated-artifacts/master-account-preview-v2/print/latvanyterv.html";
const remote = "/szakmester.hu/public_html/latvanytervek/mester-fiok-zene-20261015/print/latvanyterv.html";
const importedFiles = ["imported-master-data.js", "imported-door-colors.js", "imported-door-templates.js", "imported-door-templates.css", "imported-door-tools.js"];

(async () => {
  const sourceHtml = await fs.readFile(source, "utf8");
  const logo = await sharp("artifacts/szakmester/public/assets/logos/szakmester_light.png").trim().resize({ width: 450 }).png().toBuffer();
  // Keep the existing fictional profile destination; never encode account data.
  // Version 8/H leaves enough redundancy for the small, inset brand wordmark.
  const qr = QRCode.create("https://www.szakmester.hu/latvanytervek/mester-megjelenes-20261015/adatlap.html", {
    errorCorrectionLevel: "H", version: 8,
  });
  const cells = [];
  for (let y = 0; y < qr.modules.size; y++) {
    for (let x = 0; x < qr.modules.size; x++) {
      if (qr.modules.get(y, x)) cells.push([x, y]);
    }
  }
  const qrData = JSON.stringify({ size: qr.modules.size, cells, errorCorrection: "H", demo: true });
  const bytes = Buffer.from(sourceHtml
    .replace(/src="data:image\/png;base64,[^"]*"/g, `src="data:image/png;base64,${logo.toString("base64")}"`)
    .replace("</head>", `<link rel="stylesheet" href="./imported-door-templates.css?v=master-colors"><script>window.doorQrData=${qrData};</script></head>`)
    .replace("</body>", '<script src="./pdf-lib.min.js"></script><script src="./door-qr-core.js"></script><script src="./imported-master-data.js"></script><script src="./imported-door-colors.js"></script><script src="./imported-door-templates.js?v=master-colors-no-arrow"></script><script src="./imported-door-tools.js?v=master-colors"></script><script src="../js/account-print-review-bridge.js"></script></body>'));
  if (!bytes.includes(Buffer.from("Dolgozzunk együtt"))) throw Error("Missing approved slogan");
  if (!bytes.includes(Buffer.from("noindex"))) throw Error("Review must not be indexed");
  await fs.mkdir("generated-artifacts/master-account-preview-v2/print", { recursive: true });
  await fs.writeFile(output, bytes);
  const assets = [];
  for (const file of importedFiles) {
    const content = await fs.readFile("scripts/master-onboarding/" + file);
    await fs.writeFile("generated-artifacts/master-account-preview-v2/print/" + file, content);
    assets.push([file, content]);
  }
  const pdfLibrary = await fs.readFile(require.resolve("pdf-lib/dist/pdf-lib.min.js", { paths: ["artifacts/szakmester"] }));
  await fs.writeFile("generated-artifacts/master-account-preview-v2/print/pdf-lib.min.js", pdfLibrary);
  assets.push(["pdf-lib.min.js", pdfLibrary]);
  const { createRequire } = require("node:module");
  const viteRequire = createRequire(require.resolve("vite/package.json", { paths: ["artifacts/mockup-sandbox"] }));
  const builtQr = await viteRequire("esbuild").build({
    stdin: { contents: 'window.SzakmesterDoorQR={create:require("qrcode/lib/core/qrcode").create};', resolveDir: require("node:path").resolve("scripts") },
    bundle: true, platform: "browser", minify: true, write: false,
  });
  const qrLibrary = Buffer.from(builtQr.outputFiles[0].contents);
  await fs.writeFile("generated-artifacts/master-account-preview-v2/print/door-qr-core.js", qrLibrary);
  assets.push(["door-qr-core.js", qrLibrary]);
  console.log("Prepared " + output);
  if (!process.argv.includes("--upload")) return;
  for (let attempt = 0; attempt < 3; attempt++) {
    let client;
    try {
      client = await connect();
      // Publish dependencies before the HTML entry so no visitor sees a broken import.
      for (const [file, content] of assets) {
        const target = remote.slice(0, remote.lastIndexOf("/") + 1) + file;
        if (sha(await read(client, target) || Buffer.alloc(0)) !== sha(content)) {
          await client.uploadFrom(Readable.from(content), target);
        }
        if (sha(await read(client, target)) !== sha(content)) throw Error("Imported material checksum mismatch: " + file);
      }
      const previous = await read(client, remote);
      if (!previous || sha(previous) !== sha(bytes)) {
        await client.ensureDir(remote.slice(0, remote.lastIndexOf("/")));
        await client.uploadFrom(Readable.from(bytes), remote);
      }
      if (sha(await read(client, remote)) !== sha(bytes)) throw Error("Preview checksum mismatch");
      console.log("Verified isolated print review upload");
      break;
    } catch (error) {
      if (attempt === 2) throw error;
      console.log("Retrying isolated print review transfer");
    } finally {
      client?.close();
    }
  }
  console.log("https://www.szakmester.hu/latvanytervek/mester-fiok-zene-20261015/print/latvanyterv.html");
})().catch(error => { console.error(error.message); process.exitCode = 1; });
