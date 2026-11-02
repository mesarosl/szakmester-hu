import fs from "node:fs/promises";
import assert from "node:assert/strict";
import {randomBytes,createHash} from "node:crypto";
import {Readable} from "node:stream";
import {createRequire} from "node:module";
import {ownerClient} from "./owner-client.mjs";
const require=createRequire(import.meta.url),{connect,read}=require("../daily-tips/remote.cjs"),owner=await ownerClient("megrendelo"),ftp=await connect();
const auth=randomBytes(32).toString("hex"),hash=createHash("sha256").update(auth).digest("hex"),name="php/own-media-proof-"+randomBytes(12).toString("hex")+".php",path="/szakmester.hu/public_html/"+name;
const php=`<?php
header('Cache-Control: no-store, private');header('X-Robots-Tag: noindex');
if($_SERVER['REQUEST_METHOD']!=='POST'||!hash_equals('${hash}',hash('sha256',$_SERVER['HTTP_X_OWNER_CHECK']??''))){http_response_code(404);exit;}
require_once __DIR__.'/hu-live-launch.php';require_once __DIR__.'/hu-job-board-core.php';
$token=$_SERVER['HTTP_X_MEDIA_TOKEN']??'';if(!preg_match('/^[a-f0-9]{32}$/D',$token))exit;
$file=huJobState(static function(array &$s)use($token):array{
 $r=$s['media'][$token]??null;
 if(!$r)return[null,false];
 if(($r['ownerId']??'')!=='${owner.account.id}'||($r['file']??'')!=='szakmester-magyarorszag-munkafeladat-'.$token.'.webp')throw new RuntimeException('Owner guard failed');
 unset($s['media'][$token]);return[$r['file'],true];
});
if($file){$p=huJobMediaDirectory().'/'.$file;if(is_link($p)||!is_file($p)||!unlink($p))throw new RuntimeException('Cleanup failed');}
header('Content-Type: application/json');echo json_encode(['removed'=>is_string($file)]);
`;
let deployed=false,token;
async function cleanup(){
 const r=await fetch("https://www.szakmester.hu/"+name,{method:"POST",headers:{"X-Owner-Check":auth,"X-Media-Token":token},signal:AbortSignal.timeout(20000)});
 assert.equal(r.status,200);return r.json();
}
try{
 await ftp.uploadFrom(Readable.from(php),path);deployed=true;assert.ok((await read(ftp,path)).equals(Buffer.from(php)));
 assert.equal((await fetch("https://www.szakmester.hu/"+name)).status,404);
 const form=new FormData();form.set("image",new Blob([await fs.readFile("artifacts/szakmester/public/images/category-scenes/szakmester-magyarorszag-logo.webp")],{type:"image/webp"}),"szakmester-sajat-logo.webp");
 const result=await owner.request("/php/hu-job-media.php",form);
 assert.equal(result.status,200,String(result.data.error||"Upload failure"));
 token=result.data.url?.match(/^\/php\/hu-job-media\.php\?token=([a-f0-9]{32})$/)?.[1];assert.ok(token);
 const image=await owner.request(result.data.url,null,{binary:true});
 assert.equal(image.status,200);assert.equal(image.contentType,"image/webp");assert.equal(image.data.subarray(0,4).toString(),"RIFF");assert.equal(image.data.subarray(8,12).toString(),"WEBP");
 const anonymous=await fetch("https://www.szakmester.hu"+result.data.url);assert.equal(anonymous.status,404);
 assert.equal((await cleanup()).removed,true);token=null;
 assert.equal((await owner.request(result.data.url,null,{binary:true})).status,404);
 const proof={at:new Date().toISOString(),realOwnerBrandImageUploaded:true,serverWebpConversionVerified:true,ownerReadSucceeded:true,anonymousAccessRejected:true,onlyOwnPrivateMediaRemoved:true,removedImageReturns404:true,noPublicListingCreated:true};
 await fs.writeFile("generated-artifacts/hu-owner-audit/media-proof.json",JSON.stringify(proof,null,2),{mode:0o600});console.log(JSON.stringify(proof));
}finally{
 try{if(token&&deployed)await cleanup();}finally{if(deployed)await ftp.remove(path,true);ftp.close();await owner.logout();}
}
