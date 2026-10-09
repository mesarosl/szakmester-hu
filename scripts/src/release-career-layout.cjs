/* UI-only Loopia release. PHP entry changes are asset references only. No handlers, seeders, records or bundles. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { Writable, Readable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const domains = ["szakmester.hu", "fachmeister.eu", "mojmajstor.eu", "masterbun.ro", "dobrymistrz.pl", "werkbijons.eu", "mastrolavoro.it"];
const releaseDir = ".local/releases/career-layout";
const version = "career-info-header-20261008";
const files = [
  "css/job-seeker-tests-v1.css", "js/job-seeker-tests-ui-v1.js",
  "job-seeker-resources/career-jobseekers-group-20261008.jpg",
  "js/job-seeker-toolkit-v1.js", "css/job-seeker-toolkit-v1.css",
  "js/job-seeker-layout-v1.js", "css/job-seeker-layout-v1.css",
  "js/banner-studio-live.js",
  "js/brand-compat-v1.js",
  ...[1, 2, 3, 4].map(n => `job-seeker-resources/career-slide-${n}.jpg`),
];
const sha = data => crypto.createHash("sha256").update(data).digest("hex");
async function get(client, remote) {
  const chunks = [];
  await client.downloadTo(new Writable({ write(b, enc, next) { chunks.push(Buffer.from(b)); next(); } }), remote);
  return Buffer.concat(chunks);
}
async function exists(client, remote) {
  try { return (await client.list(path.posix.dirname(remote))).some(f => f.name === path.posix.basename(remote)); }
  catch (error) { if (error.code === 550) return false; throw error; }
}
function patchEntry(bytes, activate) {
  let html = bytes.toString();
  html = html.replace(/((?:js\/job-seeker-tests-ui-v1\.js|css\/job-seeker-tests-v1\.css|js\/job-seeker-toolkit-v1\.js|css\/job-seeker-toolkit-v1\.css|js\/job-seeker-layout-v1\.js|css\/job-seeker-layout-v1\.css|js\/banner-studio-live\.js|js\/brand-compat-v1\.js))(?:\?[^"'<> ]*)?/g, `$1?v=${version}`);
  if (activate && html.includes('js/job-seeker-toolkit-v1.js') && !html.includes('js/job-seeker-layout-v1.js')) {
    const match = html.match(/<script\b[^>]*src=["']([^"']*?)js\/job-seeker-toolkit-v1\.js[^"']*["'][^>]*><\/script>/);
    if (!match) throw Error("No reviewed toolkit loader to attach layout");
    const prefix = match[1];
    const addition = `\n    <link rel="stylesheet" href="${prefix}css/job-seeker-layout-v1.css?v=${version}" />\n    <script defer src="${prefix}js/job-seeker-layout-v1.js?v=${version}"></script>`;
    html = html.replace(match[0], match[0] + addition);
  }
  return Buffer.from(html);
}
async function run() {
  const client = new ftp.Client(60000);
  const capture = process.argv.includes("--capture");
  const delta = process.argv.includes("--delta");
  const layoutOnly = process.argv.includes("--layout-only");
  const peopleImage = process.argv.includes("--people-image");
  const quizConsent = process.argv.includes("--quiz-consent");
  const quizNames = process.argv.includes("--quiz-names");
  const previous = await fs.readFile(path.join(releaseDir, "evidence.json"), "utf8").then(JSON.parse, () => []);
  const evidence = [];
  try {
    if (!process.env.FTP_HOST || !process.env.FTP_USER || !process.env.FTP_PASSWORD) throw Error("Existing FTPS setup required");
    await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD,
      secure: true, secureOptions: { rejectUnauthorized: true } });
    for (const domain of domains) {
      const root = `/${domain}/public_html`;
      const entries = (await client.list(root)).filter(f => ["index.html", "index.php"].includes(f.name)).map(f => f.name);
      if (domain === "szakmester.hu" && !entries.length) throw Error("Primary entry missing");
      const selected = quizNames ? files.filter(name => ["js/job-seeker-toolkit-v1.js", "js/job-seeker-tests-ui-v1.js"].includes(name))
        : quizConsent ? files.filter(name => ["css/job-seeker-tests-v1.css", "js/job-seeker-tests-ui-v1.js"].includes(name))
        : peopleImage ? files.filter(name => ["job-seeker-resources/career-jobseekers-group-20261008.jpg", "js/job-seeker-toolkit-v1.js"].includes(name))
        : layoutOnly ? files.filter(name => ["js/job-seeker-layout-v1.js", "css/job-seeker-layout-v1.css"].includes(name))
        : delta ? files.filter(name => ["js/job-seeker-toolkit-v1.js", "css/job-seeker-layout-v1.css", "js/brand-compat-v1.js"].includes(name)) : files;
      const candidates = [...selected, ...entries];
      for (const name of candidates) {
        const remote = `${root}/${name}`;
        const beforeFile = path.join(releaseDir, "remote-before", domain, name);
        const markerFile = `${beforeFile}.absent`;
        if (capture) {
          if (await fs.access(beforeFile).then(() => true, () => false) ||
              await fs.access(markerFile).then(() => true, () => false)) continue;
          await fs.mkdir(path.dirname(beforeFile), { recursive: true });
          if (await exists(client, remote)) await fs.writeFile(beforeFile, await get(client, remote));
          else await fs.writeFile(markerFile, "absent\n");
          continue;
        }
        const baselineExists = await fs.access(beforeFile).then(() => true, () => false);
        const baselineAbsent = await fs.access(markerFile).then(() => true, () => false);
        if (!baselineExists && !baselineAbsent) throw Error("Missing reviewed baseline");
        const before = baselineExists ? await fs.readFile(beforeFile) : null;
        const currentlyExists = await exists(client, remote);
        const last = previous.find(record => record.domain === domain && record.file === name);
        const current = currentlyExists ? await get(client, remote) : null;
        const expected = last ? last.after : before ? sha(before) : null;
        if (Boolean(expected) !== currentlyExists || (current && sha(current) !== expected)) {
          throw Error(`Concurrent public UI change: ${domain}/${name}`);
        }
        const entry = entries.includes(name);
        const after = entry ? patchEntry(current, domain === "szakmester.hu")
          : name === "js/brand-compat-v1.js" && current
            ? Buffer.from(current.toString().replace(
                "'.jst-career-hub, #jst-quiz-v1 .jst-quiz-hero-copy'",
                "'.jst-career-hub:not(.jst-career-slider), #jst-quiz-v1 .jst-quiz-hero-copy'")
              .replace("Portré- és jelvényillusztrációk a CV- és gyakorlóteszt-felület bemutatásához.",
                "Portré- és jelvényillusztrációk az önéletrajz- és gyakorlóteszt-felület bemutatásához.")
              .replace("'CV elkészült · demó'", "'Önéletrajz elkészült · demó'"))
          : await fs.readFile(path.join("artifacts/szakmester/public", name));
        if (!current || sha(current) !== sha(after)) {
          await client.ensureDir(path.posix.dirname(remote));
          await client.uploadFrom(Readable.from(after), remote);
        }
        if (sha(await get(client, remote)) !== sha(after)) throw Error("Readback mismatch");
        evidence.push({ domain, file: name, before: before ? sha(before) : null, after: sha(after),
          activated: entry && domain === "szakmester.hu" });
      }
      console.log(`${domain}: ${capture ? "public UI baseline captured" : "UI readback verified"}${entries.length ? "" : "; no public entry, staged only"}`);
    }
  } finally {
    client.close();
    if (!capture) {
      await fs.mkdir(releaseDir, { recursive: true });
      const untouched = previous.filter(old => !evidence.some(record => record.domain === old.domain && record.file === old.file));
      await fs.writeFile(path.join(releaseDir, "evidence.json"), JSON.stringify([...untouched, ...evidence], null, 2));
    }
  }
}
run().catch(error => {
  console.error("Career UI release stopped; live protected data was not targeted.");
  if (/^(Concurrent public UI change|Missing reviewed baseline|No reviewed toolkit loader)/.test(error.message)) console.error(error.message);
  process.exitCode = 1;
});
