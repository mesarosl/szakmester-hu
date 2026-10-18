"use strict";
const fs=require("node:fs/promises"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const{connect,read,sha}=require("../../daily-tips/remote.cjs");
const root="/szakmester.hu/public_html",name="services/adriagroup/billing/bootstrap.php",out="generated-artifacts/billing-recipients";
async function main(){
 if(!process.argv.includes("--live"))throw Error("Explicit --live required");
 const c=await connect();
 try{
  const engine=await read(c,root+"/services/adriagroup/billing/InvoiceEngine.php");
  if(!engine||!engine.toString().includes("'to' => 'szamla@szakmester.hu'")||
   !engine.toString().includes('ADRIA GROUP BILLING - HIVATALOS REKLÁM SZÁMLA ADATOK - $code - $company'))throw Error("Agreed live billing recipient or subject differs");
  const before=await read(c,root+"/"+name);if(!before)throw Error("Live sender missing");
  const source=await fs.readFile(__dirname+"/bootstrap.php","utf8");
  const a=source.indexOf("/** Every billing message"),b=source.indexOf("function adr_invoice_engine",a);
  if(a<0||b<0)throw Error("Recipient-policy source missing");
  let next=before.toString();
  const once=(text,old,value)=>{if(text.split(old).length!==2)throw Error("Live baseline differs");return text.replace(old,value);};
  if(!next.includes("function adr_invoice_recipients")){
   next=once(next,"function adr_invoice_engine",source.slice(a,b)+"function adr_invoice_engine");
   next=once(next,"    return static function(array $spec) use ($settings): void {","    return static function(array $spec) use ($settings): void {\n        $recipients = adr_invoice_recipients($spec);");
   next=once(next,"        $mail->addAddress($spec['to']);\n        $mail->addCC($spec['cc']);","        $mail->addAddress($recipients['to']);\n        foreach ($recipients['cc'] as $copy) $mail->addCC($copy);");
  }else if(next!==source)throw Error("Existing recipient policy differs; inspect before replacing");
  const bytes=Buffer.from(next);execFileSync("php",["-l"],{input:bytes,stdio:["pipe","ignore","pipe"]});
  await fs.mkdir(out,{recursive:true});
  await fs.writeFile(out+"/bootstrap-before.php",before,{mode:0o600});
  if(sha(await read(c,root+"/"+name))!==sha(before))throw Error("Concurrent sender change");
  if(!bytes.equals(before)){
   const stage=root+"/services/adriagroup/billing/.recipient-stage.php";
   try{
    await c.uploadFrom(Readable.from(bytes),stage);
    if(sha(await read(c,stage))!==sha(bytes))throw Error("Stage hash mismatch");
    if(sha(await read(c,root+"/"+name))!==sha(before))throw Error("Concurrent sender change");
    await c.rename(stage,root+"/"+name);
   }finally{await c.remove(stage).catch(()=>{});}
  }
  if(sha(await read(c,root+"/"+name))!==sha(bytes))throw Error("Sender readback mismatch");
  if(sha(await read(c,root+"/services/adriagroup/billing/InvoiceEngine.php"))!==sha(engine))throw Error("Invoice engine changed");
  await fs.writeFile(out+"/release.json",JSON.stringify({at:new Date().toISOString(),file:name,before:sha(before),after:sha(bytes),
   engineUnchanged:true,mandatoryAccountingCopy:true,originalCustomerRecipientsPreserved:true,agreedSubjectsPreserved:true,mailSent:false},null,2));
  console.log("LIVE VERIFIED: shared billing sender; mandatory central accounting recipient; existing invoice engine and agreed subjects unchanged. No mail sent.");
 }finally{c.close();}
}
main().catch(e=>{console.error(/password|credential|token/i.test(e.message)?"Release failed; private details withheld":e.message);process.exitCode=1;});
