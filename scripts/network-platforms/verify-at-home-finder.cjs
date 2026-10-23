"use strict";
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");
const { connect } = require("../logo-factory/cdp-client.cjs");
const out = "generated-artifacts/fachmeister-at-finder";
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const snapshot = `(() => {
  const root=document.querySelector(".at-home-finder");
  const hero=document.querySelector(".at-home-direction-hero,.direction-hero");
  const ad=document.getElementById("hirdetes-1");
  const trial=document.querySelector("[data-proba-test-ads]");
  const pos=e=>e?{top:Math.round(e.getBoundingClientRect().top+scrollY),bottom:Math.round(e.getBoundingClientRect().bottom+scrollY)}:null;
  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden";
  return {url:location.href,ready:document.readyState,hero:pos(hero),ad:pos(ad),finder:pos(root),trial:pos(trial),
    finders:document.querySelectorAll(".at-home-finder").length,
    oldFinders:[...document.querySelectorAll(".network-map-finder")].filter(visible).length,
    mapSvgs:[...document.querySelectorAll(".at-home-finder svg,.at-home-category-browser svg")].filter(e=>e.querySelectorAll("path[role=button]").length>3).length,
    summary:root?[...root.querySelectorAll("tbody td")].map(e=>e.textContent):[],
    caption:root?.querySelector("caption")?.textContent,
    selects:root?[...root.querySelectorAll("select")].map(e=>({value:e.value,options:e.options.length})):[],
    summaryLinks:root?[...root.querySelectorAll("tbody a")].map(e=>e.href):[],
    trials:trial?.querySelectorAll("[data-proba-kind]").length,
    overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
    activityRequested:performance.getEntriesByType("resource").some(e=>e.name.includes("at-map-activity.php"))};
})()`;
function check(condition, message) { if (!condition) throw Error(message); }
async function main() {
  await fs.mkdir(out, { recursive: true });
  const dir = await fs.mkdtemp("/tmp/at-original-finder-");
  const process = spawn("chromium", ["--headless", "--no-sandbox", "--disable-dev-shm-usage",
    "--remote-debugging-port=9468", "--remote-allow-origins=*", "--user-data-dir=" + dir, "about:blank"], { stdio: "ignore" });
  let browser;
  const evidence = [];
  try {
    for (let i = 0; i < 60; i++) { try { browser = await connect(9468); break; } catch { await wait(100); } }
    check(browser, "Browser unavailable");
    await browser.send("Page.enable");
    await browser.send("Network.enable");
    await browser.send("Network.setCacheDisabled", { cacheDisabled: true });
    await browser.send("Network.setBlockedURLs", { urls: ["*.mp4", "*.webm"] });
    async function load(url, width) {
      await browser.send("Emulation.setDeviceMetricsOverride", { width, height: 1000, deviceScaleFactor: 1, mobile: width < 500 });
      await browser.send("Page.navigate", { url });
      let row;
      for (let i = 0; i < 70; i++) {
        await wait(200);
        row = await browser.evaluate(snapshot);
        if (row.ready === "complete" && row.finders === 1 && row.summary.length === 3 &&
          row.summary.every(v => /^\d/.test(v)) && row.trials === 6) break;
      }
      await wait(500);
      row = await browser.evaluate(snapshot);
      evidence.push({ width, ...row });
      console.log(JSON.stringify({ width, ...row }));
      check(row.finders === 1 && row.selects.length === 3 && row.summary.every(v => /^\d/.test(v)), "Integrated finder/public counts failed");
      check(row.oldFinders === 0, "Old separate finder still visible");
      check(row.hero && row.ad && row.finder && row.hero.bottom <= row.ad.top && row.ad.bottom <= row.finder.top, "Source slider → advertisement → finder order failed");
      check(row.trials === 6 && row.trial.top >= row.finder.bottom, "Six native trial cards must follow the entire finder");
      check(row.overflow <= 1, "Horizontal clipping/overflow");
      check(row.activityRequested, "Activity must use the real public endpoint");
      check(new URL(row.url).pathname === "/at/", "Legacy root AT entry did not canonicalize");
      return row;
    }
    await load("https://www.fachmeister.eu/at/", 1440);
    // A single public, read-only interaction pass: province, category and child.
    // Choose a child first so its real reviewed parent is selected. Not every
    // approved profession has child categories; assuming the first one did was
    // a fixture error, not a missing filtering feature.
    for (const index of [0, 2, 1, 2]) {
      await browser.evaluate(`(()=>{const s=document.querySelectorAll(".at-home-finder select")[${index}];s.value=${index === 0 ? JSON.stringify("Wien") : index === 1 ? 's.value||[...s.options].find(o=>o.value)?.value||""' : '[...s.options].find(o=>o.value)?.value||""'};s.dispatchEvent(new Event("change",{bubbles:true}));})()`);
      await wait(450);
    }
    const chosen = await browser.evaluate(snapshot);
    evidence.push({ stage: "chosen-filters", ...chosen });
    check(chosen.selects.every(s => s.value), "Home filter selections were lost");
    check(chosen.caption === "Wien", "Map and regional overview must follow the province selector");
    check(chosen.summaryLinks.every(href => href.includes("county=Wien") && !href.includes("category=")), "Summary links must use regional totals, not unrelated category filters");
    const selectedValues = chosen.selects.map(s => s.value);
    await browser.send("Page.reload", { ignoreCache: true });
    await wait(3000);
    const restored = await browser.evaluate(snapshot);
    evidence.push({ stage: "restored-filters", ...restored });
    check(JSON.stringify(restored.selects.map(s => s.value)) === JSON.stringify(selectedValues), "Reload lost URL-backed filters");
    await browser.evaluate("document.querySelector('.at-home-finder form').requestSubmit()");
    await wait(2500);
    const result = await browser.evaluate(`(()=>({url:location.href,heading:document.querySelector("h1")?.textContent,
      values:[...document.querySelectorAll("select")].filter(e=>e.getClientRects().length).map(e=>e.value)}))()`);
    evidence.push({ stage: "listing-route", ...result });
    check(result.url.includes("/at/fachbetriebssuche"), "Search did not open Austrian master listings");
    const submitted = new URL(result.url);
    const params = new URLSearchParams(submitted.search);
    if (submitted.hash.includes("?")) new URLSearchParams(submitted.hash.split("?")[1]).forEach((value, key) => params.set(key, value));
    check(params.get("county") === selectedValues[0] && params.get("category") === selectedValues[1] &&
      params.get("subcategory") === selectedValues[2], "Submitted route lost filter values");
    check(result.values.includes(selectedValues[1]) && result.values.includes(selectedValues[2]), "Listing page did not restore category and subcategory");
    for (const [name, url, width] of [
      ["desktop", "https://www.fachmeister.eu/#/at", 1440],
      ["mobile", "https://www.fachmeister.eu/at/", 390],
      ["mobile-legacy", "https://www.fachmeister.eu/#/at", 390],
    ]) {
      await load(url, width);
      if (name !== "mobile-legacy") {
        await browser.evaluate("scrollTo(0,Math.max(0,document.querySelector('.at-home-finder').getBoundingClientRect().top+scrollY-80))");
        await wait(150);
        const shot = await browser.send("Page.captureScreenshot", { format: "jpeg", quality: 85 });
        await fs.writeFile(out + "/" + name + ".jpg", Buffer.from(shot.data, "base64"));
      }
    }
    console.log("PASS: live source section order, one integrated finder, real public counts, synchronized filters, refresh, listing navigation, six fixtures and both Austrian mobile entries.");
  } finally {
    await fs.writeFile(out + "/browser-verification.json", JSON.stringify({ at: new Date().toISOString(), evidence }, null, 2));
    browser?.close();
    process.kill("SIGTERM");
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
