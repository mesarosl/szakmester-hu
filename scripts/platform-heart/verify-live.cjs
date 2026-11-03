"use strict";
// Real native-owner authorization; never prints/persists credentials or cookies.
// No release is approved here. At most an INITIAL pending reference is prepared.
const fs=require("node:fs/promises"),{sha}=require("../daily-tips/remote.cjs");
const origin="https://www.szakmester.hu",out="generated-artifacts/platform-heart";
const timeout=()=>AbortSignal.timeout(45000);
async function get(url,options={}){
 return fetch(origin+url,{...options,signal:timeout(),redirect:options.redirect||"follow"});
}
function ensure(ok,message){if(!ok)throw Error(message);}
(async()=>{
 const publicResponse=await get("/php/platform-heart.php");
 ensure(publicResponse.ok,"A nyilvános ellenőrző nem elérhető.");
 const status=await publicResponse.json();
 ensure(status.schemaVersion===1&&status.mode==="owner-approval"&&!status.manifest&&!status.changes,"Hibás vagy túl bő nyilvános válasz.");
 const home=await get("/"),html=await home.text();
 ensure(home.ok&&html.includes("platform-heart-bindings-v1.js")&&html.includes("platform-heart-v1.js"),"Hiányzó oldalkapcsolat.");
 for(const file of ["js/platform-heart-bindings-v1.js","js/platform-heart-v1.js","platform-heart/registry.json","platform-heart/locales/hu.json"]){
  const response=await get("/"+file+"?verify=platform-heart-v1");
  const bytes=Buffer.from(await response.arrayBuffer()),local=await fs.readFile("artifacts/szakmester/public/"+file);
  ensure(response.ok&&bytes.equals(local),"Az éles fájl eltér: "+file);
 }
 const anonymous=await get("/admin/?tab=platform-heart"),anonymousHtml=await anonymous.text();
 ensure(!anonymousHtml.includes('id="platform-heart-panel"'),"Belépés nélküli hozzáférés.");
 const direct=await get("/admin/platform-heart-controller.php");
 ensure(direct.status===403,"A közvetlen adminvezérlő nincs védve.");
 const denied=await get("/admin-data/platform-heart/active.json");
 ensure([403,404].includes(denied.status),"A privát jóváhagyási tár elérhető.");
 const password=process.env.SZAKMESTER_ADMIN_NEW_PASSWORD;
 ensure(!!password,"A meglévő főadmin-azonosító nem áll rendelkezésre az ellenőrzéshez.");
 const login=await get("/admin/",{method:"POST",redirect:"manual",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({login_role:"admin",login_user:"",login_pw:password})});
 const cookie=(login.headers.getSetCookie?.()||[]).map(x=>x.split(";")[0]).find(x=>x.startsWith("sz_adm4="));
 ensure(!!cookie&&[302,303].includes(login.status),"A meglévő főadmin-belépés nem sikerült.");
 const owner=async()=>{const response=await get("/admin/?tab=platform-heart",{headers:{Cookie:cookie}});ensure(response.ok,"Az új főadminnézet nem elérhető.");return response.text();};
 let panel=await owner();
 ensure(panel.includes('id="platform-heart-panel"')&&panel.includes("Jóváhagyásra váró változatok"),"A valódi adminhéj nem jeleníti meg a vezérlőt.");
 const csrf=panel.match(/name="heart_csrf" value="([^"]+)"/)?.[1];ensure(!!csrf,"Hiányzó szerveroldali CSRF.");
 const rejected=await get("/admin/?tab=platform-heart",{method:"POST",headers:{Cookie:cookie,Origin:origin,"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({heart_action:"capture",heart_csrf:"invalid",heart_reason:"MUST NOT BE SAVED"})});
 ensure(rejected.status===400,"A hibás CSRF nem tiltott.");
 const refresh=process.argv.includes("--refresh-reference");
 const prepared=process.argv.includes("--prepare-reference")||refresh;
 const obsolete=refresh?[...panel.matchAll(/<article class="card">([\s\S]*?)<\/article>/g)].filter(m=>m[1].includes("A tulajdonos által kért hivatalos szakmester.hu alapváltozat. A nyilvános elrendezés változatlan;")||m[1].includes("A tulajdonos által kért, képernyőmérethez igazított Tippek és trükkök:")||m[1].includes("A tulajdonos által kért SOS-javítás:")).map(m=>m[1].match(/name="heart_id" value="([a-f0-9]{64})"/)?.[1]).filter(Boolean):[];
 if(prepared&&status.state==="awaiting-approval"&&(!panel.includes('name="heart_id"')||refresh)){
  const customReason=process.argv.find(x=>x.startsWith("--reference-reason="))?.slice("--reference-reason=".length);
  const reason=customReason||(refresh?"A tulajdonos által kért, képernyőmérethez igazított Tippek és trükkök: legfeljebb 20 látható tipp, hét új képes fűtési tanács. Frissített hivatalos referenciajavaslat; elfogadása továbbra is külön tulajdonosi döntés.":"A tulajdonos által kért hivatalos szakmester.hu alapváltozat. A nyilvános elrendezés változatlan; az első elfogadás külön tulajdonosi jóváhagyást igényel.");
  const capture=await get("/admin/?tab=platform-heart",{method:"POST",redirect:"manual",headers:{Cookie:cookie,Origin:origin,"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({heart_action:"capture",heart_csrf:csrf,heart_reason:reason})});
  ensure(capture.status===303,"A referencia előkészítése nem sikerült.");
  panel=await owner();
  ensure(panel.includes('name="heart_id"')&&panel.includes("Hivatalos referencia elfogadása"),"A referencia nem jelent meg a valódi adminban.");
  for(const id of obsolete){
   const reject=await get("/admin/?tab=platform-heart",{method:"POST",redirect:"manual",headers:{Cookie:cookie,Origin:origin,"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({heart_action:"reject",heart_csrf:csrf,heart_id:id})});
   ensure(reject.status===303,"Az általunk készített elavult induló javaslat takarítása sikertelen.");
  }
 }
 const after=await (await get("/php/platform-heart.php")).json();
 ensure(after.state===status.state,"Az ellenőrzés nem hagyhat jóvá referenciát.");
 const receipt={at:new Date().toISOString(),publicConnected:true,publicFilesVerified:4,nativeOwnerLogin:true,nativeAdminPanel:true,invalidCsrfRejected:true,anonymousDenied:true,privateStoreDenied:true,referencePrepared:prepared&&panel.includes('name="heart_id"'),referenceApproved:false,state:after.state,homeResponseSha256:sha(Buffer.from(html)),privateBusinessDataWritten:false};
 await fs.mkdir(out,{recursive:true});await fs.writeFile(out+"/live-verification.json",JSON.stringify(receipt,null,2));
 console.log(JSON.stringify(receipt));
})().catch(e=>{console.error("Platform-heart verification:",e.code||e.message);process.exitCode=1;});
