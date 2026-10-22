import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import fs from "node:fs";
const source=fs.readFileSync(new URL("../../public/js/hu-slider-seo.js",import.meta.url),"utf8");
function run(path="/"){
 const make=(src,alt)=>({attrs:{src,alt},complete:true,naturalWidth:640,naturalHeight:320,
  getAttribute(k){return this.attrs[k]??null;},setAttribute(k,v){this.attrs[k]=v;},hasAttribute(k){return k in this.attrs;},closest(){return null;}});
 const images=[make("/images/asztalos.webp",""),make("/images/mas.webp","Asztalos fát csiszol a műhelyben"),make("/images/brand-logo.webp","")];
 const catalog={textContent:JSON.stringify([{url:"https://www.szakmester.hu/images/asztalos.webp",caption:"Asztalosmunka a műhelyben"}]),dataset:{path}};
 const root={closest:()=>null,querySelectorAll:()=>images};
 const document={currentScript:{src:"https://www.szakmester.hu/js/hu-slider-seo.js"},documentElement:{},
  getElementById:id=>id==="hu-slider-image-catalog"?catalog:null,querySelectorAll:()=>[root],addEventListener(){}};
 const location={href:"https://www.szakmester.hu"+path,pathname:path,hash:""};
 vm.runInNewContext(source,{document,location,window:{},URL,Map,Set,console,AbortController,
  MutationObserver:class{observe(){}},requestAnimationFrame:fn=>fn(),addEventListener(){}});
 return images;
}
test("existing carousel images receive meaningful metadata without changing sources or existing descriptions",()=>{
 const images=run();
 assert.equal(images[0].attrs.alt,"Asztalosmunka a műhelyben");
 assert.equal(images[0].attrs.title,"Asztalosmunka a műhelyben");
 assert.equal(images[0].attrs.width,"640");assert.equal(images[0].attrs.height,"320");
 assert.equal(images[0].attrs.src,"/images/asztalos.webp");
 assert.equal(images[1].attrs.alt,"Asztalos fát csiszol a műhelyben");
 assert.equal(images[2].attrs.alt,"","Decorative logos are not keyword stuffing");
});
test("account and registration sliders are not inspected or exposed",()=>{
 for(const path of ["/regisztracio/mester","/fiok","/admin"]){
  const images=run(path);assert.equal(images[0].attrs.alt,"");assert.equal(images[0].attrs.title,undefined);
 }
});
