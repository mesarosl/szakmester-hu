"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const {parseHTML} = require("../../node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/cjs/index.js");

async function main() {
  const response = await fetch("https://www.szakmester.hu/php/daily-tips.php?country=hu",{signal:AbortSignal.timeout(15000)});
  assert.equal(response.status,200);
  const payload = await response.json();
  assert(payload.articles.length>0);
  const {window,document} = parseHTML("<html><head></head><body><section data-daily-tips><h2>Tippek</h2><div class='daily-tips-cards'></div></section></body></html>");
  const grid = document.querySelector(".daily-tips-cards");
  for (const article of payload.articles) {
    const card = document.createElement("article");
    card.className = "daily-tips-card"; card.id="daily-tip-"+article.id;
    const heading = document.createElement("h3"); heading.textContent=article.title;
    card.append(heading);grid.append(card);
  }
  const script = document.createElement("script");
  script.src="https://www.szakmester.hu/js/hu-tips-repair.js";
  Object.defineProperty(document,"currentScript",{value:script});
  const sandbox = {
    window,document,location:new URL("https://www.szakmester.hu/#/tippek-trukkok"),
    URL,URLSearchParams,navigator:{},Element:window.Element,Node:window.Node,
    MutationObserver:window.MutationObserver,
    fetch:async()=>({ok:true,json:async()=>payload}),
  };
  vm.runInNewContext(fs.readFileSync("scripts/hu-public-repair/tips.js","utf8"),sandbox);
  await new Promise(resolve=>setTimeout(resolve,30));
  const input=document.querySelector(".hu-tip-search__input");
  assert(input && !input.disabled);
  const cards=[...grid.children];
  assert.equal(cards.filter(card=>!card.hidden).length,payload.articles.length);
  const normalize=value=>String(value||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const article=payload.articles[0];
  const titleWord=normalize(article.title).match(/[a-z]{4,}/)[0];
  const headline=normalize(article.title+" "+article.excerpt);
  const bodyWord=normalize(article.body).match(/[a-z]{8,}/g).find(word=>!headline.includes(word));
  assert(bodyWord,"Need a real body-only word");
  function search(value) {input.value=value;input.dispatchEvent(new window.Event("input",{bubbles:true}));}
  search(bodyWord.toUpperCase());
  assert(!document.getElementById("daily-tip-"+article.id).hidden);
  console.log("PASS actual full-body word, absent from the title/excerpt:",bodyWord);
  search(titleWord+", "+bodyWord);
  assert(!document.getElementById("daily-tip-"+article.id).hidden);
  assert(document.querySelector(".hu-tip-search__count").textContent.includes("találat"));
  console.log("PASS multiple words, punctuation, case and accent normalization");
  search("nincsenilyentipp987654");
  assert(cards.every(card=>card.hidden));
  assert(!document.querySelector(".hu-tip-search__empty").hidden);
  console.log("PASS no-results state");
  let focused=false;input.focus=()=>{focused=true;};
  document.querySelector(".hu-tip-search__clear").dispatchEvent(new window.Event("click",{bubbles:true}));
  assert.equal(input.value,"");
  assert(focused);
  assert.equal(cards.filter(card=>!card.hidden).length,payload.articles.length);
  await new Promise(resolve=>setTimeout(resolve,20));
  assert.equal(document.querySelectorAll("[data-hu-tip-search]").length,1);
  console.log("PASS clear restores every article; observer does not duplicate toolbar");
}
main().catch(error=>{console.error(error.stack);process.exitCode=1;});
