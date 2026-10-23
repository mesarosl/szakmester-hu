"use strict";
// Read-only public-page snapshots; no sign-in, form submissions or user-data writes.
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");
const { connect } = require("../logo-factory/cdp-client.cjs");
const wait = ms => new Promise(r => setTimeout(r, ms));
const routes = [
  "/", "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai",
  "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester",
  "/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok",
  "/munkat-keresok", "/tippek-trukkok", "/rolunk", "/kontakt",
  "/mesterek-hirdetesei", "/premium-shop/index.php", "/sos-mentoszolgalat.php",
  "/arjegyzek", "/aszf", "/adatvedelem", "/cookie-kezeles", "/impresszum",
  "/szabalyzat", "/regisztracio/", "/munka-feladas.php",
  "/mester-adatlap-feladas.php", "/munkakereso-jelentkezes.php",
];
const phase = process.argv.includes("--after") ? "after" : "before";
const out = `generated-artifacts/hu-live-source-repair/${phase}`;
const expression = `(() => {
 const shown = e => !!e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden],[aria-hidden=true],dialog:not([open])');
 const scripts = [...document.scripts].filter(s=>s.src).map(s=>new URL(s.src).pathname);
 const duplicateScripts = [...new Set(scripts.filter((s,i)=>scripts.indexOf(s)!==i))];
 return {url:location.href,title:document.title,
 headings:[...document.querySelectorAll('h1,h2')].filter(shown).map(e=>e.textContent.trim()).slice(0,40),
 text:document.body.innerText.replace(/\\\\s+/g,' ').slice(0,700),
 root:!!document.querySelector('#root')?.children.length,
 forms:document.forms.length, buttons:[...document.querySelectorAll('button')].filter(shown).length,
 links:[...document.querySelectorAll('a[href]')].filter(shown).length,
 scriptCount:scripts.length, duplicateScripts,
 errors:window.__huSourceAuditErrors||[],
 failedResources:performance.getEntriesByType('resource').filter(e=>e.responseStatus>=400).map(e=>({url:e.name,status:e.responseStatus})),
 overflow:document.documentElement.scrollWidth>innerWidth+2,
 height:document.documentElement.scrollHeight};
})()`;

async function main() {
  await fs.mkdir(out, { recursive: true });
  const profile = await fs.mkdtemp("/tmp/hu-source-browser-");
  const browser = spawn("/repl/tools/bin/chromium", [
    "--headless=new", "--no-sandbox", "--disable-dev-shm-usage",
    "--remote-debugging-port=9317", `--user-data-dir=${profile}`, "about:blank",
  ], { stdio: "ignore" });
  let c;
  const rows = [];
  try {
    for (let n = 0; n < 60 && !c; n++) {
      try { c = await connect(9317); } catch { await wait(200); }
    }
    if (!c) throw new Error("Browser unavailable");
    await c.send("Page.enable");
    await c.send("Network.enable");
    await c.send("Network.setCacheDisabled", { cacheDisabled: true });
    await c.send("Page.addScriptToEvaluateOnNewDocument", { source: `
      window.__huSourceAuditErrors=[];
      addEventListener('error',e=>{if(e.message)__huSourceAuditErrors.push(String(e.message).slice(0,350))});
      addEventListener('unhandledrejection',e=>__huSourceAuditErrors.push(String(e.reason).slice(0,350)));
    ` });
    for (const width of [1440, 390]) {
      await c.send("Emulation.setDeviceMetricsOverride", { width, height: 1000, deviceScaleFactor: 1, mobile: width < 500 });
      const selected = width === 1440 ? routes : ["/", routes[2], "/munkat-keresok", "/kontakt"];
      for (const route of selected) {
        try {
          await c.send("Page.navigate", { url: "https://www.szakmester.hu" + route });
          for (let n = 0; n < 30; n++) {
            await wait(300);
            if (await c.evaluate("document.readyState==='complete'")) break;
          }
          await wait(2500);
          const row = { route, width, ...(await c.evaluate(expression)) };
          rows.push(row);
          if (route === "/" || route === "/kontakt") {
            const image = await c.send("Page.captureScreenshot", { format: "jpeg", quality: 70 });
            await fs.writeFile(`${out}/${route === "/" ? "home" : "contact"}-${width}.jpg`, Buffer.from(image.data, "base64"));
          }
          await fs.writeFile(`${out}/pages.json`, JSON.stringify(rows, null, 2));
          console.log(JSON.stringify({ phase, route, width, title: row.title, errors: row.errors, duplicateScripts: row.duplicateScripts, failedResources: row.failedResources.length, overflow: row.overflow }));
        } catch (e) {
          rows.push({ route, width, auditError: e.message });
          await fs.writeFile(`${out}/pages.json`, JSON.stringify(rows, null, 2));
          console.log(JSON.stringify({ phase, route, width, auditError: e.message }));
        }
      }
    }
  } finally { c?.close(); browser.kill("SIGTERM"); }
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
