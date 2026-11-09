"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
function once(text,from,to){
 assert.equal(text.split(from).length-1,1,"Live insertion anchor is ambiguous/missing");
 return text.replace(from,to);
}
(async()=>{
 const base="generated-artifacts/ad-revisions",root="artifacts/szakmester/public/",remote="/szakmester.hu/public_html/";
 const manifest=JSON.parse(await fs.readFile(base+"/baseline/manifest.json","utf8"));
 // The live admin contains older independent changes. Extend that exact source;
 // never replace it with the divergent workspace admin.
 let admin=await fs.readFile(base+"/baseline/admin_index.php","utf8");
 admin=once(admin,"require __DIR__.'/person-moderation-controller.php';","require __DIR__.'/person-moderation-controller.php';\nrequire __DIR__.'/ad-revisions-controller.php';");
 admin=once(admin,"$tabPerms = [","$tabPerms = [\n    'ad-changes' => 'admin_only',");
 admin=once(admin,'  <nav class="mt-1">',`  <nav class="mt-1">\n    <?php if (isAdmin()): ?><a href="?tab=ad-changes" class="<?= $tab==='ad-changes'?'active':'' ?>">Hirdetések javításai <span class="badge-cnt"><?= $adRevPendingCount===null?'–':$adRevPendingCount ?></span></a><?php endif; ?>`);
 admin=once(admin,"elseif ($tab === 'master-registration' && isAdmin()):","elseif ($tab === 'ad-changes' && isAdmin()):\n  require __DIR__.'/ad-revisions-panel.php';\nelseif ($tab === 'master-registration' && isAdmin()):");
 admin=once(admin,"        setCookieHeader(adminToken());\n        header('Location: ' . SITE_URL . '/admin/');",
 `        setCookieHeader(adminToken());\n        $reviewReturn=(($_GET['tab']??'')==='ad-changes'&&is_string($_GET['request']??null)\n            &&preg_match('/^[a-f0-9]{32}$/D',$_GET['request']))\n            ?'?tab=ad-changes&request='.rawurlencode($_GET['request']):'';\n        header('Location: ' . SITE_URL . '/admin/'.$reviewReturn);`);
 await fs.writeFile(base+"/admin-index.php",admin);
 const files=[
  "php/ad-revision-storage.php","php/ad-revision-schema.php","php/ad-revision-core.php",
  "php/ad-revision-media-core.php","php/ad-revision-media.php","php/ad-revision-notice.php","php/ad-revisions.php",
  "admin/ad-revisions-controller.php","admin/ad-revisions-panel.php",
  "css/ad-revisions.css","js/ad-revisions-owner.js","js/ad-revisions-admin.js","hirdetes-szerkesztes.php",
  "php/public-workers.php","php/public-member-registrations.php","php/account-activity-core.php",
  "admin/index.php","js/common-registration-hu.js","registration-hu.php"
 ];
 const sources=new Map();
 for(const name of files){
  const path=name==="admin/index.php"?base+"/admin-index.php":root+name;
  sources.set(name,await fs.readFile(path));
  if(name.endsWith(".php"))execFileSync("php",["-l",path],{stdio:"ignore"});
  if(name.endsWith(".js"))execFileSync("node",["--check",path],{stdio:"ignore"});
 }
 const c=await connect(),stamp=Date.now(),receipt={backup:"/szakmester.hu/private-data/ad-revision-backups/"+stamp,files:[]};
 try{
  const expected=new Map();
  for(const name of files){
   const old=await read(c,remote+name),baseline=manifest.find(r=>r.name===name);
   assert.equal(old?sha(old):null,baseline?.sha??null,"Live source changed/new file exists: "+name);
   expected.set(name,old);
  }
  await c.ensureDir(receipt.backup);
  for(const name of files){
   const bytes=sources.get(name),old=expected.get(name);
   if(old&&sha(old)===sha(bytes))continue;
   if(old){const p=receipt.backup+"/"+name.replaceAll("/","_");await c.uploadFrom(Readable.from(old),p);assert.equal(sha(await read(c,p)),sha(old));}
   const stage=remote+name+".stage-"+stamp+(name.endsWith(".js")?".js":name.endsWith(".css")?".css":".php");
   try{
    await c.uploadFrom(Readable.from(bytes),stage);assert.equal(sha(await read(c,stage)),sha(bytes));
    const current=await read(c,remote+name);assert.equal(current?sha(current):null,old?sha(old):null);
    await c.rename(stage,remote+name);assert.equal(sha(await read(c,remote+name)),sha(bytes));
    receipt.files.push({name,before:old?sha(old):null,after:sha(bytes)});
    await fs.writeFile(base+"/release.json",JSON.stringify(receipt,null,2));console.log("Verified live:",name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
 }finally{c.close();}
 // No private state, public listings, approvals, contacts or package data uploaded.
 let r=await fetch("https://www.szakmester.hu/php/ad-revisions.php?action=load&kind=job&id=22&bucket=approved");assert.equal(r.status,401);
 r=await fetch("https://www.szakmester.hu/hirdetes-szerkesztes.php?kind=job&id=22&bucket=approved",{redirect:"manual"});assert.equal(r.status,302);
 r=await fetch("https://www.szakmester.hu/admin/?tab=ad-changes&request="+"a".repeat(32));assert.equal(r.status,200);assert((await r.text()).includes('name="login_pw"'));
 for(const path of ["/php/public-workers.php","/php/hu-public-jobs.php"]){r=await fetch("https://www.szakmester.hu"+path);assert.equal(r.status,200,path);await r.json();}
 console.log("Live anonymous boundaries, login shell and public JSON verified. No data stores overwritten.");
})().catch(e=>{console.error(e.message);process.exitCode=1});
