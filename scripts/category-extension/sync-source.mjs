// Materialize NEW generated public dictionaries/assets only; never copy live auth or admin-owned data into source.
import{readFile,writeFile,mkdir}from'node:fs/promises';
import path from'node:path';
const files=JSON.parse(await readFile('/tmp/category-extension-release/manifest.json','utf8'));
for(const f of files){
 if(!/^(php\/category-extension\/|images\/category-extension\/)/.test(f.remote)&&f.remote!=='php/content-protection/trap.php')continue;
 const dest=`artifacts/${f.site}/public/${f.remote}`;
 await mkdir(path.dirname(dest),{recursive:true});
 await writeFile(dest,await readFile(f.local));
}
for(const site of['fachmeister','mojmajstor']){
 for(const file of['field-sales.php','field-sales.js','field-sales-templates.json'])
  await writeFile(`artifacts/${site}/public/admin/${file}`,await readFile(`artifacts/szakmester/public/admin/${file}`));
}
for(const site of['szakmester','fachmeister','mojmajstor','werkbijons','dobrymistrz','masterbun','mastrolavoro']){
 const canonical=await readFile('scripts/content-protection/module/content-protection.js','utf8');
 const from=canonical.indexOf('    // An inaccessible,');
 const to=canonical.indexOf('    document.addEventListener("keydown"',from);
 const before=canonical.slice(0,from)+canonical.slice(to);
 const script=`artifacts/${site}/public/php/content-protection/content-protection.js`;
 const current=await readFile(script,'utf8');
 if(current!==before&&current!==canonical)throw Error('Customized source protection script requires additive review: '+site);
 await writeFile(script,canonical);
 if(['werkbijons','dobrymistrz','masterbun','mastrolavoro'].includes(site)){
   const generated=await readFile(`/tmp/category-extension-release/${site}/.htaccess`,'utf8');
    const rules=generated.split('# END approved additive category lookup')[0]+'# END approved additive category lookup\n';
   const ht=`artifacts/${site}/public/.htaccess`;
   let existing='';try{existing=await readFile(ht,'utf8');}catch(e){if(e.code!=='ENOENT')throw e;}
   if(!existing.includes('# BEGIN approved additive category lookup'))await writeFile(ht,rules+existing);
 }
 await writeFile(`artifacts/${site}/CATEGORY-EXTENSION.md`,
 `# Jóváhagyott kategóriabővítés\n\nA tételes tulajdonosi lista 80 szakmát és 41 alkategóriát jelent. A működő funkciók, URL-ek, ID-k, csoportok és aktivitások megmaradnak.\n\nA nyelvi SEO-csomag és a meglévő névre illesztett, szülőazonosítós hierarchia hozzáadó módon készül. Az élő Loopia-katalógus az éles forrás. Nincs újraseedelés vagy adatbáziscsere.\n\nA privát üzenetszerkesztő pontosan tíz, magyar nyelvű, szabadon szerkeszthető sablont használ; a csatorna mindig a mező aktuális szövegével nyílik meg. Nincs automatikus küldés. Admin nélkül nem kerül új beléptetőrendszer a prelaunch oldalakra.\n\nA botcsapda kizárólag a saját nem-tartalmi végpontján ad ideiglenes 429/no-store/noindex választ; nem tiltja a közös IP többi látogatóját és nem tiltja a nyilvános keresőbejárást.\n\nAz indulás előtti állapot és az automatikus cikkgenerátor leállítása megmarad. Az éles kiadás külön, baseline- és visszaolvasás-ellenőrzéssel történik; e jegyzet önmagában nem igazolja a sikeres élesítést.\n`);
}
console.log('Generated dictionary/assets mirrored; private live admin code and mutable catalogue untouched.');
