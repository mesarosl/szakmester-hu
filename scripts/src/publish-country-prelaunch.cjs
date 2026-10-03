/* One self-contained announcement HTML; never upload a complete marketplace. */
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const ftp = require('../node_modules/basic-ftp');
const { Writable } = require('node:stream');
const sites = {
  masterbun: { domain:'masterbun.ro', language:'ro', comingSoon:'În curând', catalogue:true },
  dobrymistrz: { domain:'dobrymistrz.pl', language:'pl', comingSoon:'Wkrótce', catalogue:true },
  mastrolavoro: { domain:'mastrolavoro.it', language:'it', comingSoon:'Prossimamente', catalogue:false },
};
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
async function run() {
  const slug = process.argv[2], site = sites[slug];
  if (!site) throw Error('Specify exactly one supported prelaunch site.');
  const base = path.resolve(__dirname,'../../artifacts',slug);
  const local = path.join(base,'public/index.html');
  const payload = await fs.readFile(local), text = payload.toString('utf8');
  if (!text.includes(`<html lang="${site.language}">`) || !text.includes(site.domain) ||
      !text.toLowerCase().includes(site.comingSoon.toLowerCase()) ||
      /<script[^>]+src=|<link[^>]+href=["']https?:|<form\b|\bfetch\s*\(/i.test(text)) {
    throw Error('Only a self-contained, correctly localized informational page is allowed.');
  }
  if ((text.match(/class="purpose-row"/g)||[]).length !== 5) throw Error('The five requested services must all be explained.');
  if (site.catalogue) {
    const catalogue = JSON.parse(await fs.readFile(path.join(base,`src/data/category-catalog.${site.language}.json`),'utf8'));
    if ((text.match(/class="parent-item"/g)||[]).length !== catalogue.parents.length ||
        (text.match(/class="child-item"/g)||[]).length !== catalogue.children.length) throw Error('Existing requested informational catalogue is incomplete.');
  }
  const hash = sha(payload);
  if (process.argv[3] !== `--approved-sha256=${hash}`) throw Error(`Exact prelaunch payload must be approved before publication; SHA256 ${hash}`);
  const baselineArg = process.argv[4];
  if (baselineArg && !/^--baseline-dir=\/tmp\/[\w-]+$/.test(baselineArg)) throw Error('A separate verified temporary baseline directory is required.');
  const baselineDir = baselineArg ? baselineArg.slice('--baseline-dir='.length) : '/tmp/three-prelaunch-baselines';
  const baseline = JSON.parse(await fs.readFile(path.join(baselineDir,site.domain+'.json'),'utf8'));
  const original = await fs.readFile(path.join(baselineDir,site.domain+'.html'));
  const root = `/${site.domain}/public_html`, index = root+'/index.html';
  if (baseline.path !== index || baseline.sha256 !== sha(original)) throw Error('Verified baseline bytes are required.');
  if (baseline.parking) {
    if (!original.toString().includes('under-construction.loopia.rs')) throw Error('Reviewed parking-page baseline is required.');
  } else {
    const receipt = JSON.parse(await fs.readFile(path.join(base,'review/upload-receipt.json'),'utf8'));
    if (receipt.domain !== site.domain || receipt.path !== index || receipt.sha256 !== baseline.sha256 ||
        !original.toString().includes(`<html lang="${site.language}">`) ||
        (original.toString().match(/class="purpose-row"/g)||[]).length !== 5) {
      throw Error('Existing announcement must match its recorded, verified published release.');
    }
  }
  const client = new ftp.Client(45000);
  const read = async remote => {
    const chunks=[];
    await client.downloadTo(new Writable({write(bytes,_,done){chunks.push(bytes);done();}}),remote);
    return Buffer.concat(chunks);
  };
  try {
    await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
    const current = await read(index);
    if (sha(current) === hash) { console.log(site.domain+': exact prelaunch already uploaded'); return; }
    if (sha(current) !== baseline.sha256) throw Error('Live entry changed; refusing to overwrite.');
    const staged = `${root}/.${slug}-prelaunch-${hash.slice(0,12)}.tmp`;
    const entries = await client.list(root);
    if (entries.some(item => item.name !== 'index.html' && item.name !== path.basename(staged))) throw Error('Unexpected content appeared on this new site; refusing to replace it.');
    await client.uploadFrom(local,staged);
    if (sha(await read(staged)) !== hash) throw Error('Staged HTML verification failed.');
    if (sha(await read(index)) !== baseline.sha256) throw Error('Concurrent live entry change.');
    await client.rename(staged,index);
    if (sha(await read(index)) !== hash) throw Error('Published HTML readback failed.');
    await fs.mkdir(path.join(base,'review'),{recursive:true});
    await fs.writeFile(path.join(base,'review/upload-receipt.json'),JSON.stringify({domain:site.domain,path:index,sha256:hash,bytes:payload.length,publishedAt:new Date().toISOString(),scope:'One informational prelaunch HTML only. No accounts, submissions, ads, payments, backend or mutable data published.'},null,2));
    console.log(site.domain+': exact informational page uploaded and byte-verified; full marketplace not published.');
  } finally { client.close(); }
}
run().catch(error=>{console.error(error.message);process.exitCode=1;});