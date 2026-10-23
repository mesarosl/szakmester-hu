"use strict";
// Static, read-only review. Never imports or executes the files being inspected.
const fs = require("node:fs/promises");
const path = require("node:path");
const { inspectPayload } = require("./loopia-hardening.cjs");
async function walk(root) {
  let inspected = 0, skipped = 0;
  const findings = [];
  async function visit(target, relative) {
    const info = await fs.lstat(target);
    if (info.isSymbolicLink()) { skipped++; return; }
    if (info.isDirectory()) {
      for (const name of await fs.readdir(target)) {
        if ([".git", "node_modules", "vendor"].includes(name)) { skipped++; continue; }
        await visit(path.join(target, name), relative ? `${relative}/${name}` : name);
      }
    } else if (info.isFile()) {
      if (info.size > 5 * 1024 * 1024) { skipped++; return; }
      if (!/\.(?:php\d*|phtml|phar|html?|js|mjs|cjs|jpe?g|png|gif|webp|avif|ico)$/i.test(relative)
        && !/(?:^|\/)\.user\.ini$/i.test(relative)) return;
      inspected++;
      for (const issue of inspectPayload(relative, await fs.readFile(target))) {
        findings.push({ file: relative, issue });
      }
    }
  }
  await visit(path.resolve(root), "");
  console.log(JSON.stringify({ root, inspected, skipped, findings, note: "Limited pattern check; not a malware-free certificate." }));
  if (findings.length) process.exitCode = 1;
}
if (!process.argv[2]) { console.error("Usage: node scripts/security/check-payloads.cjs <directory>"); process.exitCode = 2; }
else walk(process.argv[2]).catch(() => { console.error("Static review failed"); process.exitCode = 2; });
