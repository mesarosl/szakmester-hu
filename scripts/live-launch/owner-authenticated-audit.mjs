import fs from "node:fs/promises";
import assert from "node:assert/strict";
const root="https://www.szakmester.hu",base="generated-artifacts/hu-owner-audit";
const owner=JSON.parse(await fs.readFile(base+"/private/browser-fixture.json"));
assert.equal(owner.email,"info@szakmester.hu");
const results=[];
for(const role of ["master","worker","megrendelo"]){
 const cookies=new Map();let csrf,changedFavorite=null,initialFavorites=[];
 const auth="/php/email-registration-api.php?country=hu&role="+role+"&action=";
 async function request(path,body){
  const response=await fetch(root+path,{method:body?"POST":"GET",headers:{Origin:root,Cookie:[...cookies].map(([k,v])=>k+"="+v).join("; "),...(body?{"Content-Type":"application/json","X-CSRF-Token":csrf}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});
  for(const row of response.headers.getSetCookie()){const[k,...v]=row.split(";")[0].split("=");cookies.set(k,v.join("="));}
  const data=await response.json();if(data.csrfToken)csrf=data.csrfToken;
  return{status:response.status,data};
 }
 function record(check,actual,expected){
  const ok=actual.status===expected;results.push({role,check,status:actual.status,expected,ok});
  assert.equal(actual.status,expected,role+" "+check);
 }
 try{
  record("login_form_context",await request(auth+"status"),200);
  record("correct_owner_login",await request(auth+"login",{email:owner.email,password:owner.password}),200);
  const logged=await request(auth+"status");record("authenticated_identity_after_reload",logged,200);
  assert.equal(logged.data.account?.role,role);
  for(const [name,path] of [
   ["own_ad_lifecycle","/php/hu-ad-lifecycle.php"],
   ["master_ad_context","/php/master-ads.php?action=context"],
   ["marketplace_context","/php/master-suite.php?action=context"],
   ["sos_context_without_dispatch","/php/sos.php?action=context"]
  ])record(name,await request(path),200);
  if(role==="master"||role==="worker"){
   const profile=await request("/php/advertiser-details.php?country=hu&role="+role);
   record("own_private_profile_context",profile,200);
   assert.equal(profile.data.ok,true);
  }
  const type={master:"register-master",worker:"register-worker",megrendelo:"job"}[role];
  record("incomplete_own_"+type+"_submission_rejected",await request("/php/submit.php?type="+type,{}),422);
  if(role==="master"){
   const favorite="/php/szakmester_favorit_motor.php",initial=await request(favorite);
   record("favorites_own_initial_state",initial,200);assert.equal(initial.data.authenticated,true);
   initialFavorites=[...(initial.data.savedIds||[])];
   const catalog=await request("/php/hu-public-masters.php");
   const choice=catalog.data.records.find(r=>r.isTest!==true&&r.isFictional!==true&&!initialFavorites.includes(String(r.id)));
   assert.ok(choice,"A genuine existing record is required");
   const id=String(choice.id),saved=await request(favorite,{adId:id,saved:true,csrfToken:csrf});
   record("favorites_save",saved,200);changedFavorite=id;assert.ok(saved.data.savedIds.includes(id));
   const persisted=await request(favorite+"?action=list");
   record("favorites_reload_and_resolve",persisted,200);
   assert.ok(persisted.data.savedIds.includes(id));assert.ok(persisted.data.records.some(r=>String(r.id)===id));
   const deleted=await request(favorite,{adId:id,saved:false,csrfToken:csrf});record("favorites_remove_only_own_added_item",deleted,200);
   assert.deepEqual([...deleted.data.savedIds].sort(),[...initialFavorites].sort());changedFavorite=null;
   const restored=await request(favorite+"?action=list");
   assert.deepEqual([...restored.data.savedIds].sort(),[...initialFavorites].sort());
   results.push({role,check:"favorites_original_state_preserved",ok:true});
  }
 }finally{
  if(changedFavorite)await request("/php/szakmester_favorit_motor.php",{adId:changedFavorite,saved:false,csrfToken:csrf});
  await request(auth+"logout",{});
  await fs.writeFile(base+"/authenticated-api-report.json",JSON.stringify({at:new Date().toISOString(),results},null,2),{mode:0o600});
 }
 console.log(JSON.stringify({role,passed:results.filter(x=>x.role===role&&x.ok).length,publicListingCreated:false,otherMemberContacted:false}));
}
