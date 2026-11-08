"use strict";
// Regenerate the native HTML asset from the reviewed, rendered HU reference.
const fs=require("node:fs"),assert=require("node:assert/strict");
const {parseHTML}=require("../node_modules/linkedom");
const reference=JSON.parse(fs.readFileSync("generated-artifacts/shop-footer/home.json","utf8"));
const {document}=parseHTML(reference.html),footer=document.querySelector("footer");
assert(footer&&footer.textContent.includes("Kategóriák – mesterségek leírása"));
assert(footer.querySelector('a[aria-label="Instagram"]'));
for(const node of [footer,...footer.querySelectorAll("*")]){
 for(const attr of [...node.attributes]){
  if(attr.name==="style"||attr.name==="aria-current"||attr.name.startsWith("data-review-")||attr.name==="data-tip-title-orange")node.removeAttribute(attr.name);
 }
}
assert.equal(footer.querySelectorAll("script").length,0);
fs.writeFileSync("artifacts/szakmester/public/php/templates/market-site-footer.html",footer.outerHTML+"\n");
console.log("Generated native footer from reviewed live reference.");
