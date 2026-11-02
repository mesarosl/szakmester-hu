import fs from "node:fs/promises";
import {randomBytes} from "node:crypto";
const origin="https://www.szakmester.hu",base="generated-artifacts/hu-owner-audit",results=[],markers=[];
const get=await fetch(origin+"/php/contact.php",{signal:AbortSignal.timeout(20000)}),configuration=await get.json();
if(!get.ok||!configuration.csrf)throw Error("Contact session unavailable");
const cookie=get.headers.getSetCookie().map(x=>x.split(";")[0]).join("; ");
async function send(body,csrf=configuration.csrf){
 const r=await fetch(origin+"/php/contact.php",{method:"POST",headers:{Origin:origin,Cookie:cookie,"Content-Type":"application/json","X-CSRF-Token":csrf},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
 const data=await r.json();return{status:r.status,ok:data.ok===true};
}
const common={name:"szakmester.hu",email:"info@szakmester.hu",message:"Saját éles kapcsolatfelvételi ellenőrzés."};
const badToken=await send(common,"invalid");
if(badToken.status!==403)throw Error("Contact CSRF protection failed");
results.push({check:"contact_wrong_csrf",...badToken,expectedRejection:true});
const badEmail=await send({...common,email:"invalid"});
if(badEmail.status!==422)throw Error("Contact invalid email accepted");
results.push({check:"contact_invalid_email",...badEmail,expectedRejection:true});
const catalog=await(await fetch(origin+"/data/categories.json")).json();
const category=catalog.find(x=>x.isActive!==false&&x.name==="Asztalos");
if(!category)throw Error("Existing inquiry category unavailable");
const missingConsent=await send({...common,channel:"advertising",company:"szakmester.hu",phone:"+36 30 654 7123",category:category.slug,consent:false,website:""});
if(missingConsent.status!==422)throw Error("Advertising consent not enforced");
results.push({check:"advertising_missing_consent",...missingConsent,expectedRejection:true});
for(const channel of ["contact","advertising"]){
 const id="SAJAT-ELLENORZES-"+randomBytes(10).toString("hex");
 const body={...common,channel,message:`Saját, engedélyezett éles technikai ellenőrzés. Azonosító: ${id}. Ez nem ügyféligény, megrendelés vagy visszahívási kérés. A kapcsolatfelvételi űrlap és a levelezés tényleges működését ellenőrizzük a saját elérhetőségeinkkel.`};
 if(channel==="advertising")Object.assign(body,{company:"szakmester.hu",phone:"+36 30 654 7123",category:category.slug,consent:true,website:""});
 const result=await send(body);
 results.push({check:"own_"+channel+"_message",...result,deliveryNotYetAssumed:true});
 if(result.status!==200||!result.ok)throw Error("Own contact send failed: "+channel+" HTTP "+result.status);
 markers.push({channel,id});await fs.writeFile(base+"/private/message-markers.json",JSON.stringify(markers),{mode:0o600});
}
await fs.writeFile(base+"/contact-proof.json",JSON.stringify({at:new Date().toISOString(),results},null,2),{mode:0o600});
console.log(JSON.stringify({negativeChecks:3,ownMessagesAccepted:2,otherRecipients:0,actualDeliveryPendingInboxConfirmation:true}));
