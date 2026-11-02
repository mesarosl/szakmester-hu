"use strict";
const fs=require("node:fs/promises"),{randomBytes,createHash}=require("node:crypto"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read}=require("../daily-tips/remote.cjs");
async function main(){
 const base="generated-artifacts/hu-owner-audit/private";await fs.mkdir(base,{recursive:true,mode:0o700});
 const token=randomBytes(32).toString("hex"),hash=createHash("sha256").update(token).digest("hex"),name="php/owner-inspect-"+randomBytes(12).toString("hex")+".php";
 const php=`<?php
declare(strict_types=1);
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex');
if($_SERVER['REQUEST_METHOD']!=='POST'||!hash_equals('${hash}',hash('sha256',$_SERVER['HTTP_X_OWNER_AUDIT']??''))){http_response_code(404);exit;}
require_once __DIR__.'/worker-account-core.php';
$result=workerAccountWithStore(static function(array &$state):array{
 $rows=[];
 foreach($state['accounts'] as $row){
  if(strtolower((string)($row['email']??''))!=='info@szakmester.hu'||($row['country']??'hu')!=='hu')continue;
  $rows[]=['id'=>$row['id']??'','role'=>workerAccountRole($row),'verified'=>($row['verified']??false)===true,'username'=>$row['username']??'','hasPassword'=>!empty($row['passwordHash']),'hasLastName'=>!empty($row['lastName']),'hasEmailConsent'=>!empty($row['emailRegistrationConsentAt']),'hasUsername'=>isset($row['username']),'firstNameMatchesUsername'=>($row['firstName']??null)===($row['username']??null)];
 }
 return [$rows,false];
});
header('Content-Type: application/json');echo json_encode(['ok'=>is_array($result),'accounts'=>$result[0]??[]]);`;
 execFileSync("php",["-l"],{input:php,stdio:["pipe","pipe","pipe"]});
 const c=await connect(),remote="/szakmester.hu/public_html/"+name;
 try{
  await c.uploadFrom(Readable.from(php),remote);
  if(!(await read(c,remote))?.equals(Buffer.from(php)))throw Error("Read-only inspector readback failed");
  if((await fetch("https://www.szakmester.hu/"+name)).status!==404)throw Error("Inspector access guard failed");
  const r=await fetch("https://www.szakmester.hu/"+name,{method:"POST",headers:{"X-Owner-Audit":token},signal:AbortSignal.timeout(25000)}),data=await r.json();
  if(!r.ok||data.ok!==true)throw Error("Owner account inspection failed");
  await fs.writeFile(base+"/existing-accounts.json",JSON.stringify(data.accounts),{mode:0o600});
  console.log(JSON.stringify({existingAuthorizedAccounts:data.accounts.map(({id,username,...safe})=>safe),mutations:0}));
 }finally{await c.remove(remote,true);c.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
