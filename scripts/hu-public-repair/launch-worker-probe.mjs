import fs from "node:fs/promises";
const fixture=JSON.parse(await fs.readFile("/tmp/hu-launch-browser-fixtures.json","utf8")).find(f=>f.role==="worker");
const snapshot=JSON.parse(await fs.readFile("/tmp/hu-worker-pending-payload.json","utf8")),p=snapshot.payload||snapshot;
const list=v=>Array.isArray(v)?v:(typeof v==="string"&&v?[v]:[]);
const origin="https://www.szakmester.hu",jar=new Map();let csrf;
async function req(path,body,token=true){
  const response=await fetch(origin+path,{method:body?"POST":"GET",headers:{Origin:origin,
    Cookie:[...jar].map(([k,v])=>k+"="+v).join("; "),
    ...(body?{"Content-Type":"application/json",...(token?{"X-CSRF-Token":csrf}:{})}:{})},
    ...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
  for(const cookie of response.headers.getSetCookie()){const[k,...v]=cookie.split(";")[0].split("=");jar.set(k,v.join("="));}
  const text=await response.text();let result;
  try{result=JSON.parse(text);}catch{result={nonJson:true,empty:!text};}
  if(result.csrfToken)csrf=result.csrfToken;
  return {status:response.status,result};
}
const api="/php/email-registration-api.php?country=hu&role=worker&action=";
try{
  await req(api+"status");
  if((await req(api+"login",{email:fixture.email,password:fixture.password})).status!==200)throw Error("Worker login unavailable");
  await req(api+"status");
  const data={firstName:p.firstName,lastName:p.lastName,displayName:p.displayName,birthDate:p.birthDate,email:fixture.email,
    phone:p.phone||"",county:p.county,city:p.city,categorySlugs:[p.category],
    experienceCategorySlugs:p.experienceCategory?[p.experienceCategory]:[],
    subcategories:p.subcategory?[{parentSlug:p.category,slug:p.subcategory}]:[],
    workTypes:list(p.workTypes),workerStatus:p.workerStatus,workCountries:list(p.workCountries),workCounties:list(p.workCounties),
    bio:p.bio,experienceDescription:p.experienceDescription||"",publicSearchConsent:p.publicSearchConsent===true||list(p.publicSearchConsent).includes("on"),website:""};
  if(!data.bio?.includes("NE KÖZZÉTENNI"))throw Error("Unmarked synthetic profile refused");
  const negative=await req("/php/submit.php?type=register-worker",{},false);
  const result=await req("/php/submit.php?type=register-worker",data);
  const proof={at:new Date().toISOString(),missingCsrfStatus:negative.status,...result};
  await fs.writeFile("generated-artifacts/hu-live-launch/worker-submit-proof.json",JSON.stringify(proof,null,2));
  console.log(JSON.stringify(proof));
}finally{await req(api+"logout",{});}
