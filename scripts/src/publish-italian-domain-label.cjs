/* Exact text-only release over current live bundles, not a full app rebuild. */
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { Writable } = require('node:stream');
const ftp = require('../node_modules/basic-ftp');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const sites = ['szakmester.hu', 'fachmeister.eu', 'mojmajstor.eu', 'werkbijons.eu'];
async function run() {
  const client = new ftp.Client(90000);
  const backup = `/tmp/italian-domain-label-${Date.now()}`;
  await fs.mkdir(backup, { recursive: true, mode: 0o700 });
  const read = async remote => {
    const chunks = [];
    await client.downloadTo(new Writable({ write(chunk, _, done) { chunks.push(chunk); done(); } }), remote);
    return Buffer.concat(chunks);
  };
  try {
    await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD, secure: true, secureOptions: { rejectUnauthorized: true } });
    const plans = [];
    for (const site of sites) {
      const root = `/${site}/public_html`;
      const html = await read(`${root}/index.html`);
      const primary = html.toString('utf8').match(/<script\b(?=[^>]*\btype=["']module["'])[^>]*\bsrc=["'](\/assets\/[^"']+\.js)["']/)?.[1];
      if (!primary) throw Error(`Unrecognized primary entry: ${site}`);
      const bytes = await read(root + primary);
      const text = bytes.toString('utf8');
      const candidateRecords = [...text.matchAll(/\{\s*code\s*:\s*["']it["']\s*,\s*(?:flag\s*:\s*["'][^"']+["']\s*,\s*)?(?:name\s*:\s*["'][^"']+["']|names\s*:\s*\{[^}]+\})\s*\}/g)];
      if (candidateRecords.length !== 1) throw Error(`Expected exactly one Italy expansion record on ${site}, found ${candidateRecords.length}`);
      const original = candidateRecords[0][0];
      if (original.includes('mastrolavoro.it')) { console.log(`${site}: correct Italian name already present`); continue; }
      const updated = original.replace(/(["'])(Olaszország|Italien|Italië|Italija|Италија)\1/g, (_, quote, label) => `${quote}${label} · mastrolavoro.it${quote}`);
      if (updated === original || !updated.includes('mastrolavoro.it')) throw Error(`Unexpected Italy label: ${site}`);
      const next = Buffer.from(text.slice(0, candidateRecords[0].index) + updated + text.slice(candidateRecords[0].index + original.length));
      const nextAsset = primary.replace(/\.js$/, `-italian-name-${sha(next).slice(0,12)}.js`);
      const entries = [];
      const walk = async directory => {
        for (const item of await client.list(root + directory)) {
          const relative = `${directory}/${item.name}`;
          if (item.isDirectory && !['assets','data','admin-data','php','js','uploads','images','flags','.well-known'].includes(item.name)) await walk(relative);
          else if (item.isFile && /\.html$/i.test(item.name)) {
            const before = await read(root + relative);
            if (!before.toString('utf8').includes(primary)) continue;
            const after = Buffer.from(before.toString('utf8').split(primary).join(nextAsset));
            entries.push({ relative, before, after });
          }
        }
      };
      await walk('');
      if (!entries.some(entry => entry.relative === '/index.html')) throw Error(`Primary homepage missing: ${site}`);
      await fs.writeFile(path.join(backup, `${site}-bundle-before.js`), bytes);
      await fs.writeFile(path.join(backup, `${site}-bundle-next.js`), next);
      for (let i = 0; i < entries.length; i++) await fs.writeFile(path.join(backup, `${site}-entry-${i}-before.html`), entries[i].before);
      plans.push({ site, root, primary, bytes, next, nextAsset, entries });
      console.log(`${site}: reviewed exact Italy-label change; ${entries.length} current HTML entries; original assets retained`);
    }
    await fs.writeFile(path.join(backup, 'manifest.json'), JSON.stringify(plans.map(p => ({ site:p.site, primary:p.primary, originalSha:sha(p.bytes), nextAsset:p.nextAsset, nextSha:sha(p.next), entries:p.entries.map(e=>({relative:e.relative, originalSha:sha(e.before), nextSha:sha(e.after)})) })), null, 2));
    if (process.argv[2] !== '--publish') { console.log(`READ-ONLY review complete; no live changes. Backup: ${backup}`); return; }
    // All four sites must be understood before any publication.
    for (const plan of plans) {
      if (sha(await read(plan.root + plan.primary)) !== sha(plan.bytes)) throw Error(`Live bundle changed: ${plan.site}`);
      const localAsset = path.join(backup, `${plan.site}-bundle-next.js`);
      const listing = await client.list(plan.root + '/assets');
      if (listing.some(item => item.name === path.posix.basename(plan.nextAsset))) {
        if (sha(await read(plan.root + plan.nextAsset)) !== sha(plan.next)) throw Error('Versioned asset collision');
      } else await client.uploadFrom(localAsset, plan.root + plan.nextAsset);
      if (sha(await read(plan.root + plan.nextAsset)) !== sha(plan.next)) throw Error('Asset readback failed');
      for (const entry of plan.entries) {
        if (sha(await read(plan.root + entry.relative)) !== sha(entry.before)) throw Error(`HTML entry changed: ${plan.site}${entry.relative}`);
        const local = path.join(backup, `${plan.site}-entry-next.html`);
        await fs.writeFile(local, entry.after);
        const staged = `${plan.root}${path.posix.dirname(entry.relative)}/.italian-name-${crypto.randomUUID()}`;
        await client.uploadFrom(local, staged);
        if (sha(await read(staged)) !== sha(entry.after)) throw Error('Staged HTML differs');
        if (sha(await read(plan.root + entry.relative)) !== sha(entry.before)) throw Error('Concurrent HTML update');
        await client.rename(staged, plan.root + entry.relative);
        if (sha(await read(plan.root + entry.relative)) !== sha(entry.after)) throw Error('HTML readback failed');
      }
      console.log(`${plan.site}: Italian name published and byte-verified; no PHP, admin, data or original assets modified`);
    }
    console.log(`Exact release backup: ${backup}`);
  } finally { client.close(); }
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });