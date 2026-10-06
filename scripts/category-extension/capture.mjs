import ftp from '../node_modules/basic-ftp/dist/index.js';
import { Writable } from 'node:stream';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const sites = { szakmester:'szakmester.hu', fachmeister:'fachmeister.eu', mojmajstor:'mojmajstor.eu',
  werkbijons:'werkbijons.eu', dobrymistrz:'dobrymistrz.pl', masterbun:'masterbun.ro', mastrolavoro:'mastrolavoro.it' };
const base = '/tmp/category-extension-baseline';
await mkdir(base, { recursive:true, mode:0o700 });
const client = new ftp.Client(120000);
const sha = b => createHash('sha256').update(b).digest('hex');
async function download(file) {
  try {await client.size(file);}catch(e){if(e.code===550)return null;throw e;}
  const chunks=[];
  try { await client.downloadTo(new Writable({write(c,e,done){chunks.push(c);done();}}), file); return Buffer.concat(chunks); }
  catch(e) { if(e.code===550)return null; throw e; }
}
const manifest = {};
try {
  await client.access({ host:process.env.FTP_HOST, user:process.env.FTP_USER,
    password:process.env.FTP_PASSWORD, secure:true });
  for(const [site,domain] of Object.entries(sites)) {
    await client.cd(`/${domain}/public_html`);
    const rootItems = await client.list();
    const dirs = rootItems.filter(f=>f.isDirectory && /^data(?:-[a-zA-Z]+)?$/.test(f.name)).map(f=>f.name);
    const paths = ['admin/index.php','php/subcategories.php','php/category-pages.php',
      'php/country-category-seo.php','php/content-protection/config.php','php/content-protection/content-protection.js','index.php','.htaccess',
      'admin-data/subcategories.json','admin-data/category-pages.json',
      ...dirs.flatMap(d=>[`${d}/categories.json`,`${d}/subcategories.json`,`${d}/category-pages.json`])];
    manifest[site] = {domain, files:{}, directories:dirs};
    await mkdir(`${base}/${site}`,{recursive:true,mode:0o700});
    for(const remote of paths) {
      const bytes=await download(remote);
      let local = null;
      try {local=await readFile(`artifacts/${site}/public/${remote}`);}catch{}
      if(bytes) {
        const file=`${base}/${site}/${remote.replaceAll('/','__')}`;
        await writeFile(file,bytes,{mode:0o600});
        manifest[site].files[remote] = {local:file,sha:sha(bytes),sourceMatches:local?sha(local)===sha(bytes):false};
      } else manifest[site].files[remote] = {local:null,sha:null,sourceMatches:local===null};
    }
    console.log(`${site}: captured ${dirs.join(',')}; admin matches source: ${manifest[site].files['admin/index.php'].sourceMatches}`);
  }
  await writeFile(`${base}/manifest.json`,JSON.stringify(manifest,null,2),{mode:0o600});
} finally {client.close();}
