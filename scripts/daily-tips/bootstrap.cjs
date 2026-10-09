"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {connect,read,sha}=require("./remote.cjs"),{markets}=require("./markets.cjs");
const ROOT=path.resolve(__dirname,"../.."),out=process.argv.find(a=>a.startsWith("--out="))?.slice(6)||"/tmp/daily-tips-release";
const sites=[...new Map(markets.map(m=>[m.site,m])).values()];
const assets=[
  ["store.php","php/daily-tips-store.php"],["feed.php","php/daily-tips.php"],
  ["admin.php","admin/daily-tips-admin.php"],["labels.json","php/daily-tips-labels.json"]
];
const include="require __DIR__ . '/daily-tips-admin.php';";
function adminPatch(html){
  if(html.includes(include))return html;
  const expression=/(?:else)?if\s*\(\s*\$tab\s*===?\s*['"]articles['"]\s*\)\s*:/;
  const match=html.match(expression);
  if(!match)throw new Error("ARTICLES_TAB_MARKER_NOT_FOUND");
  return html.replace(expression,match[0]+"\n"+include);
}
async function bootstrap(){
  await fs.mkdir(out,{recursive:true,mode:0o700});
  const labels=JSON.parse(await fs.readFile(__dirname+"/labels.json"));
  const js=Buffer.from((await fs.readFile(__dirname+"/client.js","utf8"))
    .replace("/*__MARKETS__*/[]",JSON.stringify(markets)).replace("/*__LABELS__*/{}",JSON.stringify(labels)));
  const css=await fs.readFile(__dirname+"/client.css");
  const jsName="js/daily-tips-"+sha(js).slice(0,12)+".js",cssName="css/daily-tips-"+sha(css).slice(0,12)+".css";
  const loader=Buffer.from(`(()=>{const root=new URL("../",document.currentScript.src);const css=document.createElement("link");css.rel="stylesheet";css.href=new URL(${JSON.stringify(cssName)},root);document.head.append(css);const js=document.createElement("script");js.src=new URL(${JSON.stringify(jsName)},root);document.body.append(js)})();\n`);
  const manifest=[],domains={},keys={},client=await connect();
  const codeOnly=process.argv.includes("--code-only");
  try{
    for(const market of sites){
      const {site,domain}=market,root="/"+domain+"/public_html";
      domains[site]={domain};
      const localRoot=path.join(ROOT,"artifacts",site,"public");
      async function candidate(remote,next,localPublic=true,reviewedOld){
        const old=await read(client,root+"/"+remote);
        if(reviewedOld&&(!old||sha(old)!==sha(reviewedOld)))throw new Error("CONCURRENT_SOURCE_CHANGE");
        if(old&&sha(old)===sha(next)){
          if(localPublic){await fs.mkdir(path.dirname(path.join(localRoot,remote)),{recursive:true});await fs.writeFile(path.join(localRoot,remote),next);}
          return;
        }
        const file=path.join(out,site,remote.replaceAll("/","__"));
        await fs.mkdir(path.dirname(file),{recursive:true,mode:0o700});
        if(old)await fs.writeFile(file+".original",old,{mode:0o600});
        await fs.writeFile(file,next,{mode:0o600});
        manifest.push({site,remote,local:file,expected:old?sha(old):null,sha:sha(next)});
        if(localPublic){await fs.mkdir(path.dirname(path.join(localRoot,remote)),{recursive:true});await fs.writeFile(path.join(localRoot,remote),next);}
      }
      // This isolated directory does not modify existing admin-data or its access rules.
      const deny=Buffer.from("Deny from all\n");
      if(!codeOnly)await candidate("admin-data/daily-tips-private/.htaccess",deny,false);
      const oldKey=await read(client,root+"/admin-data/daily-tips-private/key");
      const key=oldKey?oldKey.toString().trim():crypto.randomBytes(32).toString("hex");
      if(!/^[a-f0-9]{64}$/.test(key))throw new Error("INVALID_SYNC_KEY");
      keys[domain]=key;
      if(!codeOnly)await candidate("admin-data/daily-tips-private/key",Buffer.from(key+"\n"),false);
      for(const [source,remote]of assets.filter(([s])=>!codeOnly||["store.php","feed.php"].includes(s)))await candidate(remote,await fs.readFile(__dirname+"/"+source));
      if(!codeOnly)await candidate("php/daily-tips-markets.json",Buffer.from(JSON.stringify(markets)));
      await candidate(jsName,js);await candidate(cssName,css);
      await candidate("js/daily-tips-loader.js",loader);
      const localIndex=path.join(ROOT,"artifacts",site,"index.html");
      const index=await fs.readFile(localIndex,"utf8");
      if(!index.includes('src="/js/daily-tips-loader.js"')){
        await fs.writeFile(localIndex,index.replace("</head>",'    <script defer src="/js/daily-tips-loader.js"></script>\n  </head>'));
      }
      const entries=["index.html","index.static.html",market.route.split("/")[0]+"/index.html"];
      if(site==="fachmeister")entries.push("tipps-tricks/index.html");
      if(site==="mojmajstor")entries.push("savjeti/index.html");
      for(const remote of new Set(entries)){
        const old=await read(client,root+"/"+remote);if(!old)continue;
        const source=old.toString();
        const strip=s=>s.replace(/<link rel="stylesheet" href="\/css\/daily-tips-[a-f0-9]{12}\.css" data-daily-tips-style="true">\n/g,"")
          .replace(/<script defer src="\/js\/daily-tips-[a-f0-9]{12}\.js" data-daily-tips-script="true"><\/script>\n/g,"");
        if(!source.includes("</head>"))throw new Error("HTML_ENTRY_MISSING_HEAD");
        const clean=strip(source),tags=`<link rel="stylesheet" href="/${cssName}" data-daily-tips-style="true">\n<script defer src="/${jsName}" data-daily-tips-script="true"></script>\n`;
        const next=clean.replace("</head>",tags+"</head>");
        if(strip(next)!==clean)throw new Error("NON_ADDITIVE_HTML_CHANGE");
        await candidate(remote,Buffer.from(next),false,old);
      }
      const admin=codeOnly?null:await read(client,root+"/admin/index.php");
      if(!codeOnly&&admin&&["szakmester","fachmeister","mojmajstor"].includes(site)){
        const next=adminPatch(admin.toString());
        await candidate("admin/index.php",Buffer.from(next),true,admin);
      }
      if(!codeOnly)await fs.writeFile(path.join(ROOT,"artifacts",site,"DAILY-TIPS.md"),
        `# ${domain} – napi új tippek\n\n2026-10-06-tól az első három napon napi 3, utána napi 1 új tipp minden működő országos részre külön. Automatikus publikálás jóváhagyott; az utólagos javítás a magyar főadmin Tippek & Trükkök oldalán országválasztással, a német/balkáni adminokban a saját ország cikkfülén érhető el. A román/lengyel/holland oldalon nem aktivál új teljes piacteret vagy regisztrációt.\n\nKülön, védett napi tipptár, atomikus mentés, verzióütközés-védelem, idempotens dátum/slot és országra kötött jogosultság; a régi cikkek/piszkozatok érintetlenek. Minden kép optimalizált WebP, legfeljebb 1200×800 és 200 KiB; az adminos képcsere is újratömörít.\n\nAz időzítés csak a Replit háttérfeladat közzététele után folyamatos; az FTP-kiadás önmagában nem cron. Olaszország a DNS-hiba miatt nincs a működő országok között.\n`);
      console.log("Prepared",site,"additive code and isolated protected storage");
    }
    // Keys stay in protected hosting storage and /tmp, never in the source tree.
    const hu=sites.find(m=>m.site==="szakmester");
    const remote="admin-data/daily-tips-private/links.json";
    const old=await read(client,"/"+hu.domain+"/public_html/"+remote);
    const file=out+"/owner-links";
    if(old)await fs.writeFile(file+".original",old,{mode:0o600});
    const bytes=Buffer.from(JSON.stringify(keys));await fs.writeFile(file,bytes,{mode:0o600});
    if(!codeOnly)manifest.push({site:hu.site,remote,local:file,expected:old?sha(old):null,sha:sha(bytes)});
    await fs.writeFile(out+"/manifest.json",JSON.stringify(manifest),{mode:0o600});
    await fs.writeFile(out+"/domains.json",JSON.stringify(domains),{mode:0o600});
    await fs.writeFile(out+"/refs.json",JSON.stringify({jsName,cssName}));
    console.log("Prepared",manifest.length,"guarded targets; no article records replaced");
  }finally{client.close();}
}
if(require.main===module)bootstrap().catch(e=>{console.error("Daily tips preparation failed:",/^[A-Z_]+$/.test(e.message)?e.message:"PRIVATE_BASELINE_OR_TRANSPORT_ERROR");process.exitCode=1;});
module.exports={adminPatch};
