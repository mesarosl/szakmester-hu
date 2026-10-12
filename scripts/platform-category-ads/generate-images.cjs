const fs=require('node:fs/promises'),{Readable}=require('node:stream'),{connect}=require('../src/official-country-mirror.cjs');
(async()=>{
 const items=JSON.parse(await fs.readFile('generated-artifacts/platform-category-ads/images.json','utf8'));
 let next=0,ready=0;const failures=[];
 async function worker(){while(next<items.length){const item=items[next++];try{const r=await fetch(item.imageUrl,{signal:AbortSignal.timeout(30000)});if(!r.ok||!r.headers.get('content-type')?.includes('image/webp')){let code;try{code=(await r.json()).error;}catch{code='IMAGE_HTTP';}throw Error(code||'IMAGE_HTTP_'+r.status);}await r.arrayBuffer();ready++;}catch(e){failures.push({id:item.id,country:item.country,host:item.host,error:e.message});}if((ready+failures.length)%200===0)console.log('Actual image completion: '+ready+'/'+items.length+'; errors '+failures.length);}}
 await Promise.all(Array.from({length:10},worker));
 await fs.writeFile('generated-artifacts/platform-category-ads/image-results.json',JSON.stringify({at:new Date().toISOString(),total:items.length,ready,failures},null,2));
 const client=await connect();try{
  for(const host of new Set(items.map(i=>i.host))){
   const results={version:1,at:new Date().toISOString(),total:items.filter(i=>i.host===host).length,failures:failures.filter(i=>i.host===host)};
   const destination='/'+host+'/public_html/admin-data/platform-category-ad-generation.json';
   await client.uploadFrom(Readable.from(Buffer.from(JSON.stringify(results))),destination+'.stage');await client.rename(destination+'.stage',destination);
  }
 }finally{client.close();}
 console.log('WebP generation completed: '+ready+'/'+items.length+'; '+failures.length+' actual failures.');
 if(failures.length){console.log(JSON.stringify(failures.slice(0,10)));process.exitCode=1;}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
