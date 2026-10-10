// Targeted, owner-requested public explainer. Never deploy data, admin or bundles.
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { Readable } = require('node:stream');
const { execFileSync } = require('node:child_process');
const { connect, download } = require('./official-country-mirror.cjs');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const version = 'job-board-hero-copy-2';
const files = ['css/job-board-hero-copy.css', 'js/job-board-hero-copy.js'];
const sites = [
  ['szakmester', 'szakmester.hu', 'munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok'],
  ['fachmeister', 'fachmeister.eu', 'jobborse'],
  ['mojmajstor', 'mojmajstor.eu', 'burza-rada'],
  ['masterbun', 'masterbun.ro', 'bursa-de-lucrari'],
  ['dobrymistrz', 'dobrymistrz.pl', 'gielda-zlecen'],
  ['werkbijons', 'werkbijons.eu', 'klussenmarkt'],
  ['mastrolavoro', 'mastrolavoro.it', 'borsa-lavori'],
];
function patch(bytes, local = false) {
  let html = bytes.toString();
  if (html.includes('js/job-board-hero-copy.js')) {
    html = html.replace(/(js\/job-board-hero-copy\.js)(?:\?[^"'<> ]*)?/g, '$1?v=' + version);
  } else {
    if (!/<\/head>/i.test(html)) throw Error('Existing public HTML head required');
    const prefix = local ? '%BASE_URL%' : '/';
    html = html.replace(/<\/head>/i, `<script defer src="${prefix}js/job-board-hero-copy.js?v=${version}"></script>\n</head>`);
  }
  return Buffer.from(html);
}
(async () => {
  const live = process.argv.includes('--live');
  const logicOnly = process.argv.includes('--logic-only');
  const selection = process.argv.find(x => x.startsWith('--site='));
  if (live && !selection) throw Error('Explicit country selection required');
  const names = selection?.slice(7).split(',');
  if (names?.some(host => !sites.some(s => s[1] === host))) throw Error('Unknown country');
  const selected = sites.filter(s => !names || names.includes(s[1]));
  if (live && selected.some(s => s[0] === 'mastrolavoro')) throw Error('Italy remains local-only');
  for (const [dir] of sites) {
    for (const file of files) {
      const bytes = await fs.readFile('artifacts/szakmester/public/' + file);
      if (dir !== 'szakmester') await fs.writeFile('artifacts/' + dir + '/public/' + file, bytes);
    }
    const entry = 'artifacts/' + dir + '/index.html';
    const before = await fs.readFile(entry), after = patch(before, true);
    if (!before.equals(after)) await fs.writeFile(entry, after);
  }
  if (!live) { console.log('Seven previews mirrored; no live changes.'); return; }
  const backup = await fs.mkdtemp('/tmp/job-board-hero-release-');
  await fs.chmod(backup, 0o700);
  const receipt = [];
  for (const [dir, host, landing] of selected) {
    const c = await connect(), root = '/' + host + '/public_html/';
    async function optional(file) {
      try { return await download(c, root + file); } catch (e) { if (e.code === 550) return null; throw e; }
    }
    async function deploy(file, bytes) {
      const before = await optional(file);
      if (before?.equals(bytes)) return;
      if (before) {
        const out = path.join(backup, dir, file);
        await fs.mkdir(path.dirname(out), { recursive: true, mode: 0o700 });
        await fs.writeFile(out, before, { mode: 0o600 });
      }
      if (file.endsWith('.php')) {
        await fs.writeFile(backup + '/lint.php', bytes, { mode: 0o600 });
        execFileSync('php', ['-l', backup + '/lint.php'], { stdio: 'ignore' });
      }
      const stage = file.replace(/(\.[^./]+)$/, '.job-hero-stage$1');
      try {
        await c.uploadFrom(Readable.from(bytes), root + stage);
        if (sha(await download(c, root + stage)) !== sha(bytes)) throw Error('Staged readback mismatch');
        const current = await optional(file);
        if ((current ? sha(current) : null) !== (before ? sha(before) : null)) throw Error('Concurrent public edit: ' + file);
        await c.rename(root + stage, root + file);
        if (sha(await download(c, root + file)) !== sha(bytes)) throw Error('Final readback mismatch');
      } finally { await c.remove(root + stage).catch(() => {}); }
    }
    try {
      console.log('Preparing existing public root: ' + host);
      const protectedFiles = logicOnly ? [] : ['admin/index.php', 'moderator/index.php', 'php/admin-controller.php',
        'admin-data/admin-credentials.php', 'admin-data/approved-masters.json', 'data/masters.json',
        'data/categories.json', 'data/category-pages.json'];
      const baseline = new Map();
      for (const file of protectedFiles) {
        const bytes = await optional(file); baseline.set(file, bytes ? sha(bytes) : null);
      }
      const releaseFiles = logicOnly ? ['js/job-board-hero-copy.js'] : files;
      for (const file of releaseFiles) await deploy(file, await fs.readFile('artifacts/' + dir + '/public/' + file));
      const entries = (await c.list(root)).filter(f => ['index.html', 'index.php'].includes(f.name)).map(f => f.name);
      for (const ext of ['html', 'php']) {
        const file = landing + '/index.' + ext;
        if (await optional(file)) entries.push(file);
      }
      if (!entries.length) throw Error('No existing public entry for ' + host);
      for (const file of entries) await deploy(file, patch(await download(c, root + file)));
      for (const [file, expected] of baseline) {
        const bytes = await optional(file);
        if ((bytes ? sha(bytes) : null) !== expected) throw Error('Protected content changed');
      }
      receipt.push({ host, files: releaseFiles, entries, protectedUnchanged: true,
        protectedCheck: logicOnly ? 'public-files-only-allowlist' : 'before-after-sha256' });
      console.log(host + ': copied slider published and verified; protected data/admin unchanged.');
    } finally { c.close(); }
  }
  const out = '.local/releases/job-board-hero-copy-' + Date.now();
  await fs.mkdir(out, { recursive: true });
  await fs.writeFile(out + '/receipt.json', JSON.stringify(receipt, null, 2));
  console.log('Receipt: ' + out + '/receipt.json');
})().catch(e => {
  console.error(/password|cookie|token|login/i.test(e.message) ? 'Release failed; private details suppressed.' : e.message);
  process.exitCode = 1;
});
