"use strict";
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");
const { connect } = require("../logo-factory/cdp-client.cjs");
const { sha } = require("../daily-tips/remote.cjs");
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const out = "generated-artifacts/fachmeister-proba-placement";
const snapshot = `(() => {
  const trial = document.querySelector('[data-proba-test-ads]');
  const map = document.querySelector('.fach-home-browse');
  return {url:location.href,ready:document.readyState,
    sections:document.querySelectorAll('[data-proba-test-ads]').length,
    cards:trial?.querySelectorAll('[data-proba-kind]').length,
    mapBottom:map?Math.round(map.getBoundingClientRect().bottom+scrollY):null,
    probaTop:trial?Math.round(trial.getBoundingClientRect().top+scrollY):null,
    directlyAfterMap:!!map&&map.nextElementSibling===trial,
    number:trial?.dataset.reviewSection,
    overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
    scripts:[...document.scripts].map(s=>s.src).filter(s=>/proba-test-ads|at-public-runtime/.test(s))};
})()`;
(async () => {
  const receipt = JSON.parse(await fs.readFile(out + "/release.json", "utf8"));
  for (const name of [receipt.jsName, receipt.runtimeName]) {
    const response = await fetch("https://www.fachmeister.eu/" + name, { cache: "no-store" });
    if (!response.ok) throw Error("Live native asset HTTP " + response.status);
    if (sha(Buffer.from(await response.arrayBuffer())) !== receipt.files.find(row => row.name === name).after) {
      throw Error("Live asset hash mismatch");
    }
  }
  const directory = await fs.mkdtemp("/tmp/proba-home-verification-");
  const process = spawn("chromium", ["--headless", "--no-sandbox", "--disable-dev-shm-usage",
    "--remote-debugging-port=9465", "--remote-allow-origins=*", "--user-data-dir=" + directory, "about:blank"], { stdio: "ignore" });
  let browser;
  const rows = [];
  try {
    for (let i = 0; i < 60; i++) {
      try { browser = await connect(9465); break; } catch { await wait(150); }
    }
    if (!browser) throw Error("Read-only browser unavailable");
    await browser.send("Page.enable");
    await browser.send("Network.enable");
    await browser.send("Network.setCacheDisabled", { cacheDisabled: true });
    await browser.send("Network.setBlockedURLs", { urls: ["*.mp4", "*.webm"] });
    const cases = [
      ["at-hash", "https://www.fachmeister.eu/#/at", 1440],
      ["at-clean", "https://www.fachmeister.eu/at/", 1440],
      ["de-hash", "https://www.fachmeister.eu/#/de", 1440],
      ["de-clean", "https://www.fachmeister.eu/de/", 1440],
      ["at-mobile", "https://www.fachmeister.eu/at/", 390],
      ["at-hash-mobile", "https://www.fachmeister.eu/#/at", 390],
    ];
    for (const [name, url, width] of cases) {
      await browser.send("Emulation.setDeviceMetricsOverride", { width, height: 1000, deviceScaleFactor: 1, mobile: width < 500 });
      await browser.send("Page.navigate", { url });
      let row;
      for (let i = 0; i < 80; i++) {
        await wait(250);
        row = await browser.evaluate(snapshot);
        if (row.ready === "complete" && row.directlyAfterMap && row.cards === 6) break;
      }
      await wait(700);
      row = await browser.evaluate(snapshot);
      rows.push({ name, width, ...row });
      console.log(JSON.stringify(rows.at(-1)));
      if (!row.directlyAfterMap || row.cards !== 6 || row.sections !== 1 ||
          row.probaTop < row.mapBottom || row.overflow > 1) throw Error("Stable home placement failed: " + name);
      if (name === "at-clean" || name === "at-mobile") {
        await browser.evaluate("scrollTo(0,Math.max(0,document.querySelector('[data-proba-test-ads]').getBoundingClientRect().top+scrollY-170))");
        await wait(200);
        const shot = await browser.send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
        await fs.writeFile(out + "/" + name + ".jpg", Buffer.from(shot.data, "base64"));
      }
    }
    await fs.writeFile(out + "/browser-verification.json", JSON.stringify({ at: new Date().toISOString(), rows }, null, 2));
    console.log("PASS: live native asset hashes, six cards, stable map-relative AT/DE placement, both AT mobile entries and no horizontal overflow.");
  } finally {
    browser?.close();
    process.kill("SIGTERM");
    await fs.rm(directory, { recursive: true, force: true }).catch(() => {});
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
