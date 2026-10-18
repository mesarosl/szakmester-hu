"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs");
const out="generated-artifacts/package-repair",root="/szakmester.hu/public_html";
function inject(html,version){
 const cleaned=html.replace(/<script\b[^>]*data-hu-approved-package-prices[^>]*>\s*<\/script>\s*/gi,"");
 if(!cleaned.includes("</head>"))throw Error("Missing HTML head");
 return cleaned.replace("</head>",'<script defer data-hu-approved-package-prices src="/js/hu-approved-package-prices.js?v='+version+'"></script>\n</head>');
}
(async()=>{
 const script=await fs.readFile(__dirname+"/hu-approved-prices.js");
 execFileSync("node",["--check"],{input:script});
 const version=sha(script).slice(0,12);
 const entries=[{name:"js/hu-approved-package-prices.js",after:script,before:null}];
 const before=async name=>fs.readFile(out+"/before/"+name);
 const pricingBytes=await before("data/pricing-default.json"),pricing=JSON.parse(pricingBytes);
 const amounts={minimalista:"1 100 Ft/hó",profi:"1 700 Ft/hó",maximalista:"3 200 Ft/hó"};
 for(const slug of Object.keys(amounts)){
  const plan=pricing.plans.find(p=>p.slug===slug);if(!plan)throw Error("Missing approved plan: "+slug);
  plan.price=amounts[slug];
 }
 entries.push({name:"data/pricing-default.json",before:pricingBytes,after:Buffer.from(JSON.stringify(pricing,null,2)+"\n")});
 const apiBefore=await before("php/pricing.php");
 const api=apiBefore.toString().replace("// Prices are for the administrator only: never include them in the public API.","// The owner approved publishing the Hungarian monthly fees.")
  .replace("        'description' => $plan['description'] ?? '',","        'description' => $plan['description'] ?? '',\n        'price' => is_string($plan['price'] ?? null) ? $plan['price'] : '',");
 if(api===apiBefore.toString()||!api.includes("'price' =>"))throw Error("Public pricing anchor missing");
 entries.push({name:"php/pricing.php",before:apiBefore,after:Buffer.from(api)});
 const adminBefore=await before("admin/index.php");
 const admin=adminBefore.toString().replace("Ár (csak admin, nem publikus)","Havidíj (nyilvánosan megjelenik)").replace('placeholder="Később megadható"','placeholder="Például: 1 100 Ft/hó"');
 if(admin===adminBefore.toString())throw Error("Admin price-label anchor missing");
 entries.push({name:"admin/index.php",before:adminBefore,after:Buffer.from(admin)});
 const htmlBefore=await before("index.html");
 entries.push({name:"index.html",before:htmlBefore,after:Buffer.from(inject(htmlBefore.toString(),version))});
 for(const e of entries)if(e.name.endsWith(".php"))execFileSync("php",["-l"],{input:e.after});
 if(process.argv.includes("--prepare-only")){
  for(const e of entries.filter(e=>!["index.html","admin/index.php"].includes(e.name))){
   const target="artifacts/szakmester/public/"+e.name;await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,e.after);
  }
  const index="artifacts/szakmester/index.html";await fs.writeFile(index,inject(await fs.readFile(index,"utf8"),version));
  console.log("Prepared HU package-price projection, local defaults and scoped display.");return;
 }
 const c=await connect();
 try{
  // If an administrator has since created an override, do not silently replace it.
  if(await read(c,root+"/admin-data/pricing.json")!==null)throw Error("New live admin-managed pricing override: inspect it before release");
  for(const e of entries){
   const live=await read(c,root+"/"+e.name);
   if((live===null)!==(e.before===null)||(live&&sha(live)!==sha(e.before)))throw Error("Concurrent live change: "+e.name);
  }
  const receipt=[];
  for(const e of entries){
   const live=await read(c,root+"/"+e.name);
   if((live===null)!==(e.before===null)||(live&&sha(live)!==sha(e.before)))throw Error("Concurrent live change: "+e.name);
   const stage=root+"/"+e.name+".package-price-stage";
   try{
    await c.uploadFrom(Readable.from(e.after),stage);
    if(sha(await read(c,stage))!==sha(e.after))throw Error("Stage mismatch: "+e.name);
    await c.rename(stage,root+"/"+e.name);
    if(sha(await read(c,root+"/"+e.name))!==sha(e.after))throw Error("Readback mismatch: "+e.name);
   }finally{await c.remove(stage).catch(()=>{});}
   receipt.push({name:e.name,sha:sha(e.after)});
  }
  await fs.writeFile(out+"/release.json",JSON.stringify({scope:"HU approved monthly fees and Profi gift display",version,files:receipt},null,2));
  console.log("Published "+receipt.length+" targeted HU files; existing features, managed stores, account packages and all other sites untouched.");
 }finally{c.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
