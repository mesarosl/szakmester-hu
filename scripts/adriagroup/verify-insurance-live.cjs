"use strict";
// Does not print credentials, cookies or configured addresses; sends no email.
const fs=require("node:fs/promises");
const endpoint="https://www.szakmester.hu/admin/adriagroup-nexus.php",jar=new Map();
async function request(url,options={}){
 const r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(30000),...options,headers:{Cookie:[...jar].map(([k,v])=>k+"="+v).join("; "),...options.headers}});
 for(const item of r.headers.getSetCookie()){const pair=item.split(";")[0],i=pair.indexOf("=");jar.set(pair.slice(0,i),pair.slice(i+1));}
 return r;
}
async function main(){
 let r=await request(endpoint+"?view=insurance"),html=await r.text();
 if(r.status!==200||html.includes('id="insurance-settings-form"'))throw Error("Unauthenticated insurance settings exposed");
 r=await request(endpoint,{headers:{Accept:"application/json"}});const initial=await r.json();
 if(!process.env.ADRIAGROUP_OWNER_PASSWORD)throw Error("Owner credential unavailable");
 r=await request(endpoint+"?action=login",{method:"POST",headers:{Accept:"application/json","Content-Type":"application/json","X-CSRF-Token":initial.csrf},body:JSON.stringify({password:process.env.ADRIAGROUP_OWNER_PASSWORD})});
 if(r.status!==200||(await r.json()).ok!==true)throw Error("Owner login failed");
 r=await request(endpoint);html=await r.text();
 if(!html.includes('href="adriagroup-nexus.php?view=insurance"'))throw Error("Main admin navigation missing");
 r=await request(endpoint+"?view=owner-overview");html=await r.text();
 if(!html.includes('href="adriagroup-nexus.php?view=insurance"'))throw Error("Country overview navigation missing");
 r=await request(endpoint+"?view=insurance");html=await r.text();
 if(r.status!==200||!html.includes('id="insurance-settings-form"'))throw Error("Insurance page unavailable");
 const field=name=>html.match(new RegExp('<input[^>]*name="'+name+'"[^>]*value="([^"]*)"'))?.[1]?.replaceAll("&amp;","&").replaceAll("&quot;",'"');
 const email=field("insurance_email"),csrf=field("csrf"),revision=field("revision");
 if(email===undefined||!csrf||!revision)throw Error("Insurance form incomplete");
 r=await request(endpoint+"?view=insurance",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({insurance_email:email,csrf:"invalid",revision})});
 if(r.status!==403)throw Error("Invalid CSRF accepted");
 r=await request(endpoint+"?view=insurance",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({insurance_email:"invalid",csrf,revision})});
 if(r.status!==422)throw Error("Invalid email accepted");
 r=await request(endpoint+"?view=insurance");html=await r.text();
 if(field("insurance_email")!==email)throw Error("Recipient changed during negative validation");
 const state={cookies:[...jar].map(([name,value])=>({name,value,domain:"www.szakmester.hu",path:"/admin/",expires:-1,httpOnly:true,secure:true,sameSite:"Strict"})),origins:[]};
 await fs.writeFile("/tmp/hu-insurance-owner-state.json",JSON.stringify(state),{mode:0o600});
 console.log("PASS live owner-only page, both main-admin navigation links, editable email, CSRF 403, invalid address 422 and unchanged real recipient. No emails sent.");
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
