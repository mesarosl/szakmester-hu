"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const {parseHTML}=require("../node_modules/linkedom");
const {webcrypto}=require("node:crypto");
const publicRoot="artifacts/szakmester/public/";
const html=fs.readFileSync("generated-artifacts/hu-shop-product-redesign/product.html","utf8");

(async()=>{
 for(const base of ["","/szakmester"]){
  const {document,window:dom}=parseHTML(html),memory=new Map();
  Object.defineProperty(dom.HTMLSelectElement.prototype,"value",{configurable:true,
   get(){return [...this.options].find(o=>o.hasAttribute("selected"))?.getAttribute("value")??this.options[0]?.getAttribute("value")??""},
   set(v){for(const option of this.options)option.toggleAttribute("selected",option.getAttribute("value")===String(v))}});
  const detail=document.getElementById("market-product-detail");
  detail.dataset.base=base;detail.dataset.commerceEndpoint=base+"/php/market-commerce.php";
  const location={href:"https://www.szakmester.hu"+base+"/premium-shop/product.php?id=2975ec23370b23b76e30ae961fe75a53"};
  const window={location,setTimeout:()=>{},addEventListener:()=>{},matchMedia:()=>({matches:false,addEventListener:()=>{}})};
  const sessionStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};
  const context=vm.createContext({window,document,location,sessionStorage,crypto:webcrypto,console,URL,Intl,TextEncoder,
   Event:dom.Event,CustomEvent:dom.CustomEvent,CSS:{escape:String},Image:class{},
   fetch:async()=>({ok:true,json:async()=>({ok:true,csrf:"test-only",account:null})})});
  vm.runInContext(fs.readFileSync(publicRoot+"js/market-product-gallery.js","utf8"),context);
  vm.runInContext(fs.readFileSync(publicRoot+"js/market-commerce.js","utf8"),context);
  const click=selector=>{const node=document.querySelector(selector);assert(node,selector);node.dispatchEvent(new dom.Event("click",{bubbles:true}))};
  click('button[data-color="Narancssárga"]');click('button[data-size="XL"]');
  document.querySelector("[data-detail-quantity]").value="2";
  click("[data-detail-add]");
  await new Promise(resolve=>setImmediate(resolve));
  const cart=JSON.parse(memory.get("szakmester-market-cart-v1")??"[]");
  assert.equal(cart.length,1);assert.equal(cart[0].variant,"XL · Narancssárga");
  assert.equal(cart[0].quantity,2);assert.equal(cart[0].price*cart[0].quantity,13998);
  assert.equal(document.querySelector("[data-cart-count]").textContent,"2");
  assert.equal(document.querySelectorAll("[data-gallery-index]").length,4);
 }
 console.log("PASS: real gallery → color/size variant → basket, both empty root prefix and /szakmester preview prefix.");
})().catch(e=>{console.error(e);process.exitCode=1});
