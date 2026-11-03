"use strict";
// Narrow, owner-approved temporary forwarding alias. No existing mailbox edit.
const fs=require("node:fs/promises"),crypto=require("node:crypto"),assert=require("node:assert/strict"),tls=require("node:tls"),{spawn}=require("node:child_process");
const{open}=require("./loopia-customer-session.cjs");
const base="generated-artifacts/hu-critical-repair",receiptFile=base+"/temporary-alias-private.json";
const owner=process.env.LOOPIA_SMTP_USER;
const local="szaktest"+crypto.randomBytes(8).toString("hex")+"0";
const receipt={recipient:local+"@"+String(owner).split("@")[1],created:false,deleted:false,forwardingToOwnerConfirmed:false};
let session;
async function save(){await fs.writeFile(receiptFile,JSON.stringify(receipt,null,2)+"\n",{mode:0o600});}
const url=path=>new URL(path,session.page.url).href;
const aliasPath=()=>"/email/"+encodeURIComponent(receipt.recipient);
function deletionForm(page){
 return [...page.document.querySelectorAll("form")].find(f=>{
  const path=decodeURIComponent(new URL(f.getAttribute("action")||"",page.url).pathname);
  return path.startsWith("/email/"+local+"|")&&path.endsWith("/delete");
 });
}
async function remove(){
 const page=await session.request(url(aliasPath())),form=deletionForm(page);
 if(!form){
  assert(page.status===404||new URL(page.url).pathname==="/","Alias state cannot safely be determined");
 }else{
  const response=await session.request(new URL(form.getAttribute("action"),page.url).href,session.fields(form));
  assert(response.status<400,"Temporary alias removal failed");
  const check=await session.request(url(aliasPath()));
  assert(!deletionForm(check),"Temporary alias still exists");
  assert(check.status===404||new URL(check.url).pathname==="/","Removal readback not confirmed");
 }
 receipt.deleted=true;await save();
 console.log(JSON.stringify({temporaryAliasRemoved:true,existingMailboxesModified:false}));
}
async function acceptsRecipient(){
 const socket=tls.connect({host:process.env.LOOPIA_SMTP_HOST||"mailcluster.loopia.se",port:465,rejectUnauthorized:true});
 let buffer="",pending;
 const fail=new Promise((_,reject)=>socket.once("error",reject));fail.catch(()=>{});
 socket.setTimeout(15000,()=>socket.destroy(Error("SMTP_TIMEOUT")));
 function take(){
  const match=buffer.match(/(?:^|\r\n)(\d{3}) [^\r\n]*\r\n/);
  if(!match)return null;
  const code=Number(match[1]);buffer=buffer.slice(match.index+match[0].length);return code;
 }
 socket.on("data",b=>{buffer+=b.toString("utf8");const code=pending?take():null;if(code!==null){const done=pending;pending=null;done(code);}});
 const receive=()=>{const code=take();return code!==null?Promise.resolve(code):Promise.race([new Promise(resolve=>{pending=resolve;}),fail]);};
 async function command(text){socket.write(text+"\r\n");return receive();}
 try{
  assert.equal(await receive(),220);
  assert.equal(await command("EHLO szakmester.hu"),250);
  assert.equal(await command("AUTH LOGIN"),334);
  assert.equal(await command(Buffer.from(owner).toString("base64")),334);
  assert.equal(await command(Buffer.from(process.env.LOOPIA_SMTP_PASSWORD).toString("base64")),235);
  assert.equal(await command("MAIL FROM:<"+owner+">"),250);
  const code=await command("RCPT TO:<"+receipt.recipient+">");
  await command("RSET");await command("QUIT");
  return [250,251].includes(code);
 }finally{socket.destroy();}
}
async function registration(){
 const child=spawn(process.execPath,["scripts/public-launch/verify-private-registration.cjs"],{stdio:"inherit"});
 await new Promise((resolve,reject)=>{child.once("error",reject);child.once("exit",code=>code===0?resolve():reject(Error("PRIVATE_REGISTRATION_TEST_FAILED")));});
}
(async()=>{
 assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(owner||""));
 const backup=JSON.parse(await fs.readFile(base+"/full-backup/manifest.json","utf8"));assert(backup.complete);
 try{
  const previous=JSON.parse(await fs.readFile(receiptFile,"utf8"));
  assert(previous.deleted,"Previous temporary alias needs cleanup before creating another");
 }catch(error){if(error.code!=="ENOENT")throw error;}
 session=await open();
 const page=await session.request(url("/get-started/email/alias"));
 const form=[...page.document.querySelectorAll("form")].find(f=>f.querySelector('[name="loopia_get_started_email_alias[forward]"]'));assert(form);
 const option=[...form.querySelectorAll("select option")].find(o=>o.textContent.trim()===owner.split("@")[1]);assert(option);
 const fields=session.fields(form);
 fields.set("loopia_get_started_email_alias[website]",option.getAttribute("value"));
 fields.set("loopia_get_started_email_alias[email]",local);
 fields.set("loopia_get_started_email_alias[forward]",owner);
 await save();
 let attempt=false;
 try{
  attempt=true;
  const created=await session.request(new URL(form.getAttribute("action"),page.url).href,fields);
  assert(created.status<400,"Alias create rejected");
  const detail=await session.request(url(aliasPath()));assert.equal(detail.status,200);assert(deletionForm(detail),"New alias context not confirmed");
  await fs.writeFile(base+"/temporary-alias-detail-private.html",detail.html,{mode:0o600});
  const forwardingLink=detail.document.querySelector("a#config-forward[href]");assert(forwardingLink,"Forwarding settings link missing");
  const forwarding=await session.request(new URL(forwardingLink.getAttribute("href"),detail.url).href,undefined,{"X-Requested-With":"XMLHttpRequest"});assert.equal(forwarding.status,200);
  await fs.writeFile(base+"/temporary-alias-forwarding-private.html",forwarding.html,{mode:0o600});
  // Existing destinations are rendered separately from the empty "add" input.
  // Read the complete authenticated forwarding fragment, not the empty shell.
  const forwardingText=[...forwarding.document.childNodes].map(e=>e.textContent||"").join("\n")+"\n"+
   [...forwarding.document.querySelectorAll('input[type="email"][value]')].map(e=>e.getAttribute("value")).join("\n");
  const forwards=[...new Set([...forwardingText.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)].map(m=>m[0].toLowerCase()).filter(email=>email!==receipt.recipient.toLowerCase()))];
  // Only one forwarding destination is allowed: the configured owner mailbox.
  if(!forwards.length){
   console.log(JSON.stringify({forwardingFieldNames:[...detail.document.querySelectorAll("input,textarea,select")].map(e=>e.getAttribute("name")).filter(Boolean)}));
  }
  assert.deepEqual(forwards,[owner.toLowerCase()],"Owner-only forwarding could not be verified");
  receipt.created=true;receipt.forwardingToOwnerConfirmed=true;await save();
  console.log(JSON.stringify({temporaryAliasCreated:true,forwardingToOwnerOnly:true}));
  let ready=false;
  for(let i=0;i<8&&!ready;i++){
   ready=await acceptsRecipient();
   if(!ready)await new Promise(resolve=>setTimeout(resolve,15000));
  }
  assert(ready,"Provider alias delivery has not propagated");
  console.log(JSON.stringify({recipientAcceptedByMailServer:true,noPreflightMessageSent:true}));
  await registration();
 }finally{if(attempt)await remove();}
 const result={checkedAt:new Date().toISOString(),checks:[
  {name:"Tulajdonos által megadott szerb Loopia-ügyfélbelépés sikeres",passed:true},
  {name:"Ideiglenes cím kizárólag a saját postafiókra továbbított",passed:receipt.forwardingToOwnerConfirmed},
  {name:"Ideiglenes cím eltávolítása visszaolvasással igazolt",passed:receipt.deleted}
 ],ownerPermissionGranted:true,customerPortal:"https://www.loopia.rs/",aliasCreated:true,aliasRemoved:receipt.deleted,existingMailSettingsModified:false};
 await fs.writeFile(base+"/provider-alias-access.json",JSON.stringify(result,null,2)+"\n");
})().catch(error=>{console.error("Owner alias registration:",error.code||(/^[A-Z_]+$/.test(error.message)?error.message:"VERIFICATION_FAILED"));process.exitCode=1;});
