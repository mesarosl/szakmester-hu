import{readFile,writeFile,mkdir}from'node:fs/promises';
import{createHash}from'node:crypto';
const out='/tmp/category-extension-lookup',files=[],sha=x=>createHash('sha256').update(x).digest('hex');
const old=await readFile('scripts/category-extension/glyphs.js','utf8');
const updated=old+`\n(function(){var s=document.currentScript;var next=document.createElement('script');next.src=new URL('catalogue.js',s.src).href;next.defer=true;document.head.appendChild(next);})();\n`;
for(const site of['fachmeister','mojmajstor']){
 await mkdir(out+'/'+site,{recursive:true,mode:0o700});
 const local=out+'/'+site+'/glyphs.js';await writeFile(local,updated,{mode:0o600});
 files.push({site,remote:'php/category-extension/glyphs.js',local,sha:sha(updated),expected:sha(old)});
 const extra=await readFile('scripts/category-extension/catalogue.js'),file=out+'/'+site+'/catalogue.js';
 await writeFile(file,extra,{mode:0o600});
 files.unshift({site,remote:'php/category-extension/catalogue.js',local:file,sha:sha(extra),expected:null});
 await writeFile(`artifacts/${site}/public/php/category-extension/glyphs.js`,updated);
 await writeFile(`artifacts/${site}/public/php/category-extension/catalogue.js`,extra);
}
await writeFile(out+'/manifest.json',JSON.stringify(files,null,2));
console.log('Four additive country lookup targets prepared.');
