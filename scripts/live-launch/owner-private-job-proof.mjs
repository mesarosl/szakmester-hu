import fs from "node:fs/promises";
import assert from "node:assert/strict";
import {randomBytes,createHash} from "node:crypto";
import {Readable} from "node:stream";
import {createRequire} from "node:module";
import {execFileSync} from "node:child_process";
import {ownerClient} from "./owner-client.mjs";
const require=createRequire(import.meta.url),{connect,read}=require("../daily-tips/remote.cjs");
const origin="https://www.szakmester.hu",base="generated-artifacts/hu-owner-audit",client=await ownerClient("megrendelo"),ftp=await connect();
const marker="SAJAT-ELLENORZES-"+randomBytes(10).toString("hex"),token=randomBytes(32).toString("hex"),hash=createHash("sha256").update(token).digest("hex"),name="php/own-job-proof-"+randomBytes(12).toString("hex")+".php",remote="/szakmester.hu/public_html/"+name;
const accountId=client.account.id;if(!/^[a-f0-9]{32}$/.test(accountId))throw Error("Unexpected owner identity");
const php=`<?php
declare(strict_types=1);
header('Cache-Control: no-store, private');header('X-Robots-Tag: noindex');
if($_SERVER['REQUEST_METHOD']!=='POST'||!hash_equals('${hash}',hash('sha256',$_SERVER['HTTP_X_OWNER_CHECK']??''))){http_response_code(404);exit;}
$p=dirname(__DIR__).'/admin-data/pending-job.json';
if(is_link($p))throw new RuntimeException('Invalid private store');
$f=fopen($p,'c+b');if(!$f||!flock($f,LOCK_EX))throw new RuntimeException('Private store unavailable');
try{
 $rows=json_decode(stream_get_contents($f)?:'[]',true,512,JSON_THROW_ON_ERROR);
 $found=[];$keep=[];
 foreach($rows as $r){
  if(($r['ownerAccountId']??'')==='${accountId}'&&str_contains((string)($r['title']??''),'${marker}')){
   if(($r['status']??'')!=='pending'||empty($r['submissionPending'])||!empty($r['approved'])||!empty($r['contactPublicationConsent']))throw new RuntimeException('Probe must remain private');
   $found[]=$r;
   if(($_SERVER['HTTP_X_OWNER_ACTION']??'')!=='cleanup')$keep[]=$r;
  }else $keep[]=$r;
 }
 if(($_SERVER['HTTP_X_OWNER_ACTION']??'')==='cleanup'&&count($found)>0){
  rewind($f);ftruncate($f,0);$j=json_encode($keep,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
  if(fwrite($f,$j)!==strlen($j)||!fflush($f))throw new RuntimeException('Cleanup failed');
 }
 $r=$found[0]??[];
 header('Content-Type: application/json');
 echo json_encode(['ok'=>true,'found'=>count($found),'privateOnly'=>count($found)===1,'realEmailPreserved'=>($r['email']??'')==='info@szakmester.hu','realPhonePreserved'=>preg_replace('/\\\\D/','',(string)($r['phone']??''))==='36306547123','cleaned'=>($_SERVER['HTTP_X_OWNER_ACTION']??'')==='cleanup'?count($found):0]);
}finally{flock($f,LOCK_UN);fclose($f);}`;
let deployed=false,posted=false;
async function inspect(action="inspect"){
 const r=await fetch(origin+"/"+name,{method:"POST",headers:{"X-Owner-Check":token,"X-Owner-Action":action},signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error("Private job proof guard failed");return r.json();
}
try{
 const settings=JSON.parse((await read(ftp,"/szakmester.hu/public_html/admin-data/settings.json")).toString());
 assert.equal(String(settings.contact_email||"").toLowerCase(),"info@szakmester.hu","Only the owner-authorized recipient is allowed");
 execFileSync("php",["-l"],{input:php,stdio:["pipe","pipe","pipe"]});
 await ftp.uploadFrom(Readable.from(php),remote);deployed=true;
 assert.ok((await read(ftp,remote)).equals(Buffer.from(php)));
 assert.equal((await fetch(origin+"/"+name)).status,404);
 assert.equal((await inspect()).found,0);
 const before=await client.request("/php/hu-public-jobs.php");
 const categories=(await client.request("/data/categories.json")).data;
 const category=categories.find(x=>x.isActive!==false&&x.slug==="informatikus-es-webfejleszto");assert.ok(category);
 const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Vienna",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 const tomorrow=new Date(today+"T12:00:00Z");tomorrow.setUTCDate(tomorrow.getUTCDate()+1);
 const body={title:"Szakmester.hu saját ellenőrzés – "+marker,description:"Kizárólag privát, engedélyezett technikai munkafeladási ellenőrzés a szakmester.hu saját fiókjából. Nem valós szakipari megrendelés; nem publikálandó és nem továbbítandó mestereknek. "+marker,category:category.slug,subcategories:[],city:"Budapest",county:"Budapest",startDate:today,deadline:tomorrow.toISOString().slice(0,10),posterName:"szakmester.hu",phone:"+36 30 654 7123",email:"info@szakmester.hu",workConstraints:"Online technikai ellenőrzés, nem helyszíni munka. Nem nyilvános tesztbejegyzés.",images:[],consent:true};
 Object.assign(body,{priorityHours:24,startTime:"10:00",deadlineTime:"16:00",allowMessages:false,intermediaryConsent:true,publicContacts:[]});
 const result=await client.request("/php/submit.php?type=job",body);posted=true;
 if(result.status!==200)throw Error("Private submission HTTP "+result.status+": "+String(result.data.error||"Unknown validation failure"));
 assert.equal(result.data.ok,true);
 const stored=await inspect();assert.equal(stored.found,1);assert.equal(stored.privateOnly,true);assert.equal(stored.realEmailPreserved,true);assert.equal(stored.realPhonePreserved,true);
 const after=await client.request("/php/hu-public-jobs.php");
 assert.deepEqual(after.data,before.data,"The private submission must not appear publicly");
 const markersFile=base+"/private/message-markers.json",markers=JSON.parse(await fs.readFile(markersFile));markers.push({channel:"private-job-admin-notification",id:marker});await fs.writeFile(markersFile,JSON.stringify(markers),{mode:0o600});
 const cleanup=await inspect("cleanup");assert.equal(cleanup.cleaned,1);posted=false;
 const proof={at:new Date().toISOString(),submissionAccepted:true,pendingPrivateRecordVerified:true,realOwnerContactPreserved:true,publicJobsUnchanged:true,onlyOwnTemporaryRecordRemoved:true,notificationRecipientAuthorized:true,notificationDeliveryStillRequiresInboxProof:true};
 await fs.writeFile(base+"/private-job-proof.json",JSON.stringify(proof,null,2),{mode:0o600});
 console.log(JSON.stringify(proof));
}finally{
 try{if(deployed&&posted)await inspect("cleanup");}finally{if(deployed)await ftp.remove(remote,true);ftp.close();await client.logout();}
}
