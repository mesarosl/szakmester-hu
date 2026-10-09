const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const source=fs.readFileSync("scripts/ad-slider/network-ad-slider.js","utf8");
const config=JSON.parse(fs.readFileSync("scripts/slogan-engine/config.json","utf8"));
const expected=Object.fromEntries(Object.entries(config.domains).map(([host,token])=>[host,token[1]]));
expected["at.fachmeister.eu"]=config.austrian[1];
for(const [host,slogan] of Object.entries(expected)) {
  const market=host==="szakmester.hu"||host==="mesterek-szakemberek.hu"?"hu":"international";
  let observer,added=[];
  const headers=[{textContent:"Old desktop slogan"},{textContent:"Old mobile slogan"}];
  const label={tagName:"DIV",textContent:"✦ Szakmester Kereső ✦",classList:{contains:()=>false},appendChild:n=>added.push(n),closest:()=>null};
  const document={
    currentScript:{dataset:{market},src:"https://"+host+"/js/network-ad-slider.js"},documentElement:{},head:{appendChild(){}},
    createElement:()=>({dataset:{},style:{},setAttribute(){}}),
    querySelector:s=>s==="[data-finder-slogan]" ? added[0]||null : null,
    querySelectorAll:s=>s.startsWith("main ") ? [label] : headers
  };
  const location={hostname:"www."+host,pathname:"/",hash:""};
  vm.runInNewContext(source,{URL,document,location,window:{PlatformSlogan:{slogan},addEventListener(){}},MutationObserver:class{constructor(fn){observer=fn;}observe(){}},fetch:()=>new Promise(()=>{}),setTimeout:()=>0,setInterval:()=>0,console});
  headers.forEach(h=>assert.equal(h.textContent,slogan));
  assert.equal(added.length,market==="hu"?1:0);
  if(market==="hu")assert.equal(added[0].textContent,"Ide egy szakmester kell!");
  observer([{target:{closest:()=>null}}]);
  assert.equal(added.length,market==="hu"?1:0);
}
console.log("All 14 exact host slogans plus Austria, desktop/mobile headers, finder-only legacy copy and no duplicate insertion passed.");