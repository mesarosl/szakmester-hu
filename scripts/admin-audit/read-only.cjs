"use strict";
// Inspection only. The only POSTs establish normal owner/admin sessions.
// Cookies, credentials, raw HTML and individual records are never saved.
const fs=require("node:fs/promises");
const {parseHTML}=require("../node_modules/linkedom");
const output="generated-artifacts/admin-audit";
function client(base){
 const jar=new Map();
 return async function(query={},body,csrf,form=false){
  const url=new URL(base);for(const[k,v]of Object.entries(query))url.searchParams.set(k,v);
  const headers={Cookie:[...jar].map(([k,v])=>k+"="+v).join("; ")};
  if(!form)headers.Accept="application/json";
  if(body){headers["Content-Type"]=form?"application/x-www-form-urlencoded":"application/json";if(csrf)headers["X-CSRF-Token"]=csrf;}
  const r=await fetch(url,{method:body?"POST":"GET",headers,redirect:"manual",signal:AbortSignal.timeout(30000),...(body?{body:form?new URLSearchParams(body):JSON.stringify(body)}:{})});
  for(const h of r.headers.getSetCookie()){const pair=h.split(";")[0],at=pair.indexOf("=");jar.set(pair.slice(0,at),pair.slice(at+1));}
  const text=await r.text();let data=null;
  if((r.headers.get("content-type")||"").includes("application/json"))try{data=JSON.parse(text);}catch{}
  return{status:r.status,text,data};
 };
}
function summary(data){
 const result={keys:Object.keys(data||{}),arrays:{},numbers:{}};
 function walk(value,prefix="",depth=0){
  if(depth>3||value===null||typeof value!=="object")return;
  for(const[k,v]of Object.entries(value)){
   if(/csrf|pass|secret|token|email|phone|name|address|message|body|html|config/i.test(k))continue;
   if(/@/.test(k)||/^[a-f0-9]{20,}$/i.test(k))continue;
   const path=prefix?prefix+"."+k:k;
   if(Array.isArray(v))result.arrays[path]={count:v.length,fields:v[0]&&typeof v[0]==="object"?Object.keys(v[0]):[]};
   else if(typeof v==="number"||typeof v==="boolean")result.numbers[path]=v;
   else if(typeof v==="object")walk(v,path,depth+1);
  }
 }
 walk(data);return result;
}
async function main(){
 await fs.mkdir(output,{recursive:true});
 const report={at:new Date().toISOString(),readOnly:true,owner:{},countrySources:[],adminViews:[]};
 const owner=client("https://www.szakmester.hu/admin/adriagroup-nexus.php");
 const initial=await owner();
 if(!initial.data?.csrf||!process.env.ADRIAGROUP_OWNER_PASSWORD)throw Error("Owner prerequisites unavailable");
 const login=await owner({action:"login"},{password:process.env.ADRIAGROUP_OWNER_PASSWORD},initial.data.csrf);
 const state=await owner();if(login.status!==200||!state.data?.authenticated)throw Error("Owner login unavailable");
 report.owner.state=summary(state.data);
 const countries=state.data.countries.filter(c=>c.live===true);
 if(process.argv.includes("--staff")){
  const details={at:new Date().toISOString(),countries:[]};
  for(const country of countries){
   const source=await owner({action:"staff-state",country:country.code});
   const row={country:country.code,status:source.status,json:!!source.data,summary:summary(source.data)};
   details.countries.push(row);
   console.log("STAFF",country.code,source.status,JSON.stringify(row.summary.arrays));
  }
  const invoice=await owner({action:"invoice-list",country:"hu"});
  const errorText=typeof invoice.data?.error==="string"?invoice.data.error.toLowerCase():"";
  details.invoice={status:invoice.status,keys:Object.keys(invoice.data||{}),errorKeywords:["sql","adatbázis","konfiguráció","kapcsolat","számláz","séma"].filter(word=>errorText.includes(word))};
  await fs.writeFile(output+"/staff-results.json",JSON.stringify(details,null,2));
  console.log("INVOICE",JSON.stringify(details.invoice));
  return;
 }
 for(const country of countries){
  const platform=await owner({action:"platform-state",country:country.code});
  const invoices=await owner({action:"invoice-list",country:country.code});
  const row={country:country.code,platformStatus:platform.status,platformJson:!!platform.data,platform:summary(platform.data),invoiceStatus:invoices.status,invoiceJson:!!invoices.data,invoices:summary(invoices.data)};
  report.countrySources.push(row);
  console.log("COUNTRY",country.code,JSON.stringify(row));
 }
 const detail=await owner({action:"owner-overview",country:"hu",days:30});
 report.owner.huCoverage=detail.data?.coverage;
 report.owner.huRegistrationFields=[...new Set((detail.data?.registrations||[]).flatMap(r=>Object.keys(r)))];
 report.owner.huPackageStates=(detail.data?.registrations||[]).reduce((counts,r)=>{const key=typeof r.package==="object"?"package-object":typeof r.package;counts[key]=(counts[key]||0)+1;return counts;},{});
 const admin=client("https://www.szakmester.hu/admin/index.php");
 if(!process.env.SZAKMESTER_ADMIN_NEW_PASSWORD)throw Error("Country admin prerequisite unavailable");
 const adminLogin=await admin({},{login_role:"admin",login_user:"admin",login_pw:process.env.SZAKMESTER_ADMIN_NEW_PASSWORD},null,true);
 const home=await admin({},null,null,true);
 report.adminLogin={postStatus:adminLogin.status,getStatus:home.status,authenticated:!home.text.includes('id="loginForm"')&&home.text.includes("?tab=")};
 if(report.adminLogin.authenticated){
  const tabs=[...new Set([...home.text.matchAll(/href=["']\?tab=([a-z0-9-]+)/g)].map(m=>m[1]))];
  report.adminTabs=tabs;
  for(const tab of tabs){
   const r=await admin({tab},null,null,true);
   const{document}=parseHTML(r.text);
   const main=document.querySelector(".main-content,main")||document.body;
   const text=main?.textContent||"";
   const row={tab,status:r.status,loginPage:!!document.getElementById("loginForm"),fatal:/Fatal error:|Parse error:|Warning: (?:require|include|Undefined|file_get_contents)/i.test(r.text),tables:main?.querySelectorAll("table").length||0,rows:main?.querySelectorAll("tbody tr").length||0,testCampaign:/data-proba-test-ads|proba-test-ads\.json|proba-test-ads\.js/.test(r.text),hasPackageLabel:/csomag|package/i.test(text),emptyMessages:[...new Set((text.match(/Nincs(?:enek)?[^.!?\n]{0,110}[.!?]?/g)||[]))].filter(t=>!/jelsz|címzett|azonosít/i.test(t)).slice(0,8)};
   report.adminViews.push(row);console.log("VIEW",JSON.stringify(row));
  }
 }
 await fs.writeFile(output+"/results.json",JSON.stringify(report,null,2));
 console.log("DONE",JSON.stringify({ownerCoverage:report.owner.huCoverage,registrationFields:report.owner.huRegistrationFields,packageStates:report.owner.huPackageStates,adminLogin:report.adminLogin,views:report.adminViews.length}));
}
if(require.main===module)main().catch(()=>{console.error("Audit incomplete; credentials and response details withheld.");process.exitCode=1;});
module.exports={client,summary};
