/* Read-only visual audit. Uses an installed Chromium; never submits forms. */
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function run() {
  const chrome = process.argv[2];
  const flags = new Set(process.argv.slice(3).filter(arg => arg.startsWith("--")));
  const urls = process.argv.slice(3).filter(arg => !arg.startsWith("--"));
  if (!chrome || !urls.length) throw new Error("Usage: audit-live-tips.cjs CHROMIUM URL...");
  const profile = await fs.mkdtemp("/tmp/tips-browser-");
  const browser = spawn(chrome, ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage",
    "--remote-debugging-port=9237", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
  let socket;
  try {
    let target;
    for (let attempt = 0; attempt < 60; attempt++) {
      try { target = (await (await fetch("http://127.0.0.1:9237/json")).json()).find(t => t.type === "page"); } catch {}
      if (target) break;
      await pause(200);
    }
    if (!target) throw new Error("Chromium did not start.");
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.addEventListener("open", resolve, { once: true }); socket.addEventListener("error", reject, { once: true }); });
    let id = 0;
    const pending = new Map();
    socket.addEventListener("message", event => {
      const message = JSON.parse(event.data);
      if (message.id && pending.has(message.id)) {
        const { resolve, reject, timer } = pending.get(message.id);
        clearTimeout(timer); pending.delete(message.id);
        message.error ? reject(new Error(message.error.message)) : resolve(message.result);
      }
    });
    const call = (method, params = {}) => new Promise((resolve, reject) => {
      const requestId = ++id;
      const timer = setTimeout(() => { pending.delete(requestId); reject(new Error(`CDP timeout: ${method}`)); }, 30000);
      pending.set(requestId, { resolve, reject, timer });
      socket.send(JSON.stringify({ id: requestId, method, params }));
    });
    await call("Page.enable");
    await call("Runtime.enable");
    await call("Emulation.setDeviceMetricsOverride", { width: flags.has("--mobile") ? 390 : 1440, height: 1000, deviceScaleFactor: 1, mobile: flags.has("--mobile") });
    for (const url of urls) {
      await call("Page.navigate", { url });
      await pause(5500);
      if (flags.has("--candidate")) {
        const css = await fs.readFile("scripts/templates/tips-paper-theme.css", "utf8");
        const js = await fs.readFile("scripts/templates/tips-home-notes.js", "utf8");
        await call("Runtime.evaluate", { expression: `(()=>{const s=document.createElement("style");s.textContent=${JSON.stringify(css)};document.head.append(s)})();\n${js}` });
        await pause(1000);
      }
      const expression = `JSON.stringify({
        url: location.href, title: document.title,
        shortGuide: { cards: document.querySelectorAll("[data-country-tip-notes] > article").length,
          lang: document.querySelector("[data-country-tip-notes]")?.lang },
        pollButtons: [...document.querySelectorAll("button")].flatMap(b=>{
          const image=b.querySelector("img");
          const code=image?.dataset.partnerFlag || image?.src.match(/\\/([a-z]{2})\\.svg(?:[?#]|$)/)?.[1];
          return ["es","pt","dk","bg","gr","tr"].includes(code)?[{
            code,disabled:b.disabled,label:b.getAttribute("aria-label")||b.textContent.trim(),
            loaded:image.complete&&image.naturalWidth>0,loading:image.loading,
            imageSrc:image.src.startsWith("data:")?"embedded-svg":image.src
          }]:[];
        }),
        tipsLinks: [...document.querySelectorAll("a")].filter(a=>/tipps|tips|savjeti|saveti|nasveti|савети|совети|porady|sfaturi/i.test(a.textContent)).map(a=>({text:a.textContent.trim().slice(0,65),href:a.getAttribute("href")})),
        headings: [...document.querySelectorAll("h1,h2")].map(n=>n.textContent.trim()).filter(Boolean),
        surfaces: [...document.querySelectorAll("[data-tips-paper-grid], [data-home-tips-trial], .country-tips-promo, .nl-article-archive")]
          .map(n=>({tag:n.tagName,cls:n.className,text:n.textContent.trim().slice(0,220),cards:n.children.length,
            grid:n.dataset.tipsPaperGrid,pseudo:getComputedStyle(n,"::before").backgroundImage,
            columns:getComputedStyle(n).gridTemplateColumns, width:n.getBoundingClientRect().width,
            cardBackground:n.querySelector("[data-tips-paper-card]") ? getComputedStyle(n.querySelector("[data-tips-paper-card]")).backgroundColor:null,
            scrollOverflow: document.documentElement.scrollWidth>innerWidth})),
        tipsSections: [...document.querySelectorAll("section")].filter(n=> /tippek|tipps|tips|savjeti|saveti|nasveti|совети|савети|sfaturi|porady|consigli/i.test(
          [...n.querySelectorAll("h1,h2,h3,span")].slice(0,10).map(x=>x.textContent).join(" ")))
          .map(n=>({cls:n.className,html:n.outerHTML.slice(0,12000)})).slice(0,4)
      })`;
      const result = await call("Runtime.evaluate", { expression, returnByValue: true });
      const data = JSON.parse(result.result.value);
      const targetUrl = new URL(url);
      const pageKey = (targetUrl.hash || targetUrl.pathname).replace(/[^a-z0-9]/gi, "_") || "home";
      if (flags.has("--screenshots")) {
        await call("Runtime.evaluate", { expression: flags.has("--poll")
          ? `(()=>{const image=[...document.querySelectorAll("button img")].find(i=>i.dataset.partnerFlag==="es"||/\\/es\\.svg/.test(i.src));image?.closest("button")?.scrollIntoView({block:"center"})})()`
          : `document.querySelector("[data-country-home-notes]")?.closest("section")?.scrollIntoView({block:"start"})` });
        await pause(500);
        const image = await call("Page.captureScreenshot", { format: "jpeg", quality: 85 });
        await fs.mkdir("attached_assets/tips-live", { recursive: true });
        const filename = `attached_assets/tips-live/${targetUrl.hostname}-${pageKey}${flags.has("--mobile") ? "-mobile" : ""}.jpg`;
        await fs.writeFile(filename, Buffer.from(image.data, "base64"));
        console.log(JSON.stringify({ screenshot: filename }));
      }
      const file = `/tmp/tips-audit-${targetUrl.hostname}-${pageKey}.json`;
      await fs.writeFile(file, JSON.stringify(data, null, 2));
      console.log(JSON.stringify({ ...data, tipsSections: data.tipsSections.map(s => ({ cls: s.cls, bytes: s.html.length })), file }));
    }
  } finally {
    socket?.close(); browser.kill();
    await new Promise(resolve => { if (browser.exitCode !== null) resolve(); else browser.once("exit", resolve); });
    await fs.rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });
