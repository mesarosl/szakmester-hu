"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict");
const {download,sha,ROOT,OUT}=require("./inventory.cjs");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const csv=v=>{let s=String(v??"");if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
const table=(heads,rows)=>`<div class="scroll"><table><thead><tr>${heads.map(v=>`<th>${esc(v)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
async function main(){
 const r=JSON.parse(await fs.readFile(`${OUT}/inventory.json`,"utf8"));
 assert.equal(r.productionWrites,false);assert.equal(r.archiveCreated,false);
 for(const f of r.files)if(f.referencedBy.length)f.usage="statikus név/útvonal-egyezés; a feloldás és futási használat nem igazolt";
 await fs.writeFile(`${OUT}/inventory.json`,JSON.stringify(r,null,2),{mode:0o600});
 const route={};
 for(const name of [".htaccess","index.php"]){
  const b=await download(ROOT+"/"+name),s=b.toString("utf8"),old=r.sourceHashes.find(f=>f.path===name);
  route[name]={sha256:sha(b),sameAsInventory:old?.sha256===sha(b)};
  if(name===".htaccess"){
   route[name].directoryIndex=[...s.matchAll(/^\s*DirectoryIndex\s+([a-zA-Z0-9_. -]+)\s*$/gm)].map(m=>m[1]);
   route[name].rewritesToPhp=/^\s*RewriteRule\s+.*?\s+\/?index\.php\b/im.test(s);
   route[name].rewritesToHtml=/^\s*RewriteRule\s+.*?\s+\/?index(?:\.static)?\.html\b/im.test(s);
  }else route[name].phpEntry=/^\s*<\?php/.test(s);
 }
 await fs.writeFile(`${OUT}/routing-evidence.json`,JSON.stringify(route,null,2),{mode:0o600});
 const size=r.files.reduce((n,f)=>n+f.bytes,0),mysql=r.storageIndicators.filter(f=>f.mysql),fileStorage=r.storageIndicators.filter(f=>f.fileStorage);
 const rows=[["Fájlnév","Elérési út az FTP-gyökérhez képest","Méret (bájt)","Utolsó módosítás (FTP)","Kategória","Használat vizsgálati státusza","Lehetséges hivatkozók – statikus név/útvonal-egyezés","Törölhető biztonságosan?","SHA256 (csak megvizsgált források)"]];
 const hashes=new Map(r.sourceHashes.map(f=>[f.path,f.sha256]));
 for(const f of r.files)rows.push([f.path.split("/").pop(),f.path,f.bytes,f.modified,f.category,f.usage,f.referencedBy.join(" | "),f.safeToDelete,hashes.get(f.path)||"NEM KÉSZÜLT"]);
 await fs.writeFile(`${OUT}/file-inventory.csv`,"\uFEFF"+rows.map(row=>row.map(csv).join(",")).join("\r\n"),{mode:0o600});
 const top=new Map();for(const f of r.files){const key=f.path.includes("/")?f.path.split("/")[0]:"[gyökérfájlok]";const g=top.get(key)||{files:0,bytes:0};g.files++;g.bytes+=f.bytes;top.set(key,g);}
 const roots=["index.php","registration.php","hirdetes.php","szakmesterek.php","munka-feladas.php","mester-adatlap-feladas.php","munkakereso-jelentkezes.php","sos-mentoszolgalat.php",".htaccess"];
 const candidateArchives=r.files.filter(f=>f.category.startsWith("archívumjelölt"));
 const unknown=r.files.filter(f=>!f.referencedBy.length&&!f.inspected).length;
 const html=`<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Szakmester.hu – éles forrásleltár</title><style>body{font:16px/1.6 system-ui,sans-serif;background:#f2f4f7;color:#17263c;margin:0}main{max-width:1160px;margin:auto;padding:30px 22px 60px}h1{line-height:1.2}section,.notice{padding:20px;background:white;border:1px solid #d6dde6;margin:20px 0}.notice{border-left:5px solid #e87914}.metrics{display:flex;flex-wrap:wrap;gap:15px}.metrics span{flex:1;min-width:150px;background:#102849;color:white;padding:18px}.metrics b{display:block;font-size:28px}.scroll{overflow:auto}table{width:100%;border-collapse:collapse;font-size:14px}th,td{text-align:left;padding:9px;vertical-align:top;border-bottom:1px solid #dce1e8;overflow-wrap:anywhere}th{background:#eef2f7}code{background:#e9eef4;padding:2px 5px}small{color:#596879}@media print{body{background:white}.scroll{overflow:visible}section{break-inside:avoid}}</style></head><body><main>
 <h1>Szakmester.hu – az éles forrás csak olvasó leltára</h1><p>${esc(r.started)} – ${esc(r.finished)} · https://www.szakmester.hu/</p>
 <div class="notice"><strong>Nem történt éles fájlírás, törlés, adatbázis-lekérdezés vagy adatbázismódosítás.</strong> Ez leltár és mentési előkészítés. A <code>SZAKMESTER_OFFICIAL_V1</code> teljes archívuma nem készült el, és nincs hivatalos 1.0-s verzióként lezárva. Nem futtattunk telepítőt vagy régi kiadási scriptet.</div>
 <div class="metrics"><span><b>${r.files.length}</b>leltározott fájl</span><span><b>${r.directories.length}</b>bejárt könyvtár</span><span><b>${(size/1024/1024).toFixed(2)} MiB</b>összes jelzett fájlméret</span><span><b>${r.sourceHashes.length}</b>megvizsgált forrás / erőforrás SHA256</span></div>
 <section><h2>Mi igazolt, és mi nem?</h2><ul>
 <li><strong>FTP-n ellenőrzött forráskönyvtár:</strong> <code>${esc(r.ftpRoot)}</code>. A könyvtár létezését sikeres CWD és rekurzív listázás igazolta, nem pusztán a mappa neve.</li>
 <li><strong>Kapcsolat az éles oldallal:</strong> az éles főoldalból kinyert, összehasonlított ${r.httpAssets.length} JS/CSS-fájl közül ${r.httpAssets.filter(a=>a.matches).length} HTTP-n és FTP-n byte-pontosan, azonos SHA256-tal érkezett.</li>
 <li><strong>Belépő:</strong> az <code>index.php</code> PHP-fájl; a .htaccess DirectoryIndex értéke: ${esc(route[".htaccess"].directoryIndex.join(" | ")||"nincs ilyen deklaráció")}. Az index.php-ra mutató rewrite jelzése: ${route[".htaccess"].rewritesToPhp?"igen":"nem találtuk"}; HTML-belépőre mutató rewrite jelzése: ${route[".htaccess"].rewritesToHtml?"igen":"nem találtuk"}. Ezek nem jelentik minden URL futási ágának végigtesztelését.</li>
 <li><strong>Operációsrendszer-szintű DocumentRoot:</strong> ${esc(r.physicalDocumentRoot)} Az FTP-n látott útvonalat nem állítjuk a webszerver teljes fizikai elérési útjának.</li>
 <li><strong>Adattárolás:</strong> ${mysql.length} megvizsgált PHP-forrásban találtunk MySQL-kódjelzést és ${fileStorage.length} forrásban fájltárolási jelzést. Ez nem igazolt aktív adatbázis-kapcsolat. Adatbázisnév, séma, táblák, jogosultságok és minden modul tényleges adattára nincs futás közben ellenőrizve.</li>
 <li><strong>Konfigurációk:</strong> a megvizsgált konfigurációk tartalma csak memóriában került elemzésre. Jelszót, kapcsolati karakterláncot és teljes konfigurációs fájlt nem másoltunk a jelentésbe.</li>
 <li><strong>Teljesség:</strong> ${r.remainingDirectories.length} függő könyvtár; ${r.links.length} nem követett szimbolikus hivatkozás; ${r.errors.length} naplózott hiba. A fájllista a hozzáférhető FTP-gyökérre vonatkozik, nem a teljes tárhelyre, levelezésre vagy külső adattárakra.</li></ul></section>
 <h2>Az éles kiszolgáláshoz kötött JS/CSS-erőforrások</h2>${table(["Fájl","HTTP","HTTP/FTP egyezés","SHA256"],r.httpAssets.map(a=>[a.path,a.status,a.matches?"IGEN":"NEM",a.ftpSha256]))}
 <h2>Főbb belépők és konfiguráció</h2>${table(["Fájl","Méret (bájt)","Megvizsgált SHA256"],roots.map(p=>{const f=r.files.find(f=>f.path===p);return[p,f?.bytes??"nincs a leltárban",hashes.get(p)||"nem került tartalmi ellenőrzésre"];}))}
 <h2>Állományok könyvtáranként</h2>${table(["Könyvtár","Fájl","Méret (bájt)"],[...top].sort((a,b)=>b[1].bytes-a[1].bytes).map(([p,n])=>[p,n.files,n.bytes]))}
 <h2>Adattárolási kódjelzések – nem kapcsolatpróba</h2>${table(["Forrás","MySQL-jelzés","Fájltárolási jelzés","Dinamikus include-jelzés"],r.storageIndicators.filter(f=>f.mysql||f.fileStorage||f.dynamicIncludes).map(f=>[f.path,f.mysql?"igen":"nem",f.fileStorage?"igen":"nem",f.dynamicIncludes?"igen":"nem"]))}
 <section><h2>Régi és nem használt fájlok</h2><p>${candidateArchives.length} fájl neve utalhat régi, ideiglenes vagy archivált állományra. ${unknown} fájlhoz a korlátos forrásvizsgálat nem talált név/útvonal-egyezést vagy tartalmi ellenőrzést. <strong>Egyik adat sem bizonyítja a használatlanságot. Egyetlen fájlt sem minősítettünk biztonságosan törölhetőnek.</strong></p><p>A hivatkozók listája statikus név/útvonal-egyezés: komment, azonos fájlnév vagy nem használt kódág is okozhat találatot. A közvetlen URL-ek, adminnézetek, dinamikus betöltések, háttérfeladatok és külső hivatkozások teljes vizsgálata még hiányzik. A bizonytalan fájlok változatlanul megmaradtak.</p></section>
 <h2>A későbbi teljes mentés szükséges részei</h2>${table(["Mentendő rész","Leltár eredménye","Mi hiányzik a lezáráshoz?"],[
 ["Éles alkalmazás és statikus fájlok",`${r.files.length} fájl metaadata; célzott forrásellenőrzés`,"Teljes, tartalommal együtt visszaellenőrzött archívum; minden fájl SHA256; konzisztens pillanatkép"],
 ["Képek, dokumentumok, feltöltések","Média- és adatmappák metaadata a CSV-ben","A teljes tartalom mentése; külső és adatbázisban tárolt médiák kizárása vagy külön mentése"],
 ["Adatbázis és fájlos üzleti adatok","Fájlok és statikus tárolási kódjelzések","Tényleges adatforrások futás közbeni azonosítása; séma és konzisztens dump; biztonságos, titkosított tárolás"],
 ["Konfiguráció és külső szolgáltatások",".htaccess és célzott PHP-konfigurációk leltára","Szerveroldali vhost/PHP-konfiguráció, környezeti titkok kezelése, ütemezések, SMTP és callback-függőségek"],
 ["Visszaállíthatóság és verziózár","Még nincs SZAKMESTER_OFFICIAL_V1 archívum","Elkülönített környezetű visszaállítás; funkció- és megjelenési összevetés; visszaállítási leírás és verziójóváhagyás"]
 ])}
 <h2>Korlátok</h2><ul>${r.limitations.map(v=>`<li>${esc(v)}</li>`).join("")}<li>A forráskód-jelzések kommentből vagy nem használt ágból is származhatnak; nem tekintjük őket futási bizonyítéknak.</li><li>A fájlméret a tárhely listázási adata, nem tömörített archívumméret.</li><li>A környezeti és titkos konfigurációk értékei nem szerepelnek a leltárban.</li><li>A védett fájlok HTTP-n történő elérhetőségét nem próbáltuk, így a leltár nem hozzáférés-védelmi audit.</li></ul>
 <p><small>A külön CSV minden leltározott fájlhoz nevet, útvonalat, méretet, vizsgálati státuszt, ismert hivatkozókat és „NEM IGAZOLT – megtartandó” törlési státuszt ad. A források teljes tartalma nem része ennek a leltárnak.</small></p></main></body></html>`;
 await fs.writeFile(`${OUT}/report.html`,html,{mode:0o600});
 await fs.writeFile(`${OUT}/summary.json`,JSON.stringify({files:r.files.length,directories:r.directories.length,bytes:size,sourceHashes:r.sourceHashes.length,assetMatches:r.httpAssets.filter(a=>a.matches).length,assetsCompared:r.httpAssets.length,errors:r.errors.length,remaining:r.remainingDirectories.length,archivesByName:candidateArchives.length,unprovenUsage:unknown,productionWrites:false,archiveCreated:false,routingStable:Object.values(route).every(v=>v.sameAsInventory)},null,2),{mode:0o600});
 console.log("Report built; source bodies and credentials not retained.");
}
main().catch(e=>{console.error("Report stopped:",e.code||e.name||"ERROR");process.exitCode=1;});
