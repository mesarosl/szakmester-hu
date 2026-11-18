"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { parseHTML } = require("../../node_modules/.pnpm/linkedom@0.18.12/node_modules/linkedom/cjs/index.js");
const tick = () => new Promise(resolve => setImmediate(resolve));
async function main() {
  const { window, document } = parseHTML("<html><body></body></html>");
  const calls = [], mounts = [], pending = [], timers = new Set();
  const nativeMount = (dialog, record) => {
    mounts.push(record);
    dialog.innerHTML = '<div class="hu-ad-detail"><header class="hu-ad-detail__hero"><button class="hu-master-dialog__close">Bezárás</button></header><div class="hu-ad-detail__content"><section class="hu-ad-detail__country-platform">Magyarország</section><section class="hu-ad-detail__section"><h3>Kapcsolat</h3></section><section class="hu-ad-detail__section"><h3>Bemutatkozás</h3></section></div></div>';
    return () => {};
  };
  window.HuAdDetail = { mount: nativeMount };
  // Linkedom has no native HTMLDialogElement; use its element base for this unit fixture only.
  const context = { window, document, HTMLDialogElement: window.HTMLElement, URL, Date, Intl, AbortController,
    setInterval: fn => { timers.add(fn); return fn; }, clearInterval: fn => timers.delete(fn),
    requestAnimationFrame: fn => fn(),
    fetch: (url, options) => {
      if(new URL(url).searchParams.has("recommendFor"))return Promise.resolve({ok:true,json:async()=>({ok:true,records:[]})});
      return new Promise(resolve => { calls.push({ url: String(url), options }); pending.push(resolve); });
    } };
  document.currentScript = { src: "https://www.szakmester.hu/js/hu-public-repair.js" };
  vm.runInNewContext(fs.readFileSync("scripts/hu-public-repair/premium-detail.js", "utf8"), context);
  const component = window.SMMasterModalComponent;
  const premiumMount = window.HuAdDetail.mount;
  window.HuAdDetail.mount = nativeMount;
  assert.equal(window.HuAdDetail.mount, premiumMount, "Cached native bootstraps must not replace premium ownership");
  vm.runInNewContext(fs.readFileSync("scripts/hu-public-repair/premium-detail.js", "utf8"), context);
  assert.equal(window.HuAdDetail.mount, premiumMount, "Repeated current bundles keep the same premium owner");
  const week = component.schedule({ openingHours: [{ day: 0, from: "22:00", to: "02:00" }, { day: 1, closed: true }] });
  assert.equal(component.openingStatus(week, new Date("2026-10-19T20:00:00Z")), "NYITVA");
  assert.equal(component.openingStatus(week, new Date("2026-10-19T23:00:00Z")), "NYITVA");
  assert.equal(component.openingStatus(week, new Date("2026-10-20T00:00:00Z")), "JELENLEG ZÁRVA");
  assert.equal(component.schedule({ openingHours: [{ day: 0, from: "28:00", to: "29:00" }] })[0], null);
  assert.equal(component.schedule({ openingHours: [{ day: 0, from: "00:00", to: "00:00" }] })[0], null);
  const officeRecord={openingHours:Array.from({length:7},(_,day)=>day===6?{day,closed:true}:{
    day,sessions:day===5?[{from:"09:00",to:"11:00"}]:[{from:"09:00",to:"12:00"},{from:"14:00",to:"18:00"}]
  })};
  const office=component.schedule(officeRecord);
  assert.equal(office[2].sessions.length,2);
  assert(office[2].label.includes("14:00"));
  for(const [date,status] of [
    ["2026-11-18T07:59:00Z","JELENLEG ZÁRVA"],["2026-11-18T08:00:00Z","NYITVA"],
    ["2026-11-18T10:59:00Z","NYITVA"],["2026-11-18T11:00:00Z","SZÜNET – nyitás 14:00"],
    ["2026-11-18T12:59:00Z","SZÜNET – nyitás 14:00"],["2026-11-18T13:00:00Z","NYITVA"],
    ["2026-11-18T16:59:00Z","NYITVA"],["2026-11-18T17:00:00Z","JELENLEG ZÁRVA"],
    ["2026-11-21T08:00:00Z","NYITVA"],["2026-11-21T10:00:00Z","JELENLEG ZÁRVA"],
    ["2026-11-22T09:00:00Z","JELENLEG ZÁRVA"],
  ]){
    assert.equal(component.openingStatus(office,new Date(date)),status,date);
    context.Date=class extends Date{constructor(...args){super(...(args.length?args:[date]));}};
    const badge=document.createElement("span");document.body.append(badge);
    component.registerCardStatus(badge,officeRecord);
    assert.equal(badge.textContent,status==="NYITVA"?"JELENLEG NYITVA":status,"Card "+date);
    assert.equal(badge.dataset.state,status==="NYITVA"?"open":"closed","Card color "+date);
    badge.remove();
    for(const file of ["scripts/hu-public-repair/ad-detail.js","artifacts/szakmester/public/js/hu-public-repair.js","artifacts/szakmester/public/js/hu-public-repair.category-ebf93d095712.js"]){
      const source=fs.readFileSync(file,"utf8"),start=source.indexOf("      const refresh=()=>{"),end=source.indexOf("      refresh();const timer=",start);
      assert(start>=0&&end>start);
      const board={style:{}};
      vm.runInNewContext(source.slice(start,end)+"refresh();",{Date:context.Date,Intl,board,
        week:officeRecord.openingHours,days:["Hétfő","Kedd","Szerda","Csütörtök","Péntek","Szombat","Vasárnap"]});
      if(status==="JELENLEG ZÁRVA")assert(board.textContent.startsWith(status),file+" "+date);
      else assert.equal(board.textContent,status,file+" "+date);
    }
  }
  context.Date=Date;
  console.log("PASS native and premium status plus card wording/color at every work, lunch and weekend boundary");
  console.log("PASS split weekday sessions, lunch break, Saturday and Sunday boundaries in Budapest time");
  const dialog = document.createElement("dialog"); document.body.append(dialog);
  const cleanup = component.init(dialog, { id: "master:real-A", kind: "master" });
  assert.equal(new URL(calls[0].url).searchParams.get("id"), "master:real-A");
  assert(!calls[0].url.includes("onboarding"));
  assert.equal(calls[0].options.cache, "no-store");
  const real = { id: "master:real-A", kind: "master", name: "<script>not HTML</script>", colors: { primaryColor: "#1188CC" }, openingHours: [] };
  pending.shift()({ ok: true, json: async () => ({ ok: true, country: "hu", record: real }) });
  await tick();
  assert.equal(mounts[0], real);
  assert.equal(dialog.style.getPropertyValue("--master-primary"), "#1188CC");
  assert.equal(dialog.querySelectorAll(".hu-premium-hours tr").length, 7);
  assert(dialog.textContent.includes("Nincs megadva"));
  assert(dialog.querySelector(".hu-premium-left"));
  cleanup(); assert.equal(timers.size, 1, "Only the module-wide card status refresh remains");
  const second = document.createElement("dialog"); document.body.append(second);
  const cancel = component.init(second, { id: "master:real-B", kind: "master" });
  cancel();
  pending.shift()({ ok: true, json: async () => ({ ok: true, country: "hu", record: { id: "master:real-B", kind: "master" } }) });
  await tick(); assert.equal(mounts.length, 1, "Closed dialog must not mount a late response");
  const third = document.createElement("dialog"); document.body.append(third);
  const finish = component.init(third, { id: "master:real-C", kind: "master" });
  pending.shift()({ ok: true, json: async () => ({ ok: true, country: "hu", record: { id: "master:wrong", kind: "master" } }) });
  await tick(); assert.equal(mounts.length, 1); assert(third.textContent.includes("nem nyilvános"));
  finish();
  console.log("PASS selected-ID AJAX, no onboarding/draft lookups, genuine record mapping, colors, seven days, invalid hours, overnight boundary, close/late-response cleanup and wrong-ID rejection");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
