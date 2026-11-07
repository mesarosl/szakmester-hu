"use strict";

// Szakmester.hu live audit runner. Default mode is a safe index preflight;
// --full delegates to the sequential, checkpointed browser sweep. The sweep
// requires an explicit parent GO via HU_CATEGORY_SHARED_FIXES_READY=1.
const { spawn } = require("node:child_process");
const fs = require("node:fs/promises");
const path = require("node:path");
const inventoryPath = "generated-artifacts/szakmester-category-full-audit/inventory.json";
const outPath = "generated-artifacts/szakmester-category-full-audit/browser-preflight.json";
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  const inventory = JSON.parse(await fs.readFile(inventoryPath, "utf8"));
  const baseURL = process.argv.find(arg => arg.startsWith("--base="))?.slice(7) || `${inventory.origin}/`;
  if (process.argv.includes("--full")) {
    if (process.env.HU_CATEGORY_SHARED_FIXES_READY !== "1") {
      throw new Error("Full sweep blocked by gate: wait for parent GO, then set HU_CATEGORY_SHARED_FIXES_READY=1.");
    }
    return require("./category-full-browser-audit-live.cjs").run({ inventory, baseURL });
  }
  if (new URL(baseURL).origin !== inventory.origin) {
    throw new Error(`Refusing non-live target ${new URL(baseURL).origin}; expected ${inventory.origin}.`);
  }
  if (!baseURL.endsWith("/")) throw new Error("Preflight --base must end in /, e.g. https://www.szakmester.hu/");
  const port = 19380 + Math.floor(Math.random() * 500);
  const proc = spawn("/repl/tools/bin/chromium", [
    "--headless", "--no-sandbox", "--disable-dev-shm-usage",
    `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/hu-cat-preflight-${process.pid}`, "about:blank",
  ], { stdio: "ignore" });
  let ws;
  try {
    let version;
    for (let i = 0; i < 60; i++) {
      try { version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; }
      catch { await sleep(100); }
    }
    if (!version) throw new Error("Chromium CDP did not start");
    ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    });
    let nextId = 0;
    const pending = new Map();
    ws.addEventListener("message", event => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
      }
    });
    const call = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
      const id = ++nextId;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
      pending.set(id, msg => { clearTimeout(timer); resolve(msg); });
      ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
    const target = await call("Target.createTarget", { url: "about:blank" });
    const attached = await call("Target.attachToTarget", { targetId: target.result.targetId, flatten: true });
    const sid = attached.result.sessionId;
    const cdp = (method, params) => call(method, params, sid);
    await cdp("Page.enable", {});
    await cdp("Runtime.enable", {});
    const indexURL = `${baseURL.replace(/\/$/, "")}${inventory.base}`;
    await cdp("Page.navigate", { url: indexURL });
    let result;
    for (let i = 0; i < 60; i++) {
      const r = await cdp("Runtime.evaluate", {
        returnByValue: true,
        expression: `(()=>{const b=${JSON.stringify(inventory.base)};const links=[...document.querySelectorAll('a[href]')].filter(a=>{try{const u=new URL(a.href);const rest=u.pathname.slice(u.pathname.indexOf(b)+b.length).split('/').filter(Boolean);return u.pathname.includes(b)&&rest.length===1});const unique=[...new Map(links.map(a=>[new URL(a.href).pathname,a])).values()];return {ready:!document.body.innerText.includes('Kategóriák betöltése…'),url:location.href,title:document.title,h1:document.querySelector('h1')?.innerText.trim(),categoryHrefCount:unique.length,hrefs:unique.map(a=>a.getAttribute('href')),placeholderCards:unique.filter(a=>a.innerText.includes('Leírás hamarosan')).length,searchPlaceholder:document.querySelector('input')?.placeholder||null};})()`,
      });
      result = r.result?.result?.value;
      if (result?.ready && result.categoryHrefCount) break;
      await sleep(500);
    }
    const report = {
      runType: "preflight-smoke-only",
      generatedAt: new Date().toISOString(),
      baseURL, canonicalRoute: inventory.base,
      inventoryCounts: {
        categories: inventory.categories.length,
        editorialPages: inventory.pages.length,
        subcategories: inventory.subcategories.length,
      },
      index: result || null,
      planned: { desktopPages: 388, mobilePages: 388, totalDescriptionPageLoads: 776 },
      completed: { desktopPages: 0, mobilePages: 0 },
      note: "No full performance measurements were launched; awaiting parent confirmation that shared fixes are ready.",
    };
    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ output: outPath, index: result, planned: report.planned }, null, 2));
  } finally {
    ws?.close();
    proc.kill();
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
