"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),{execFileSync}=require("node:child_process");
const {parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/hu-contact-address.js","utf8");
const {document}=parseHTML('<html><body><script src="https://www.szakmester.hu/js/hu-contact-address.js?v=2"></script><footer><li><svg class="lucide-map-pin"></svg><span>Régebbi cím<small data-hu-address-note>Régi figyelmeztetés</small></span></li><a href="/#/kontakt">Kontakt</a></footer></body></html>');
Object.defineProperty(document,"currentScript",{value:document.querySelector("script")});
let options;
const window={},context={document,window,location:{hostname:"www.szakmester.hu",hash:"",pathname:"/"},URL,Node:{TEXT_NODE:3},
 NodeFilter:{SHOW_TEXT:4},MutationObserver:class{observe(target,opts){options=opts;}},
 addEventListener(){},setTimeout:fn=>{fn();},fetch:async()=>({ok:true,json:async()=>({address:"Tesztváros – központi cím"})}),console};
vm.runInNewContext(source,context);
(async()=>{
 await new Promise(r=>setImmediate(r));
 const holder=document.querySelector("footer span");
 assert.equal(holder.firstChild.nodeValue,"Tesztváros – központi cím");
 assert.equal(holder.querySelector("[data-hu-address-note]"),null);
 assert.equal(document.querySelector("footer a").getAttribute("href"),"/#/kontakt");
 assert.equal(options.characterData,true);
 holder.firstChild.nodeValue="Újra megjelent régi cím";
 window.HuPublicPostalAddress.refresh();
 assert.equal(holder.firstChild.nodeValue,"Tesztváros – központi cím");
 assert.equal(window.HuPublicPostalAddress.version,2);
 const php=String.raw`require 'artifacts/szakmester/public/php/hu-public-postal-address.php';
 $html='<footer><a href="/#/kontakt">Kontakt</a><span>1111 Budapest, Szakmester utca 1.<small data-hu-address-note="">Minta</small></span></footer>';
 $out=huFooterPostalAddress($html,'Teszt & Cím');
 if(!str_contains($out,'Teszt &amp; Cím')||str_contains($out,'1111 Budapest')||str_contains($out,'data-hu-address-note'))throw new Exception('Postal replacement failed');
 if(!str_contains($out,'href="/#/kontakt"'))throw new Exception('Link changed');
 if(huFooterPostalAddress($html,'')!==$html)throw new Exception('Empty configuration invented address');
 echo "PHP template checks passed.\n";`;
 process.stdout.write(execFileSync("php",["-r",php],{encoding:"utf8"}));
 console.log("Footer address: DOM hydration, canonical source, safe escaping, and preserved links passed.");
})().catch(e=>{console.error(e);process.exitCode=1;});
