/* Exact, additive live-entry changes only; no content/database exports or old PHP replacement. */
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const { SITES, ROOT } = require("./build-country-tips-theme.cjs");
const sha = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
async function read(client, root, remote) {
  const chunks = [];
  await client.downloadTo(new Writable({ write(chunk, _, done) { chunks.push(Buffer.from(chunk)); done(); } }), `${root}/${remote}`);
  return Buffer.concat(chunks);
}
async function publish(site, { prepareOnly = false } = {}) {
  if (!SITES[site]) throw new Error("Unknown country.");
  if (prepareOnly && site !== "mastrolavoro") throw new Error("Offline preparation is only allowed for the inactive Italian site.");
  const domain = SITES[site], root = `/${domain}/public_html`;
  const dir = path.join(ROOT, "artifacts", site, "public");
  const refs = JSON.parse(await fs.readFile(path.join(dir, "tips-paper-theme-manifest.json")));
  if (refs.domain !== domain || !/^css\/tips-paper-theme-[a-f0-9]{12}\.css$/.test(refs.css) ||
      !/^js\/tips-paper-theme-[a-f0-9]{12}\.js$/.test(refs.js)) throw new Error("Invalid release.");
  const backup = await fs.mkdtemp("/tmp/country-tips-theme-");
  await fs.chmod(backup, 0o700);
  const client = new ftp.Client(60000);
  try {
    await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD,
      secure: true, secureOptions: { rejectUnauthorized: true } });
    const listing = await client.list(root);
    const protectedNames = [".htaccess", "index.php"];
    const protectedFiles = [];
    for (const name of protectedNames) if (listing.some(e => e.name === name)) protectedFiles.push({ name, hash: sha(await read(client, root, name)) });
    const targets = prepareOnly ? [] : ["index.html"];
    if (!prepareOnly && listing.some(e => e.name === "index.static.html")) targets.push("index.static.html");
    // The Dutch tips routes are independent static entry points, not SPA fallbacks.
    if (!prepareOnly && site === "werkbijons" && listing.some(e => e.name === "tips" && e.isDirectory)) {
      const tips = await client.list(`${root}/tips`);
      if (tips.some(e => e.name === "index.html")) targets.push("tips/index.html");
      for (const entry of tips.filter(e => e.isDirectory && /^[a-z0-9-]+$/.test(e.name))) {
        const detail = await client.list(`${root}/tips/${entry.name}`);
        if (detail.some(e => e.name === "index.html")) targets.push(`tips/${entry.name}/index.html`);
      }
    }
    if (!prepareOnly && listing.some(e => e.name === "admin" && e.isDirectory)) {
      const admins = await client.list(`${root}/admin`);
      if (admins.some(e => e.name === "index.php")) targets.push("admin/index.php");
      if (admins.some(e => e.name === "index.html")) targets.push("admin/index.html");
    }
    const payloads = [];
    for (let index = 0; index < targets.length; index++) {
      const remote = targets[index];
      const old = await read(client, root, remote);
      const html = old.toString("utf8");
      if (!html.includes("</head>")) throw new Error(`No HTML head in ${site}/${remote}`);
      const strip = text => text.replace(/<link rel="stylesheet" href="\/css\/tips-paper-theme-[a-f0-9]{12}\.css" data-country-tips-style="true">\n/g, "")
        .replace(/<script defer src="\/js\/tips-paper-theme-[a-f0-9]{12}\.js" data-country-tips-script="true"><\/script>\n/g, "")
        .replace(/<script\b[^>]*src=["'][^"']*\/js\/tips-paper-theme-loader\.js(?:\?[^"']*)?["'][^>]*><\/script>\s*/g,"");
      const baseline = strip(html);
      const added = `<link rel="stylesheet" href="/${refs.css}" data-country-tips-style="true">\n<script defer src="/${refs.js}" data-country-tips-script="true"></script>\n`;
      let heads = 0;
      const next = Buffer.from(baseline.replace(/<\/head>/g, (tag, offset) => {
        // PHP admin files can have separate signed-out/signed-in heads and JS preview HTML.
        // Add only in literal HTML, never inside PHP strings or a JavaScript template.
        const before = baseline.slice(0, offset);
        const inPhp = remote.endsWith(".php") && before.lastIndexOf("<?") > before.lastIndexOf("?>");
        const inScript = before.lastIndexOf("<script") > before.lastIndexOf("</script>");
        if (inPhp || inScript) return tag;
        heads++;
        return `${added}${tag}`;
      }));
      if (!heads) throw new Error(`No safe literal HTML head in ${site}/${remote}`);
      if (strip(next.toString()) !== baseline) throw new Error("Change beyond owned tags.");
      await fs.writeFile(path.join(backup, `before-${index}`), old, { mode: 0o600 });
      const local = path.join(backup, `after-${index}`);
      await fs.writeFile(local, next, { mode: 0o600 });
      payloads.push({ remote, oldHash: sha(old), hash: sha(next), local });
    }
    for (const remote of [refs.css, refs.js]) {
      const bytes = await fs.readFile(path.join(dir, remote));
      const folder = path.posix.dirname(remote);
      if (!listing.some(e => e.name === folder)) await client.ensureDir(`${root}/${folder}`);
      const existing = (await client.list(`${root}/${folder}`)).some(e => e.name === path.posix.basename(remote));
      if (existing && sha(await read(client, root, remote)) !== sha(bytes)) throw new Error("Immutable asset collision.");
      if (!existing) {
        const stage = `${root}/${remote}.stage-${crypto.randomUUID()}`;
        await client.uploadFrom(path.join(dir, remote), stage);
        await client.rename(stage, `${root}/${remote}`);
      }
      if (sha(await read(client, root, remote)) !== sha(bytes)) throw new Error("Uploaded asset mismatch.");
      if (prepareOnly) continue; // FTP-verified assets only; never activate an offline site's entry.
      let verified = false;
      for (const origin of [`https://www.${domain}`, `https://${domain}`]) {
        try {
          const response = await fetch(`${origin}/${remote}`, { cache: "no-store", signal: AbortSignal.timeout(20000) });
          if (response.ok && sha(Buffer.from(await response.arrayBuffer())) === sha(bytes)) { verified = true; break; }
        } catch { /* The existing www certificate may be unavailable; apex still needs valid TLS. */ }
      }
      if (!verified) throw new Error("Public asset mismatch.");
    }
    // Check all reviewed entries before promoting any; controllers/credentials remain live bytes.
    for (const item of payloads) if (sha(await read(client, root, item.remote)) !== item.oldHash) throw new Error("Concurrent entry change.");
    for (const item of protectedFiles) if (sha(await read(client, root, item.name)) !== item.hash) throw new Error("Protected controller changed.");
    const guidePages = [];
    if (!prepareOnly) for (const page of refs.pages || []) {
      if (!/^(?:sfaturi|porady|consigli)\/index\.html$/.test(page.file)) throw new Error("Unexpected public guide path.");
      const bytes = await fs.readFile(path.join(dir, page.file));
      if (sha(bytes) !== page.sha256 || !bytes.toString().includes('data-tips-short-guide-page="true"')) throw new Error("Invalid guide content.");
      let previous = null;
      try { previous = await read(client, root, page.file); } catch(e) { if(e.code!==550)throw e; }
      if(previous && !previous.toString().includes('data-tips-short-guide-page="true"')) throw new Error("Existing unrelated guide: preserve and review.");
      await client.ensureDir(`${root}/${path.posix.dirname(page.file)}`);
      const stage = `${root}/${page.file}.stage-${crypto.randomUUID()}`;
      await client.uploadFrom(require("node:stream").Readable.from(bytes),stage);
      if(sha(await read(client,root,path.posix.relative(root,stage)))!==page.sha256)throw new Error("Guide stage mismatch.");
      await client.rename(stage,`${root}/${page.file}`);
      if(sha(await read(client,root,page.file))!==page.sha256)throw new Error("Guide promotion mismatch.");
      guidePages.push(page.route);
    }
    if(guidePages.length){
      const before = await read(client,root,"sitemap.xml");
      let xml=before.toString();
      for(const route of guidePages){const url=`https://www.${domain}${route}`;if(!xml.includes(`<loc>${url}</loc>`))xml=xml.replace("</urlset>",`  <url><loc>${url}</loc></url>\n</urlset>`);}
      if(sha(await read(client,root,"sitemap.xml"))!==sha(before))throw new Error("Concurrent sitemap change.");
      const stage=`${root}/sitemap.xml.stage-${crypto.randomUUID()}`;
      await client.uploadFrom(require("node:stream").Readable.from(Buffer.from(xml)),stage);
      await client.rename(stage,`${root}/sitemap.xml`);
      for(const route of guidePages){const response=await fetch(`https://www.${domain}${route}`,{signal:AbortSignal.timeout(20000)});const html=await response.text();if(!response.ok||!html.includes('data-tips-short-guide-page="true"')||(html.match(/class="tips-home-excerpt"/g)||[]).length!==6)throw new Error("Public short guide failed verification.");}
    }
    for (const item of payloads) {
      if (sha(await read(client, root, item.remote)) !== item.oldHash) throw new Error("Concurrent entry change.");
      const stage = `${root}/${item.remote}.stage-${crypto.randomUUID()}`;
      await client.uploadFrom(item.local, stage);
      await client.rename(stage, `${root}/${item.remote}`);
      if (sha(await read(client, root, item.remote)) !== item.hash) throw new Error("Entry mismatch.");
    }
    for (const item of protectedFiles) if (sha(await read(client, root, item.name)) !== item.hash) throw new Error("Protected controller changed.");
    await fs.writeFile(path.join(backup, "receipt.json"), JSON.stringify({ site, domain, prepareOnly, refs, entries: payloads.map(({ remote, oldHash, hash }) => ({ remote, oldHash, hash })), protectedFiles }, null, 2), { mode: 0o600 });
    console.log(JSON.stringify({ site, published: !prepareOnly, preparedOnly: prepareOnly, entries: targets, guidePages, protectedUnchanged: protectedFiles.length, backup }));
  } finally { client.close(); }
}
if (require.main === module) publish(process.argv[2], { prepareOnly: process.argv.includes("--prepare-only") }).catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { publish };