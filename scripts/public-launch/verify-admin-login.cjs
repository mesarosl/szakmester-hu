"use strict";
const fs=require("node:fs/promises"),assert=require("node:assert/strict");
(async()=>{
 assert(process.env.SZAKMESTER_ADMIN_NEW_PASSWORD,"Configured owner admin password required");
 const first=await fetch("https://www.szakmester.hu/admin/",{method:"POST",redirect:"manual",
  headers:{"Content-Type":"application/x-www-form-urlencoded",Origin:"https://www.szakmester.hu"},
  body:new URLSearchParams({login_role:"admin",login_user:"",login_pw:process.env.SZAKMESTER_ADMIN_NEW_PASSWORD}),signal:AbortSignal.timeout(30000)});
 assert([302,303].includes(first.status),"Owner login did not succeed");
 const cookies=first.headers.getSetCookie().map(x=>x.split(";")[0]).join("; ");
 assert(cookies.includes("sz_adm4="),"Expected admin authentication cookie missing");
 const page=await fetch("https://www.szakmester.hu/admin/",{headers:{Cookie:cookies},signal:AbortSignal.timeout(30000)});
 const html=await page.text();assert.equal(page.status,200);assert(!/name=["']login_pw["']/.test(html));
 const result={checks:[{name:"Real owner password login accepted on canonical www",passed:true},{name:"Protected admin page loads with authenticated cookie, not the sign-in form",passed:true}],dataModified:false};
 await fs.writeFile("generated-artifacts/hu-critical-repair/admin-login-test.json",JSON.stringify(result,null,2));
 console.log(JSON.stringify(result));
})().catch(error=>{console.error("Owner admin verification:",error.code||error.message);process.exitCode=1;});
