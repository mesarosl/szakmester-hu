"use strict";
// Run only after the owner supplies a Free Plan GROQ_API_KEY through Replit Secrets.
// No key, provider response, cookie, or secret-bearing backup is ever written to the workspace/log.
const crypto=require("node:crypto"),{Readable}=require("node:stream");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const privateRoot="/szakmester.hu/public_html/admin-data/ibox-private";
async function main(){
 const key=process.env.GROQ_API_KEY;
 if(!key||!/^gsk_[A-Za-z0-9]{20,}$/.test(key))throw new Error("A secure GROQ_API_KEY is required.");
 const probe=await fetch("https://api.groq.com/openai/v1/chat/completions",{
  method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},
  body:JSON.stringify({model:"openai/gpt-oss-20b",messages:[{role:"user",content:"Válaszoljon magyarul egyetlen rövid mondatban: a Szakmester segítő tudásanyaga az adminban bővíthető. Ne köszönjön."}],
   reasoning_effort:"low",max_completion_tokens:300}),signal:AbortSignal.timeout(25000)});
 if(probe.status!==200)throw new Error("Groq key/model probe failed (HTTP "+probe.status+").");
 const data=await probe.json();
 if(!data.choices?.[0]?.message?.content?.trim())throw new Error("The Groq model did not return usable text.");
 const denied=await fetch("https://www.szakmester.hu/admin-data/ibox-private/provider.json");
 if(denied.status!==403)throw new Error("Private directory HTTP denial is not verified; provisioning stopped.");
 const c=await connect(),stage=privateRoot+"/.provider-"+crypto.randomBytes(10).toString("hex")+".json";
 try{
  const before=await read(c,privateRoot+"/provider.json");
  const old=before?JSON.parse(before):{};
  const bytes=Buffer.from(JSON.stringify({key,salt:old.salt||crypto.randomBytes(24).toString("hex")}));
  await c.uploadFrom(Readable.from([bytes]),stage);
  await c.send("SITE CHMOD 600 "+stage);
  if(sha(await read(c,stage))!==sha(bytes))throw new Error("Provider transfer verification failed.");
  const current=await read(c,privateRoot+"/provider.json");
  if((current?sha(current):null)!==(before?sha(before):null))throw new Error("Provider configuration changed concurrently.");
  await c.rename(stage,privateRoot+"/provider.json");
  if(sha(await read(c,privateRoot+"/provider.json"))!==sha(bytes))throw new Error("Provider installation verification failed.");
 }finally{await c.remove(stage,true).catch(()=>{});c.close();}
 const publicState=await(await fetch("https://www.szakmester.hu/php/ibox-knowledge.php")).json();
 console.log("Groq provider connected; AI enabled in owner settings:",publicState.aiEnabled===true);
}
main().catch(e=>{console.error("Groq provisioning:",e.message.replace(/gsk_[A-Za-z0-9]+/g,"[redacted]"));process.exitCode=1;});
