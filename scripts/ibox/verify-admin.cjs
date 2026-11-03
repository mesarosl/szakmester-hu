"use strict";
// Native-form integration test. Credentials/cookies exist only in this process and are never logged or saved.
const assert=require("node:assert/strict"),crypto=require("node:crypto"),fs=require("node:fs");
const {parseHTML}=require("../node_modules/linkedom");
const origin="https://www.szakmester.hu",url=origin+"/admin/?tab=ai";
const marker="AI ellenőrzés "+crypto.randomBytes(6).toString("hex");
let cookie="",id="",cleaned=false;
function doc(html){return parseHTML(html).document;}
function row(html){return [...doc(html).querySelectorAll("details[data-ai-item]")].find(d=>d.querySelector("summary").textContent.includes(marker));}
function params(form){
 const p=new URLSearchParams();
 for(const n of form.querySelectorAll("input,textarea,select")){
  const name=n.getAttribute("name");if(!name)continue;
  if(n.getAttribute("type")==="checkbox"&&!n.hasAttribute("checked"))continue;
  let value=n.value??n.getAttribute("value")??"";
  if(n.tagName==="SELECT")value=n.querySelector("option[selected]")?.getAttribute("value")??n.querySelector("option")?.getAttribute("value")??"";
  p.set(name,value);
 }
 return p;
}
async function page(body){
 const r=await fetch(url,{method:body?"POST":"GET",headers:{Cookie:cookie,...(body?{"Content-Type":"application/x-www-form-urlencoded"}:{})},body});
 assert.equal(r.status,200,"Admin request failed");const html=await r.text();assert(html.includes("data-ai-create"),"Owner AI menu is not available");return html;
}
async function removeOwn(){
 const html=await page(),own=row(html);if(!own){cleaned=true;return;}
 const p=params(own.querySelector("form"));p.set("ai_action","delete");p.set("confirm_delete","yes");
 const after=await page(p);assert(!row(after),"Test entry cleanup failed");cleaned=true;
}
async function main(){
 const secret=process.env.SZAKMESTER_ADMIN_NEW_PASSWORD;if(!secret)throw new Error("Owner login runtime secret is unavailable.");
 const login=await fetch(origin+"/admin/",{method:"POST",redirect:"manual",
  headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({login_role:"admin",login_pw:secret})});
 const auth=login.headers.getSetCookie().find(s=>s.startsWith("sz_adm4="));
 assert(auth && login.status===302,"Owner login did not succeed");
 cookie=auth.split(";")[0];
 const report={authenticated:true};
 try{
  let html=await page();const originalIds=[...doc(html).querySelectorAll("details[data-ai-item]")].map(n=>n.getAttribute("data-ai-item"));
  const p=params(doc(html).querySelector("[data-ai-create]"));
  p.set("question",marker);p.set("answer","Egyedi privát próbaválasz.");p.set("keywords","ellenorzo"+crypto.randomBytes(5).toString("hex"));
  p.set("ai_action","save");p.delete("active");
  html=await page(p);let own=row(html);assert(own,"New draft was not shown");
  id=own.getAttribute("data-ai-item");report.created=true;
  html=await page();own=row(html);assert(own&&own.querySelector('input[name="active"]').hasAttribute("checked")===false,"Draft did not persist");
  const publicBody=await(await fetch(origin+"/php/ibox-knowledge.php")).text();
  assert(!publicBody.includes(marker)&&!publicBody.includes("Egyedi privát"));report.draftPrivate=true;
  const edit=params(own.querySelector("form")),stale=new URLSearchParams(edit);
  edit.set("answer","Módosított privát ellenőrző válasz.");edit.set("ai_action","save");
  html=await page(edit);assert.equal(row(html).querySelector("textarea").value,"Módosított privát ellenőrző válasz.");report.edited=true;
  html=await page();assert.equal(row(html).querySelector("textarea").value,"Módosított privát ellenőrző válasz.");report.persisted=true;
  stale.set("answer","Megőrzendő ütköző szerkesztés.");stale.set("ai_action","save");
  html=await page(stale);
  assert(doc(html).querySelector('[role="alert"]').textContent.includes("Közben másik ablakban"));
  assert.equal(row(html).querySelector("textarea").value,"Megőrzendő ütköző szerkesztés.");report.staleRejectedAndDraftPreserved=true;
  html=await page();assert.equal(row(html).querySelector("textarea").value,"Módosított privát ellenőrző válasz.");
  const bad=params(row(html).querySelector("form"));bad.set("ai_action","save");bad.set("ai_csrf","invalid");bad.set("answer","Nem szabad elmenteni.");
  html=await page(bad);assert(doc(html).querySelector('[role="alert"]').textContent.includes("biztonsági ellenőrzés"));report.csrfRejected=true;
  await removeOwn();report.deleted=true;
  html=await page();for(const oldId of originalIds)assert(doc(html).querySelector(`[data-ai-item="${oldId}"]`),"An original question disappeared");
  report.existingKnowledgePreserved=true;
  fs.writeFileSync("generated-artifacts/ibox/admin-checks.json",JSON.stringify(report,null,2));
  console.log("HU live owner AI CRUD:",report);
 }finally{if(!cleaned)await removeOwn();cookie="";}
}
main().catch(e=>{console.error("HU owner AI check:",e.message);process.exitCode=1;});
