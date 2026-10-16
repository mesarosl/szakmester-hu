"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
  const targets = await (await fetch("http://127.0.0.1:9229/json")).json();
  const ws = new WebSocket(targets.find(target => target.type === "page").webSocketDebuggerUrl);
  await new Promise(resolve => ws.addEventListener("open", resolve, { once: true }));
  let id = 0;
  const pending = new Map(), requests = [], errors = [];
  ws.addEventListener("message", event => {
    const message = JSON.parse(event.data);
    if (message.method === "Network.requestWillBeSent") requests.push(message.params.request.url);
    if (message.method === "Runtime.exceptionThrown") errors.push(message.params.exceptionDetails.text);
    const item = pending.get(message.id);
    if (!item) return;
    pending.delete(message.id);
    message.error ? item.reject(Error(message.error.message)) : item.resolve(message.result);
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const next = ++id; pending.set(next, { resolve, reject }); ws.send(JSON.stringify({ id: next, method, params }));
  });
  const evaluate = async expression => {
    const result = await call("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const waitFor = async (expression, label) => {
    for (let i = 0; i < 70; i++) { if (await evaluate(expression)) return; await delay(250); }
    const debug = await evaluate(`JSON.stringify({mount:window.HuAdDetail?.mount?.toString().slice(0,100),getter:!!Object.getOwnPropertyDescriptor(window.HuAdDetail||{},"mount")?.get,dialogs:[...document.querySelectorAll("dialog")].map(d=>({class:d.className,open:d.open,body:d.innerHTML.slice(0,1400)})),scripts:[...document.scripts].filter(s=>s.src.includes("hu-public-repair")).map(s=>s.src)})`);
    throw Error("Timed out: " + label + " " + debug);
  };
  try {
    await call("Page.enable"); await call("Runtime.enable"); await call("Network.enable");
    await call("Network.setCacheDisabled", { cacheDisabled: true });
    for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
      await call("Emulation.setDeviceMetricsOverride", { ...viewport, deviceScaleFactor: 1, mobile: viewport.width < 500 });
      await call("Page.navigate", { url: "about:blank" });
      await waitFor(`document.URL==="about:blank"`, "clean navigation context");
      await call("Page.navigate", { url: "https://www.szakmester.hu/#/" });
      await waitFor(`document.querySelectorAll("[data-hu-public-repair='home-cards'] .hu-master-card").length===8 && !!Object.getOwnPropertyDescriptor(window.HuAdDetail||{},"mount")?.get`, "live homepage and premium module");
      for (const index of [0, 1]) {
        const recordId = await evaluate(`(()=>{const card=document.querySelectorAll("[data-hu-public-repair='home-cards'] .hu-master-card")[${index}];card.scrollIntoView({block:"center"});return card.dataset.masterId})()`);
        const before = requests.length;
        await evaluate(`document.querySelectorAll("[data-hu-public-repair='home-cards'] .hu-master-card__open")[${index}].click()`);
        await waitFor(`!!document.querySelector("dialog.hu-master-dialog--premium[open] .hu-premium-hours")`, "selected ad premium dialog");
        const result = await evaluate(`(()=>{const d=document.querySelector("dialog.hu-master-dialog--premium[open]");const r=d.getBoundingClientRect();return {id:d.dataset.masterId,rows:d.querySelectorAll(".hu-premium-hours tr").length,columns:d.querySelectorAll(".hu-premium-left,.hu-premium-right").length,title:d.querySelector(".hu-master-dialog__title")?.textContent,primary:getComputedStyle(d).getPropertyValue("--master-primary").trim(),width:d.clientWidth,scrollWidth:d.scrollWidth,centerX:r.left+r.width/2,centerY:r.top+r.height/2,country:!!d.querySelector(".hu-ad-detail>.hu-ad-detail__country-platform"),inquiry:!!d.querySelector("form"),body:d.textContent,origin:[...d.querySelectorAll("input")].map(i=>i.name)}})()`);
        assert.equal(result.id, recordId);
        assert.equal(result.rows, 7);
        assert.equal(result.columns, 2);
        assert(result.country && result.inquiry);
        assert.equal(result.primary, "#D4AF37");
        assert(result.scrollWidth <= result.width + 2, "No horizontal overflow");
        const documentWidth = await evaluate("document.documentElement.clientWidth");
        assert(Math.abs(result.centerX - documentWidth / 2) <= 2);
        assert(Math.abs(result.centerY - viewport.height / 2) <= 2);
        assert(result.body.includes("Nincs megadva"), "Missing hours must not be fabricated");
        assert(requests.slice(before).some(url => {
          const parsed = new URL(url);
          return parsed.pathname === "/php/hu-public-masters.php" && parsed.searchParams.get("id") === recordId;
        }), "A real click requests the exact public selected ID");
        const response = await fetch("https://www.szakmester.hu/php/hu-public-masters.php?id=" + encodeURIComponent(recordId), { signal: AbortSignal.timeout(20000) });
        const payload = await response.json();
        assert.equal(result.title, payload.record.name);
        for (const value of [payload.record.description, payload.record.phone, payload.record.website].filter(Boolean)) assert(result.body.includes(value), "Preserve existing complete public information");
        const shot = await call("Page.captureScreenshot", { format: "png" });
        await fs.mkdir("generated-artifacts/premium-live", { recursive: true });
        await fs.writeFile(`generated-artifacts/premium-live/click-${viewport.width}-${index}.png`, Buffer.from(shot.data, "base64"));
        if (index === 0) {
          await waitFor(`document.querySelectorAll("dialog[open] .sm-recommendation-card").length===12`, "current public recommendations");
          const nextId = await evaluate(`(()=>{const d=document.querySelector("dialog[open]");const t=d.querySelector(".sm-recommendation-track");t.scrollIntoView({block:"center"});d.querySelector('[aria-label="Következő ajánlások"]').click();return t.querySelector("button").dataset.masterId})()`);
          assert.notEqual(nextId, recordId);
          await waitFor(`document.querySelector("dialog[open] .sm-recommendation-track").scrollLeft>30`, "right arrow actually scrolls");
          const bottom = await call("Page.captureScreenshot", { format: "png" });
          await fs.writeFile(`generated-artifacts/premium-live/recommendations-${viewport.width}.png`, Buffer.from(bottom.data,"base64"));
          await evaluate(`document.querySelector("dialog[open] .sm-recommendation-card").click()`);
          await waitFor(`document.querySelector("dialog[open]")?.dataset.masterId===${JSON.stringify(nextId)} && !!document.querySelector("dialog[open] .hu-premium-hours")`, "recommendation opens its exact public selected ID");
          await evaluate(`window.__originalMasterPrint=window.print;window.__masterPrintCalls=0;window.print=()=>window.__masterPrintCalls++;document.querySelector("dialog[open] .sm-print-btn").click()`);
          const screenPrint = await evaluate(`({calls:window.__masterPrintCalls,exists:!!document.getElementById("sm-print-master-sheet"),hidden:document.getElementById("sm-print-master-sheet")?.getBoundingClientRect().height===0})`);
          assert.equal(screenPrint.calls,1); assert(screenPrint.exists && screenPrint.hidden,"Print clone is created but hidden on screen");
          await call("Emulation.setEmulatedMedia",{media:"print"});
          const print = await evaluate(`(()=>{const p=document.getElementById("sm-print-master-sheet");const s=getComputedStyle(p);return {display:s.display,position:s.position,height:p.clientHeight,scrollHeight:p.scrollHeight,rows:p.querySelectorAll(".hu-premium-hours tr").length,form:!!p.querySelector("form"),pageHidden:getComputedStyle(document.getElementById("root")).display==="none"}})()`);
          assert.equal(print.display,"block"); assert.notEqual(print.position,"fixed"); assert.equal(print.rows,7); assert.equal(print.form,false); assert(print.pageHidden);
          assert(print.scrollHeight<=print.height+2,"Complete print sheet is not vertically clipped");
          if(viewport.width===1440){
            const pdf=await call("Page.printToPDF",{printBackground:true,preferCSSPageSize:true});
            await fs.writeFile("generated-artifacts/premium-live/printed-selected-ad.pdf",Buffer.from(pdf.data,"base64"));
          }
          await call("Emulation.setEmulatedMedia",{media:""});
          await evaluate(`window.dispatchEvent(new Event("afterprint"));window.print=window.__originalMasterPrint;delete window.__originalMasterPrint`);
          assert(await evaluate(`!document.getElementById("sm-print-master-sheet")&&!document.documentElement.classList.contains("sm-print-master")`));
          console.log("PASS recommendation arrows, exact-ID recommendation navigation, print invocation, print-only unclipped complete profile and cleanup",viewport.width);
        }
        await evaluate(`document.querySelector("dialog.hu-master-dialog--premium[open] .hu-master-dialog__close").click()`);
        await waitFor(`!document.querySelector("dialog.hu-master-dialog[open]")`, "close cleanup");
        console.log("PASS real homepage click", viewport.width, recordId, "selected-ID AJAX; premium layout; seven days; original complete data; close and reopen");
      }
    }
    assert.equal(errors.length, 0, "No unhandled browser exceptions: " + errors.join("; "));
    console.log("PASS desktop/mobile existing public-ad journey without account login, seed profiles or onboarding/draft lookups");
  } finally { ws.close(); }
}
main().catch(error => { console.error(error.stack); process.exitCode = 1; });
