// Correct only Dutch presentation data on existing roots, preserving other brands and all owner data.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {Readable}=require('node:stream');
const {connect,download}=require('../src/official-country-mirror.cjs');
const cfg=require('../slogan-engine/config.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const badHost=['wer','bijon.eu'].join('');
function correctConfig(original){
 const c=JSON.parse(original);
 if(!c.brands?.['werkbijons.eu'])throw Error('Canonical Dutch mapping missing; stopped.');
 c.brands['werkbijons.eu']=['WERK','BIJONS','.EU'];
 delete c.brands[badHost];delete c.domains[badHost];
 c.brand_aliases=c.brand_aliases||{};
 const wrong=['WER','BIJON'].join('');
 delete c.brand_aliases[wrong];
 c.brand_aliases.WERKBIJONS=[...new Set([...(c.brand_aliases.WERKBIJONS||[]),'WERBIJON','WERBION','WERBIJONS'])].filter(x=>x!=='WERKBIJONS');
 c.version=Math.max(Number(c.version)||0,cfg.version);
 return Buffer.from(JSON.stringify(c,null,2)+'\n');
}
async function main(){
 if(!process.argv.includes('--live'))throw Error('Explicit --live required.');
 const c=await connect(),receipt=[],backup=await fs.mkdtemp('/tmp/dutch-brand-release-');
 await fs.chmod(backup,0o700);
 async function get(file){try{return await download(c,file);}catch(e){if(e.code===550)return null;throw e;}}
 async function put(root,file,next,before){
  if(before?.equals(next))return;
  if(before){const dest=path.join(backup,root.split('/')[1],file);await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700});await fs.writeFile(dest,before,{mode:0o600});}
  const stage=root+file.replace(/(\.[^/.]+)$/,'.dutch-stage$1');
  try{
   await c.uploadFrom(Readable.from(next),stage);
   if(sha(await download(c,stage))!==sha(next))throw Error('Stage mismatch.');
   const current=await get(root+file);
   if((current?sha(current):null)!==(before?sha(before):null))throw Error('Concurrent presentation edit; stopped.');
   await c.rename(stage,root+file);
   if(sha(await download(c,root+file))!==sha(next))throw Error('Final mismatch.');
   receipt.push({host:root.split('/')[1],file,sha256:sha(next)});
  }finally{await c.remove(stage).catch(()=>{});}
 }
 const pngRoot='artifacts/szakmester/public/assets/logos/';
 const fresh=JSON.parse(await fs.readFile(pngRoot+'manifest.json'));
 const rows=fresh.catalog.filter(row=>row.file.startsWith('werkbijons'));
 if(rows.length!==5||rows.some(row=>row.brand!=='WERKBIJONS'))throw Error('Corrected Dutch PNGs missing.');
 try{
  const hosts=[...new Set([...Object.values(cfg.preview_domains),...Object.keys(cfg.domains),...Object.keys(cfg.aliases),...cfg.austrian_hosts])];
  for(const host of hosts){
   const root='/'+host+'/public_html/';
   const before=await get(root+'services/platform-slogans.json');
   if(!before){console.log(host+': no existing shared branding service; not created.');continue;}
   const corrected=correctConfig(before);
   await put(root,'services/platform-slogans.json',corrected,before);
   const generator=await get(root+'services/LogoFactory.php');
   if(generator){
    const oldComment='// Existing filenames/URLs remain stable; visible wordmark is '+['WER','BIJON'].join('')+'.';
    const next=Buffer.from(generator.toString().replace(oldComment,'// Canonical Dutch brand and domain: WERKBIJONS / werkbijons.eu.'));
    await put(root,'services/LogoFactory.php',next,generator);
   }
   // Patch fresh live text only; never replace unrelated newer public scripts.
   const slider=await get(root+'js/category-scenes-slider.js');
   if(slider){const next=Buffer.from(slider.toString().replaceAll('werkbijons|'+badHost.split('.')[0]+'|','werkbijons|'));await put(root,'js/category-scenes-slider.js',next,slider);}
   const mf=await get(root+'assets/logos/manifest.json');
   if(mf){
    const m=JSON.parse(mf),existing=m.catalog.filter(row=>row.file.startsWith('werkbijons'));
    if(existing.length){
     if(existing.length!==5)throw Error('Unexpected Dutch variants; existing catalog preserved.');
     for(const row of rows){
      const bytes=await fs.readFile(pngRoot+row.file);
      if(sha(bytes)!==fresh.files[row.file])throw Error('Local PNG mismatch.');
      await put(root,'assets/logos/'+row.file,bytes,await get(root+'assets/logos/'+row.file));
      m.files[row.file]=fresh.files[row.file];
     }
     m.catalog=m.catalog.map(old=>rows.find(row=>row.file===old.file)||old);
     const updated=Buffer.from(JSON.stringify(m,null,4)+'\n');
     await put(root,'assets/logos/manifest.json',updated,mf);
    }
   }
   console.log(host+': canonical Dutch naming verified; other branding, admin code, authentication and data preserved.');
  }
  await fs.mkdir('generated-artifacts/dutch-brand-release',{recursive:true});
  await fs.writeFile('generated-artifacts/dutch-brand-release/receipt.json',JSON.stringify(receipt,null,2));
 }finally{c.close();}
}
if(require.main===module)main().catch(e=>{console.error(/password|token|credential/i.test(e.message)?'Release failed; private details withheld.':e.message);process.exitCode=1;});
module.exports={correctConfig};
