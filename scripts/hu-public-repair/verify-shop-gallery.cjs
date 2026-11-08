"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs/promises");
const origin="https://www.szakmester.hu";
async function get(path){const r=await fetch(origin+path,{signal:AbortSignal.timeout(20000)});return {r,text:await r.text()}}
(async()=>{
 const products=JSON.parse((await get("/php/master-suite.php?action=products")).text).products;
 const ids=["2975ec23370b23b76e30ae961fe75a53","2ee343264507a47ac8a270a482a0b347"];
 for(const id of ids){
  const p=products.find(p=>p.id===id);assert(p);assert.equal(p.images.length,16);
  assert.equal(p.variants.length,36);assert.equal(p.price,6999);assert.equal(p.previousPrice,9999);
  assert.equal(p.madeToOrder,true);assert.equal(p.stock,null);
  for(const color of new Set(p.variants.map(v=>v.color))){
   const images=p.images.filter(im=>im.color===color);
   assert.deepEqual(images.map(im=>im.view),["front","side","back","detail"]);
   assert.equal(new Set(images.map(im=>im.url)).size,4);
  }
  assert(p.images.every(im=>!im.mediaKey&&im.alt));
  for(const n of [0,15,16]){
   const r=await fetch(origin+`/premium-shop/image.php?id=${id}&n=${n}`,{method:"HEAD",signal:AbortSignal.timeout(15000)});
   assert.equal(r.status,n===16?404:200);
   if(n!==16)assert.match(r.headers.get("content-type"),/^image\/webp/);
  }
 }
 const categories=JSON.parse(await fs.readFile("generated-artifacts/hu-shop-product-redesign/public-categories.json","utf8"));
 const polo="SHOP210_SZAKMESTER_POLOK",rental=categories.find(c=>c.transaction_type==="RENTAL").seed_key;
 for(const [type,key]of [["sale",polo],["all",polo],["rental",rental]]){
  const {r,text}=await get(`/php/master-suite.php?action=products&type=${type}&category=${key}`);
  const data=JSON.parse(text);assert.equal(r.status,200);assert(data.ok);
  if(key===polo)assert.equal(data.total,2);
 }
 assert.equal((await get("/php/master-suite.php?action=products&type=sale&category=NONEXISTENT_1")).r.status,422);
 for(const [type,key,index]of [["sale",polo,true],["rental",rental,false]]){
  const {r,text}=await get(`/premium-shop/category.php?type=${type}&category=${key}`);
  assert.equal(r.status,200);assert.equal((text.match(/<title>/g)||[]).length,1);
  assert.match(text,/rel="canonical"/);assert.match(text,/BreadcrumbList/);
  assert(text.includes(`content="${index?"index, follow":"noindex, follow"}"`));
 }
 assert.equal((await get("/premium-shop/category.php?type=sale&category=NONEXISTENT_1")).r.status,404);
 const sitemap=(await get("/premium-shop/sitemap.php")).text;
 assert(sitemap.includes("category.php?type=sale&amp;category="+polo));
 assert((await get("/robots.txt")).text.includes("Sitemap: "+origin+"/premium-shop/sitemap.php"));
 console.log("PASS: live products/variants/prices, 32 color-tagged photos, first/last public images, out-of-range protection, SALE/RENTAL filtering, category metadata and sitemap discovery.");
})().catch(e=>{console.error(e);process.exitCode=1});
