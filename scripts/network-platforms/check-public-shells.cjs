/* Read-only rendered checks; no clicks, account actions or private routes. */
"use strict";
const {spawn} = require("node:child_process");
const fs = require("node:fs/promises");
const cases = [
  ["fachmeister", "/at", "https://www.fachmeister.eu/at/"],
  ["mojmajstor", "/hrvatska", "https://www.mojmajstor.eu/hrvatska/"],
  ["werkbijons", "/", "https://www.werkbijons.eu/"],
  ["masterbun", "/", "https://www.masterbun.ro/"],
  ["dobrymistrz", "/", "https://www.dobrymistrz.pl/"],
];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
  const profile = await fs.mkdtemp("/tmp/country-shell-browser-");
  const browser = spawn("chromium", ["--headless", "--no-sandbox", "--disable-gpu",
    "--remote-debugging-port=9237", "--remote-allow-origins=*", "--user-data-dir="+profile, "about:blank"],
  {stdio:"ignore"});
  let socket;
  try {
    let tabs;
    for (let attempt=0; attempt<30; attempt++) {
      try { tabs = await (await fetch("http://127.0.0.1:9237/json")).json(); break; } catch { await sleep(100); }
    }
    if (!tabs) throw Error("Public renderer did not start.");
    socket = new WebSocket(tabs.find(tab => tab.type==="page").webSocketDebuggerUrl);
    await new Promise((resolve,reject) => {socket.addEventListener("open",resolve,{once:true});socket.addEventListener("error",reject,{once:true});});
    let id=0;
    const pending = new Map(), errors = [], failed = [];
    socket.addEventListener("message", event => {
      const message = JSON.parse(event.data);
      if (message.id && pending.has(message.id)) {
        const entry=pending.get(message.id); pending.delete(message.id);
        if (message.error) entry.reject(Error(message.error.message)); else entry.resolve(message.result);
      }
      if (message.method==="Runtime.exceptionThrown") errors.push(message.params.exceptionDetails.text);
      if (message.method==="Network.responseReceived" && message.params.response.status>=400) {
        const response=message.params.response;
        failed.push({path:new URL(response.url).pathname,status:response.status});
      }
    });
    function call(method,params={}) {
      return new Promise((resolve,reject) => {const current=++id;pending.set(current,{resolve,reject});socket.send(JSON.stringify({id:current,method,params}));});
    }
    await call("Page.enable"); await call("Runtime.enable"); await call("Network.enable");
    await call("Network.setCacheDisabled",{cacheDisabled:true});
    await call("Emulation.setDeviceMetricsOverride",{width:1280,height:900,deviceScaleFactor:1,mobile:false});
    for (const [site, route, live] of cases.filter(row => !process.env.CHECK_SITES || process.env.CHECK_SITES.split(",").includes(row[0]))) {
      for (const environment of (process.env.CHECK_ENV ? [process.env.CHECK_ENV] : ["preview","live"])) {
        errors.length=0; failed.length=0;
        const url = environment==="live" ? live : `https://${process.env.REPLIT_DEV_DOMAIN}/${site}${route}`;
        await call("Page.navigate",{url});
        await sleep(Number(process.env.CHECK_WAIT_MS || 3500));
        const inspected=await call("Runtime.evaluate",{returnByValue:true,expression:`(() => {
          const info=document.querySelector('[data-network-shell-info]');
          const root=document.querySelector('[data-network-shell-root]');
          const footer=document.querySelector('[data-network-shell-footer]');
          const navigation=document.querySelector('header nav,.nav,.site-desktop-nav,.mb-nav');
          return {title:document.title, shell:!!root, main:!!document.querySelector('main'),
            links:navigation?.querySelectorAll('a').length||0,
            footer:!!footer, infoColor:info?getComputedStyle(info).backgroundColor:null,
            parityCSS:!!document.querySelector('link[data-country-surface-parity]'),
            loader:!!window.CountryCurrentLoaders, shellMarkerLoaded:!!window.CountrySurfaceParity,
            emailBridge:!!window.CountryCurrentBridge,
            videoBootstrapCount:Object.keys(window.MasterVideoBootstraps||{}).length,
            horizontalOverflow:document.documentElement.scrollWidth>innerWidth+2};
        })()`});
        console.log(JSON.stringify({site,environment,...inspected.result.value,errors:[...errors],failed:[...failed]}));
        // The preserved Romanian legacy renderer has no semantic <main>;
        // an identified, rendered public shell is a valid alternative.
        if ((!inspected.result.value.main && !inspected.result.value.shell) || errors.length) process.exitCode=1;
      }
    }
  } finally {
    socket?.close(); browser.kill("SIGTERM");
    await fs.rm(profile,{recursive:true,force:true}).catch(()=>{});
  }
}
main().catch(error => {console.error(error.message);process.exitCode=1;});
