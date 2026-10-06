import {readFile,writeFile,mkdir}from'node:fs/promises';
import{createHash}from'node:crypto';
import{execFileSync}from'node:child_process';
const base='/tmp/category-extension-baseline',out='/tmp/category-extension-glyphs';
const b=JSON.parse(await readFile(base+'/manifest.json','utf8')),files=[];
const sha=x=>createHash('sha256').update(x).digest('hex');
for(const site of['szakmester','fachmeister','mojmajstor']){
 await mkdir(out+'/'+site,{recursive:true,mode:0o700});
 let code=await readFile(b[site].files['index.php'].local,'utf8');
 const needle='echo \\Szakmester\\Security\\protectHtml($html);';
 if(code.split(needle).length!==2)throw Error('Unique public render marker missing');
 if(!code.includes('/php/category-extension/glyphs.js'))
   code=code.replace(needle,`$html = str_replace('</body>', '<script defer src="/php/category-extension/glyphs.js"></script></body>', $html);\n`+needle);
 const local=out+'/'+site+'/index.php';await writeFile(local,code,{mode:0o600});
 execFileSync('php',['-l',local],{stdio:'pipe'});
 files.push({site,remote:'index.php',local,sha:sha(code),expected:b[site].files['index.php'].sha});
 const js=await readFile('scripts/category-extension/glyphs.js'),jsFile=out+'/'+site+'/glyphs.js';
 await writeFile(jsFile,js,{mode:0o600});
 files.push({site,remote:'php/category-extension/glyphs.js',local:jsFile,sha:sha(js),expected:null});
 await writeFile(`artifacts/${site}/public/php/category-extension/glyphs.js`,js);
 const htSource=b[site].files['.htaccess'];
 const ht=htSource.local?await readFile(htSource.local,'utf8'):'';
 const deny='RewriteEngine On\nRewriteRule ^admin/field-sales-templates\\.json$ - [F,L]\n';
 const updated=ht.includes('RewriteRule ^admin/field-sales-templates\\.json$ - [F,L]')?ht:deny+ht,htLocal=out+'/'+site+'/.htaccess';
 await writeFile(htLocal,updated,{mode:0o600});
 files.push({site,remote:'.htaccess',local:htLocal,sha:sha(updated),expected:htSource.sha});
}
await writeFile(out+'/manifest.json',JSON.stringify(files,null,2));
console.log('Nine additive glyph/private-template targets prepared.');
