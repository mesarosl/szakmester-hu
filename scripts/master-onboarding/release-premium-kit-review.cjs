"use strict";
// Static, isolated demo only. Never touches registrations, accounts or public listings.
const fs = require("node:fs/promises");
const path = require("node:path");
const { Readable } = require("node:stream");
const QR = require("../node_modules/qrcode");
const { connect, read, sha } = require("../daily-tips/remote.cjs");
const source = "artifacts/mockup-sandbox/public/reviews/master-premium-kit";
const remote = "/szakmester.hu/public_html/latvanytervek/mester-premium-csomag-20261016";
const url = "https://www.szakmester.hu/latvanytervek/mester-premium-csomag-20261016/";
const vendors = [
  ["jspdf.umd.min.js", "https://cdn.jsdelivr.net/npm/jspdf@4.2.1/dist/jspdf.umd.min.js"],
  ["html2canvas.min.js", "https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js"]
];
async function filesIn(dir, prefix = "") {
  const all = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const name = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) all.push(...await filesIn(path.join(dir, entry.name), name));
    else all.push(name);
  }
  return all;
}
(async () => {
  await fs.mkdir(source + "/vendor", { recursive: true });
  await fs.mkdir(source + "/images", { recursive: true });
  for (const name of ["szakmester-logo.png", "work-1.webp", "work-2.webp", "work-3.webp"]) {
    await fs.copyFile("artifacts/mockup-sandbox/public/reviews/master-profile-chameleon/images/" + name, source + "/images/" + name);
  }
  for (const [name, link] of vendors) {
    let exists = false;
    try { exists = (await fs.stat(source + "/vendor/" + name)).size > 50000; } catch {}
    if (exists && !process.argv.includes("--refresh-vendors")) continue;
    const response = await fetch(link, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw Error(`Vendor download failed: ${name} ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 50000 || bytes.subarray(0, 500).toString().includes("<!DOCTYPE html")) throw Error("Invalid vendor script " + name);
    await fs.writeFile(source + "/vendor/" + name, bytes);
    console.log("Pinned local vendor " + name);
  }
  for (let i = 1; i <= 3; i++) {
    await QR.toFile(source + `/images/preview-qr-${i}.png`, `${url}index.html?master=${i}&view=profile`, {
      width: 360, margin: 4, errorCorrectionLevel: "M", color: { dark: "#000000", light: "#ffffff" }
    });
  }
  if (!process.argv.includes("--upload")) { console.log("Prepared preview vendors and demo QR codes"); return; }
  const html = await fs.readFile(source + "/index.html", "utf8");
  if (!html.includes("noindex") || /<\?php|cloudflare\.com/.test(html)) throw Error("Unsafe/incomplete preview shell");
  const files = process.argv.includes("--html-only")
    ? ["index.html"] : (await filesIn(source)).filter(name => name !== "index.html").concat("index.html");
  const client = await connect();
  try {
    await client.ensureDir(remote);
    for (const name of files) {
      await client.ensureDir(path.posix.dirname(remote + "/" + name));
      const bytes = await fs.readFile(source + "/" + name);
      const old = await read(client, remote + "/" + name);
      if (!old || sha(old) !== sha(bytes)) await client.uploadFrom(Readable.from(bytes), remote + "/" + name);
      if (sha(await read(client, remote + "/" + name)) !== sha(bytes)) throw Error("FTP checksum mismatch " + name);
      const response = await fetch(url + name, { signal: AbortSignal.timeout(30000), cache: "no-store" });
      const live = Buffer.from(await response.arrayBuffer());
      // Loopia's existing document protection adds SEO/security tags to HTML.
      // Keep it enabled: prove the delivered demo body is intact instead.
      const body = value => value.toString().match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];
      const matches = name === "index.html"
        ? body(live) === body(bytes) && live.toString().includes("noindex") && live.toString().includes("./preview.js")
        : sha(live) === sha(bytes);
      if (!response.ok || !matches) throw Error("Live HTTP mismatch " + name);
      console.log("FTP + HTTP verified: " + name);
    }
  } finally { client.close(); }
  console.log(url + "index.html");
})().catch(error => { console.error(error.message); process.exitCode = 1; });
