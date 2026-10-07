/* Public presentation only. No controllers, credentials or mutable datasets. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const root = path.resolve(__dirname, "../../artifacts/masterbun");
async function run() {
  const response = await fetch("https://www.szakmester.hu/", {signal: AbortSignal.timeout(30000)});
  if (!response.ok) throw Error("Live primary presentation unavailable");
  const html = await response.text();
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const map = scripts.find(match => /\bdata-unified-map-search=/.test(match[1]));
  if (!map || !map[2].includes("networkMapFinder")) throw Error("Original shared map presentation missing");
  await fs.writeFile(path.join(root, "public/js/primary-unified-map-search.js"), map[2] + "\n");
  const flagsCode = await fs.readFile(path.join(root, "public/js/network-partner-flags-834ad9f355d4051f.js"), "utf8");
  const start = flagsCode.indexOf("{");
  let end = start, depth = 0, quoted = false, escaped = false;
  for (; end < flagsCode.length; end++) {
    const char = flagsCode[end];
    if (quoted) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) break;
  }
  const flags = JSON.parse(flagsCode.slice(start, end + 1));
  let added = 0;
  for (const [country, uri] of Object.entries(flags)) {
    if (!/^[a-z]{2}$/.test(country) || typeof uri !== "string" ||
        !uri.startsWith("data:image/svg+xml;base64,")) throw Error("Unexpected source flag format");
    const destination = path.join(root, "public/flags", country + ".svg");
    try { await fs.access(destination); continue; } catch (error) { if (error.code !== "ENOENT") throw error; }
    const svg = Buffer.from(uri.split(",")[1], "base64");
    if (!svg.toString().includes("<svg")) throw Error("Invalid flag asset");
    await fs.writeFile(destination, svg);
    added++;
  }
  await fs.writeFile(path.join(root, "review/live-presentation-source.json"), JSON.stringify({
    source:"https://www.szakmester.hu/", sourceSha256:crypto.createHash("sha256").update(map[2]).digest("hex"),
    originalMultilingualMap:true, flagsAdded:added, privateDataCopied:false
  }, null, 2) + "\n");
  console.log(JSON.stringify({originalMultilingualMap:true, flagsAdded:added}));
}
if (require.main === module) run().catch(error => {console.error(error.message); process.exitCode=1;});
module.exports = {run};
