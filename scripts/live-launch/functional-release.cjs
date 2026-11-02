"use strict";
const fs=require("node:fs/promises"),path=require("node:path"),{Readable}=require("node:stream"),{execFileSync}=require("node:child_process");
const {connect,read,sha}=require("../daily-tips/remote.cjs"),{parseHTML}=require("../node_modules/linkedom");
const out="generated-artifacts/hu-functional-audit",root="/szakmester.hu/public_html";
async function main(){
 const oldReceipt=JSON.parse(await fs.readFile("generated-artifacts/hu-live-launch/receipt.json"));
 const home=await(await fetch("https://www.szakmester.hu/")).text(),{document}=parseHTML(home);
 const image=document.querySelector('meta[property="og:image"]')?.getAttribute("content");
 if(!image?.startsWith("https://www.szakmester.hu/"))throw Error("Verified local share image missing");
 const img=await fetch(image,{method:"HEAD"});if(!img.ok||!img.headers.get("content-type")?.startsWith("image/"))throw Error("Share image unavailable");
 const cartAnchorFix=process.argv.includes("--cart-anchor");
 const cartFix=process.argv.includes("--cart")||cartAnchorFix;
 const backup=oldReceipt.backup+"/functional-"+Date.now();
 const protectedResponse=await fetch("https://www.szakmester.hu/"+oldReceipt.backup+"/manifest.json");if(protectedResponse.status!==403)throw Error("Backup HTTP protection not confirmed");
 const c=await connect(),receipt={at:new Date().toISOString(),backup,changes:[]};
 try{
  for(const file of cartAnchorFix?["js/market-commerce.js"]:cartFix?["js/market-commerce.js","css/market-commerce.css"]:["sitemap.xml","php/sos-view.php"]){
   const before=await read(c,root+"/"+file);if(!before)throw Error("Live source missing");
   let text=before.toString();
   if(cartAnchorFix&&file==="js/market-commerce.js"){
    if(!text.includes("market.prepend(root);"))throw Error("Cart anchor contract changed");
    text=text.replace("market.prepend(root);",'(market.matches("main") ? market : market.querySelector("main") || market).prepend(root);');
   }else if(file==="js/market-commerce.js"){
    const needle="document.body.append(root);";
    if(!text.includes(needle)||text.includes("mobileMarketCart"))throw Error("Commerce placement contract changed");
    text=text.replace(needle,`const mobileCartViewport = window.matchMedia("(max-width: 767px)");
  function placeCommerceCart() {
    if (market && mobileCartViewport.matches) {
      root.dataset.mobileMarketCart = "true";
      market.prepend(root);
    } else {
      delete root.dataset.mobileMarketCart;
      document.body.append(root);
    }
  }
  placeCommerceCart();
  if (mobileCartViewport.addEventListener) mobileCartViewport.addEventListener("change", placeCommerceCart);
  else mobileCartViewport.addListener(placeCommerceCart);`);
   }else if(file==="css/market-commerce.css"){
    text+='\n@media (max-width: 767px) { #market-commerce-ui[data-mobile-market-cart] .sm-commerce-cart-trigger { position: static; margin: 0 0 16px auto; transform: none; } }\n';
   }else if(file==="sitemap.xml"){
    let count=0;text=text.replace(/\s*<url>\s*<loc>https:\/\/www\.szakmester\.hu\/regisztracio\/(?:mester|munkas)<\/loc>[\s\S]*?<\/url>/g,()=>{count++;return"";});
    if(count!==2)throw Error("Expected only the two private signup sitemap entries");
   }else{
    const needle="<title>SOS szakipari segítség – Szakmester.hu</title>";
    if(!text.includes(needle)||text.includes('property="og:title"'))throw Error("SOS head contract changed");
    const desc=text.match(/<meta name="description" content="([^"]+)"/)?.[1];if(!desc)throw Error("SOS description missing");
    text=text.replace(needle,needle+'\n<meta property="og:type" content="website"><meta property="og:locale" content="hu_HU"><meta property="og:site_name" content="Szakmester.hu">\n<meta property="og:title" content="SOS szakipari segítség – Szakmester.hu"><meta property="og:description" content="'+desc+'">\n<meta property="og:url" content="https://www.szakmester.hu/sos-mentoszolgalat.php"><meta property="og:image" content="'+image+'">\n<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="SOS szakipari segítség – Szakmester.hu"><meta name="twitter:description" content="'+desc+'"><meta name="twitter:image" content="'+image+'">');
   }
   const after=Buffer.from(text),dest=out+"/patch/"+file;await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700});await fs.writeFile(dest,after,{mode:0o600});
   if(file.endsWith(".php"))execFileSync("php",["-l",dest],{stdio:"pipe"});
   if(file.endsWith(".js"))execFileSync("node",["--check",dest],{stdio:"pipe"});
   const save=root+"/"+backup+"/"+file;await c.ensureDir(path.posix.dirname(save));await c.uploadFrom(Readable.from(before),save);if(!(await read(c,save))?.equals(before))throw Error("Backup verification failed");
   if(!(await read(c,root+"/"+file))?.equals(before))throw Error("Concurrent source change");
   const stage=root+"/"+file+".functional-stage";await c.uploadFrom(Readable.from(after),stage);if(!(await read(c,stage))?.equals(after))throw Error("Staged mismatch");
   await c.rename(stage,root+"/"+file);if(!(await read(c,root+"/"+file))?.equals(after))throw Error("Live mismatch");
   await fs.writeFile("artifacts/szakmester/public/"+file,after);
   receipt.changes.push({file,before:sha(before),after:sha(after)});
   await fs.writeFile(out+(cartAnchorFix?"/cart-anchor-release.json":cartFix?"/cart-release.json":"/release.json"),JSON.stringify(receipt,null,2),{mode:0o600});console.log("Verified live correction:",file);
  }
 }finally{c.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
