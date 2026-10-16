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
