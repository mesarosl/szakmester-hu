"use strict";
// Only login POSTs and read requests. Never call invoice-send.
const fs=require("node:fs/promises");
const {client}=require("../../admin-audit/read-only.cjs");
async function main(){
 const base="https://www.szakmester.hu/admin/adriagroup-nexus.php";
 const owner=client(base),start=await owner();
 if(!start.data?.csrf||!process.env.ADRIAGROUP_OWNER_PASSWORD)throw Error("OWNER_PREREQUISITES");
 await owner({action:"login"},{password:process.env.ADRIAGROUP_OWNER_PASSWORD},start.data.csrf);
 const state=await owner();
 if(!state.data?.authenticated)throw Error("OWNER_AUTHENTICATION");
 const report={at:new Date().toISOString(),countries:[],native:[],mailSent:false};
 for(const row of state.data.countries.filter(c=>c.live===true)){
  const result=await owner({action:"invoice-list",country:row.code});
  const pass=result.status===200&&result.data?.ok===true&&result.data.country===row.code&&result.data.registry_ready===true&&Array.isArray(result.data.profiles);
  report.countries.push({country:row.code,status:result.status,pass,profiles:result.data?.profiles?.length??null});
  console.log("OWNER",row.code,result.status,pass?"PASS":"FAIL");
 }
 const anonymous=await client(base)({action:"invoice-list",country:"hu"});
 report.unauthenticatedDenied=anonymous.data?.ok!==true&&!Array.isArray(anonymous.data?.profiles);
 const unknown=await owner({action:"invoice-list",country:"zz"});
 report.unknownCountryDenied=unknown.status>=400&&unknown.data?.ok!==true;
 for(const [domain,country,key] of [["szakmester.hu","hu","SZAKMESTER_ADMIN_NEW_PASSWORD"],["masterbun.ro","ro","MASTERBUN_ADMIN_PASSWORD"]]){
  if(!process.env[key]){report.native.push({country,available:false});continue;}
  const admin=client("https://www."+domain+"/admin/index.php");
  await admin({},{login_role:"admin",login_user:"admin",login_pw:process.env[key]},null,true);
  const page=await admin({tab:"masters"},null,null,true);
  const loggedIn=!page.text.includes('id="loginForm"')&&page.text.includes('id="adr-invoice-panel"');
  const r=loggedIn?await admin({tab:"masters",billing_api:"list",invoice_country:country}):null;
  const pass=!!r&&r.status===200&&r.data?.ok===true&&r.data.country===country&&r.data.registry_ready===true&&Array.isArray(r.data.profiles);
  report.native.push({country,authenticated:loggedIn,status:r?.status??null,pass});
  console.log("NATIVE",country,r?.status??"NO_AUTH",pass?"PASS":"FAIL");
 }
 report.italianCountryStillInactive=state.data.countries.find(c=>c.code==="it")?.live===false;
 await fs.writeFile("generated-artifacts/invoice-registry/verification.json",JSON.stringify(report,null,2));
 if(!report.countries.length||report.countries.some(c=>!c.pass)||!report.unauthenticatedDenied||!report.unknownCountryDenied||report.native.some(c=>c.pass===false)||!report.italianCountryStillInactive)throw Error("VERIFICATION_FAILURE");
 console.log("PASS: all active countries; owner and available native admin reads; anonymous/foreign-country guards; Italian country remains inactive. No mail or invoice-send requests.");
}
main().catch(e=>{console.error("Targeted billing verification incomplete: "+(/^[A-Z_]+$/.test(e.message)?e.message:"REQUEST_FAILED"));process.exitCode=1;});
