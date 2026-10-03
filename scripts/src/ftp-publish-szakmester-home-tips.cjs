/* Additive, root-entry-only FTPS release. Never rebuild/replace the existing app bundle. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const { PROTECTED } = require("./hu-footer-targeted-release.cjs");
const ROOT = "/szakmester.hu/public_html";
const sha = bytes => crypto.createHash("sha256").update(bytes).digest("hex");

async function verifyPublicEntry(expectedEntry, manifest) {
  const response = await fetch("https://www.szakmester.hu/?cetlik=1", { cache: "no-store" });
  const html = await response.text();
  // index.php decorates index.html at request time (SEO/config); HTTP bytes differ legitimately.
  const required = [
    `href="/${manifest.css}" data-home-tips-trial-style="true"`,
    `src="/${manifest.js}" data-home-tips-trial-script="true"`,
    ...Array.from(expectedEntry.toString("utf8").matchAll(/(?:src|href)="(\/(?:assets|js|css)\/[^"]+)"/g), match => match[0]),
  ];
  if (!response.ok || required.some(reference => !html.includes(reference))) {
    throw new Error("Live homepage asset-reference verification failed.");
  }
}

async function read(client, remote) {
  const chunks = [];
  await client.downloadTo(new Writable({
    write(chunk, _encoding, done) { chunks.push(Buffer.from(chunk)); done(); },
  }), `${ROOT}/${remote}`);
  return Buffer.concat(chunks);
}
async function publish() {
  if (!["FTP_HOST", "FTP_USER", "FTP_PASSWORD"].every(key => process.env[key])) {
    throw new Error("FTP configuration is unavailable.");
  }
  const publicDir = path.resolve(__dirname, "../../artifacts/szakmester/public");
  const manifest = JSON.parse(await fs.readFile(path.join(publicDir, "home-tips-trial-manifest.json"), "utf8"));
  if (manifest.site !== "szakmester.hu" || manifest.mode !== "labelled-visual-trial" ||
      !/^js\/home-tips-trial-[a-f0-9]{12}\.js$/.test(manifest.js) ||
      !/^css\/home-tips-trial-[a-f0-9]{12}\.css$/.test(manifest.css)) {
    throw new Error("Unreviewed trial assets.");
  }
  const backup = await fs.mkdtemp("/tmp/szakmester-home-tips-release-");
  await fs.chmod(backup, 0o700);
  const client = new ftp.Client(60000);
  try {
    await client.access({
      host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD,
      secure: true, secureOptions: { rejectUnauthorized: true },
    });
    const entry = await read(client, "index.html");
    await fs.writeFile(path.join(backup, "index.html.before"), entry, { mode: 0o600 });
    const checks = [];
    for (const remote of PROTECTED) {
      const bytes = await read(client, remote);
      checks.push({ remote, sha256: sha(bytes) });
    }
    let html = entry.toString("utf8");
    const previousStyles = html.match(/<link rel="stylesheet" href="\/css\/home-tips-trial-[a-f0-9]{12}\.css" data-home-tips-trial-style="true">\n/g) || [];
    const previousScripts = html.match(/<script defer src="\/js\/home-tips-trial-[a-f0-9]{12}\.js" data-home-tips-trial-script="true"><\/script>\n/g) || [];
    if (html.includes("home-tips-trial-") &&
        (previousStyles.length !== 1 || previousScripts.length !== 1)) {
      throw new Error("Unrecognized previous trial references; review before replacement.");
    }
    // Replace only the two explicitly owned trial tags; preserve everything else.
    for (const tag of [...previousStyles, ...previousScripts]) html = html.replace(tag, "");
    if (!html.includes("</head>") || !html.includes("</body>")) throw new Error("Unrecognized live entry.");
    const next = Buffer.from(html.replace("</head>", `<link rel="stylesheet" href="/${manifest.css}" data-home-tips-trial-style="true">\n</head>`)
      .replace("</body>", `<script defer src="/${manifest.js}" data-home-tips-trial-script="true"></script>\n</body>`));
    // Removing only our two tags must reconstruct the exact reviewed live entry.
    const reconstructed = next.toString("utf8")
      .replace(`<link rel="stylesheet" href="/${manifest.css}" data-home-tips-trial-style="true">\n`, "")
      .replace(`<script defer src="/${manifest.js}" data-home-tips-trial-script="true"></script>\n`, "");
    if (sha(Buffer.from(reconstructed)) !== sha(Buffer.from(html))) throw new Error("Unexpected change outside the two owned trial asset tags.");
    await fs.writeFile(path.join(backup, "index.html.after"), next, { mode: 0o600 });
    await fs.writeFile(path.join(backup, "review.json"), JSON.stringify({
      site: "szakmester.hu", assets: [manifest.js, manifest.css],
      entryBefore: sha(entry), entryAfter: sha(next), protected: checks,
    }, null, 2), { mode: 0o600 });
    for (const remote of [manifest.js, manifest.css]) {
      const bytes = await fs.readFile(path.join(publicDir, remote));
      const existing = (await client.list(`${ROOT}/${path.posix.dirname(remote)}`)).find(item => item.name === path.posix.basename(remote));
      if (existing) {
        if (sha(await read(client, remote)) !== sha(bytes)) throw new Error("Versioned asset collision.");
      } else {
        const stage = `${ROOT}/${remote}.stage-${crypto.randomUUID()}`;
        await client.uploadFrom(path.join(publicDir, remote), stage);
        await client.rename(stage, `${ROOT}/${remote}`);
      }
      if (sha(await read(client, remote)) !== sha(bytes)) throw new Error("Uploaded asset mismatch.");
      const response = await fetch(`https://www.szakmester.hu/${remote}`, { cache: "no-store" });
      if (!response.ok || sha(Buffer.from(await response.arrayBuffer())) !== sha(bytes)) {
        throw new Error("Public asset verification failed.");
      }
    }
    for (const check of checks) {
      if (sha(await read(client, check.remote)) !== check.sha256) throw new Error("Protected content changed; entry promotion cancelled.");
    }
    if (sha(await read(client, "index.html")) !== sha(entry)) throw new Error("Live entry changed concurrently.");
    const stage = `${ROOT}/index.html.stage-${crypto.randomUUID()}`;
    await client.uploadFrom(path.join(backup, "index.html.after"), stage);
    await client.rename(stage, `${ROOT}/index.html`);
    if (sha(await read(client, "index.html")) !== sha(next)) throw new Error("Promoted entry mismatch.");
    for (const check of checks) {
      if (sha(await read(client, check.remote)) !== check.sha256) throw new Error("Protected content verification failed.");
    }
    await verifyPublicEntry(next, manifest);
    console.log(JSON.stringify({
      published: true, site: "szakmester.hu", changed: ["index.html", manifest.js, manifest.css],
      protectedUnchanged: checks.length, backup, url: "https://www.szakmester.hu/?cetlik=1",
    }));
  } finally { client.close(); }
}
if (require.main === module) publish().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { publish, verifyPublicEntry };