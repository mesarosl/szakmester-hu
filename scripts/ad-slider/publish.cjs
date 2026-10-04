/* Narrow, hash-guarded FTPS release. Never writes live content stores or rebuilds live application bundles. */
const fs = require("node:fs/promises"), path = require("node:path"), os = require("node:os");
const crypto = require("node:crypto"), {Readable} = require("node:stream"), ftp = require("../node_modules/basic-ftp");
const digest = bytes => crypto.createHash("sha256").update(bytes).digest("hex");
const sites = [
  ["szakmester","szakmester.hu","hu"],["fachmeister","fachmeister.eu",""],
  ["mojmajstor","mojmajstor.eu",""],["werkbijons","werkbijons.eu","nl"],
  ["masterbun","masterbun.ro","ro"],["dobrymistrz","dobrymistrz.pl","pl"],
];
const root = path.resolve(__dirname,"../..");
async function connect() {
  const client = new ftp.Client(45000);
  await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
  return client;
}
async function exists(client,remote) {
  try { return (await client.list(path.posix.dirname(remote))).some(e=>e.name===path.posix.basename(remote)); }
  catch (e) { if (e.code === 550) return false; throw e; }
}
async function download(client,remote,dest) {
  await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700});
  await client.downloadTo(dest,remote);
  return fs.readFile(dest);
}
function injectHtml(html,site,domain,market) {
  html = html.replaceAll("network-ad-slider.js?v=2","network-ad-slider.js?v=3");
  html = html.replaceAll("ad-slider-trial.js?v=network-1","ad-slider-trial.js?v=network-2");
  html = html.replaceAll("ad-slider-trial.css?v=network-1","ad-slider-trial.css?v=network-2");
  html = html.replaceAll("network-ad-slider.js?v=1","network-ad-slider.js?v=3");
  if (html.includes("network-ad-slider.js")) return html;
  const api = ["szakmester","fachmeister","mojmajstor"].includes(site) ? "/php/ad-slider.php" : "https://www.szakmester.hu/php/ad-slider.php";
  const common = '<link rel="stylesheet" href="/css/ad-slider-trial.css?v=network-2">';
  const text = '<script defer src="/js/banner-studio-text.js?v=1"></script>';
  const scripts = '<script defer src="/js/ad-slider-trial.js?v=network-2"></script>' +
    (site==="szakmester"?'<script defer src="/js/banner-studio-live.js?v=network-1"></script>':'')+
    `<script defer data-site="${domain}"${market?` data-market="${market}"`:''} data-api="${api}" src="/js/network-ad-slider.js?v=3"></script>`;
  if (!html.includes("</head>") || !html.includes("</body>")) throw Error("Reviewed HTML closing tags missing: "+domain);
  return html.replace("</head>",(site==="szakmester"?'<link rel="stylesheet" href="/css/banner-studio.css?v=1">':'')+common+"</head>")
    .replace("</body>",(site==="szakmester"?text:'')+scripts+"</body>");
}
function controller(source) {
  source = source.replaceAll("network-ad-slider.js?v=2","network-ad-slider.js?v=3");
  source = source.replaceAll("ad-slider-trial.js?v=network-1","ad-slider-trial.js?v=network-2");
  source = source.replaceAll("network-ad-slider.js?v=1","network-ad-slider.js?v=3");
  source = source.replaceAll("ad-slider-trial.css?v=thin-3","ad-slider-trial.css?v=network-2")
    .replaceAll("ad-slider-trial.css?v=network-1","ad-slider-trial.css?v=network-2")
    .replaceAll("ad-slider-trial.js?v=autoplay-1","ad-slider-trial.js?v=network-2")
    .replaceAll("banner-studio-live.js?v=trial-1","banner-studio-live.js?v=network-1");
  source = source.replace(/^(\$html = str_replace\('<\/head>',.*ad-slider-trial\.css.*)$/m,
    "if (!str_contains($html, 'ad-slider-trial.css')) $1");
  source = source.replace(/^(\$html = str_replace\('<\/body>',.*banner-studio-live\.js.*)$/m,
    "if (!str_contains($html, 'banner-studio-live.js')) $1");
  if (!source.includes("network-ad-slider.js")) {
    if (!source.includes("echo $html;")) throw Error("Szakmester controller render point missing");
    source = source.replace("echo $html;","if (!str_contains($html, 'network-ad-slider.js')) $html = str_replace('</body>', '<script defer data-site=\"szakmester.hu\" data-api=\"/php/ad-slider.php\" src=\"/js/network-ad-slider.js?v=3\"></script></body>', $html);\necho $html;");
  }
  return source;
}
function admin(source) {
  if (!source.includes("session_start(")) {
    if (!/^<\?php\r?\n/.test(source)) throw Error("Reviewed admin PHP opening tag missing");
    source = source.replace(/^<\?php\r?\n/, "<?php\n// Start the new editor's CSRF session before any existing HTML output.\nif (($_GET['tab'] ?? '') === 'banners' && session_status() !== PHP_SESSION_ACTIVE) {\n    session_set_cookie_params(['path'=>'/admin/','secure'=>!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off','httponly'=>true,'samesite'=>'Lax']);\n    if (!session_start()) { http_response_code(503); exit('Admin security session is unavailable.'); }\n}\n");
  }
  if (source.includes("require __DIR__ . '/ad-slider-admin.php';")) return source;
  const marker = "elseif ($tab === 'banners'):";
  if (source.split(marker).length !== 2) throw Error("Exactly one protected banners tab required");
  return source.replace(marker,marker+"\n  require __DIR__ . '/ad-slider-admin.php';");
}
function permitted(remote) {
  const local = remote.replace(/^\/[^/]+\/public_html\//,"");
  return ["index.php","admin/index.php","php/ad-slider.php","php/ad-surface.php","admin/ad-slider-admin.php","admin/ad-surface-admin.php",
    "js/ad-slider-trial.js","js/network-ad-slider.js","js/package-panels.js","js/paid-ads.js","js/banner-studio-live.js","js/ad-slider-editor.js","css/ad-slider-trial.css","css/ad-slider-editor.css",
    "js/admin-network.js","css/admin-network.css",
    "js/community-forms.js","css/community-forms.css","css/paid-ads-motion.css","js/package-modern.js","css/package-modern.css","php/community-store.php","php/community-suggestions.php",
    "admin/community-admin.php","images/community-recommend.jpg","images/community-category.jpg",
    "images/paid-launch/werk-carpenter.jpg","images/paid-launch/moj-painter.jpg","images/paid-launch/master-electrician.jpg"].includes(local)
    || /^admin\/(?:at|de|si|hr|ba|me|rs|mk)\/index\.php$/.test(local)
    || /^js\/admin-i18n\/(?:hu|de|sl|hr|bs|sr-Latn|sr-Cyrl|sr-Latn-ME|mk|mk-Latn|nl|ro|pl|it)\.json$/.test(local)
    || local==="index.html" || /^[a-z0-9-]+(?:\/[a-z0-9-]+){0,2}\/index\.html$/.test(local);
}
async function prepare() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(),"network-ad-release-"));
  await fs.chmod(dir,0o700);
  const manifest = {files:[],protected:[],blocked:["mastrolavoro.it: no domain folder in the connected Loopia FTP account"]};
  const client = await connect();
  try {
    for (const [site,domain,market] of sites) {
      console.log("Preparing fresh live baseline: "+domain);
      const remoteRoot = "/"+domain+"/public_html/";
      const add = async (rel,bytes) => {
        const remote = remoteRoot+rel;
        if (!permitted(remote)) throw Error("Release target is not allowed");
        const backup = path.join(dir,"original",domain,rel);
        const old = await exists(client,remote) ? await download(client,remote,backup) : null;
        if (old && digest(old)===digest(bytes)) return;
        const payload = path.join(dir,"payload",domain,rel);
        await fs.mkdir(path.dirname(payload),{recursive:true,mode:0o700});
        await fs.writeFile(payload,bytes,{mode:0o600});
        manifest.files.push({remote,payload,sha256:digest(bytes),expected:old?digest(old):null,backup:old?backup:null});
      };
      for (const [src,rel] of [
        ["artifacts/szakmester/public/js/ad-slider-trial.js","js/ad-slider-trial.js"],
        ["artifacts/szakmester/public/css/ad-slider-trial.css","css/ad-slider-trial.css"],
        ["scripts/ad-slider/network-ad-slider.js","js/network-ad-slider.js"],
        ["scripts/ad-slider/ad-slider.php","php/ad-slider.php"],
        ["scripts/ad-slider/ad-slider-admin.php","admin/ad-slider-admin.php"],
        ["scripts/ad-slider/ad-slider-editor.js","js/ad-slider-editor.js"],
        ["scripts/ad-slider/ad-slider-editor.css","css/ad-slider-editor.css"],
      ]) await add(rel,await fs.readFile(path.join(root,src)));
      if (site==="szakmester") {
        const original = await download(client,remoteRoot+"index.php",path.join(dir,"review",domain,"controller.php"));
        await add("index.php",Buffer.from(controller(original.toString())));
      }
      if (await exists(client,remoteRoot+"admin/index.php")) {
        const original = await download(client,remoteRoot+"admin/index.php",path.join(dir,"review",domain,"admin.php"));
        await add("admin/index.php",Buffer.from(admin(original.toString())));
      }
      const index = await download(client,remoteRoot+"index.html",path.join(dir,"review",domain,"index.html"));
      await add("index.html",Buffer.from(injectHtml(index.toString(),site,domain,market)));
      if (site==="werkbijons") {
        const walk = async (relative,depth) => {
          if (depth>3) return;
          for (const entry of await client.list(remoteRoot+relative)) {
            if (entry.isFile && entry.name==="index.html" && relative) {
              const rel = relative+"index.html";
              const bytes = await download(client,remoteRoot+rel,path.join(dir,"review",domain,rel));
              await add(rel,Buffer.from(injectHtml(bytes.toString(),site,domain,market)));
            } else if (entry.isDirectory && /^[a-z0-9-]+$/.test(entry.name) && !/^(assets|images|flags|data|css|js|php|admin)/.test(entry.name)) await walk(relative+entry.name+"/",depth+1);
          }
        };
        await walk("",0);
      }
      for (const d of await client.list(remoteRoot)) {
        if (!d.isDirectory || !/^admin-data(?:-[a-z]{2})?$/.test(d.name)) continue;
        for (const entry of await client.list(remoteRoot+d.name)) {
          if (!entry.isFile || !/^(banners|ad-slider(?:-[a-z]+)?)\.json$/.test(entry.name)) continue;
          const remote = remoteRoot+d.name+"/"+entry.name;
          const bytes = await download(client,remote,path.join(dir,"protected",domain,d.name,entry.name));
          manifest.protected.push({remote,sha256:digest(bytes)});
        }
      }
    }
  } finally { client.close(); }
  const file = path.join(dir,"manifest.json");
  const raw = Buffer.from(JSON.stringify(manifest,null,2));
  await fs.writeFile(file,raw,{mode:0o600});
  console.log(JSON.stringify({manifest:file,sha256:digest(raw),targets:manifest.files.length,protectedStores:manifest.protected.length,sites:sites.map(x=>x[1]),blocked:manifest.blocked},null,2));
}
async function prepareSessions() {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),"network-ad-release-"));
  await fs.chmod(dir,0o700);
  const manifest={files:[],protected:[],blocked:[]},client=await connect();
  try {
    for(const domain of ["szakmester.hu","mojmajstor.eu"]) {
      const remote="/"+domain+"/public_html/admin/index.php",backup=path.join(dir,"original",domain,"admin/index.php");
      const original=await download(client,remote,backup),bytes=Buffer.from(admin(original.toString()));
      if(digest(original)===digest(bytes))continue;
      const payload=path.join(dir,"payload",domain,"admin/index.php");
      await fs.mkdir(path.dirname(payload),{recursive:true,mode:0o700});
      await fs.writeFile(payload,bytes,{mode:0o600});
      manifest.files.push({remote,backup,payload,expected:digest(original),sha256:digest(bytes)});
    }
  } finally { client.close(); }
  const file=path.join(dir,"manifest.json"),raw=Buffer.from(JSON.stringify(manifest,null,2));
  await fs.writeFile(file,raw,{mode:0o600});
  console.log(JSON.stringify({manifest:file,sha256:digest(raw),targets:manifest.files.length}));
}
async function prepareSlogans() {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),"network-ad-release-"));
  await fs.chmod(dir,0o700);
  const manifest={files:[],protected:[],blocked:["mastrolavoro.it: no domain folder in the connected Loopia FTP account"]};
  const client=await connect();
  try {
    for(const [site,domain,market] of sites) {
      console.log("Preparing slogan baseline: "+domain);
      const remoteRoot="/"+domain+"/public_html/";
      const add=async(rel,transform)=>{
        const remote=remoteRoot+rel,backup=path.join(dir,"original",domain,rel);
        if(!permitted(remote))throw Error("Invalid slogan target");
        const original=await download(client,remote,backup),bytes=await transform(original);
        if(digest(original)===digest(bytes))return;
        const payload=path.join(dir,"payload",domain,rel);
        await fs.mkdir(path.dirname(payload),{recursive:true,mode:0o700});
        await fs.writeFile(payload,bytes,{mode:0o600});
        manifest.files.push({remote,backup,payload,expected:digest(original),sha256:digest(bytes)});
      };
      await add("js/network-ad-slider.js",()=>fs.readFile(path.join(root,"scripts/ad-slider/network-ad-slider.js")));
      const entry=bytes=>Buffer.from(injectHtml(bytes.toString(),site,domain,market));
      await add("index.html",entry);
      if(site==="szakmester")await add("index.php",bytes=>Buffer.from(controller(bytes.toString())));
      if(site==="werkbijons") {
        const walk=async(relative,depth)=>{
          if(depth>3)return;
          for(const entry of await client.list(remoteRoot+relative)) {
            if(entry.isFile&&entry.name==="index.html"&&relative)await add(relative+"index.html",bytes=>Buffer.from(injectHtml(bytes.toString(),site,domain,market)));
            else if(entry.isDirectory&&/^[a-z0-9-]+$/.test(entry.name)&&!/^(assets|images|flags|data|css|js|php|admin)/.test(entry.name))await walk(relative+entry.name+"/",depth+1);
          }
        };
        await walk("",0);
      }
    }
  } finally {client.close();}
  const file=path.join(dir,"manifest.json"),raw=Buffer.from(JSON.stringify(manifest,null,2));
  await fs.writeFile(file,raw,{mode:0o600});
  console.log(JSON.stringify({manifest:file,sha256:digest(raw),targets:manifest.files.length}));
}
async function prepareSlotLayout() {
  const packagesOnly = process.argv[2] === "prepare-package-modal";
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "network-ad-release-"));
  await fs.chmod(dir, 0o700);
  const manifest = {files: [], protected: [], blocked: []};
  const client = await connect();
  const layout = await fs.readFile(path.join(__dirname, "slot-two-layout.css"), "utf8") + "\n" + await fs.readFile(path.join(__dirname, "workflow-layout.css"), "utf8") + "\n" + await fs.readFile(path.join(__dirname, "../home-packages/package-panels.css"), "utf8") + "\n" + await fs.readFile(path.join(__dirname, "paid-ads.css"), "utf8");
  try {
    for (const [, domain] of [...sites, ["mastrolavoro", "mastrolavoro.it", "it"]]) {
      const remoteRoot = "/" + domain + "/public_html/";
      if (!await exists(client, remoteRoot + "index.html")) {
        manifest.blocked.push(domain + ": existing hosting directory unavailable");
        continue;
      }
      const add = async (rel, transform) => {
        if (!await exists(client, remoteRoot + rel)) return;
        const remote = remoteRoot + rel, backup = path.join(dir, "original", domain, rel);
        const original = await download(client, remote, backup);
        const bytes = Buffer.from(transform(original.toString()));
        if (digest(bytes) === digest(original)) return;
        const payload = path.join(dir, "payload", domain, rel);
        await fs.mkdir(path.dirname(payload), {recursive: true, mode: 0o700});
        await fs.writeFile(payload, bytes, {mode: 0o600});
        manifest.files.push({remote, backup, payload, expected: digest(original), sha256: digest(bytes)});
      };
      await add("css/ad-slider-trial.css", text => packagesOnly
        ? text.split("/* home-package-panels:")[0].trimEnd() + "\n\n" + layout.split("/* home-package-panels:")[1].replace(/^/, "/* home-package-panels:")
        : text.split("/* slot-two-layout:")[0].trimEnd() + "\n\n" + layout);
      const bump = text => text
        .replace(/ad-slider-trial\.css(?:\?v=[a-zA-Z0-9.-]+)?/g, "ad-slider-trial.css?v=package-modal-2")
        .replace(/network-ad-slider\.js(?:\?v=[a-zA-Z0-9.-]+)?/g, "network-ad-slider.js?v=package-modern-5")
        .replace(/banner-studio-live\.js(?:\?v=[a-zA-Z0-9.-]+)?/g, match => packagesOnly ? match : "banner-studio-live.js?v=surface-1");
      const asset = async (rel, source, transform = null) => {
        const remote = remoteRoot + rel, backup = path.join(dir, "original", domain, rel);
        const original = await exists(client, remote) ? await download(client, remote, backup) : null;
        const bytes = transform ? Buffer.from(transform(original.toString())) : await fs.readFile(path.join(root, source));
        if (original && digest(bytes) === digest(original)) return;
        const payload = path.join(dir, "payload", domain, rel);
        await fs.mkdir(path.dirname(payload), {recursive:true, mode:0o700}); await fs.writeFile(payload, bytes, {mode:0o600});
        manifest.files.push({remote, backup:original ? backup : null, payload, expected:original ? digest(original) : null, sha256:digest(bytes)});
      };
      if (!packagesOnly) await asset("php/ad-surface.php", "scripts/ad-slider/ad-surface.php");
      await asset("js/package-panels.js", "scripts/home-packages/package-panels.js");
      await asset("js/network-ad-slider.js", "scripts/ad-slider/network-ad-slider.js");
      if (!packagesOnly && domain === "szakmester.hu") {
        await asset("js/banner-studio-live.js", null, text => {
          const anchor = "function recordForPosition(route, position) {";
          if (text.includes("window.NetworkSurfaceRecord")) return text;
          if (text.split(anchor).length !== 2) throw Error("Live banner-controller anchor is not unique");
          return text.replace(anchor, anchor + '\n    if (position === 2 && route === "/" && window.NetworkSurfaceRecord) return window.NetworkSurfaceRecord;');
        });
      }
      if (!packagesOnly && await exists(client, remoteRoot + "admin/ad-slider-admin.php")) {
        await asset("admin/ad-surface-admin.php", "scripts/ad-slider/ad-surface-admin.php");
        await asset("admin/ad-slider-admin.php", null, text => {
          if (text.includes("require __DIR__.'/ad-surface-admin.php';")) return text;
          const anchor = "$networkError = '';";
          if (text.split(anchor).length !== 2) throw Error("Live admin include anchor is not unique");
          return text.replace(anchor, anchor + "\nrequire __DIR__.'/ad-surface-admin.php';");
        });
      }
      await add("index.html", bump);
      await add("index.php", bump);
      if (domain === "werkbijons.eu") {
        const walk = async (relative, depth) => {
          if (depth > 3) return;
          for (const entry of await client.list(remoteRoot + relative)) {
            if (entry.isFile && entry.name === "index.html" && relative) await add(relative + "index.html", bump);
            else if (entry.isDirectory && /^[a-z0-9-]+$/.test(entry.name) && !/^(assets|images|flags|data|css|js|php|admin)/.test(entry.name)) await walk(relative + entry.name + "/", depth + 1);
          }
        };
        await walk("", 0);
      }
    }
  } finally { client.close(); }
  const file = path.join(dir, "manifest.json"), raw = Buffer.from(JSON.stringify(manifest, null, 2));
  await fs.writeFile(file, raw, {mode: 0o600});
  console.log(JSON.stringify({manifest: file, sha256: digest(raw), targets: manifest.files.length, blocked: manifest.blocked}));
}

