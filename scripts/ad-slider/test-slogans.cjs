const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const source=fs.readFileSync("scripts/ad-slider/network-ad-slider.js","utf8");
const expected={hu:"Dolgozzunk együtt!",de:"Arbeiten wir zusammen!",at:"Arbeiten wir zusammen!",si:"Delajmo skupaj!",hr:"Radimo zajedno!",ba:"Radimo zajedno!",me:"Radimo zajedno!",rs:"Radimo zajedno!","rs-cyr":"Радимо заједно!",mk:"Да работиме заедно!",nl:"Laten we samenwerken!",ro:"Să lucrăm împreună!",pl:"Pracujmy razem!",it:"Lavoriamo insieme!"};
for(const [market,slogan] of Object.entries(expected)) {
  let observer,added=[];
  const headers=[{textContent:"Old desktop slogan"},{textContent:"Old mobile slogan"}];
  const label={tagName:"DIV",textContent:"✦ Szakmester Kereső ✦",classList:{contains:()=>false},appendChild:n=>added.push(n),closest:()=>null};
  const document={
    currentScript:{dataset:{market}},documentElement:{},
    createElement:()=>({dataset:{},style:{}}),
    querySelector:s=>s==="[data-finder-slogan]" ? added[0]||null : null,
    querySelectorAll:s=>s.startsWith("main ") ? [label] : headers
  };
  const location={hostname:"www.szakmester.hu",pathname:"/",hash:""};
  vm.runInNewContext(source,{document,location,window:{addEventListener(){}},MutationObserver:class{constructor(fn){observer=fn;}observe(){}},fetch:()=>new Promise(()=>{}),setTimeout:()=>0,setInterval:()=>0,console});
  headers.forEach(h=>assert.equal(h.textContent,slogan));
  assert.equal(added.length,market==="hu"?1:0);
  if(market==="hu")assert.equal(added[0].textContent,"Ide egy szakmester kell!");
  observer([{target:{closest:()=>null}}]);
  assert.equal(added.length,market==="hu"?1:0);
}
console.log("All 14 local slogans, desktop/mobile headers, finder-only legacy copy and no duplicate insertion passed.");