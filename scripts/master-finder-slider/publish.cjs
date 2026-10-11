// Scoped public presentation release. No builds, database, admin or auth edits.
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { Readable } = require('node:stream');
const { execFileSync } = require('node:child_process');
const { connect, download } = require('../src/official-country-mirror.cjs');
const sites = [
  ['szakmester', 'szakmester.hu'], ['fachmeister', 'fachmeister.eu'],
  ['mojmajstor', 'mojmajstor.eu'], ['masterbun', 'masterbun.ro'],
  ['dobrymistrz', 'dobrymistrz.pl'], ['werkbijons', 'werkbijons.eu'],
  ['mastrolavoro', 'mastrolavoro.it'],
];
const version = 'master-finder-trades-40-5-complete';
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
function patchEntry(bytes, manifest, local = false) {
  let html = bytes.toString();
  if (html.includes('<?php') && /__DIR__\s*\.\s*['"]\/index\.html['"]/.test(html)) return bytes;
  if (!/<\/head>/i.test(html)) return bytes;
  if (!manifest || !['home', 'auto', 'services'].every(name =>
    typeof manifest[name]?.image === 'string' && typeof manifest[name]?.small === 'string')) {
    throw Error('Validated existing country artwork required');
  }
  html = html.replace(/<script\b[^>]*src=(["'])[^"']*js\/master-finder-slider\.js[^"']*\1[^>]*>\s*<\/script>\s*/gi, '');
  html = html.replace(/<link\b[^>]*id=["']master-finder-slider-style["'][^>]*>\s*/gi, '');
  // Vite rewrites public root URLs to the artifact base itself.
  // %BASE_URL% here is prefixed twice by its HTML asset transformer.
  const prefix = '/';
  const data = JSON.stringify(manifest).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#39;');
  const bootstrap = `\n<link id="master-finder-slider-style" rel="stylesheet" href="${prefix}css/master-finder-slider.css?v=master-finder-4">\n<script async src="${prefix}js/master-finder-slider.js?v=${version}" data-master-finder-slider data-master-finder-art="${data}"></script>\n`;
  return Buffer.from(html.replace(/(<head(?:\s[^>]*)?>)\s*/i, (_, head) => head + bootstrap));
}
async function release() {
  const live = process.argv.includes('--live');
  const filter = process.argv.find(value => value.startsWith('--site='));
  if (live && !filter) throw Error('Explicit active country selection required');
  const selected = filter ? sites.filter(([, host]) => filter.slice(7).split(',').includes(host)) : sites.filter(([dir]) => dir !== 'mastrolavoro');
  if (!selected.length) throw Error('Unknown country');
  if (selected.some(([dir]) => dir === 'mastrolavoro')) throw Error('Italy remains prelaunch');
  for (const [dir] of process.argv.includes('--skip-local') ? [] : sites.filter(([dir]) => dir !== 'mastrolavoro')) {
    const publicDir = 'artifacts/' + dir + '/public/';
    await fs.copyFile('scripts/master-finder-slider/master-finder-slider.js', publicDir + 'js/master-finder-slider.js');
    await fs.copyFile('scripts/master-finder-slider/master-finder-slider.css', publicDir + 'css/master-finder-slider.css');
    const manifest = JSON.parse(await fs.readFile(publicDir + 'images/master-finder-scenes/assets.json', 'utf8'));
    const entry = 'artifacts/' + dir + '/index.html';
    const before = await fs.readFile(entry);
    const after = patchEntry(before, manifest, true);
    if (!before.equals(after)) await fs.writeFile(entry, after);
  }
  if (!live) { console.log('Six preview entries mirrored; no live transfer.'); return; }
  const backup = await fs.mkdtemp('/tmp/master-finder-release-');
  await fs.chmod(backup, 0o700);
  const receipt = [];
  for (const [dir, host] of selected) {
    console.log('Preparing existing finder: ' + host);
    const client = await connect();
    const root = '/' + host + '/public_html/';
    async function optional(file) {
      try { return await download(client, root + file); }
      catch (error) { if (error.code === 550) return null; throw error; }
    }
    async function deploy(file, bytes, before) {
      if (before === undefined) before = await optional(file);
      if (before && before.equals(bytes)) return;
      if (before) {
        const target = path.join(backup, host, file);
        await fs.mkdir(path.dirname(target), { recursive: true, mode: 0o700 });
        await fs.writeFile(target, before, { mode: 0o600 });
      }
      if (file.endsWith('.php')) {
        const lint = path.join(backup, 'lint.php');
        await fs.writeFile(lint, bytes, { mode: 0o600 });
        execFileSync('php', ['-l', lint], { stdio: 'ignore' });
      }
      await client.ensureDir(root + path.posix.dirname(file));
      await client.cd('/');
      const staged = root + file.replace(/(\.[^./]+)$/, '.finder-stage$1');
      try {
        await client.uploadFrom(Readable.from(bytes), staged);
        if (sha(await download(client, staged)) !== sha(bytes)) throw Error('Staged mismatch: ' + file);
        const now = await optional(file);
        if ((now ? sha(now) : null) !== (before ? sha(before) : null)) throw Error('Concurrent edit: ' + host + '/' + file);
        await client.rename(staged, root + file);
        if (sha(await download(client, root + file)) !== sha(bytes)) throw Error('Readback mismatch: ' + file);
        receipt.push({ host, file, before: before ? sha(before) : null, after: sha(bytes) });
      } finally { await client.remove(staged).catch(() => {}); }
    }
    try {
      const listing = await client.list(root).catch(error => {
        if (error.code === 550) return null;
        throw error;
      });
      if (!listing) {
        console.log(host + ': no existing root; no country created.');
        continue;
      }
      const publicDir = 'artifacts/' + dir + '/public/';
      const folder = 'images/master-finder-scenes/';
      const remoteManifest = await optional(folder + 'assets.json');
      if (!remoteManifest) throw Error('Existing country artwork manifest missing: ' + host);
      const manifest = JSON.parse(await fs.readFile(publicDir + folder + 'assets.json', 'utf8'));
      if (!['home', 'auto', 'services'].every(group => manifest.trades?.[group]?.length === 8)) {
        throw Error('The approved 3x8 finder rotation manifest is required: ' + dir);
      }
      const names = (await fs.readdir(publicDir + folder)).filter(name => /^[a-z0-9-]+\.(?:webp|json)$/.test(name));
      if (!names.includes('assets.json') || names.length < 7) throw Error('Incomplete optimized montage assets: ' + dir);
      // Allowlist contains only the new public resources; never write stored data.
      const freshAssets = manifest.freshAssets;
      if (process.argv.includes('--fresh-photos') && (!Array.isArray(freshAssets) ||
          freshAssets.length < 12 || freshAssets.some(name => !/^[a-z0-9-]+\.webp$/.test(name) || !names.includes(name)))) {
        throw Error('Validated fresh public photo allowlist required: ' + dir);
      }
      const resources = process.argv.includes('--fresh-photos')
        ? [...freshAssets.map(name => folder + name), folder + 'assets.json', 'js/master-finder-slider.js']
        : process.argv.includes('--logic-only') ? ['js/master-finder-slider.js'] : process.argv.includes('--layout-only')
        ? ['css/master-finder-slider.css', 'js/master-finder-slider.js']
        : [...names.map(name => folder + name), 'css/master-finder-slider.css', 'js/master-finder-slider.js'];
      for (const file of resources) {
        await deploy(file, await fs.readFile(publicDir + file));
      }
      const entries = listing.filter(entry => entry.isFile && /^index\.(?:php|html)$/.test(entry.name)).map(entry => entry.name);
      const views = await client.list(root + 'php/').catch(error => {
        if (error.code === 550) return [];
        throw error;
      });
      entries.push(...views.filter(entry => entry.isFile && /view\.php$/.test(entry.name)).map(entry => 'php/' + entry.name));
      // Existing native standalone finder entries may bypass the root index.
      const finderFolders = /^(?:szakmesterek(?:_[a-z0-9_-]+)?|szaki-szakember-szakmester|masters-search|mesteri|meseriasi|fachleute|meister|handwerker|fachbetriebe|fachowcy|specjalisci|majstori|vakmensen|professionisti)$/;
      for (const entry of listing.filter(entry => entry.isDirectory && finderFolders.test(entry.name))) {
        for (const extension of ['html', 'php']) {
          const file = entry.name + '/index.' + extension;
          const before = await optional(file);
          if (before) await deploy(file, patchEntry(before, manifest), before);
        }
      }
      for (const file of entries) {
        const before = await optional(file);
        if (before) await deploy(file, patchEntry(before, manifest), before);
      }
      console.log(host + ': new montages, slider and existing public entries readback verified; no admin/data/auth writes.');
    } finally { client.close(); }
  }
  const out = '.local/releases/master-finder-' + Date.now();
  await fs.mkdir(out, { recursive: true });
  await fs.writeFile(out + '/receipt.json', JSON.stringify({ files: receipt, publicOnly: true }, null, 2));
  console.log('Receipt: ' + out + '/receipt.json');
}
module.exports = { patchEntry };
if (require.main === module) release().catch(error => {
  console.error(/password|credential|login|token/i.test(error.message) ? 'Release failed; private details suppressed.' : error.message);
  process.exitCode = 1;
});
