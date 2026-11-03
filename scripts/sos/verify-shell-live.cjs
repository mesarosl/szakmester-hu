"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs/promises");
const {parseHTML}=require("../node_modules/linkedom");
const origin="https://www.szakmester.hu";
async function html(path){
 const response=await fetch(origin+path,{signal:AbortSignal.timeout(30000)});
 assert(response.ok,"Public route unavailable: "+path);
 assert((response.headers.get("content-type")||"").includes("text/html"),"Not an HTML page: "+path);
 return parseHTML(await response.text()).document;
}
(async()=>{
 const [sos,market]=await Promise.all([html("/sos-mentoszolgalat.php"),html("/premium-shop/index.php")]);
 assert.equal(sos.querySelector("header").outerHTML,market.querySelector("header").outerHTML,"SOS header is not the approved shared header");
 assert.equal(sos.querySelector("footer").outerHTML,market.querySelector("footer").outerHTML,"SOS footer is not the approved shared footer");
 assert.equal(sos.querySelectorAll("footer").length,1);
 assert(sos.querySelector(".market-site-page > footer[data-platform-final-footer]"));
 assert(!sos.querySelector(".sos-header,.sos-footer,.sos-site-navigation,.sos-mobile-navigation"));
 const links=[...sos.querySelectorAll("a")];
 assert(!links.some(a=>a.textContent.trim()==="Webshop"||/\/(?:#\/)?webshop(?:$|[?#])/.test(a.getAttribute("href"))),"Legacy Webshop name or destination remains");
 const target=links.filter(a=>a.textContent.trim()==="Online piac és bérlés");
 assert(target.length>=3);
 target.forEach(a=>assert.equal(a.getAttribute("href"),origin+"/premium-shop/index.php"));
 assert(market.querySelector("#master-market"),"Market URL returned a fallback page");
 assert.equal(market.querySelector("h1").textContent.trim(),"Online piac és bérlés");
 const baseline=parseHTML(await fs.readFile("generated-artifacts/sos-shared-shell/before.html","utf8")).document;
 const fields=d=>[...d.querySelectorAll("#sos-app input,#sos-app select,#sos-app textarea")].map(n=>[n.tagName,n.id,n.getAttribute("name"),n.getAttribute("type"),n.hasAttribute("required")]);
 assert.deepEqual(fields(sos),fields(baseline),"An existing SOS field changed");
 const images=d=>[...d.querySelectorAll("#sos-app picture img")].map(n=>[n.getAttribute("src"),n.getAttribute("alt")]);
 assert.deepEqual(images(sos),images(baseline),"The approved SOS story changed");
 const css=sos.querySelector('link[href*="/css/sos.css?"]');
 assert(css,"Versioned SOS stylesheet missing");
 const response=await fetch(new URL(css.getAttribute("href"),origin+"/sos-mentoszolgalat.php"),{signal:AbortSignal.timeout(30000)});
 assert(response.ok);assert(Buffer.from(await response.arrayBuffer()).equals(await fs.readFile("artifacts/szakmester/public/css/sos.css")),"Public SOS style is stale");
 const receipt={site:"szakmester.hu",sharedHeaderMatches:true,sharedFooterMatches:true,legacyWebshopAbsent:true,marketTargetVerified:true,sosFieldsPreserved:true,storyImagesPreserved:true,versionedStylesVerified:true};
 await fs.writeFile("generated-artifacts/sos-shared-shell/verified.json",JSON.stringify(receipt,null,2));
 console.log("LIVE SOS SHELL VERIFIED",JSON.stringify(receipt));
})().catch(error=>{console.error(error.message);process.exitCode=1;});
