/* Explicitly bounded release: ONLY masterbun.ro/public_html/index.html. */
const fs = require('node:fs/promises');
const crypto = require('node:crypto');
const ftp = require('../node_modules/basic-ftp');
const { Writable } = require('node:stream');
const path = require('node:path');
const root = '/masterbun.ro/public_html';
const index = `${root}/index.html`;
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
async function download(client, remote) {
  const chunks = [];
  await client.downloadTo(new Writable({ write(chunk, encoding, callback) { chunks.push(Buffer.from(chunk)); callback(); } }), remote);
  return Buffer.concat(chunks);
}
async function run() {
  const baseline = JSON.parse(await fs.readFile('/tmp/masterbun-live-baseline/manifest.json', 'utf8'));
  if (baseline.path !== index) throw Error('Incorrect release baseline');
  const original = await fs.readFile('/tmp/masterbun-live-baseline/index.html');
  if (hash(original) !== baseline.sha256 || !original.toString().includes('under-construction.loopia.rs')) throw Error('Original entry is not the verified parking page');
  const file = path.resolve(__dirname, '../../artifacts/masterbun/public/index.html');
  const payload = await fs.readFile(file);
  const html = payload.toString();
  const catalog = JSON.parse(await fs.readFile(path.resolve(__dirname, '../../artifacts/masterbun/src/data/category-catalog.ro.json'), 'utf8'));
  if (!html.includes('<html lang="ro">') || !html.includes('În curând') || /<script[^>]+src=|<link[^>]+href=["']https?:/i.test(html)) throw Error('Only the self-contained Romanian coming-soon page may be released');
  if ((html.match(/class="parent-item"/g) || []).length !== catalog.parents.length || (html.match(/class="child-item"/g) || []).length !== catalog.children.length || (html.match(/class="purpose-row"/g) || []).length !== 5) throw Error('Incomplete public catalogue or announcement');
  const expected = hash(payload);
  if (process.argv[2] !== `--approved-sha256=${expected}`) throw Error('Owner approval of this exact prelaunch page is required; no upload performed');
  const client = new ftp.Client(45000);
  const staged = `${root}/.masterbun-coming-soon-${expected.slice(0,12)}.tmp`;
  try {
    await client.access({ host: process.env.FTP_HOST, user: process.env.FTP_USER, password: process.env.FTP_PASSWORD, secure: true, secureOptions: { rejectUnauthorized: true } });
    const current = await download(client, index);
    if (hash(current) === expected) { console.log('Exact requested page is already uploaded'); return; }
    if (hash(current) !== baseline.sha256) throw Error('Live entry changed; refusing to overwrite');
    const entries = await client.list(root);
    if (entries.some(entry => entry.name !== 'index.html' && entry.name !== path.basename(staged))) throw Error('New public files appeared; refusing to disturb another publication');
    await client.uploadFrom(file, staged);
    if (hash(await download(client, staged)) !== expected) throw Error('Staged file verification failed');
    if (hash(await download(client, index)) !== baseline.sha256) throw Error('Live entry changed during upload');
    await client.rename(staged, index);
    if (hash(await download(client, index)) !== expected) throw Error('Published entry readback failed');
    const receipt = { publishedAt: new Date().toISOString(), path: index, sha256: expected, bytes: payload.length, parents: catalog.parents.length, children: catalog.children.length, scope: 'Single prelaunch HTML entry only; no full platform, backend, account or mutable data uploaded' };
    await fs.writeFile(path.resolve(__dirname, '../../artifacts/masterbun/review/upload-receipt.json'), JSON.stringify(receipt, null, 2));
    console.log(JSON.stringify(receipt));
  } finally { client.close(); }
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });