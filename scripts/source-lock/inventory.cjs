"use strict";
// Inventory only. No source copies, SQL queries, login, upload, rename or deletion.
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto"),ftp=require("../node_modules/basic-ftp"),{Writable}=require("node:stream");
const ROOT="/szakmester.hu/public_html",OUT="generated-artifacts/szakmester-source-inventory";
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const allowed=new Set("AUTH USER PASS PBSZ PROT FEAT OPTS TYPE STRU SYST PWD CWD CDUP EPSV PASV SIZE MDTM MLSD LIST RETR REST NOOP QUIT".split(" "));
const commands={},errors=[],files=[],dirs=[],links=[],sources=[],references=new Map(),facts=[];
function guardCommands(c,counter=commands){
 const send=c.ftp.send.bind(c.ftp);
 c.ftp.send=command=>{if(/[\r\n\0]/.test(command))throw Error("CONTROL_CHARACTER_BLOCKED");const verb=command.split(" ")[0].toUpperCase();if(!allowed.has(verb))throw Error("WRITE_COMMAND_BLOCKED");counter[verb]=(counter[verb]||0)+1;return send(command);};
}
async function connect(){
 const c=new ftp.Client(30000);c.ftp.verbose=false;guardCommands(c);
 await c.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});return c;
}
async function save(name,data){await fs.writeFile(`${OUT}/${name}`,JSON.stringify(data,null,2),{mode:0o600});}
async function download(remote){
 const c=await connect(),chunks=[];try{await c.downloadTo(new Writable({write(b,_,done){chunks.push(Buffer.from(b));done();}}),remote);return Buffer.concat(chunks);}finally{c.close();}
}
async function main(){
 if((process.env.FTP_DIR||ROOT).replace(/\/+$/,"")!==ROOT)throw Error("FTP_DIR_SCOPE_MISMATCH");
 await fs.mkdir(OUT,{recursive:true,mode:0o700});
 const started=new Date().toISOString(),queue=[ROOT];let c=await connect(),listed=0;
 try{
  await c.cd(ROOT);
  const parent=await c.list("/szakmester.hu");
  await save("domain-parent.json",parent.map(e=>({name:e.name,directory:e.isDirectory,bytes:e.size,symlink:e.isSymbolicLink})));
  while(queue.length&&listed<1200&&files.length<100000){
   const folder=queue.shift();
   try{
    if(listed&&listed%30===0){c.close();c=await connect();}
    const rows=await c.list(folder);listed++;dirs.push(folder);
    for(const e of rows){
     if([".",".."].includes(e.name)||e.name.includes("/")||e.name.includes("\0"))continue;
     const remote=folder+"/"+e.name,rel=path.posix.relative(ROOT,remote);
     if(e.isSymbolicLink){links.push({path:rel,bytes:e.size});continue;}
     if(e.isDirectory)queue.push(remote);
     else if(e.isFile)files.push({path:rel,bytes:e.size,modified:e.modifiedAt?.toISOString()||null});
    }
   }catch(e){errors.push({stage:"list",path:path.posix.relative(ROOT,folder),code:String(e.code||"FTP_LIST_ERROR")});c.close();c=await connect();}
   if(listed%40===0){await save("listing-progress.json",{started,files,directories:dirs,errors,remainingDirectories:queue.length});console.log(`Listed ${listed} directories, ${files.length} files; ${queue.length} pending`);}
  }
 }finally{c.close();}
 await save("file-metadata.json",{started,root:ROOT,files,directories:dirs,links,errors,remainingDirectories:queue});
 console.log(`Listing complete: ${files.length} files / ${dirs.length} directories`);
 const byPath=new Map(files.map(f=>[f.path,f])),text=new Map();
 const selected=[".htaccess",".user.ini","php.ini","index.php","index.html","index.static.html"];
 selected.push(...files.filter(f=>/\.(?:php|ini)$/i.test(f.path)&&/(?:config|storage|database|bootstrap|account|auth|registration|category|marketplace|premium-shop\/index|adriagroup\/index)/i.test(f.path)&&!/(?:backup|\.bak|\.stage|vendor\/|tmp\/)/i.test(f.path)).map(f=>f.path).slice(0,45));
 for(let n=0;n<selected.length&&text.size<90;n++){
  const name=selected[n],entry=byPath.get(name);if(!entry||text.has(name)||entry.bytes>4_000_000)continue;
  try{
   const b=await download(ROOT+"/"+name);
   if(b.length!==entry.bytes){errors.push({stage:"read",path:name,code:"SIZE_CHANGED_DURING_INVENTORY"});continue;}
   text.set(name,b.toString("utf8"));sources.push({path:name,bytes:b.length,sha256:sha(b)});
   const s=b.toString("utf8"),envKeys=[...s.matchAll(/(?:getenv\s*\(\s*|(?:\$_ENV|\$_SERVER)\s*\[\s*)['"]([A-Z][A-Z0-9_]+)['"]/g)].map(m=>m[1]);
   facts.push({path:name,envKeys:[...new Set(envKeys)],mysql:/mysql:|new\s+mysqli|mysqli_connect|PDO_MYSQL/i.test(s),sqlite:/sqlite:|SQLite3|PDO_SQLITE/i.test(s),fileStorage:/file_put_contents|fopen|json_decode\s*\(\s*file_get_contents|flock\s*\(/i.test(s),dynamicIncludes:/\b(?:include|require)(?:_once)?\s*\(?\s*\$/i.test(s)});
   for(const m of s.matchAll(/\b(?:include|require)(?:_once)?\s*(?:\(\s*)?(?:__DIR__\s*\.\s*)?['"]([^'"\r\n]+\.php)['"]/g)){
    const raw=m[1];if(raw.includes("://"))continue;
    for(const resolved of [path.posix.normalize(path.posix.dirname(name)+"/"+raw.replace(/^\/+/,"")),raw.replace(/^\/+/,"")]){
     if(byPath.has(resolved)){selected.push(resolved);if(!references.has(resolved))references.set(resolved,new Set());references.get(resolved).add(name);}
    }
   }
  }catch(e){errors.push({stage:"read",path:name,code:String(e.code||"FTP_READ_ERROR")});}
  if(text.size&&text.size%15===0)console.log(`Inspected ${text.size} source/config files in memory; no source bodies saved`);
 }
 // Read the currently loaded public bundle too, not a bundle chosen from local project names.
 const response=await fetch("https://www.szakmester.hu/",{redirect:"follow",signal:AbortSignal.timeout(25000)});
 const html=await response.text(),assetPaths=[...html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g)].map(m=>new URL(m[1],response.url)).filter(u=>u.hostname==="www.szakmester.hu").map(u=>decodeURIComponent(u.pathname.replace(/^\/+/,"")));
 const httpAssets=[];
 for(const name of [...new Set(assetPaths)].slice(0,16)){
  if(!byPath.has(name))continue;
  try{
   const b=await download(ROOT+"/"+name);const res=await fetch("https://www.szakmester.hu/"+name,{signal:AbortSignal.timeout(25000)});const publicBytes=Buffer.from(await res.arrayBuffer());
   httpAssets.push({path:name,status:res.status,ftpSha256:sha(b),httpSha256:sha(publicBytes),matches:sha(b)===sha(publicBytes)});
   sources.push({path:name,bytes:b.length,sha256:sha(b)});text.set(name,b.toString("utf8"));
  }catch(e){errors.push({stage:"public-asset-match",path:name,code:String(e.code||"FETCH_ERROR")});}
 }
 for(const f of files){
  const base=path.posix.basename(f.path);
  if(base.length<6)continue;
  for(const [from,s]of text){if(from!==f.path&&(s.includes(f.path)||s.includes(base))){if(!references.has(f.path))references.set(f.path,new Set());references.get(f.path).add(from);}}
 }
 const categories={};
 for(const f of files){
  const protectedData=/(?:^|\/)(?:private[^/]*|admin-data[^/]*|data[^/]*|uploads?|media)(?:\/|$)|(?:config|credentials|secrets|\.env)/i.test(f.path);
  f.category=protectedData?"védett adat / konfiguráció":/\.(?:bak|old|orig|zip|tar|gz|sql)$|(?:backup|\.stage-|\.ad-stage-)/i.test(f.path)?"archívumjelölt – megtartandó":/\.(?:png|jpe?g|webp|avif|gif|svg|mp4|woff2?|pdf)$/i.test(f.path)?"média / dokumentum":/\.(?:php|js|css|html?|ini)$|(?:^|\/)\.htaccess$/.test(f.path)?"alkalmazás / konfiguráció":"egyéb";
  f.inspected=text.has(f.path);f.referencedBy=[...(references.get(f.path)||[])];
  f.usage=f.referencedBy.length?"statikus név/útvonal-egyezés; a feloldás és futási használat nem igazolt":f.inspected?"forrásként megvizsgált; minden végrehajtási út nem igazolt":"nem igazolt; közvetlen URL / dinamikus használat lehetséges";
  f.safeToDelete="NEM IGAZOLT – megtartandó";categories[f.category]=(categories[f.category]||0)+1;
 }
 const result={started,finished:new Date().toISOString(),mode:"READ_ONLY_INVENTORY",ftpRoot:ROOT,physicalDocumentRoot:"Nem hozzáférhető; virtuális hoszt szerverkonfigurációja nem olvasható FTP-n.",homepage:{url:response.url,status:response.status,bytes:Buffer.byteLength(html)},httpAssets,files,directories:dirs,links,remainingDirectories:queue,sourceHashes:sources,storageIndicators:facts,errors,categories,ftpCommandCounts:commands,productionWrites:false,archiveCreated:false,databaseRead:false,limitations:["A teljes fájlállomány tartalmi SHA256-manifesztje nem készült: csak a megvizsgált források hash-ei szerepelnek.","Nincs adatbázis-kapcsolatpróba, sémaolvasás, dump vagy személyes adatrekord olvasása.","A hivatkozás hiánya nem bizonyítja a használatlanságot.","Nem történt belépési, regisztrációs vagy fizetési funkcióteszt.","A leltár nem atomikus pillanatkép; közben más folyamat módosíthatott fájlokat."]};
 await save("inventory.json",result);console.log(JSON.stringify({files:files.length,directories:dirs.length,inspectedSources:sources.length,assetMatches:httpAssets.filter(a=>a.matches).length,assetsCompared:httpAssets.length,categories,errors:errors.length,remaining:queue.length}));
}
if(require.main===module)main().catch(e=>{console.error("Inventory stopped:",e.code||e.name||"ERROR");process.exitCode=1;});
module.exports={download,sha,ROOT,OUT,guardCommands};
