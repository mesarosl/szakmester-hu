/* Read-only layout audit: never clicks links, votes or submits forms. */
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const SELECTORS = ".international-sisters__grid,section[aria-labelledby='sister-platforms-heading'] .grid,.country-sister-platforms__grid,footer .flex.flex-wrap.justify-center,[data-network-footer-grid]";
async function run() {
  const args = process.argv.slice(2);
  const mobile = args.includes("--mobile"), candidate = args.includes("--candidate");
  const urls = args.filter(x => /^https?:/.test(x));
  const chrome = "/nix/store/0n9rl5l9syy808xi9bk4f6dhnfrvhkww-playwright-browsers-chromium/chromium-1080/chrome-linux/chrome";
  const profile = await fs.mkdtemp("/tmp/footer-browser-");
  const port = 9244;
  const browser = spawn(chrome, ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu",
    "--single-process", "--no-zygote", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"]);
  let socket, errors = "";
  browser.stderr.on("data", b => { errors = (errors + b).slice(-1600); });
  try {
    let target;
    for (let i = 0; i < 150; i++) {
      if (browser.exitCode !== null) throw Error("Chromium exited: " + errors);
      try { target = (await (await fetch(`http://127.0.0.1:${port}/json`, { signal: AbortSignal.timeout(1000) })).json()).find(x => x.type === "page"); } catch {}
      if (target) break;
      await pause(200);
    }
    if (!target) throw Error("Chromium startup timeout: " + errors);
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.addEventListener("open", resolve, { once: true }); socket.addEventListener("error", reject, { once: true }); });
    const pending = new Map(); let next = 0;
    socket.addEventListener("message", e => {
      const m = JSON.parse(e.data), p = pending.get(m.id);
      if (p) { clearTimeout(p.timer); pending.delete(m.id); m.error ? p.reject(Error(m.error.message)) : p.resolve(m.result); }
    });
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++next, timer = setTimeout(() => { pending.delete(id); reject(Error("CDP timeout: " + method)); }, 45000);
      pending.set(id, { resolve, reject, timer }); socket.send(JSON.stringify({ id, method, params }));
    });
    await call("Page.enable");
    await call("Emulation.setDeviceMetricsOverride", { width: mobile ? 390 : 1440, height: 1000, deviceScaleFactor: 1, mobile });
    for (const url of urls) {
      await call("Page.navigate", { url }); await pause(5500);
      if (candidate) {
        const js = await fs.readFile("artifacts/szakmester/public/js/network-partner-flags.js", "utf8");
        const css = await fs.readFile("scripts/network-platforms/footer-layout.css", "utf8");
        await call("Runtime.evaluate", { expression: `(()=>{let s=document.createElement('style');s.textContent=${JSON.stringify(css)};document.head.append(s)})();\n${js}` });
        await pause(600);
      }
      const result = await call("Runtime.evaluate", { returnByValue: true, expression: `JSON.stringify((()=>{
        const rect=n=>{const r=n.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),width:Math.round(r.width),height:Math.round(r.height)}};
        const groups=[...new Set(document.querySelectorAll(${JSON.stringify(SELECTORS)}))].filter(g=>g.getBoundingClientRect().width>0 && (g.querySelector('a[href*="szakmester.hu"],a[href*="mojmajstor.eu"],a[href*="fachmeister.eu"]')||g.dataset.networkFooterGrid));
        return {url:location.href,lang:document.documentElement.lang,overflow:document.documentElement.scrollWidth>innerWidth,
          footers:[...document.querySelectorAll('footer')].map(n=>({class:n.className,html:n.outerHTML.slice(0,23000)})),
          groups:groups.map(g=>({class:g.className,html:g.outerHTML,rect:rect(g),columns:getComputedStyle(g).gridTemplateColumns,
            links:[...g.querySelectorAll('a[href]')].map(a=>({text:a.textContent.trim(),href:a.href,rect:rect(a),flags:[...a.querySelectorAll('img')].map(i=>({code:i.dataset.partnerFlag||i.src.match(/\\/flags\\/([a-z]+)\\.svg/)?.[1],width:i.width,height:i.height,loaded:i.complete&&i.naturalWidth>0,rect:rect(i)}))}))}))};
      })())` });
      const data = JSON.parse(result.result.value);
      const u = new URL(url), key = u.hostname + (u.hash || u.pathname).replace(/[^a-z0-9]/gi, "_") + (mobile ? "-mobile" : "") + (candidate ? "-candidate" : "");
      await fs.mkdir("attached_assets/footer-audit", { recursive: true });
      const file = "/tmp/footer-audit-" + key + ".json"; await fs.writeFile(file, JSON.stringify(data, null, 2));
      await call("Runtime.evaluate", { expression: `(()=>{const g=document.querySelector('[data-network-footer-grid]')||[...document.querySelectorAll(${JSON.stringify(SELECTORS)})].find(g=>g.querySelector('a[href*="szakmester.hu"],a[href*="mojmajstor.eu"]'));(g?.closest('section')||g||document.querySelector('footer'))?.scrollIntoView({block:'start'})})()` });
      await pause(300);
      const image = await call("Page.captureScreenshot", { format: "jpeg", quality: 82 });
      const screenshot = `attached_assets/footer-audit/${key}.jpg`; await fs.writeFile(screenshot, Buffer.from(image.data, "base64"));
      console.log(JSON.stringify({ url: data.url, overflow: data.overflow, file, screenshot, groups: data.groups.map(g => ({ columns: g.columns, cards: g.links.length, widths: [...new Set(g.links.map(a => a.rect.width))], imagesLoaded: g.links.every(a => a.flags.every(i => i.loaded)) })) }));
    }
  } finally {
    socket?.close(); browser.kill();
    await new Promise(resolve => { if (browser.exitCode !== null) resolve(); else browser.once("exit", resolve); });
    await fs.rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
run().catch(e => { console.error(e.message); process.exitCode = 1; });
