// Credentials go over verified FTPS straight into a guarded file outside the
// document root. Never print them or save them in workspace/build artifacts.
import {createRequire} from "node:module";
import fs from "node:fs/promises";
import {Readable} from "node:stream";
import {randomBytes,createHash} from "node:crypto";
const require=createRequire(import.meta.url);
const {connect}=require("../src/official-country-mirror.cjs");
const enabled=process.argv.includes("--open");
const username=process.env.LOOPIA_SMTP_USER,password=process.env.LOOPIA_SMTP_PASSWORD;
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username||"")||!password||/[\r\n\0]/.test(username))throw Error("Saved SMTP credentials required; values are not logged.");
const audit=enabled?null:randomBytes(32).toString("hex");
if(audit)await fs.writeFile("/tmp/email-registration-audit-token",audit,{mode:0o600});
let testDomains=["maildrop.cc"];
try{
 const fixture=JSON.parse(await fs.readFile("/tmp/email-registration-mailtm-mailboxes.json","utf8"));
 if(/^[a-z0-9.-]+$/.test(fixture.domain))testDomains.push(fixture.domain);
}catch(e){if(e.code!=="ENOENT")throw e;}
const configuration={enabled,smtp:{host:"mailcluster.loopia.se",port:587,username,password},...(audit?{auditHash:createHash("sha256").update(audit).digest("hex"),auditRecipientDomains:testDomains}:{})};
const php="<?php\nif(!defined('EMAIL_REGISTRATION_INTERNAL')){http_response_code(404);exit;}\nreturn json_decode(base64_decode('"+Buffer.from(JSON.stringify(configuration)).toString("base64")+"'),true,512,JSON_THROW_ON_ERROR);\n";
const client=await connect();
try{
 for(const host of ["szakmester.hu","masterbun.ro","fachmeister.eu","mojmajstor.eu","dobrymistrz.pl","werkbijons.eu"]){
  const dir="/"+host+"/private-data",file=dir+"/email-registration-config.php";
  await client.ensureDir(dir);
  await client.uploadFrom(Readable.from(php),file);
  await client.send("SITE CHMOD 600 "+file);
  console.log(host+": private authenticated SMTP configured; ordinary registration "+(enabled?"open":"closed"));
 }
}finally{client.close();}
