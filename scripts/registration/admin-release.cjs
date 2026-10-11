const fs=require("node:fs/promises"),path=require("node:path"),crypto=require("node:crypto");
const {Readable}=require("node:stream");
const {connect,download}=require("../src/official-country-mirror.cjs");
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
const base="/tmp/registration-admin-baseline",root="/szakmester.hu/public_html";
(async()=>{
  const updated=["php/master-registration-core.php","admin/master-registration-controller.php","admin/master-registration-panel.php"];
  const added=["php/master-registration-admin-core.php","admin/master-registration-detail.php"];
  const files=new Map();
  for(const f of [...added,...updated]) files.set(f,await fs.readFile("artifacts/szakmester/public/"+f));
  let index=await fs.readFile(base+"/admin/index.php","utf8");
  const marker="if ($tab === 'pending' && $action === 'approve-munkas') {";
  if(index.split(marker).length!==2)throw Error("Admin route anchor not unique");
  index=index.replace(marker,`if ($tab === 'master-registration' && isset($_GET['mr-media'])) {
    if (!isAdmin() || !canDo('masters')) { http_response_code(403); exit; }
    require_once __DIR__ . '/../php/master-registration-admin-core.php';
    registrationAdminStreamMedia((string)($_GET['mr-id'] ?? ''),(string)($_GET['mr-media'] ?? ''));
}

if ($tab === 'master-registration' && isAdmin()) {
    require __DIR__ . '/master-registration-controller.php';
}

`+marker);
  files.set("admin/index.php",Buffer.from(index));
  for(const [f,b] of files){const p="/tmp/registration-admin-release/"+f;await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,b,{mode:0o600});}
  if(!process.argv.includes("--activate")){console.log("Admin release staged without live changes");return;}
  const client=await connect();
  try{
    for(const f of [...updated,"admin/index.php"])
      if(sha(await download(client,root+"/"+f))!==sha(await fs.readFile(base+"/"+f)))throw Error("Live baseline changed: "+f);
    for(const f of added) {
      const list=await client.list(root+"/"+path.posix.dirname(f));
      if(list.some(x=>x.name===path.posix.basename(f)))throw Error("New target already exists: "+f);
    }
    // Backend dependencies, protected media route, controller, then visible UI.
    for(const f of [...added,"php/master-registration-core.php","admin/index.php","admin/master-registration-controller.php","admin/master-registration-panel.php"]){
      const b=files.get(f),temp=root+"/"+f+".admin-review-"+crypto.randomBytes(6).toString("hex");
      await client.uploadFrom(Readable.from(b),temp);
      if(sha(await download(client,temp))!==sha(b))throw Error("Readback failed: "+f);
      await client.rename(temp,root+"/"+f); console.log("Verified: "+f);
    }
  }finally{client.close();}
})().catch(e=>{console.error(e.message);process.exit(1)});
