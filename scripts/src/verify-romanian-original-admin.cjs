/* Uses the runtime secret; logs only assertions, never passwords/cookies/HTML. */
async function run() {
  const base="https://www.masterbun.ro";
  const fail=message=>{throw Error(message);};
  const anonymous=await fetch(base+"/admin/?tab=field-sales",{redirect:"manual"});
  const anonymousBody=await anonymous.text();
  if(anonymous.status!==200 || !anonymousBody.includes("login_pw") || anonymousBody.includes('id="field-sales-title"'))fail("Anonymous Field-Sales access is not denied");
  const login=await fetch(base+"/admin/",{
    method:"POST",redirect:"manual",headers:{"Content-Type":"application/x-www-form-urlencoded"},
    body:new URLSearchParams({login_role:"admin",login_pw:process.env.MASTERBUN_ADMIN_PASSWORD||""}),
  });
  const cookie=(login.headers.get("set-cookie")||"").split(";")[0];
  if(login.status!==302 || !cookie.startsWith("sz_adm4=") || login.headers.get("location")!==base+"/admin/")fail("Romanian original admin authentication failed");
  const results=[];
  for(const tab of ["dashboard","field-sales","master-ads","pricing","categories"]) {
    const response=await fetch(base+"/admin/?tab="+tab,{redirect:"manual",headers:{cookie}});
    const text=await response.text();
    if(response.status!==200 || text.includes('name="login_pw"') || /Fatal error|Uncaught (?:Error|Exception)/i.test(text))fail("Authenticated original admin page failed: "+tab);
    if(tab==="field-sales" && (!text.includes('id="field-sales-title"') || !text.includes("Stimate profesionist") || !text.includes("MasterBun.ro")))fail("Romanian Field-Sales templates/brand missing");
    results.push({tab,status:response.status});
  }
  const direct=await fetch(base+"/admin/field-sales.php");
  if(direct.status!==404)fail("Direct Field-Sales partial is public");
  const invalid=await fetch(base+"/admin/?tab=field-sales",{headers:{cookie:"sz_adm4=invalid-country-session"}});
  if(!(await invalid.text()).includes("login_pw"))fail("Untrusted cookie authenticated");
  const protectedConfig=await fetch(base+"/admin-data/admin-credentials.php");
  const configBody=await protectedConfig.text();
  if(/passwordHash|sessionKey/.test(configBody))fail("Protected country authentication configuration is exposed");
  console.log(JSON.stringify({authenticated:true,anonymousDenied:true,invalidCookieDenied:true,directFieldSalesDenied:true,credentialContentNotExposed:true,results}));
}
if(require.main===module)run().catch(error=>{console.error(error.message);process.exitCode=1;});
module.exports={run};
