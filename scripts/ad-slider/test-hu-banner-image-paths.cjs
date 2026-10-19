"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync("artifacts/szakmester/public/js/banner-studio-live.js","utf8");
const start=source.indexOf("  function validBannerUrl("),end=source.indexOf("\n  function ",start+1);
assert(start>=0&&end>start);
function resolver(origin,basePath){
  const context={URL,basePath,usableText:value=>typeof value==="string"?value.trim():"",
    window:{location:new URL(origin+"/")}};
  vm.createContext(context);
  vm.runInContext(source.slice(start,end)+"\nglobalThis.resolve=validBannerUrl;",context);
  return context.resolve;
}
const preview=resolver("https://preview.example","/szakmester");
for(const value of ["/images/hero-2.png","images/hero-2.png","/szakmester/images/hero-2.png","https://preview.example/images/hero-2.png"]){
  assert.equal(preview(value,true),"https://preview.example/szakmester/images/hero-2.png");
}
assert.equal(preview("/uploads/photo.webp?size=large#photo",true),"https://preview.example/szakmester/uploads/photo.webp?size=large#photo");
assert.equal(preview("https://cdn.example/tradesperson.jpg",true),"https://cdn.example/tradesperson.jpg");
assert.equal(preview("https://www.szakmester.hu/images/hero-2.png",true),"https://www.szakmester.hu/images/hero-2.png");
for(const value of ["javascript:alert(1)","//foreign.example/a.jpg","/\\foreign.example/a.jpg","data:image/png;base64,AAAA"]){
  assert.equal(preview(value,true),null);
}
const live=resolver("https://www.szakmester.hu","");
assert.equal(live("/images/hero-2.png",true),"https://www.szakmester.hu/images/hero-2.png");
assert.equal(live("images/hero-2.png",true),"https://www.szakmester.hu/images/hero-2.png");
console.log("PASS correct HU artifact image paths, no duplicate prefix, preserved explicit external images, unchanged live-root paths and unsafe-URL rejection.");