async function preparePaidAds() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "network-ad-release-"));
  await fs.chmod(dir, 0o700);
  const manifest = {files:[],protected:[],blocked:[]}, client = await connect();
  const source = await fs.readFile(path.join(root,"artifacts/szakmester/public/js/banner-studio-live.js"),"utf8");
  const block = source.slice(source.indexOf("      if (home && position === 3 && window.NetworkPaidAds)"),source.indexOf("      const record = recordForPosition(route, position);"));
  const adminSource = await fs.readFile(path.join(root,"artifacts/szakmester/public/admin/index.php"),"utf8");
  const adminStart = "            $studioOccupants = 0;";
  const adminEnd = "            if (!in_array($studioDesign,";
  const adminBlock = adminSource.slice(adminSource.indexOf(adminStart),adminSource.indexOf(adminEnd));
  const networkSource = await fs.readFile(path.join(__dirname,"network-ad-slider.js"),"utf8");
  const bootstrap = networkSource.slice(networkSource.indexOf('  if (!document.querySelector("script[data-paid-ads]")'),networkSource.indexOf('  if (!document.querySelector("script[data-package-panels]")'));
  const paidCss = await fs.readFile(path.join(__dirname,"paid-ads.css"),"utf8");
  try {
    for (const [,domain] of [...sites,["mastrolavoro","mastrolavoro.it"]]) {
      const prefix="/"+domain+"/public_html/";
      if (!await exists(client,prefix+"index.html")) { manifest.blocked.push(domain+": existing hosting directory unavailable"); continue; }
      const add=async(rel,transform,bytes) => {
        const remote=prefix+rel, backup=path.join(dir,"original",domain,rel);
        const old=await exists(client,remote)?await download(client,remote,backup):null;
        if (transform && !old) throw Error("Required live baseline missing: "+remote);
        const next=transform?Buffer.from(transform(old.toString())):bytes;
        if(old && digest(old)===digest(next))return;
        const payload=path.join(dir,"payload",domain,rel);
        await fs.mkdir(path.dirname(payload),{recursive:true,mode:0o700}); await fs.writeFile(payload,next,{mode:0o600});
        manifest.files.push({remote,backup:old?backup:null,payload,expected:old?digest(old):null,sha256:digest(next)});
      };
      await add("js/paid-ads.js",null,await fs.readFile(path.join(__dirname,"paid-ads.js")));
      await add("js/network-ad-slider.js",text => {
        if(text.includes('paid-ads.js?v=1')) return text;
        const anchor="  var ownScript = document.currentScript;";
        if(text.split(anchor).length!==2)throw Error("Nonunique network bootstrap anchor");
        return text.replace(anchor,anchor+"\n"+bootstrap);
      });
      await add("css/ad-slider-trial.css",text => text.split("/* home-paid-ads:")[0].trimEnd()+"\n\n"+paidCss);
      if(domain==="szakmester.hu") {
        await add("js/banner-studio-live.js",text => {
          if(text.includes("window.NetworkPaidAds.build"))return text;
          const anchor="      const record = recordForPosition(route, position);";
          if(text.split(anchor).length!==2 || text.split("  function onNavigation() {").length!==2)throw Error("Nonunique banner renderer anchor");
          return text.replace(anchor,block+anchor).replace("  function onNavigation() {",'  window.addEventListener("paid-ads-ready", schedule);\n\n  function onNavigation() {');
        });
        await add("admin/index.php",text => {
          if(text.includes("$studioCapacity ="))return text;
          const start=text.indexOf("            foreach ($banners as $existingBanner) {",text.indexOf("if ($slot === 'studio')"));
          const end=text.indexOf(adminEnd,start);
          if(start<0||end<start || !text.slice(start,end).includes("Ezen az oldalon ez a számozott bannerhely már foglalt."))throw Error("Live admin capacity baseline changed");
          return (text.slice(0,start)+adminBlock+text.slice(end)).replace("3=>'03 · Záróhely'","3=>'03 · Fizetett hirdetések · 3 cég'");
        });
      }
      const bump=text=>text.replace(/(ad-slider-trial\.css|network-ad-slider\.js|banner-studio-live\.js)(?:\?v=[a-zA-Z0-9.-]+)?/g,"$1?v=paid-ads-1");
      for(const rel of ["index.html","index.php"]) if(await exists(client,prefix+rel))await add(rel,bump);
      if(domain==="werkbijons.eu") {
        const walk=async(relative,depth)=>{if(depth>3)return;for(const entry of await client.list(prefix+relative)) {
          if(entry.isFile&&entry.name==="index.html"&&relative)await add(relative+"index.html",bump);
          else if(entry.isDirectory&&/^[a-z0-9-]+$/.test(entry.name)&&!/^(assets|images|flags|data|css|js|php|admin)/.test(entry.name))await walk(relative+entry.name+"/",depth+1);
        }}; await walk("",0);
      }
    }
  } finally { client.close(); }
  const file=path.join(dir,"manifest.json"),raw=Buffer.from(JSON.stringify(manifest,null,2));
  await fs.writeFile(file,raw,{mode:0o600});
  console.log(JSON.stringify({manifest:file,sha256:digest(raw),targets:manifest.files.length,blocked:manifest.blocked}));
}

