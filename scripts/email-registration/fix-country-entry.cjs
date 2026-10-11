// Target only the six existing MojMajstor country entry URLs, preserving rules.
const fs=require("node:fs/promises"),path=require("node:path");
const {Readable}=require("node:stream");
const {connect,download}=require("../src/official-country-mirror.cjs");
(async()=>{
 const client=await connect(),file="/mojmajstor.eu/public_html/.htaccess";
 try{
  const original=Buffer.from(await download(client,file)).toString();
  const rule="RewriteRule ^(hrvatska|slovenija|srbija|bosna|crna-gora|makedonija)/?$ https://www.mojmajstor.eu/#/$1 [R=302,L,NE]";
  if(original.includes(rule)){console.log("Country entry redirect already present");return;}
  if(!original.startsWith("RewriteEngine On\n"))throw Error("Unexpected routing baseline");
  const dir="generated-artifacts/email-registration-baseline/mojmajstor.eu";
  await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,"country-entry.htaccess"),original);
  const relative=rule.replace("https://www.mojmajstor.eu/#/$1","/#/$1");
  const prior=relative.replace("/#/$1","/#$1");
  const next=original.includes(relative)?original.replace(relative,rule):original.includes(prior)?original.replace(prior,rule):original.replace("RewriteEngine On\n","RewriteEngine On\n# Country directories contain category data, not an index; preserve SPA entry.\n"+rule+"\n");
  await client.uploadFrom(Readable.from(next),file);
  if(Buffer.from(await download(client,file)).toString()!==next)throw Error("Routing readback differs");
  await fs.writeFile("artifacts/mojmajstor/public/.htaccess",next);
  console.log("Six country entry paths repaired; all existing routing/protection rules retained");
 }finally{client.close();}
})().catch(()=>{console.error("Country entry routing update failed");process.exitCode=1;});
