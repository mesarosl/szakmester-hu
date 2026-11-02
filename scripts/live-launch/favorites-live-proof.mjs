import fs from "node:fs/promises";
import assert from "node:assert/strict";
const f=JSON.parse(await fs.readFile("generated-artifacts/hu-live-launch/registration-fixture.json"));
if(!/^livecheck[a-f0-9]{16}@/.test(f.email))throw Error("Controlled fixture required");
const origin="https://www.szakmester.hu",cookies=new Map();let csrf;
async function request(path,body){
 const r=await fetch(origin+path,{method:body?"POST":"GET",headers:{Origin:origin,Cookie:[...cookies].map(([k,v])=>k+"="+v).join("; "),...(body?{"Content-Type":"application/json","X-CSRF-Token":csrf}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(25000)});
 for(const row of r.headers.getSetCookie()){const[k,...v]=row.split(";")[0].split("=");cookies.set(k,v.join("="));}
 const data=await r.json();if(data.csrfToken)csrf=data.csrfToken;return{status:r.status,data};
}
const api="/php/email-registration-api.php?country=hu&role=master&action=",favorite="/php/szakmester_favorit_motor.php";
let selected,changed=false;
const evidence={at:new Date().toISOString()};
try{
 await request(api+"status");
 const login=await request(api+"login",{email:f.email,password:f.password});
 assert.equal(login.status,200,"Controlled account must already be verified");
 const initial=await request(favorite);assert.equal(initial.status,200);assert.equal(initial.data.authenticated,true);assert.deepEqual(initial.data.savedIds,[]);
 const records=await request("/php/hu-public-masters.php");selected=records.data.records.find(x=>x.isTest!==true&&x.isFictional!==true)?.id;
 assert.ok(typeof selected==="string");selected=String(selected);
 const save=await request(favorite,{adId:selected,saved:true,csrfToken:csrf});assert.equal(save.status,200);changed=true;assert.ok(save.data.savedIds.includes(selected));evidence.save=true;
 const reread=await request(favorite+"?action=list");assert.equal(reread.status,200);assert.ok(reread.data.records.some(x=>String(x.id)===selected));evidence.persistedAndResolved=true;
 const remove=await request(favorite,{adId:selected,saved:false,csrfToken:csrf});assert.equal(remove.status,200);assert.deepEqual(remove.data.savedIds,[]);changed=false;evidence.delete=true;
 const empty=await request(favorite+"?action=list");assert.deepEqual(empty.data.savedIds,[]);assert.deepEqual(empty.data.records,[]);evidence.emptyAfterDelete=true;
 await fs.writeFile("generated-artifacts/hu-functional-audit/favorites-proof.json",JSON.stringify(evidence,null,2),{mode:0o600});
 console.log("Live controlled-account favorites: SAVE, PERSIST, RESOLVE, DELETE all passed. No ad or message created.");
}finally{
 if(changed&&selected)await request(favorite,{adId:selected,saved:false,csrfToken:csrf});
 await request(api+"logout",{});
}