async function prepareEditorCss() {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),"network-ad-release-"));
  await fs.chmod(dir,0o700);
  const manifest={files:[],protected:[],blocked:[]},client=await connect();
  try {
    for(const [,domain] of sites) {
      for(const [src,rel] of [["scripts/ad-slider/ad-slider-editor.css","css/ad-slider-editor.css"],["scripts/ad-slider/ad-slider-admin.php","admin/ad-slider-admin.php"]]) {
        const remote="/"+domain+"/public_html/"+rel,backup=path.join(dir,"original",domain,rel);
        const original=await download(client,remote,backup),bytes=await fs.readFile(path.join(root,src));
        if(digest(original)===digest(bytes))continue;
        const payload=path.join(dir,"payload",domain,rel);
        await fs.mkdir(path.dirname(payload),{recursive:true,mode:0o700});
        await fs.writeFile(payload,bytes,{mode:0o600});
        manifest.files.push({remote,backup,payload,expected:digest(original),sha256:digest(bytes)});
      }
    }
  } finally { client.close(); }
  const file=path.join(dir,"manifest.json"),raw=Buffer.from(JSON.stringify(manifest,null,2));
  await fs.writeFile(file,raw,{mode:0o600});
  console.log(JSON.stringify({manifest:file,sha256:digest(raw),targets:manifest.files.length}));
}
async function prepareAdminShell() {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),"network-ad-release-"));await fs.chmod(dir,0o700);
  const manifest={files:[],protected:[],blocked:["NL/RO/PL: full admin entry and authentication still need implementation","IT: hosting folder unavailable"]};
  const client=await connect(),{inject}=require("../admin-parity/install.cjs");
  try {
    for(const [domain,country,languages] of [
      ["szakmester.hu","hu",["hu"]],
      ["fachmeister.eu","de",["de"]],
      ["mojmajstor.eu","si",["sl","hr","bs","sr-Latn","sr-Cyrl","sr-Latn-ME","mk-Latn"]]
    ]) {
      const add=async(rel,bytes)=>{
        const remote="/"+domain+"/public_html/"+rel;if(!permitted(remote))throw Error("Invalid admin shell target");
        const backup=path.join(dir,"original",domain,rel);
        const original=await exists(client,remote)?await download(client,remote,backup):null;
        if(original&&digest(original)===digest(bytes))return;
        const payload=path.join(dir,"payload",domain,rel);await fs.mkdir(path.dirname(payload),{recursive:true,mode:0o700});await fs.writeFile(payload,bytes,{mode:0o600});
        manifest.files.push({remote,backup:original?backup:null,payload,expected:original?digest(original):null,sha256:digest(bytes)});
      };
      for(const [src,rel] of [["admin-network.js","js/admin-network.js"],["admin-network.css","css/admin-network.css"]])await add(rel,await fs.readFile(path.join(root,"scripts/admin-parity",src)));
      for(const lang of languages)await add("js/admin-i18n/"+lang+".json",await fs.readFile(path.join(root,"scripts/admin-parity/locales",lang+".json")));
      const remote="/"+domain+"/public_html/admin/index.php",backup=path.join(dir,"review",domain,"index.php");
      const original=await download(client,remote,backup);
      await add("admin/index.php",inject(original,country));
    }
  }finally{client.close();}
  const file=path.join(dir,"manifest.json"),raw=Buffer.from(JSON.stringify(manifest,null,2));await fs.writeFile(file,raw,{mode:0o600});
  console.log(JSON.stringify({manifest:file,sha256:digest(raw),targets:manifest.files.length}));
}
async function publish(file,approved) {
  if (!/^\/tmp\/network-ad-release-[\w-]+\/manifest\.json$/.test(file)) throw Error("Private reviewed manifest required");
  const raw = await fs.readFile(file);
  if (approved !== digest(raw)) throw Error("Reviewed release digest required");
  const manifest = JSON.parse(raw), dir = path.dirname(file), suffix = crypto.randomBytes(12).toString("hex");
  if (!Array.isArray(manifest.files) || !Array.isArray(manifest.protected)) throw Error("Incomplete release manifest");
  const client = await connect(), stages=[], activated=[];
  const listings = new Map();
  const present = async remote => {
    const d = path.posix.dirname(remote);
    if (!listings.has(d)) {
      try { listings.set(d,new Set((await client.list(d)).map(e=>e.name))); }
      catch (e) { if (e.code===550) listings.set(d,new Set()); else throw e; }
    }
    return listings.get(d).has(path.posix.basename(remote));
  };
  const mark = (remote,value) => {
    const d=path.posix.dirname(remote);
    if (!listings.has(d)) listings.set(d,new Set());
    if (value) listings.get(d).add(path.posix.basename(remote)); else listings.get(d).delete(path.posix.basename(remote));
  };
  const hashRemote = async remote => await present(remote) ? digest(await download(client,remote,path.join(dir,"readback",digest(Buffer.from(remote))))) : null;
  try {
    console.log("Checking "+manifest.files.length+" release preconditions.");
    for (const item of manifest.files) {
      if (!permitted(item.remote) || digest(await fs.readFile(item.payload))!==item.sha256 || await hashRemote(item.remote)!==item.expected) throw Error("Release precondition changed: "+item.remote);
    }
    for (const item of manifest.files) {
      if (!listings.get(path.posix.dirname(item.remote))?.size) await client.ensureDir(path.posix.dirname(item.remote));
      /* PHP stages must keep their PHP extension: never expose PHP source as a downloadable .tmp file. */
      item.stage = item.remote+".ad-stage-"+suffix+(item.remote.endsWith(".php")?".php":"");
      stages.push(item.stage);
      await client.uploadFrom(item.payload,item.stage);
      mark(item.stage,true);
      if (await hashRemote(item.stage)!==item.sha256) throw Error("Staged readback mismatch");
      console.log("Staged and verified "+item.remote);
    }
    const ordered = [...manifest.files].sort((a,b)=>{
      const rank=x=>/\/admin\/index\.php$/.test(x.remote)?3:/\/index\.php$/.test(x.remote)?4:/\/index\.html$/.test(x.remote)?2:1;
      return rank(a)-rank(b);
    });
    for (const item of ordered) {
      if (await hashRemote(item.remote)!==item.expected) throw Error("Concurrent release detected: "+item.remote);
      await client.rename(item.stage,item.remote);
      mark(item.stage,false); mark(item.remote,true);
      activated.push(item);
      if (await hashRemote(item.remote)!==item.sha256) throw Error("Activated readback mismatch");
      console.log("Activated and verified "+item.remote);
    }
    for (const store of manifest.protected) {
      const current = await hashRemote(store.remote);
      if (current!==store.sha256) console.log("Owner data changed independently during release; never modified by this publisher: "+store.remote);
    }
    await fs.writeFile(path.join(dir,"receipt.json"),JSON.stringify({activated:activated.map(x=>({remote:x.remote,sha256:x.sha256})),publishedAt:new Date().toISOString(),protectedStores:manifest.protected.length,blocked:manifest.blocked},null,2));
    console.log("Verified "+activated.length+" activated code files on "+new Set(activated.map(x=>x.remote.split("/")[1])).size+" domains; no admin/editor data store was uploaded.");
  } catch (e) {
    for (const item of activated.reverse()) {
      if (await hashRemote(item.remote)!==item.sha256) throw Error("Concurrent code change prevents safe recovery: "+item.remote);
      if (item.backup) {
        const restore=item.remote+".restore-"+suffix+(item.remote.endsWith(".php")?".php":"");
        stages.push(restore);
        await client.uploadFrom(item.backup,restore);
        mark(restore,true);
        if (await hashRemote(restore)!==item.expected) throw Error("Recovery readback mismatch");
        await client.rename(restore,item.remote);
        mark(restore,false); mark(item.remote,true);
      } else { await client.remove(item.remote); mark(item.remote,false); }
    }
    throw e;
  } finally {
    try { for (const stage of stages) if (await present(stage)) { await client.remove(stage); mark(stage,false); } }
    finally { client.close(); }
  }
}
async function prepareModernPackages() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(),"network-ad-release-packages-"));
  const manifest = {files:[],protected:[],blocked:[]}, client = await connect();
  try {
    for (const [,domain] of [...sites,["mastrolavoro","mastrolavoro.it"]]) {
      const prefix = "/"+domain+"/public_html/";
      if (!await exists(client,prefix+"index.html")) { manifest.blocked.push(domain+": existing hosting directory unavailable"); continue; }
      const add = async (rel,transform,source) => {
        const remote=prefix+rel,backup=path.join(dir,"original",domain,rel);
        if (!permitted(remote)) throw Error("Release target is not allowed");
        const original=await exists(client,remote)?await download(client,remote,backup):null;
        if (transform&&!original) throw Error("Required live baseline missing: "+remote);
        const next=transform?Buffer.from(transform(original.toString())):await fs.readFile(path.join(root,source));
        if(original&&digest(original)===digest(next)) return;
        const payload=path.join(dir,"payload",domain,rel);
        await fs.mkdir(path.dirname(payload),{recursive:true,mode:0o700});await fs.writeFile(payload,next,{mode:0o600});
        manifest.files.push({remote,backup:original?backup:null,payload,expected:original?digest(original):null,sha256:digest(next)});
      };
      await add("js/package-panels.js",null,"scripts/home-packages/package-panels.js");
      await add("js/package-modern.js",null,"scripts/home-packages/package-modern.js");
      await add("css/package-modern.css",null,"scripts/home-packages/package-modern.css");
      await add("js/network-ad-slider.js",text=>{
        if(!text.includes("package-panels.js?v="))throw Error("Package bootstrap missing: "+domain);
        return text.replace(/package-panels\.js\?v=[a-zA-Z0-9.-]+/g,"package-panels.js?v=modern-5");
      });
      const bump=text=>text.replace(/network-ad-slider\.js(?:\?v=[a-zA-Z0-9.-]+)?/g,"network-ad-slider.js?v=package-modern-5");
      for(const rel of ["index.html","index.php"])if(await exists(client,prefix+rel))await add(rel,bump);
      if(domain==="werkbijons.eu"){
        const walk=async(relative,depth)=>{if(depth>3)return;for(const entry of await client.list(prefix+relative)){
          if(entry.isFile&&entry.name==="index.html"&&relative)await add(relative+"index.html",bump);
          else if(entry.isDirectory&&/^[a-z0-9-]+$/.test(entry.name)&&!/^(assets|images|flags|data|css|js|php|admin)/.test(entry.name))await walk(relative+entry.name+"/",depth+1);
        }};await walk("",0);
      }
    }
  } finally { client.close(); }
  const file=path.join(dir,"manifest.json"),raw=Buffer.from(JSON.stringify(manifest,null,2));await fs.writeFile(file,raw,{mode:0o600});
  console.log(JSON.stringify({manifest:file,sha256:digest(raw),targets:manifest.files.length,blocked:manifest.blocked}));
}
async function preparePaidMotion() {
  const spacingOnly=process.argv[2]==="prepare-paid-spacing";
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),"network-ad-release-motion-"));
  const manifest={files:[],protected:[],blocked:[]},client=await connect();
  try {
    for(const [,domain] of [...sites,["mastrolavoro","mastrolavoro.it"]]){
      const prefix="/"+domain+"/public_html/";
      if(!await exists(client,prefix+"index.html")){manifest.blocked.push(domain+": existing hosting directory unavailable");continue;}
      const add=async(rel,transform,bytes)=>{
        const remote=prefix+rel,backup=path.join(dir,"original",domain,rel);
        const old=await exists(client,remote)?await download(client,remote,backup):null;
        if(transform&&!old)throw Error("Required live baseline missing: "+remote);
        const next=transform?Buffer.from(transform(old.toString())):bytes;
        if(old&&digest(old)===digest(next))return;
        const payload=path.join(dir,"payload",domain,rel);
        await fs.mkdir(path.dirname(payload),{recursive:true,mode:0o700});await fs.writeFile(payload,next,{mode:0o600});
        manifest.files.push({remote,backup:old?backup:null,payload,expected:old?digest(old):null,sha256:digest(next)});
      };
      await add("css/paid-ads-motion.css",null,Buffer.concat([await fs.readFile(path.join(root,"scripts/ad-slider/paid-ads-motion.css")),Buffer.from("\n"),await fs.readFile(path.join(root,"scripts/ad-slider/advertising-geometry.css"))]));
      for(const name of spacingOnly?[]:["werk-carpenter","moj-painter","master-electrician"]){
        await add("images/paid-launch/"+name+".jpg",null,await fs.readFile(path.join(root,"attached_assets/generated_images/launch-"+name+".jpg")));
      }
      await add("js/paid-ads.js",null,await fs.readFile(path.join(root,"scripts/ad-slider/paid-ads.js")));
      await add("js/network-ad-slider.js",text=>{
        if(!text.includes('paid-ads.js?v='))throw Error("Paid ads bootstrap missing");
        return text.replace(/paid-ads\.js\?v=\d+/g,"paid-ads.js?v=5");
      });
      const bump=text=>text.replace(/network-ad-slider\.js(?:\?v=[a-zA-Z0-9.-]+)?/g,"network-ad-slider.js?v=package-modern-5");
      for(const rel of ["index.html","index.php"])if(await exists(client,prefix+rel))await add(rel,bump);
      if(domain==="werkbijons.eu"){
        const walk=async(relative,depth)=>{if(depth>3)return;for(const entry of await client.list(prefix+relative)){
          if(entry.isFile&&entry.name==="index.html"&&relative)await add(relative+"index.html",bump);
          else if(entry.isDirectory&&/^[a-z0-9-]+$/.test(entry.name)&&!/^(assets|images|flags|data|css|js|php|admin)/.test(entry.name))await walk(relative+entry.name+"/",depth+1);
        }};await walk("",0);
      }
    }
  }finally{client.close();}
  const file=path.join(dir,"manifest.json"),raw=Buffer.from(JSON.stringify(manifest,null,2));await fs.writeFile(file,raw,{mode:0o600});
  console.log(JSON.stringify({manifest:file,sha256:digest(raw),targets:manifest.files.length,blocked:manifest.blocked}));
}

