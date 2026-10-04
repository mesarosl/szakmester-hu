const fs = require("node:fs/promises"), path = require("node:path"), crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { Writable } = require("node:stream");
const ftp = require("../node_modules/basic-ftp");
const sha = value => crypto.createHash("sha256").update(value).digest("hex");
const markets = {szakmester:["szakmester.hu","hu"],fachmeister:["fachmeister.eu","de"],mojmajstor:["mojmajstor.eu","hr"],werkbijons:["werkbijons.eu","nl"],masterbun:["masterbun.ro","ro"],dobrymistrz:["dobrymistrz.pl","pl"],mastrolavoro:["mastrolavoro.it","it"]};
async function run() {
  const client = new ftp.Client(60000), receipts = [];
  const backup = await fs.mkdtemp("/tmp/master-video-release-"); await fs.chmod(backup,0o700);
  const read = async remote => {
    const chunks=[]; await client.downloadTo(new Writable({write(c,_,done){chunks.push(c);done();}}),remote);
    return Buffer.concat(chunks);
  };
  async function exists(remote) { try { await client.size(remote); return true; } catch(e) { if(e.code===550) return false; throw e; } }
  async function upload(bytes,remote) {
    if(await exists(remote) && sha(await read(remote))===sha(bytes))return;
    const local=path.join(backup,crypto.randomUUID()); await fs.writeFile(local,bytes,{mode:0o600});
    if(remote.endsWith(".php")) execFileSync("php",["-l",local],{stdio:"pipe"});
    const stage=remote+".stage-"+crypto.randomUUID(); await client.uploadFrom(local,stage);
    if(sha(await read(stage))!==sha(bytes))throw Error("Stage readback differs");
    await client.rename(stage,remote);
    if(sha(await read(remote))!==sha(bytes))throw Error("Published readback differs");
  }
  try {
    await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
    const ui=await fs.readFile(path.join(__dirname,"registration.js")),css=await fs.readFile(path.join(__dirname,"registration.css"));
    const uiName="master-video-registration-"+sha(ui).slice(0,16)+".js",cssName="master-video-registration-"+sha(css).slice(0,16)+".css";
    let bootstrap=(await fs.readFile(path.join(__dirname,"bootstrap.js"),"utf8")).replace("js/master-video-registration.js","js/"+uiName).replace("css/master-video-registration.css","css/"+cssName);
    const hash=sha(bootstrap).slice(0,16),bootstrapName="master-video-bootstrap-"+hash+".js";
    for (const [site,[domain,market]] of Object.entries(markets)) {
      const remote="/"+domain+"/public_html";
      if(!await exists(remote+"/index.html")) { receipts.push({site,installed:false,reason:"Existing live directory unavailable"}); console.log(site+": blocked by existing hosting setup; prepared locally."); continue; }
      const original=await read(remote+"/index.html"),html=original.toString("utf8");
      const module=html.match(/<script\b(?=[^>]*type=["']module["'])[^>]*src=["']([^"']+)["']/)?.[1];
      const entries=[];
      async function collect(dir) {
        for(const f of await client.list(remote+dir)) {
          if(f.isDirectory&&!["assets","data","admin-data","php","js","uploads","images","flags",".well-known","admin"].includes(f.name))await collect(dir+"/"+f.name);
          else if(f.isFile&&/\.html$/i.test(f.name)) {
            const name=dir+"/"+f.name;
            const before=name==="/index.html"?original:await read(remote+name),text=before.toString("utf8");
            if(!text.includes("</body>") || (name!=="/index.html"&&(!module||!text.includes(module))))continue;
            const clean=text.replace(/<script\b[^>]*data-master-video-bootstrap="[^"]*"[^>]*>[\s\S]*?<\/script>\n?/g,"");
            entries.push({name,before,after:Buffer.from(clean.replace("</body>",`<script defer data-master-video-bootstrap="${hash}" data-market="${market}" src="/js/${bootstrapName}"></script>\n</body>`))});
          }
        }
      }
      if(["masterbun","dobrymistrz","mastrolavoro"].includes(site)) {
        const clean=html.replace(/<script\b[^>]*data-master-video-bootstrap="[^"]*"[^>]*>[\s\S]*?<\/script>\n?/g,"");
        if(!clean.includes("</body>"))throw Error(site+": unknown HTML shell");
        entries.push({name:"/index.html",before:original,after:Buffer.from(clean.replace("</body>",`<script defer data-master-video-bootstrap="${hash}" data-market="${market}" src="/js/${bootstrapName}"></script>\n</body>`))});
      } else await collect("");
      await client.ensureDir(remote+"/js");await upload(ui,remote+"/js/"+uiName);await upload(Buffer.from(bootstrap),remote+"/js/"+bootstrapName);
      await client.ensureDir(remote+"/css");await upload(css,remote+"/css/"+cssName);
      await client.ensureDir(remote+"/php");
      for(const [file,name] of [["preferences.php","master-video-preferences.php"],["status.php","master-video-status.php"]])await upload(await fs.readFile(path.join(__dirname,file)),remote+"/php/"+name);
      // Only merge a small validated addition into the current live PHP;
      // never upload a stale handler or touch auth files/private data.
      if(await exists(remote+"/php/submit.php")) {
        const before=await read(remote+"/php/submit.php"),text=before.toString("utf8");
        let after=text;
        if(site==="szakmester"&&!text.includes("masterVideoApplyRegistration")) {
          const marker="$rawData = json_decode($raw);";
          if(text.split(marker).length===2)
            after=text.replace(marker,marker+"\nif ($type === 'register-master') {\n    require_once __DIR__ . '/master-video-preferences.php';\n    try { masterVideoApplyRegistration($data); }\n    catch (InvalidArgumentException $error) {\n        http_response_code(422);\n        echo json_encode(['error' => $error->getMessage()], JSON_UNESCAPED_UNICODE);\n        exit;\n    }\n}\n");
        } else if(["fachmeister","mojmajstor"].includes(site)&&!text.includes("master-video-preferences.php")) {
          if(!text.startsWith("<?php"))throw Error("Unknown PHP entry");
          const declaration=text.match(/declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;/)?.[0];
          after=declaration
            ?text.replace(declaration,declaration+"\nrequire_once __DIR__ . '/master-video-preferences.php';")
            :text.replace("<?php","<?php\nrequire_once __DIR__ . '/master-video-preferences.php';");
        }
        if(after!==text) {
          if(sha(await read(remote+"/php/submit.php"))!==sha(before))throw Error("Concurrent PHP update");
          await fs.writeFile(path.join(backup,site+"-submit.php"),before,{mode:0o600});
          await upload(Buffer.from(after),remote+"/php/submit.php");
        }
      }
      if(site==="szakmester" && await exists(remote+"/php/worker-account.php")) {
        const remoteFile=remote+"/php/worker-account.php",before=await read(remoteFile),text=before.toString("utf8");
        if(!text.includes("masterVideoPreference")) {
          const action="if ($action === 'register') {";
          const capture="$ip, $email, $firstName, $lastName, $phone, $county, $city, $password, $passwordHash, $token, $now, $role";
          const accountPattern=/(\$account\s*=\s*\[\s*'id'\s*=>\s*bin2hex\(random_bytes\(16\)\),\s*'role'\s*=>\s*\$role,)/;
          if(text.split(action).length!==2||text.split(capture).length!==2||!accountPattern.test(text))
            throw Error("Unknown current master-account registration layout; no auth source replaced");
          const after=text.replace(action,action+"\n    $masterVideoPreference = null;\n    if ($role === 'master') {\n        require_once __DIR__ . '/master-video-preferences.php';\n        try { $masterVideoPreference = masterVideoNormalize($request['videoPreferences'] ?? null); }\n        catch (InvalidArgumentException $error) { workerAccountJsonResponse(422, ['error' => $error->getMessage()]); }\n    }\n")
            .replace(capture,capture+", $masterVideoPreference")
            .replace(accountPattern,"$1\n            'videoPreferences' => $masterVideoPreference,");
          if(sha(await read(remoteFile))!==sha(before))throw Error("Concurrent account handler update");
          await fs.writeFile(path.join(backup,site+"-worker-account.php"),before,{mode:0o600});
          await upload(Buffer.from(after),remoteFile);
        }
      }
      for(const entry of entries) {
        if(sha(await read(remote+entry.name))!==sha(entry.before))throw Error("Concurrent HTML update");
        await fs.writeFile(path.join(backup,site+"-"+sha(entry.name).slice(0,10)+".html"),entry.before,{mode:0o600});
        await upload(entry.after,remote+entry.name);
      }
      let httpsVerified=false,reason=null;
      try {
        const live=await fetch("https://www."+domain+"/?master-video="+hash,{cache:"no-store",signal:AbortSignal.timeout(15000)});
        if(!live.ok||!(await live.text()).includes(`data-master-video-bootstrap="${hash}"`))throw Error("HTML marker not visible");
        const status=await fetch("https://www."+domain+"/php/master-video-status.php",{cache:"no-store",signal:AbortSignal.timeout(15000)});
        const data=await status.json();
        if(!status.ok||data.generationEnabled!==false||data.autoPublishEnabled!==false||data.configuredScenes!==0)throw Error("Dormant video safety gates not verified");
        httpsVerified=true;
      } catch(e) { if(!["dobrymistrz","mastrolavoro"].includes(site))throw e; reason="Existing public DNS/TLS blocker"; }
      receipts.push({site,hash,installed:true,httpsVerified,reason,shells:entries.length});
      console.log(site+": option software installed; "+entries.length+" shells; generation/publication OFF; HTTPS "+(httpsVerified?"verified":"blocked by existing DNS/TLS")+".");
    }
    await fs.writeFile(path.join(backup,"receipt.json"),JSON.stringify(receipts,null,2));
    console.log("Master video release receipt: "+path.join(backup,"receipt.json"));
  } finally {client.close();}
}
run().catch(error=>{console.error(error.message);process.exitCode=1;});