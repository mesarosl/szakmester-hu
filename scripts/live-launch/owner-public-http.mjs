import fs from "node:fs/promises";
const base="generated-artifacts/hu-owner-audit",root="https://www.szakmester.hu";
const paths=["/","/#/szakmesterek","/szakmesterek/asztalos","/#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok","/munka-feladas.php","/mester-adatlap-feladas.php","/munkat-keresok","/kontakt","/arjegyzek","/tippek-trukkok","/premium-shop/index.php?type=sale","/premium-shop/index.php?type=rental","/registration.php?country=hu&role=master","/registration.php?country=hu&role=worker","/registration.php?country=hu&role=megrendelo","/sos-mentoszolgalat.php"];
const rows=[];
for(const path of paths){
 const start=Date.now();
 try{
  const response=await fetch(root+path,{signal:AbortSignal.timeout(25000)}),firstByte=Date.now()-start,text=await response.text();
  const phpSourceExposed=/^\s*<\?php/.test(text),fatalPhp=/<b>(?:Fatal error|Parse error|Warning)<\/b>/i.test(text);
  const ok=response.ok&&!phpSourceExposed&&!fatalPhp&&/<html|<!doctype/i.test(text);
  rows.push({path,status:response.status,firstByte,total:Date.now()-start,htmlBytes:Buffer.byteLength(text),html:true,phpSourceExposed,fatalPhp,ok});
 }catch(e){rows.push({path,ok:false,error:e.name,milliseconds:Date.now()-start});}
}
await fs.writeFile(base+"/public-http-report.json",JSON.stringify({at:new Date().toISOString(),scope:"Production HTML requests, not complete client-rendered timing; hash routes share the server document.",rows},null,2),{mode:0o600});
console.log(JSON.stringify({publicHtmlRequests:rows.length,passed:rows.filter(r=>r.ok).length,failures:rows.filter(r=>!r.ok),slowestServerResponseMilliseconds:Math.max(...rows.filter(r=>r.firstByte).map(r=>r.firstByte))}));
