import{readFile,writeFile,mkdir}from'node:fs/promises';
import{createHash}from'node:crypto';
const prior=JSON.parse(await readFile('/tmp/category-extension-release/manifest.json','utf8')),out='/tmp/category-extension-route-compat';
const sha=x=>createHash('sha256').update(x).digest('hex'),bytes=await readFile('scripts/category-extension/route.php'),files=[];
for(const f of prior.filter(f=>f.remote==='php/category-extension/route.php')){
 await mkdir(out+'/'+f.site,{recursive:true,mode:0o700});
 const local=out+'/'+f.site+'/route.php';await writeFile(local,bytes,{mode:0o600});
 files.push({...f,local,expected:f.sha,sha:sha(bytes)});
 await writeFile(`artifacts/${f.site}/public/php/category-extension/route.php`,bytes);
}
await writeFile(out+'/manifest.json',JSON.stringify(files,null,2));
