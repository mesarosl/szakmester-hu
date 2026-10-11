"use strict";
const fs = require("node:fs/promises"), path = require("node:path"), crypto = require("node:crypto");
const {Readable} = require("node:stream");
const {connect, download} = require("../src/official-country-mirror.cjs");
const domains = {szakmester:"szakmester.hu",werkbijons:"werkbijons.eu",dobrymistrz:"dobrymistrz.pl",masterbun:"masterbun.ro",fachmeister:"fachmeister.eu",mojmajstor:"mojmajstor.eu"};
const sha = value => crypto.createHash("sha256").update(value).digest("hex");
async function release(site) {
  if (!domains[site] || !process.argv.includes("--live")) throw Error("Explicit authorized live target required");
  const client = await connect(), root = "/"+domains[site]+"/public_html/";
  const assets = {
    "js/platform-slogan-typography.js":"scripts/slogan-engine/platform-slogan-typography.js",
    "js/platform-slogan.js":"scripts/slogan-engine/platform-slogan.js",
    "fonts/DancingScript-Bold.ttf":"scripts/slogan-engine/fonts/DancingScript-Bold.ttf",
    "fonts/DancingScript-OFL.txt":"scripts/slogan-engine/fonts/OFL.txt"
  };
  const backup = await fs.mkdtemp("/tmp/slogan-typography-"+site+"-"); await fs.chmod(backup,0o700);
  const changes = [], guards = {}, protectedFiles = [".htaccess","index.php","admin/index.php","data/categories.json","data/masters.json","data/workers.json","admin-data/approved-masters.json"];
  async function get(file) { try{return await download(client,root+file)}catch(error){if(error.code===550)return null;throw error} }
  async function put(file,next,before) {
    if(before?.equals(next))return;
    if((await get(file))?.toString("base64")!==before?.toString("base64"))throw Error("Concurrent edit: "+file);
    if(before){const out=path.join(backup,file);await fs.mkdir(path.dirname(out),{recursive:true});await fs.writeFile(out,before)}
    await client.ensureDir(root+path.posix.dirname(file));
    const stage=root+file+".typography-stage";
    try{
      await client.uploadFrom(Readable.from(next),stage);
      if(sha(await download(client,stage))!==sha(next))throw Error("Stage mismatch");
      await client.rename(stage,root+file);
      if(sha(await get(file))!==sha(next))throw Error("Live mismatch");
      changes.push(file);
    }finally{await client.remove(stage).catch(()=>{})}
  }
  try {
    for(const file of protectedFiles){const bytes=await get(file);guards[file]=bytes?sha(bytes):null}
    for(const [dest,source]of Object.entries(assets)){
      const bytes=await fs.readFile(source);await put(dest,bytes,await get(dest));
      const out="artifacts/"+site+"/public/"+dest;await fs.mkdir(path.dirname(out),{recursive:true});await fs.writeFile(out,bytes);
    }
    const version=sha(await fs.readFile(assets["js/platform-slogan-typography.js"])).slice(0,12);
    // Existing shared shells also load the typeface on older physical pages.
    const shellBefore=await get("js/platform-shell-v1.js");
    if(shellBefore){
      const clean=shellBefore.toString().replace(/\n\/\* SLOGAN_TYPEFACE_BEGIN \*\/[\s\S]*?\/\* SLOGAN_TYPEFACE_END \*\/\n?/g,"");
      const loader='\n/* SLOGAN_TYPEFACE_BEGIN */\n(function(){var s=document.currentScript;if(!s||window.__sloganReferenceTypeface||document.querySelector("[data-slogan-typeface-loader]"))return;var n=document.createElement("script");n.dataset.sloganTypefaceLoader="";n.src=new URL("platform-slogan-typography.js?v='+version+'",s.src).href;document.head.appendChild(n)})();\n/* SLOGAN_TYPEFACE_END */\n';
      const next=Buffer.from(clean+loader);await put("js/platform-shell-v1.js",next,shellBefore);
      await fs.writeFile("artifacts/"+site+"/public/js/platform-shell-v1.js",next);
    }
    const folders=["","categorieen","kategorie","categorii"];
    // Public main-menu pages have physical app shells of their own. They do
    // not necessarily include the shared bootstrap used by the homepage.
    const privateFolders=new Set(["admin","administrator","admin-data","data","assets","services","php","images","fonts","css","js",".well-known","private","api","node_modules","uploads"]);
    for(const entry of await client.list(root)){
      if(entry.isDirectory&&!privateFolders.has(entry.name)&&!entry.name.startsWith("."))folders.push(entry.name);
    }
    const countries=site==="fachmeister"?["at","de"]:site==="mojmajstor"?["slovenija","hrvatska","bosna","srbija","crna-gora","makedonija"]:[];
    for(const country of countries){folders.push(country);for(const section of ["gewerke","kategorije","zanati","categories"])folders.push(country+"/"+section)}
    for(const folder of [...new Set(folders)]){
      const file=(folder?folder+"/":"")+"index.html",before=await get(file);if(!before)continue;
      let html=before.toString();if(!html.includes("</head>"))continue;
      html=html.replace(/\s*<script\b[^>]*data-slogan-reference-loader[^>]*>\s*<\/script>/gi,"")
        .replace(/platform-slogan\.js(?:\?[^"'<> ]*)?/g,"platform-slogan.js?v=slogan-typeface-"+version)
        .replace(/platform-shell-v1\.js(?:\?[^"'<> ]*)?/g,"platform-shell-v1.js?v=slogan-typeface-"+version);
      html=html.replace("</head>",'<script defer data-slogan-reference-loader src="/js/platform-slogan-typography.js?v='+version+'"></script>\n</head>');
      await put(file,Buffer.from(html),before);
    }
    const local="artifacts/"+site+"/index.html",before=await fs.readFile(local,"utf8");
    const html=before.replace(/\s*<script\b[^>]*data-slogan-reference-loader[^>]*>\s*<\/script>/gi,"");
    await fs.writeFile(local,html.replace("</head>",'<script defer data-slogan-reference-loader src="%BASE_URL%js/platform-slogan-typography.js?v='+version+'"></script>\n</head>'));
    for(const file of protectedFiles){const bytes=await get(file);if((bytes?sha(bytes):null)!==guards[file])throw Error("Protected file changed")}
    const response=await fetch("https://www."+domains[site]+"/fonts/DancingScript-Bold.ttf?v="+version);
    if(!response.ok||sha(Buffer.from(await response.arrayBuffer()))!==sha(await fs.readFile(assets["fonts/DancingScript-Bold.ttf"])))throw Error("HTTPS font mismatch");
    await fs.mkdir("generated-artifacts/slogan-typography",{recursive:true});
    await fs.writeFile("generated-artifacts/slogan-typography/"+site+"-receipt.json",JSON.stringify({site,version,changes,protectedUnchanged:true},null,2));
    console.log(JSON.stringify({site,changed:changes.length,protectedUnchanged:true}));
  } finally {client.close()}
}
release(process.argv[2]).catch(error=>{console.error(error.message);process.exitCode=1});
