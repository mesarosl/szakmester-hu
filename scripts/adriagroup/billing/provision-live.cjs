"use strict";
// Owner-approved additive MySQL ledger provisioning. No account conversion or SMTP.
const fs=require("node:fs/promises"),{Readable}=require("node:stream");
const crypto=require("node:crypto"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../../daily-tips/remote.cjs");
const sites=["szakmester.hu","masterbun.ro","fachmeister.eu","mojmajstor.eu","dobrymistrz.pl","werkbijons.eu"];
const out="generated-artifacts/invoice-registry";
let phase="connect";
async function main(){
 if(!process.argv.includes("--live"))throw Error("EXPLICIT_LIVE_FLAG_REQUIRED");
 const ftp=await connect(),targets=[],receipt=[];
 const token=crypto.randomBytes(32).toString("hex"),digest=crypto.createHash("sha256").update(token).digest("hex");
 const name="invoice-setup-"+crypto.randomBytes(12).toString("hex")+".php";
 const temporary="/szakmester.hu/public_html/admin/"+name;
 let temporaryUploaded=false;
 const protectedFiles=[];
 try{
  await fs.mkdir(out,{recursive:true});
  async function target(path,next,privateConfig=false){
   const before=await read(ftp,path);
   if(privateConfig&&before&&!before.equals(next))throw Error("EXISTING_PRIVATE_MAPPING_MUST_NOT_BE_OVERWRITTEN");
   if(!before?.equals(next))targets.push({path,next,before});
  }
  for(const domain of sites){
   phase="baseline:"+domain;
   const root="/"+domain+"/public_html";
   for(const p of ["index.html","index.php",".htaccess","admin/index.php","admin-data/master-packages.json","admin-data/approved-masters.json","admin-data/pending-mester.json","data/masters.json","php/master-account-service.php","php/master-onboarding.php"]){
    const path=root+"/"+p,b=await read(ftp,path);protectedFiles.push({path,hash:b?sha(b):null});
   }
   await target(root+"/services/adriagroup/billing/panel.js",await fs.readFile(__dirname+"/panel.js"));
   for(const p of ["services/adriagroup/billing/panel.php",...(domain==="szakmester.hu"?["services/adriagroup/module/ui.php"]:[])]){
    const path=root+"/"+p,b=await read(ftp,path);
    if(!b)throw Error("MISSING_LIVE_BILLING_UI");
    const text=b.toString();
    if((text.match(/billing\/panel\.js\?[^"]+/g)||[]).length!==1)throw Error("AMBIGUOUS_PANEL_SCRIPT");
    await target(path,Buffer.from(text.replace(/billing\/panel\.js\?[^"]+/g,"billing/panel.js?v=invoice-registry-20261018")));
   }
  }
  for(const file of ["registry.php","actions.php","bridge.php"])
   await target("/szakmester.hu/public_html/services/adriagroup/billing/"+file,await fs.readFile(__dirname+"/"+file));
  await target("/szakmester.hu/private-data/invoice-sql.php",await fs.readFile(__dirname+"/invoice-sql.template.php"),true);
  phase="local-lint";
  for(const t of targets){
   const file=out+"/before"+t.path;
   if(t.before){await fs.mkdir(file.slice(0,file.lastIndexOf("/")),{recursive:true});await fs.writeFile(file,t.before,{mode:0o600});}
   if(t.path.endsWith(".php")){
    const check=out+"/lint.php";await fs.writeFile(check,t.next,{mode:0o600});execFileSync("php",["-l",check],{stdio:"ignore"});await fs.unlink(check);
   }
  }
  // All comparisons precede upload; unchanged private data remain untouched.
  phase="preflight";
  for(const t of targets){const b=await read(ftp,t.path);if((b?sha(b):null)!==(t.before?sha(t.before):null))throw Error("CONCURRENT_TARGET_EDIT");}
  // Publish shared implementation first, private mapping last.
  targets.sort((a,b)=>(a.path.includes("/private-data/")?2:a.path.endsWith("actions.php")?1:0)-(b.path.includes("/private-data/")?2:b.path.endsWith("actions.php")?1:0));
  for(const t of targets){
   phase="upload:"+t.path;
   const stage=t.path.replace(/(\.[^.]+)$/,".registry-stage$1");
   try{
    await ftp.uploadFrom(Readable.from(t.next),stage);
    if(sha(await read(ftp,stage))!==sha(t.next))throw Error("STAGE_MISMATCH");
    const current=await read(ftp,t.path);if((current?sha(current):null)!==(t.before?sha(t.before):null))throw Error("CONCURRENT_TARGET_EDIT");
    await ftp.rename(stage,t.path);
    if(sha(await read(ftp,t.path))!==sha(t.next))throw Error("READBACK_MISMATCH");
    receipt.push({path:t.path,before:t.before?sha(t.before):null,after:sha(t.next)});
   }finally{await ftp.remove(stage).catch(()=>{});}
  }
  phase="installer";
  const provision=await fs.readFile(__dirname+"/provision.php","utf8");
  const guard=`<?php
ini_set('display_errors','0');
header('Content-Type: application/json');header('Cache-Control: no-store');header('X-Robots-Tag: noindex,nofollow');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'||($_SERVER['HTTP_HOST']??'')!=='www.szakmester.hu'||!hash_equals('${digest}',hash('sha256',$_SERVER['HTTP_X_SETUP']??''))){http_response_code(404);echo '{"ok":false}';exit;}
try {
${provision.replace(/^<\?php\s*declare\(strict_types=1\);/,"")}
echo json_encode(adr_provision_invoice_registry(dirname(__DIR__)),JSON_THROW_ON_ERROR);
} catch(Throwable $e) {http_response_code(500);echo json_encode(['ok'=>false,'error'=>'LEDGER_PROVISIONING_FAILED','driver_code'=>$e instanceof PDOException?(int)($e->errorInfo[1]??0):0]);}
`;
  const check=out+"/installer-lint.php";await fs.writeFile(check,guard,{mode:0o600});
  execFileSync("php",["-l",check],{stdio:"ignore"});await fs.unlink(check);
  await ftp.uploadFrom(Readable.from(guard),temporary);temporaryUploaded=true;
  const url="https://www.szakmester.hu/admin/"+name;
  if((await fetch(url,{signal:AbortSignal.timeout(20000)})).status!==404)throw Error("INSTALLER_GUARD_FAILED");
  phase="provision";
  const r=await fetch(url,{method:"POST",headers:{"X-Setup":token},signal:AbortSignal.timeout(45000)});
  const result=await r.json();if(!r.ok||!result.ok)throw Error("REMOTE_PROVISIONING_FAILED_"+Number(result.driver_code||0));
  for(const p of protectedFiles){const b=await read(ftp,p.path);if((b?sha(b):null)!==p.hash)throw Error("PROTECTED_FILE_CHANGED");}
  await fs.writeFile(out+"/receipt.json",JSON.stringify({at:new Date().toISOString(),files:receipt,result,protectedFilesVerified:protectedFiles.length},null,2));
  console.log(JSON.stringify({files:receipt.length,...result,protectedFilesVerified:protectedFiles.length}));
 }finally{
  if(temporaryUploaded){await ftp.remove(temporary);console.log("Temporary installer removed.");}
  ftp.close();
 }
}
main().catch(e=>{console.error(JSON.stringify({error:"Ledger provisioning failed; private contents withheld",phase,type:e.name,code:/^[A-Z_0-9]+$/.test(e.message)?e.message:String(e.code||"RELEASE_ERROR")}));process.exitCode=1;});
