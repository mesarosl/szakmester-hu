"use strict";
// Real HTTP against disposable accounts and a local-only mail sink; no production writes.
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),crypto=require("node:crypto"),{execFileSync}=require("node:child_process");
const base="http://127.0.0.1:8766",fixture="generated-artifacts/common-basic-qa";
function client(role="master") {
 let cookie="",csrf="";
 const call=async(action,data,expected=200)=>{
  const r=await fetch(`${base}/php/email-registration-api.php?role=${role}&action=${action}`,{
   method:data===undefined?"GET":"POST",headers:{Cookie:cookie,...(data===undefined?{}:{"Content-Type":"application/json",Origin:base,"X-CSRF-Token":csrf})},
   ...(data===undefined?{}:{body:JSON.stringify(data)})});
  if(r.headers.get("set-cookie"))cookie=r.headers.get("set-cookie").split(";")[0];
  const body=(r.headers.get("content-type")||"").includes("json")?await r.json():Buffer.from(await r.arrayBuffer());
  if(body.csrfToken)csrf=body.csrfToken;
  assert.equal(r.status,expected,`${action}: ${Buffer.isBuffer(body)?"binary":JSON.stringify(body)}`);return body;
 };
 return call;
}
async function token(email,key) {
 const rows=await(await fetch(base+"/qa-mail")).json();
 const row=rows.findLast(r=>r.recipient.toLowerCase()===email.toLowerCase()&&r.body.includes(key+"="));
 assert(row,"Missing local confirmation mail");return new URL(row.body.match(/https:\/\/[^\s]+/)[0]).searchParams.get(key);
}
async function owner(label,phone) {
 const request=client(),email=`settings-${label}-${crypto.randomBytes(4).toString("hex")}@example.invalid`,password="Synthetic-Settings-2026";
 const profile={firstName:"Minta",lastName:"Fiók",birthDate:"1990-05-12",residenceCountry:"HU",county:"Pest",city:"Érd",street:"Minta utca",houseNumber:"1",phone,avatarId:"face-20"};
 await request("status");await request("start",{email,consent:true});
 await request("complete",{...profile,password,token:await token(email,"email_start")});
 const state=await request("status");return {request,email,password,profile,id:state.account.id};
}
(async()=>{
 const a=await owner("owner","+36309999001"),b=await owner("other","+36309999002");
 const anonymous=client();await anonymous("status");await anonymous("profile-save",a.profile,401);
 await a.request("profile-save",{...a.profile,phone:b.profile.phone},422);
 await a.request("profile",{phone:b.profile.phone},422);
 const changed={...a.profile,firstName:"Javított",lastName:"Tulajdonos",city:"Budapest",street:"Új utca",houseNumber:"18",phone:"+36709999003",avatarId:"icon-3"};
 await a.request("profile-save",changed);
 let status=await a.request("status");assert.equal(status.account.id,a.id);
 for(const [key,value] of Object.entries(changed))assert.equal(status.profile[key],value,key);
 assert.equal((await b.request("status")).profile.firstName,b.profile.firstName);
 const image=execFileSync("php",["-r","$i=imagecreatetruecolor(800,600);imagefill($i,0,0,imagecolorallocate($i,80,140,100));imagepng($i);"]);
 const photo={...changed,avatarId:"photo",photoData:"data:image/png;base64,"+image.toString("base64")};
 await a.request("profile-save",photo);assert.equal((await a.request("status")).profile.hasPhoto,true);
 const bytes=await a.request("photo");assert.equal(bytes.toString("ascii",0,4),"RIFF");
 await a.request("profile-save",{...changed,avatarId:"photo"});
 assert.equal((await a.request("status")).profile.hasPhoto,true,"Existing photo must survive ordinary edits");
 await a.request("profile-save",{...changed,avatarId:"photo",photoData:"data:image/svg+xml;base64,PHN2Zz4="},422);
 const concurrent=client();await concurrent("status");await concurrent("login",{identifier:a.email,password:a.password});await concurrent("status");
 await a.request("password-change",{currentPassword:"wrong",password:"New-Synthetic-Settings-2026"},422);
 const nextPassword="New-Synthetic-Settings-2026";
 await a.request("password-change",{currentPassword:a.password,password:nextPassword});
 assert.equal((await a.request("status")).account.id,a.id);
 assert.equal((await concurrent("status")).account,null,"Password change must revoke other sessions");
 await a.request("logout",{});await a.request("status");
 await a.request("login",{identifier:changed.phone,password:a.password},422);
 await a.request("login",{identifier:"+36 70 999 9003",password:nextPassword});
 assert.equal((await a.request("status")).account.id,a.id,"Phone login must retain owner identity");
 const nextEmail=`changed-${crypto.randomBytes(4).toString("hex")}@example.invalid`;
 await a.request("email-change",{email:nextEmail,password:nextPassword});
 assert.equal((await a.request("status")).account.email,a.email,"Unconfirmed email must not replace login");
 await a.request("email-confirm",{token:await token(nextEmail,"email_change")});
 assert.equal((await a.request("status")).account.id,a.id);
 await a.request("logout",{});await a.request("status");
 await a.request("login",{identifier:a.email,password:nextPassword},422);
 await a.request("login",{identifier:nextEmail,password:nextPassword});
 assert.equal((await a.request("status")).account.id,a.id);
 await a.request("logout",{});await a.request("status");
 await a.request("login",{identifier:a.profile.phone,password:nextPassword},422);
 await a.request("login",{identifier:changed.phone,password:nextPassword});
 assert.equal((await a.request("status")).profile.hasPhoto,true);
 await a.request("profile-save",{...changed,avatarId:"face-4"});
 assert.equal((await a.request("status")).profile.hasPhoto,false);
 await a.request("photo",undefined,404);
 const denied=await fetch(base+"/php/email-registration-api.php?role=master&action=profile-save",{
  method:"POST",headers:{"Content-Type":"application/json",Origin:base},body:JSON.stringify(changed)});
 assert.equal(denied.status,403);
 console.log("PASS full private profile/photo save+reload, image validation, ownership/CSRF, unique phone, email/phone login, password change and session revocation, confirmed email change, stable owner ID.");
})().catch(e=>{console.error(e.message);process.exitCode=1});