async function prepareCommunity() {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),"network-ad-release-community-"));
  const manifest={createdAt:new Date().toISOString(),files:[],protected:[],blocked:[]},client=await connect();
  const source=await fs.readFile(path.join(__dirname,"network-ad-slider.js"),"utf8");
  const start=source.indexOf('  if (!document.querySelector("script[data-community-forms]")');
  const bootstrap=source.slice(start,source.indexOf('  if (!document.querySelector("script[data-paid-ads]")',start));
  if(start<0 || !bootstrap.includes("community-forms.css?v=1"))throw Error("Community bootstrap missing");
  try {
    for(const [site,domain] of [...sites,["mastrolavoro","mastrolavoro.it"]]){
      const prefix="/"+domain+"/public_html/";
      if(!await exists(client,prefix+"index.html")){manifest.blocked.push(domain+": existing hosting directory unavailable");continue;}
      const add=async(rel,transform,bytes)=>{
        const remote=prefix+rel,backup=path.join(dir,"original",domain,rel);
        const old=await exists(client,remote)?await download(client,remote,backup):null;
        if(transform&&!old)throw Error("Required live baseline missing: "+remote);
        const next=transform?Buffer.from(transform(old.toString())):bytes;
        if(old&&digest(old)===digest(next))return;
        const payload=path.join(dir,"payload",domain,rel);
        await fs.mkdir(path.dirname(payload),{recursive:true,mode:0o700});await fs.writeFile(payload,next,{mode:0o600});
        manifest.files.push({remote,backup:old?backup:null,payload,expected:old?digest(old):null,sha256:digest(next)});
      };
      for(const [remote,local] of [
        ["js/community-forms.js","scripts/home-community/community-forms.js"],["css/community-forms.css","scripts/home-community/community-forms.css"],
        ["php/community-store.php","scripts/home-community/community-store.php"],["php/community-suggestions.php","scripts/home-community/community-suggestions.php"],
        ["admin/community-admin.php","scripts/home-community/community-admin.php"],
        ["images/community-recommend.jpg","artifacts/szakmester/public/images/hero-carpenter.jpg"],
        ["images/community-category.jpg","artifacts/szakmester/public/images/hero-jobseeker.jpg"]
      ])await add(remote,null,await fs.readFile(path.join(root,local)));
      await add("js/network-ad-slider.js",text=>{
        if(text.includes("community-forms.js"))return text.replace(/community-forms\.js\?v=\d+/g,"community-forms.js?v=2");
        const anchor="  var ownScript = document.currentScript;";
        if(text.split(anchor).length!==2)throw Error("Nonunique shared-loader anchor");
        return text.replace(anchor,anchor+"\n"+bootstrap);
      });
      const adminFiles=["admin/index.php"];
      if(domain==="fachmeister.eu")for(const code of ["at","de"])adminFiles.push("admin/"+code+"/index.php");
      if(domain==="mojmajstor.eu")for(const code of ["si","hr","ba","me","rs","mk"])adminFiles.push("admin/"+code+"/index.php");
      for(const rel of adminFiles)if(await exists(client,prefix+rel))await add(rel,text=>{
        if(text.includes("community-admin.php"))return text;
        const marker="<?php if (!empty($catSuggestions)): ?>";
        if(!text.includes(marker))return text;
        if(text.split(marker).length!==2)throw Error("Nonunique moderation anchor");
        const include=rel==="admin/index.php"?"__DIR__ . '/community-admin.php'":"dirname(__DIR__) . '/community-admin.php'";
        return text.replace(marker,`<?php require ${include}; ?>\n\n${marker}`);
      });
      const bump=text=>text.replace(/network-ad-slider\.js(?:\?v=[a-zA-Z0-9.-]+)?/g,"network-ad-slider.js?v=package-modern-5");
      for(const rel of ["index.html","index.php"])if(await exists(client,prefix+rel))await add(rel,bump);
      if(domain==="werkbijons.eu"){
        const walk=async(relative,depth)=>{if(depth>3)return;for(const entry of await client.list(prefix+relative)){
          if(entry.isFile&&entry.name==="index.html"&&relative)await add(relative+"index.html",bump);
          else if(entry.isDirectory&&/^[a-z0-9-]+$/.test(entry.name)&&!/^(assets|images|flags|data|css|js|php|admin)/.test(entry.name))await walk(relative+entry.name+"/",depth+1);
        }};await walk("",0);
      }
    }
  }finally{client.close();}
  const file=path.join(dir,"manifest.json"),raw=Buffer.from(JSON.stringify(manifest,null,2));await fs.writeFile(file,raw,{mode:0o600});
  console.log(JSON.stringify({manifest:file,sha256:digest(raw),targets:manifest.files.length,blocked:manifest.blocked}));
}
(async()=>{
  if (process.argv[2]==="prepare") return prepare();
  if (process.argv[2]==="prepare-slogans") return prepareSlogans();
  if (process.argv[2]==="prepare-sessions") return prepareSessions();
  if (process.argv[2]==="prepare-editor-css") return prepareEditorCss();
  if (["prepare-slot-layout", "prepare-package-modal"].includes(process.argv[2])) return prepareSlotLayout();
  if (process.argv[2]==="prepare-admin-shell") return prepareAdminShell();
  if (process.argv[2]==="prepare-paid-ads") return preparePaidAds();
  if (process.argv[2]==="prepare-community") return prepareCommunity();
  if (process.argv[2]==="prepare-modern-packages") return prepareModernPackages();
  if (process.argv[2]==="prepare-paid-motion") return preparePaidMotion();
  if (process.argv[2]==="prepare-paid-spacing") return preparePaidMotion();
  if (process.argv[2]==="publish") return publish(process.argv[3],(process.argv[4]||"").replace(/^--approved-sha256=/,""));
  throw Error("Usage: node scripts/ad-slider/publish.cjs prepare | publish /tmp/.../manifest.json --approved-sha256=...");
})().catch(e=>{ console.error(e.message); process.exitCode=1; });