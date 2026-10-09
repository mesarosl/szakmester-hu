/* Targeted public UI patches. Preserve country-specific code, data and all handlers. */
const fs = require("node:fs/promises"), path = require("node:path"), crypto = require("node:crypto");
const { Readable, Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const domains = ["szakmester.hu", "fachmeister.eu", "mojmajstor.eu", "masterbun.ro", "dobrymistrz.pl", "werkbijons.eu", "mastrolavoro.it"];
const version = "footer-photo-final";
const release = ".local/releases/footer-photo-" + Date.now();
const sha = b => crypto.createHash("sha256").update(b).digest("hex");
const photoRules = /\.jst-career-photo figcaption\.jst-career-photo-brand \{[^{}]*\}\s*\.jst-career-photo-brand \[data-brand-part="first"\] \{[^{}]*\}\s*\.jst-career-photo-brand \[data-brand-part="second"\] \{[^{}]*\}\s*\.jst-career-photo-brand \[data-brand-domain\] \{[^{}]*\}/;
const oldPlacement = "if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(zone, anchor);\n    else footer.appendChild(zone);";
const newPlacement = "footer.parentElement.insertBefore(zone, footer);";
async function read(c, remote) {
  const chunks = [];
  await c.downloadTo(new Writable({ write(b, e, cb) { chunks.push(b); cb(); } }), remote);
  return Buffer.concat(chunks);
}
function requiredReplace(text, before, after, label) {
  if (text.includes(before)) return text.replace(before, after);
  if (text.includes(after)) return text;
  throw Error("Unrecognized public UI patch point: " + label);
}
async function patch(file, bytes) {
  let code = bytes.toString();
  if (/^index\.(?:php|html)$/.test(file)) {
    return Buffer.from(code.replace(/((?:css|js)\/(?:job-seeker-layout-v1|master-suite-integration)\.(?:css|js))(?:\?[^"'<> ]*)?/g, "$1?v=" + version));
  }
  if (file === "css/job-seeker-layout-v1.css") {
    const local = await fs.readFile("artifacts/szakmester/public/" + file, "utf8");
    if (!photoRules.test(code)) throw Error("Missing reviewed photo logo rules");
    code = code.replace(photoRules, local.match(photoRules)[0]);
    const finalFooter = "footer, [data-site-footer], .site-footer { order: 2147483647 !important; }";
    if (!code.includes(finalFooter)) code = finalFooter + "\n" + code;
    const zone = "[data-jst-footer-marketing] { max-width: 1280px; padding-inline: 16px; box-sizing: border-box; order: 990; }";
    if (!code.includes(zone)) code += "\n" + zone + "\n";
  } else if (file === "js/job-seeker-layout-v1.js") {
    code = requiredReplace(code, oldPlacement, newPlacement, file);
  } else if (file === "js/master-suite-integration.js") {
    code = requiredReplace(code,
      'if (!footer || footer.querySelector(\'[data-master-suite="footer-explainer"]\')) return;',
      'if (!footer || !footer.parentElement || document.querySelector(\'[data-master-suite="footer-explainer"]\')) return;', file);
    code = code.replace(/^    const copyright = .*;\n    const insertionPoint = .*;\n    if \(!insertionPoint\) return;\n/m, "");
    code = requiredReplace(code, "insertionPoint.before(block);", "footer.before(block);", file);
    code = code.replace("css/master-suite-integration.css?v=20261009", "css/master-suite-integration.css?v=" + version);
  } else if (file === "css/master-suite-integration.css") {
    const local = await fs.readFile("artifacts/szakmester/public/" + file, "utf8");
    const rule = /\.master-suite-footer-explainer\{[^{}]*\}/;
    if (!rule.test(code)) throw Error("Missing reviewed explainer style");
    code = code.replace(rule, local.match(rule)[0]);
  } else throw Error("Outside public UI allowlist");
  return Buffer.from(code);
}
(async () => {
  if (!process.argv.includes("--live")) throw Error("Explicit --live required");
  const c = new ftp.Client(45000), receipt = [];
  try {
    await c.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD, secure: true, secureOptions: { rejectUnauthorized: true } });
    for (const domain of domains) {
      const root = "/" + domain + "/public_html/";
      const entries = (await c.list(root)).filter(x => /^index\.(?:html|php)$/.test(x.name)).map(x => x.name);
      const files = ["css/job-seeker-layout-v1.css", "js/job-seeker-layout-v1.js"];
      if (domain === "szakmester.hu") files.push("css/master-suite-integration.css", "js/master-suite-integration.js");
      files.push(...entries);
      for (const file of files) {
        const remote = root + file, before = await read(c, remote), after = await patch(file, before);
        const backup = path.join(release, domain, file);
        await fs.mkdir(path.dirname(backup), { recursive: true });
        await fs.writeFile(backup, before);
        if (!before.equals(after)) {
          if (sha(await read(c, remote)) !== sha(before)) throw Error("Live UI drift: " + domain + "/" + file);
          const stage = remote.replace(/(\.[^./]+)$/, ".footer-stage$1");
          try {
            await c.uploadFrom(Readable.from(after), stage);
            if (sha(await read(c, stage)) !== sha(after)) throw Error("Stage verification failed");
            if (sha(await read(c, remote)) !== sha(before)) throw Error("Live UI drift");
            await c.rename(stage, remote);
            if (sha(await read(c, remote)) !== sha(after)) throw Error("Readback failed");
          } finally { await c.remove(stage).catch(() => {}); }
        }
        receipt.push({ domain, file, before: sha(before), after: sha(after) });
        await fs.writeFile(path.join(release, "receipt.json"), JSON.stringify(receipt, null, 2));
      }
      console.log(domain + ": targeted public UI patch verified; country content and handlers retained.");
    }
    console.log("Receipt: " + release + "/receipt.json");
  } finally { c.close(); }
})().catch(e => { console.error(/password|credential|login|token/i.test(e.message) ? "Public UI release failed; credentials not displayed." : e.message); process.exitCode = 1; });
