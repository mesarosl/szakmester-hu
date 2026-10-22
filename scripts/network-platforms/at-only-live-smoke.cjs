"use strict";
// Read-only settled-browser verification. Does not sign in or submit forms.
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
  const profile = await fs.mkdtemp("/tmp/fachmeister-at-smoke-");
  const browser = spawn("/repl/tools/bin/chromium", [
    "--headless=new", "--no-sandbox", "--disable-dev-shm-usage",
    "--remote-debugging-port=9258", "--user-data-dir=" + profile, "about:blank",
  ], { stdio: "ignore" });
  let socket;
  try {
    let page;
    for (let i = 0; i < 60 && !page; i++) {
      try { page = (await (await fetch("http://127.0.0.1:9258/json")).json()).find(row => row.type === "page"); } catch {}
      if (!page) await pause(200);
    }
    if (!page) throw Error("BROWSER_NOT_READY");
    socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
    let id = 0;
    const pending = new Map();
    socket.onmessage = event => {
      const data = JSON.parse(event.data), request = pending.get(data.id);
      if (!request) return;
      pending.delete(data.id);
      clearTimeout(request.timer);
      data.error ? request.reject(Error(data.error.message)) : request.resolve(data.result);
    };
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const next = ++id, timer = setTimeout(() => reject(Error("CDP_TIMEOUT")), 30000);
      pending.set(next, { resolve, reject, timer });
      socket.send(JSON.stringify({ id: next, method, params }));
    });
    await call("Page.enable");
    await call("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
    await call("Page.navigate", { url: "https://www.fachmeister.eu/at/" });
    let result;
    for (let i = 0; i < 20; i++) {
      await pause(1000);
      const response = await call("Runtime.evaluate", { returnByValue: true, expression: `JSON.stringify({
        url:location.href,ready:document.readyState,runtime:!!window.__fachmeisterAtParityRuntime,
        hero:!!document.querySelector('.at-home-parity'),
        heroTop:document.querySelector('.at-home-parity')?.getBoundingClientRect().top,
        demoTop:document.querySelector('[data-proba-test-ads]')?.getBoundingClientRect().top,
        sos:!!document.querySelector('header a[href*="sos-notdienst.php"]'),
        modules:[...document.scripts].filter(s=>s.type==='module').map(s=>s.src)
      })` });
      result = JSON.parse(response.result.value);
      if (result.ready === "complete" && result.runtime && result.hero && result.sos && result.heroTop < (result.demoTop ?? Infinity)) break;
    }
    await fs.mkdir("generated-artifacts/fachmeister-at-release", { recursive: true });
    const shot = await call("Page.captureScreenshot", { format: "jpeg", quality: 80 });
    await fs.writeFile("generated-artifacts/fachmeister-at-release/settled-home.jpg", Buffer.from(shot.data, "base64"));
    console.log(JSON.stringify(result, null, 2));
    if (!new URL(result.url).pathname.startsWith("/at/") || !result.runtime || !result.hero || !result.sos
      || result.heroTop >= (result.demoTop ?? Infinity)) throw Error("AT_SETTLED_PUBLIC_LAYOUT_NOT_CONFIRMED");
    console.log("PASS settled AT URL, active frontend, hero before demo and native SOS entry.");
  } finally {
    socket?.close();
    browser.kill();
    await fs.rm(profile, { recursive: true, force: true }).catch(() => {});
  }
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
