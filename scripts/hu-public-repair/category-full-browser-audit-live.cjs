"use strict";

// Live-only, serial and resumable. Metrics phase runs before click/function phase.
// Source URL/prefixes are the post-release SSR crawl (http-after.jsonl); no URL
// is manufactured for a missing actual href.
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ROOT = "generated-artifacts/szakmester-category-full-audit";
const HTTP_ARG = process.argv.find(a => a.startsWith("--http="))?.slice(7);
const HTTP_ROWS = HTTP_ARG ? path.resolve(HTTP_ARG) : path.join(ROOT, "http-after.jsonl");
const VERSION = process.argv.find(a => a.startsWith("--version="))?.split("=")[1] || "";
const VERSION_SUFFIX = VERSION ? `-${VERSION}` : "";
const METRICS = path.join(ROOT, `browser-audit${VERSION_SUFFIX}.jsonl`);
const FUNCTIONAL = path.join(ROOT, `browser-functional${VERSION_SUFFIX}.jsonl`);
const FUNCTIONAL_SUMMARY = path.join(ROOT, `browser-functional-summary${VERSION_SUFFIX}.json`);
const SUMMARY = path.join(ROOT, `browser-audit${VERSION_SUFFIX}.json`);
const DISCOVERY = path.join(ROOT, `browser-discovery${VERSION_SUFFIX}.json`);
const SEARCH_STATE = path.join(ROOT, `browser-search-state${VERSION_SUFFIX}.json`);
const CLS_DIAGNOSTIC = path.join(ROOT, `browser-cls-diagnostic${VERSION_SUFFIX}.jsonl`);
const CLS_ROWS = path.join(ROOT, `browser-cls${VERSION_SUFFIX}.jsonl`);
const CLS_SUMMARY = path.join(ROOT, `browser-cls-summary${VERSION_SUFFIX}.json`);
const INDEX_PATH = "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";
const FINDER_PATH = "/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
const VIEWPORTS = [{ name: "desktop", width: 1365, height: 900 }, { name: "mobile", width: 390, height: 844 }];
const norm = s => String(s || "").replace(/\s+/g, " ").trim();
function summarizeCls(shifts = []) {
  const eligible = shifts.filter(x => !x.hadRecentInput).sort((a, b) => a.startTime - b.startTime);
  const windows = [];
  for (const shift of eligible) {
    let current = windows.at(-1);
    if (!current || shift.startTime - current.startTime >= 5000 || shift.startTime - current.lastTime >= 1000) {
      current = { startTime: shift.startTime, lastTime: shift.startTime, value: 0, entryCount: 0 };
      windows.push(current);
    }
    current.lastTime = shift.startTime;
    current.value += shift.value;
    current.entryCount++;
  }
  return { officialMaxSession: windows.reduce((max, x) => Math.max(max, x.value), 0), windows };
}

async function run({ inventory, baseURL }) {
  if (new URL(baseURL).origin !== inventory.origin || inventory.origin !== "https://www.szakmester.hu") {
    throw new Error(`Refusing non-live target; expected ${inventory.origin}, got ${baseURL}`);
  }
  const sourceRows = (await fs.readFile(HTTP_ROWS, "utf8")).split("\n").filter(Boolean).map(JSON.parse);
  const items = sourceRows.map(r => ({
    kind: r.parent_slug ? "child" : "parent", id: r.id, parentId: r.parent_id ?? null,
    slug: r.slug, parentSlug: r.parent_slug ?? null, name: r.name,
    href: r.canonical?.[0] || r.final_url, path: r.path,
    titleSSR: r.title, metaDescriptionSSR: r.descriptions?.[0] || null,
    h1SSR: r.h1?.[0] || null, articlePrefix: Array.isArray(r.article) ? r.article[0] : "",
    expectedCanonical: r.canonical?.[0] || r.final_url,
  }));
  if (items.length !== 388 || items.filter(x => x.kind === "parent").length !== 194 ||
      items.filter(x => x.kind === "child").length !== 194 || items.some(x => !x.href || !x.articlePrefix)) {
    throw new Error(`http-after.jsonl is not a complete validated 388-row input (${items.length})`);
  }
  const phase = process.argv.find(a => a.startsWith("--phase="))?.slice(8) || "metrics";
  if (!["metrics", "functional", "both", "clsdiag", "cls"].includes(phase)) throw new Error(`Unknown phase: ${phase}`);
  const maxRowsArg = Number(process.argv.find(a => a.startsWith("--max-rows="))?.split("=")[1] || 0);
  await fs.mkdir(ROOT, { recursive: true });
  const port = 19400 + Math.floor(Math.random() * 400);
  const proc = spawn("/repl/tools/bin/chromium", [
    "--headless", "--no-sandbox", "--disable-dev-shm-usage",
    `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/hu-cat-live-${process.pid}`, "about:blank",
  ], { stdio: "ignore" });
  let ws;
  try {
    let version;
    for (let i = 0; i < 80; i++) {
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
      if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    });
    const call = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
      const id = ++nextId;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout ${method}`)); }, 25000);
      pending.set(id, msg => { clearTimeout(timer); resolve(msg); });
      ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
    const target = await call("Target.createTarget", { url: "about:blank" });
    const attached = await call("Target.attachToTarget", { targetId: target.result.targetId, flatten: true });
    const sid = attached.result.sessionId, cdp = (method, params = {}) => call(method, params, sid);
    await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Network.enable");
    const observer = `(()=>{if(window.__huAudit)return;let old=[];try{old=JSON.parse(sessionStorage.getItem('__huAuditEvents')||'[]')}catch{}window.__huAudit={lcp:null,cls:0,layoutShifts:[],events:old,longTasks:[]};try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__huAudit.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})}catch{}try{new PerformanceObserver(l=>{for(const e of l.getEntries()){const sources=(e.sources||[]).map(s=>{const n=s.node;return {tag:n?.tagName||null,id:n?.id||null,className:String(n?.className||'').slice(0,120),previousRect:s.previousRect?{x:s.previousRect.x,y:s.previousRect.y,width:s.previousRect.width,height:s.previousRect.height}:null,currentRect:s.currentRect?{x:s.currentRect.x,y:s.currentRect.y,width:s.currentRect.width,height:s.currentRect.height}:null}});window.__huAudit.layoutShifts.push({value:e.value,startTime:e.startTime,hadRecentInput:e.hadRecentInput,sources}) ;if(!e.hadRecentInput)window.__huAudit.cls+=e.value}}).observe({type:'layout-shift',buffered:true})}catch{}try{new PerformanceObserver(l=>{for(const e of l.getEntries()){window.__huAudit.events.push({duration:e.duration,interactionId:e.interactionId||0,name:e.name});try{sessionStorage.setItem('__huAuditEvents',JSON.stringify(window.__huAudit.events))}catch{}}}).observe({type:'event',buffered:true,durationThreshold:16})}catch{}try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__huAudit.longTasks.push({duration:e.duration,startTime:e.startTime})}).observe({type:'longtask',buffered:true})}catch{}})();`;
    await cdp("Page.addScriptToEvaluateOnNewDocument", { source: observer });
    const evaluate = async expression => {
      const r = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (r.result?.exceptionDetails) {
        const d = r.result.exceptionDetails;
        throw new Error(`${d.text || "browser evaluate exception"}: ${d.exception?.description || ""} at ${d.url || "page"}:${d.lineNumber ?? "?"}:${d.columnNumber ?? "?"}`);
      }
      return r.result?.result?.value;
    };
    const navigate = async href => { await cdp("Page.navigate", { url: href.startsWith("http") ? href : new URL(href, inventory.origin).href }); };
    const itemForHref = href => new URL(href, inventory.origin).href;

    async function settle(item, timeout = 22000) {
      const prefix = norm(item.articlePrefix).slice(0, 105);
      const expected = item.expectedCanonical;
      const stop = Date.now() + timeout;
      let stable = 0, previous = "";
      while (Date.now() < stop) {
        const state = await evaluate(`(()=>{const t=(document.body?.innerText||'').replace(/\\s+/g,' ').trim();const c=document.querySelector('link[rel="canonical"]')?.href||'';const h=[...document.querySelectorAll('h1')].map(x=>x.innerText.replace(/\\s+/g,' ').trim());const marker=!!document.querySelector('main[data-hu-initial-category]');return {ready:document.readyState,canonical:c,h1:h,body:t.slice(0,7000),ssrMarker:marker,title:document.title,url:location.href}})()`);
        const bodyOk = state.body.includes(prefix);
        const canonicalOk = state.canonical === expected;
        const content = `${state.h1.join("|")}|${state.body.slice(0, prefix.length)}|${state.url}`;
        stable = bodyOk && canonicalOk && !state.ssrMarker && content === previous ? stable + 1 : 0;
        previous = content;
        if (stable >= 2) return { ...state, settled: true, bodyPrefixMatch: true, canonicalMatch: true };
        await sleep(300);
      }
      const last = await evaluate(`(()=>({ready:document.readyState,canonical:document.querySelector('link[rel="canonical"]')?.href||'',h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),body:(document.body?.innerText||'').replace(/\\s+/g,' ').trim().slice(0,7000),ssrMarker:!!document.querySelector('main[data-hu-initial-category]'),title:document.title,url:location.href}))()`);
      return { ...last, settled: false, bodyPrefixMatch: last.body.includes(prefix), canonicalMatch: last.canonical === expected };
    }
    async function waitIndexActionable(targetHref, timeout = 22000) {
      const stop = Date.now() + timeout;
      while (Date.now() < stop) {
        const s = await evaluate(`(()=>{const target=${JSON.stringify(targetHref)};const links=[...document.querySelectorAll('a[href]')];const normUrl=u=>{try{const x=new URL(u,location.origin);x.hash='';return x.href}catch{return ''}};const a=links.find(x=>normUrl(x.getAttribute('href'))===target);const marker=!!document.querySelector('main[data-hu-initial-category]');const all=links.filter(x=>{try{const p=new URL(x.getAttribute('href'),location.origin).pathname;return p.startsWith(${JSON.stringify(INDEX_PATH+'/')})&&p.slice(${JSON.stringify(INDEX_PATH+'/')}.length).split('/').filter(Boolean).length===1}catch{return false}});const rect=a?.getBoundingClientRect();const style=a?getComputedStyle(a):null;const visible=!!a&&!!rect?.width&&!!rect?.height&&style.display!=='none'&&style.visibility!=='hidden'&&style.pointerEvents!=='none';const disabled=!a||a.getAttribute('aria-disabled')==='true'||a.hasAttribute('disabled')||style?.pointerEvents==='none';return {found:!!a,visible,rawHref:a?.getAttribute('href')||null,disabled,marker,categoryAnchorCount:new Set(all.map(x=>normUrl(x.getAttribute('href')))).size,loading:document.body?.innerText.includes('Kategóriák betöltése…'),h1:document.querySelector('h1')?.innerText.trim()||null}})()`);
        if (s.found && s.visible && !s.disabled && !s.marker && s.categoryAnchorCount === 194 && !s.loading) return s;
        await sleep(300);
      }
      return await evaluate(`(()=>{const target=${JSON.stringify(targetHref)};const a=[...document.querySelectorAll('a[href]')].find(x=>{try{const u=new URL(x.getAttribute('href'),location.origin);u.hash='';return u.href===target}catch{return false}});return {found:!!a,rawHref:a?.getAttribute('href')||null,disabled:a?.getAttribute('aria-disabled')==='true',marker:!!document.querySelector('main[data-hu-initial-category]'),categoryAnchorCount:[...new Set([...document.querySelectorAll('a[href]')].map(x=>x.getAttribute('href')).filter(Boolean))].length,loading:document.body?.innerText.includes('Kategóriák betöltése…'),timedOut:true}})()`);
    }
    async function clickExact(href) {
      const anchor = await evaluate(`(async()=>{const target=${JSON.stringify(itemForHref(href))};const normUrl=u=>{try{const x=new URL(u,location.origin);x.hash='';return x.href}catch{return ''}};const candidates=[...document.querySelectorAll('a[href]')].filter(x=>normUrl(x.getAttribute('href'))===target);const a=candidates.find(x=>{const s=getComputedStyle(x),r=x.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&s.pointerEvents!=='none'&&r.width>0&&r.height>0&&x.getClientRects().length});if(!a)return {clicked:false,reason:'no visible actual anchor',candidateCount:candidates.length};if(a.getAttribute('aria-disabled')==='true'||a.hasAttribute('disabled'))return {clicked:false,reason:'actual anchor disabled',rawHref:a.getAttribute('href'),candidateCount:candidates.length};try{sessionStorage.removeItem('__huAuditEvents')}catch{}if(window.__huAudit)window.__huAudit.events=[];a.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const r=a.getBoundingClientRect();const points=[[.5,.5],[.2,.5],[.8,.5],[.5,.2],[.5,.8],[.2,.2],[.8,.8]];let point=null,hitHref=null;for(const [fx,fy] of points){const x=r.left+r.width*fx,y=r.top+r.height*fy,hit=document.elementFromPoint(x,y),hitA=hit?.closest?.('a[href]');if(hitA&&normUrl(hitA.getAttribute('href'))===target){point={x,y};hitHref=hitA.getAttribute('href');break}}if(!point)return {clicked:false,reason:'rendered anchor has no unobstructed hit point',rawHref:a.getAttribute('href'),candidateCount:candidates.length,rect:{x:r.x,y:r.y,width:r.width,height:r.height}};return {clicked:true,rawHref:a.getAttribute('href'),normalized:target,x:point.x,y:point.y,hitHref,candidateCount:candidates.length,rect:{x:r.x,y:r.y,width:r.width,height:r.height}}})()`);
      if (!anchor.clicked) return anchor;
      for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) {
        await cdp("Input.dispatchMouseEvent", {
          type, x: anchor.x, y: anchor.y,
          button: type === "mouseMoved" ? "none" : "left",
          clickCount: type === "mouseMoved" ? 0 : 1,
        });
      }
      return { clicked: true, rawHref: anchor.rawHref, normalized: anchor.normalized, input: "trusted CDP mouse click on rendered anchor" };
    }
    async function readEventTiming() {
      return evaluate(`(()=>{const a=window.__huAudit||{};const events=(a.events||[]).filter(e=>e.interactionId>0);const byId=new Map;for(const e of events)byId.set(e.interactionId,Math.max(byId.get(e.interactionId)||0,e.duration));const durations=[...byId.values()].sort((x,y)=>x-y);return {supported:PerformanceObserver.supportedEntryTypes?.includes('event')??false,qualifyingInteractions:durations.length,observedEventEntries:events.length,maxDuration:durations.length?Math.max(...durations):null,source:'lab EventTiming interactionId; absent when no qualifying trusted interaction is observed'}})()`);
    }
    async function readMetrics(item, viewport, state, started) {
      const data = await evaluate(`(()=>{const nav=performance.getEntriesByType('navigation')[0];const a=window.__huAudit||{};const resources=performance.getEntriesByType('resource').map(x=>({url:x.name,transferSize:x.transferSize,encodedBodySize:x.encodedBodySize,duration:x.duration,initiatorType:x.initiatorType}));const tasks=a.longTasks||[];const ev=(a.events||[]).filter(e=>e.interactionId>0);const grouped=new Map;for(const e of ev)grouped.set(e.interactionId,Math.max(grouped.get(e.interactionId)||0,e.duration));const inp=[...grouped.values()].sort((x,y)=>x-y);const area=document.querySelector('main .prose,main [class*="prose"],main [data-hu-category-content],main')||document.body;const paragraphs=[...area.querySelectorAll('p')].map(p=>p.innerText.trim()).filter(Boolean);const counts={};for(const p of paragraphs){const k=p.replace(/\\s+/g,' ').trim();counts[k]=(counts[k]||0)+1}return {url:location.href,title:document.title,metaDescription:document.querySelector('meta[name="description"]')?.content||null,canonical:document.querySelector('link[rel="canonical"]')?.href||null,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),descriptionParagraphs:paragraphs,duplicateParagraphs:Object.entries(counts).filter(([,n])=>n>1).map(([text,count])=>({text,count})),lcp:a.lcp??null,legacyClsSum:a.cls??0,layoutShiftEntries:a.layoutShifts||[],layoutShiftObserverSupported:PerformanceObserver.supportedEntryTypes?.includes('layout-shift')??false,layoutShiftObservationMs:performance.now(),ttfb:nav?nav.responseStart-nav.requestStart:null,inp:{supported:PerformanceObserver.supportedEntryTypes?.includes('event')??false,qualifyingInteractions:inp.length,p98Duration:inp.length?inp[Math.max(0,Math.ceil(inp.length*.98)-1)]:null,maxDuration:inp.length?Math.max(...inp):null,source:'lab EventTiming interactionId; not CrUX'},longTasks:{count:tasks.length,totalDuration:tasks.reduce((s,x)=>s+x.duration,0),maxDuration:tasks.length?Math.max(...tasks.map(x=>x.duration)):null},resources:{count:resources.length,totalTransferBytes:resources.reduce((s,x)=>s+x.transferSize,0),imageTransferBytes:resources.filter(x=>x.initiatorType==='img'||/\\.(png|jpe?g|webp|avif|gif|svg)(\\?|$)/i.test(x.url)).reduce((s,x)=>s+x.transferSize,0),cssTransferBytes:resources.filter(x=>x.initiatorType==='link'||/\\.css(\\?|$)/i.test(x.url)).reduce((s,x)=>s+x.transferSize,0),largest:resources.sort((x,y)=>y.transferSize-x.transferSize).slice(0,8)},settled:${JSON.stringify(state.settled)},bodyPrefixMatch:${JSON.stringify(state.bodyPrefixMatch)},canonicalMatch:${JSON.stringify(state.canonicalMatch)}}})()`);
      const cls = summarizeCls(data.layoutShiftEntries);
      data.cls = cls.officialMaxSession;
      data.clsLegacyTotal = data.legacyClsSum;
      data.clsWindows = cls.windows;
      data.clsMethod = "max-session-window";
      data.duplicateParagraphs = data.duplicateParagraphs.map(p => ({ ...p, sha256: crypto.createHash("sha256").update(p.text).digest("hex") }));
      data.categoryAPIRequests = await evaluate(`(()=>performance.getEntriesByType('resource').filter(x=>/\\/php\\/category-pages\\.php/.test(x.name)).map(x=>({url:x.name,transferSize:x.transferSize,encodedBodySize:x.encodedBodySize,duration:x.duration})))()`);
      return { pageKey: item.path, kind: item.kind, id: item.id, parentId: item.parentId, slug: item.slug, parentSlug: item.parentSlug,
        href: item.href, expectedTitle: item.titleSSR, expectedMetaDescription: item.metaDescriptionSSR,
        expectedH1: item.h1SSR, viewport: viewport.name,
        viewportPx: `${viewport.width}x${viewport.height}`, measuredAt: new Date().toISOString(),
        measurementDurationMs: Date.now() - started, batchId: process.pid,
        cacheMode: "fresh browser profile per batch; HTTP cache enabled, later navigations in-batch may reuse assets",
        cpuThrottling: "none", networkThrottling: "none", measurementAttempted: true,
        metadataParity: {
          titleMatchesAfterHTTP: data.title === item.titleSSR,
          metaDescriptionMatchesAfterHTTP: data.metaDescription === item.metaDescriptionSSR,
          canonicalMatchesAfterHTTP: data.canonical === item.expectedCanonical,
          h1MatchesAfterHTTP: (data.h1[0] || null) === item.h1SSR,
        },
        success: state.settled && state.canonicalMatch && state.bodyPrefixMatch, failure: state.settled ? null : "content/canonical settle gate not met", data };
    }
    async function updateSummary() {
      const rows = (await fs.readFile(METRICS, "utf8").catch(() => "")).split("\n").filter(Boolean).map(JSON.parse);
      const latest = new Map();
      for (const r of rows) latest.set(`${r.pageKey}|${r.viewport}`, r);
      const counts = Object.fromEntries(VIEWPORTS.map(v => {
        const entries = items.map(i => latest.get(`${i.path}|${v.name}`)).filter(Boolean);
        return [v.name, { planned: 388, rowsCaptured: entries.length, successful: entries.filter(x => x.success).length,
          failedMeasured: entries.filter(x => !x.success && x.measurementAttempted).length, missing: 388 - entries.length }];
      }));
      const report = { generatedAt: new Date().toISOString(), origin: inventory.origin, scope: { parents: 194, children: 194, descriptionURLs: 388, viewportLoads: 776 },
        viewportCoverage: counts, metricRowsFile: METRICS, functionalRowsFile: FUNCTIONAL, sourceRows: HTTP_ROWS,
        measurement: { serial: true, browserTargets: 1, pagesInParallel: 1, cache: "fresh browser profile per runner batch; HTTP cache enabled with in-batch reuse", cpuThrottle: "none", networkThrottle: "none" },
        note: "LCP/CLS/TTFB and resource data are lab observations. INP is reported only for observed EventTiming interaction IDs; load-only INP is unavailable, not zero." };
      await fs.writeFile(SUMMARY, JSON.stringify(report, null, 2));
    }
    async function clsDiagnosticPhase() {
      const targets = [
        items.find(x => x.kind === "parent" && x.slug === "nyilaszaro-es-arnyekolastechnika"),
        items.find(x => x.kind === "parent" && x.slug === "belsoepitesz"),
        items.find(x => x.kind === "child" && x.parentSlug === "belsoepitesz" && x.slug === "3d-latvanytervezes-es-fotorealisztikus-kepek"),
      ].filter(Boolean);
      if (targets.length !== 3) throw new Error(`CLS diagnostic routes missing from live HTTP inventory (${targets.length}/3)`);
      const prior = (await fs.readFile(CLS_DIAGNOSTIC, "utf8").catch(() => "")).split("\n").filter(Boolean).map(JSON.parse);
      const latest = new Map(prior.map(x => [`${x.pageKey}|${x.viewport}`, x]));
      const file = await fs.open(CLS_DIAGNOSTIC, "a");
      let captured = 0;
      try {
        for (const viewport of VIEWPORTS) {
          await cdp("Emulation.setDeviceMetricsOverride", {
            width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.name === "mobile",
          });
          for (const item of targets) {
            const key = `${item.path}|${viewport.name}`;
            if (latest.get(key)?.success) continue;
            const started = Date.now();
            let row;
            try {
              await navigate(item.href);
              const state = await settle(item);
              const remaining = 6500 - (Date.now() - started);
              if (remaining > 0) await sleep(remaining);
              const observed = await evaluate(`(()=>({url:location.href,title:document.title,canonical:document.querySelector('link[rel="canonical"]')?.href||'',layoutShiftObserverSupported:PerformanceObserver.supportedEntryTypes?.includes('layout-shift')??false,observationMs:performance.now(),legacySum:window.__huAudit?.cls??0,entries:window.__huAudit?.layoutShifts||[]}))()`);
              const cls = summarizeCls(observed.entries);
              row = { pageKey: item.path, slug: item.slug, parentSlug: item.parentSlug, kind: item.kind,
                viewport: viewport.name, viewportPx: `${viewport.width}x${viewport.height}`,
                measuredAt: new Date().toISOString(), measurementDurationMs: Date.now() - started,
                state: { settled: state.settled, bodyPrefixMatch: state.bodyPrefixMatch, canonicalMatch: state.canonicalMatch },
                officialMaxSessionCLS: cls.officialMaxSession, legacyShiftSum: observed.legacySum,
                windows: cls.windows, layoutShiftEntries: observed.entries,
                layoutShiftObserverSupported: observed.layoutShiftObserverSupported,
                observationMs: observed.observationMs, actualURL: observed.url, title: observed.title,
                canonical: observed.canonical, success: state.settled && state.bodyPrefixMatch && state.canonicalMatch };
            } catch (e) {
              row = { pageKey: item.path, slug: item.slug, parentSlug: item.parentSlug, kind: item.kind,
                viewport: viewport.name, viewportPx: `${viewport.width}x${viewport.height}`,
                measuredAt: new Date().toISOString(), measurementDurationMs: Date.now() - started,
                success: false, failure: String(e) };
            }
            await file.appendFile(JSON.stringify(row) + "\n");
            latest.set(key, row); captured++;
            console.log(JSON.stringify({ phase: "clsdiag", completedThisRun: captured, rowsCaptured: latest.size,
              pageKey: item.path, viewport: viewport.name, success: row.success,
              legacyShiftSum: row.legacyShiftSum, officialMaxSessionCLS: row.officialMaxSessionCLS }));
            if (maxRowsArg && captured >= maxRowsArg) return;
          }
        }
      } finally {
        await file.close();
      }
    }
    async function clsPhase() {
      const metricRows = (await fs.readFile(METRICS, "utf8").catch(() => "")).split("\n").filter(Boolean).map(JSON.parse);
      const metricLatest = new Map(metricRows.map(x => [`${x.pageKey}|${x.viewport}`, x]));
      const prior = (await fs.readFile(CLS_ROWS, "utf8").catch(() => "")).split("\n").filter(Boolean).map(JSON.parse);
      const latest = new Map(prior.map(x => [`${x.pageKey}|${x.viewport}`, x]));
      const targets = [];
      for (const viewport of VIEWPORTS) for (const item of items) {
        const key = `${item.path}|${viewport.name}`, metric = metricLatest.get(key);
        if (metric?.success && !metric.data?.clsMethod && !latest.get(key)?.success) targets.push({ item, viewport, metric });
      }
      const file = await fs.open(CLS_ROWS, "a");
      const writeSummary = async () => {
        const refreshed = (await fs.readFile(CLS_ROWS, "utf8").catch(() => "")).split("\n").filter(Boolean).map(JSON.parse);
        const found = new Map(refreshed.map(x => [`${x.pageKey}|${x.viewport}`, x]));
        const planned = [];
        for (const viewport of VIEWPORTS) for (const item of items) {
          const metric = metricLatest.get(`${item.path}|${viewport.name}`);
          if (metric?.success && !metric.data?.clsMethod) planned.push({ item, viewport });
        }
        const byViewport = Object.fromEntries(VIEWPORTS.map(v => {
          const eligible = planned.filter(x => x.viewport.name === v.name).map(x => found.get(`${x.item.path}|${v.name}`)).filter(Boolean);
          return [v.name, { planned: planned.filter(x => x.viewport.name === v.name).length,
            rowsCaptured: eligible.length, successful: eligible.filter(x => x.success).length,
            missing: planned.filter(x => x.viewport.name === v.name).length - eligible.length,
            differentFromSameRunLegacySum: eligible.filter(x => x.success && Math.abs(x.legacyShiftSum - x.officialMaxSessionCLS) > 1e-9).length }];
        }));
        await fs.writeFile(CLS_SUMMARY, JSON.stringify({ generatedAt: new Date().toISOString(),
          sourceMetricFile: METRICS, clsRowsFile: CLS_ROWS, serial: true, browserTargets: 1,
          observationWindow: "at least 6500 ms from navigation; session windows use <1000 ms gaps and <5000 ms duration",
          byViewport }, null, 2));
      };
      let captured = 0;
      try {
        for (const { item, viewport, metric } of targets) {
          const started = Date.now();
          let row;
          try {
            await cdp("Emulation.setDeviceMetricsOverride", {
              width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.name === "mobile",
            });
            await navigate(item.href);
            const state = await settle(item);
            const remaining = 6500 - (Date.now() - started);
            if (remaining > 0) await sleep(remaining);
            const observed = await evaluate(`(()=>({url:location.href,title:document.title,canonical:document.querySelector('link[rel="canonical"]')?.href||'',layoutShiftObserverSupported:PerformanceObserver.supportedEntryTypes?.includes('layout-shift')??false,observationMs:performance.now(),legacyShiftSum:window.__huAudit?.cls??0,entries:window.__huAudit?.layoutShifts||[]}))()`);
            const cls = summarizeCls(observed.entries);
            row = { pageKey: item.path, kind: item.kind, id: item.id, parentId: item.parentId,
              slug: item.slug, parentSlug: item.parentSlug, href: item.href,
              viewport: viewport.name, viewportPx: `${viewport.width}x${viewport.height}`,
              sourceMetricMeasuredAt: metric.measuredAt, sourceMetricLegacyCLS: metric.data?.cls ?? null,
              measuredAt: new Date().toISOString(), measurementDurationMs: Date.now() - started,
              observationMs: observed.observationMs, layoutShiftObserverSupported: observed.layoutShiftObserverSupported,
              legacyShiftSum: observed.legacyShiftSum, officialMaxSessionCLS: cls.officialMaxSession,
              windows: cls.windows, layoutShiftEntries: observed.entries,
              state: { settled: state.settled, bodyPrefixMatch: state.bodyPrefixMatch, canonicalMatch: state.canonicalMatch },
              actualURL: observed.url, title: observed.title, canonical: observed.canonical,
              success: state.settled && state.bodyPrefixMatch && state.canonicalMatch };
          } catch (e) {
            row = { pageKey: item.path, kind: item.kind, id: item.id, parentId: item.parentId,
              slug: item.slug, parentSlug: item.parentSlug, href: item.href,
              viewport: viewport.name, viewportPx: `${viewport.width}x${viewport.height}`,
              sourceMetricMeasuredAt: metric.measuredAt, sourceMetricLegacyCLS: metric.data?.cls ?? null,
              measuredAt: new Date().toISOString(), measurementDurationMs: Date.now() - started,
              success: false, failure: String(e) };
          }
          await file.appendFile(JSON.stringify(row) + "\n");
          latest.set(`${item.path}|${viewport.name}`, row);
          captured++;
          await writeSummary();
          console.log(JSON.stringify({ phase: "cls", completedThisRun: captured, rowsCaptured: latest.size,
            pageKey: item.path, viewport: viewport.name, success: row.success,
            legacyShiftSum: row.legacyShiftSum, officialMaxSessionCLS: row.officialMaxSessionCLS }));
          if (maxRowsArg && captured >= maxRowsArg) return;
        }
      } finally {
        await file.close();
        await writeSummary();
      }
    }
    async function metricsPhase() {
      const prior = (await fs.readFile(METRICS, "utf8").catch(() => "")).split("\n").filter(Boolean).map(JSON.parse);
      const latest = new Map(); for (const r of prior) latest.set(`${r.pageKey}|${r.viewport}`, r);
      const file = await fs.open(METRICS, "a");
      let captured = 0;
      for (const viewport of VIEWPORTS) {
        await cdp("Emulation.setDeviceMetricsOverride", { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.name === "mobile" });
        for (const item of items) {
          const key = `${item.path}|${viewport.name}`;
          if (latest.get(key)?.success) continue;
          let row;
          for (let attempt = 1; attempt <= 2; attempt++) {
            const started = Date.now();
            try {
              await navigate(item.href);
              const state = await settle(item);
              // Wait for LCP to stop changing (up to 2 stable observations).
              let last = null, stable = 0;
              for (let i = 0; i < 10 && stable < 2; i++) {
                const lcp = await evaluate("window.__huAudit?.lcp ?? null");
                if (lcp === last) stable++; else { stable = 0; last = lcp; }
                await sleep(300);
              }
              // Keep the observer attached through the initial layout-shift session window.
              const clsObservationRemaining = 6500 - (Date.now() - started);
              if (clsObservationRemaining > 0) await sleep(clsObservationRemaining);
              await evaluate("(()=>{try{sessionStorage.removeItem('__huAuditEvents')}catch{}if(window.__huAudit)window.__huAudit.events=[];return true})()");
              row = await readMetrics(item, viewport, state, started);
              row.attempt = attempt;
            } catch (e) {
              row = { pageKey: item.path, kind: item.kind, id: item.id, parentId: item.parentId, slug: item.slug, parentSlug: item.parentSlug,
                href: item.href, viewport: viewport.name, viewportPx: `${viewport.width}x${viewport.height}`, measuredAt: new Date().toISOString(),
                measurementDurationMs: Date.now() - started, measurementAttempted: true, success: false, attempt, failure: String(e),
                data: { lcp: null, cls: null, ttfb: null, inp: { supported: false, qualifyingInteractions: 0, p98Duration: null, maxDuration: null, source: "unavailable: navigation or measurement failed" } } };
            }
            await file.appendFile(JSON.stringify(row) + "\n");
            latest.set(key, row); captured++;
            await updateSummary();
            console.log(JSON.stringify({ phase: "metrics", viewport: viewport.name, completedThisRun: captured, rowsCaptured: latest.size, pageKey: item.path, success: row.success, attempt: row.attempt }));
            if (row.success) break;
          }
          if (maxRowsArg && captured >= maxRowsArg) { await file.close(); await updateSummary(); return; }
        }
      }
      await file.close(); await updateSummary();
    }
    async function waitFinderResults(categorySlug, subcategorySlug = null, timeout = 22000) {
      const until = Date.now() + timeout;
      while (Date.now() < until) {
        const x = await evaluate(`(()=>{const url=location.href;let q=new URLSearchParams(location.search);if(location.hash.includes('?'))q=new URLSearchParams(location.hash.slice(location.hash.indexOf('?')+1));const ca=document.querySelector('[data-testid="nmf-category"]'),su=document.querySelector('[data-testid="nmf-subcategory"]');const body=document.body?.innerText||'';return {url,count:document.querySelector('[data-testid="master-filtered-count"]')?.innerText||null,body,queryCategory:q.get('category'),querySubcategory:q.get('subcategory'),category:ca?.value??null,categoryLabel:ca?.selectedOptions?.[0]?.textContent?.trim()||null,subcategory:su?.value??null,subcategoryLabel:su?.selectedOptions?.[0]?.textContent?.trim()||null,categoryControlPresent:!!ca,subcategoryControlPresent:!!su,zeroState:/nincsenek hirdetések|nincs találat|nincs szakember/i.test(body),visibleArticles:[...document.querySelectorAll('article')].filter(x=>x.getClientRects().length).length}})()`);
        const queryMatches = x.queryCategory === categorySlug && (x.querySubcategory || null) === subcategorySlug;
        const controlsMatch = x.categoryControlPresent && x.category === categorySlug &&
          (subcategorySlug === null ? (x.subcategory || null) === null :
            x.subcategoryControlPresent && x.subcategory === subcategorySlug);
        const controlsPresent = x.categoryControlPresent || x.subcategoryControlPresent;
        const stateObserved = !!x.count || x.zeroState || /találat a kiválasztott kategóriában/i.test(x.body);
        const filterReady = controlsPresent ? controlsMatch : queryMatches;
        if (filterReady && stateObserved) return { ...x, queryMatches, controlsMatch };
        await sleep(300);
      }
      return await evaluate(`(()=>{const url=location.href;let q=new URLSearchParams(location.search);if(location.hash.includes('?'))q=new URLSearchParams(location.hash.slice(location.hash.indexOf('?')+1));const ca=document.querySelector('[data-testid="nmf-category"]'),su=document.querySelector('[data-testid="nmf-subcategory"]');const body=document.body?.innerText||'';return {url,count:document.querySelector('[data-testid="master-filtered-count"]')?.innerText||null,body,queryCategory:q.get('category'),querySubcategory:q.get('subcategory'),category:ca?.value??null,categoryLabel:ca?.selectedOptions?.[0]?.textContent?.trim()||null,subcategory:su?.value??null,subcategoryLabel:su?.selectedOptions?.[0]?.textContent?.trim()||null,categoryControlPresent:!!ca,subcategoryControlPresent:!!su,zeroState:/nincsenek hirdetések|nincs találat|nincs szakember/i.test(body),visibleArticles:[...document.querySelectorAll('article')].filter(x=>x.getClientRects().length).length,timeout:true}})()`);
    }
    async function findFinderCTA(categorySlug, subcategorySlug = null) {
      const candidates = await evaluate(`(()=>[...document.querySelectorAll('a[href]')].map(a=>({href:a.href,raw:a.getAttribute('href'),text:a.innerText.trim()})).filter(a=>{try{const u=new URL(a.raw,location.origin),p=u.pathname.replace(/\\/+$/,'');return p==='/szakmesterek'||p.startsWith('/szakmesterek/')||p===${JSON.stringify(FINDER_PATH)}||p.startsWith(${JSON.stringify(FINDER_PATH+'/')})||u.hash.includes('/szakmesterek/')}catch{return false}}))()`);
      const query = href => {
        const u = new URL(href, inventory.origin);
        return new URLSearchParams(u.hash.includes("?") ? u.hash.slice(u.hash.indexOf("?") + 1) : u.search);
      };
      const selected = candidates.find(x => {
        const q = query(x.href);
        return q.get("category") === categorySlug && (q.get("subcategory") || null) === subcategorySlug;
      }) || candidates[0] || null;
      return { selected, candidates, expectedFilter: { categorySlug, subcategorySlug } };
    }
    async function waitFinderCTA(categorySlug, subcategorySlug = null, timeout = 18000) {
      const stop = Date.now() + timeout;
      let discovery = { selected: null, candidates: [] };
      while (Date.now() < stop) {
        discovery = await findFinderCTA(categorySlug, subcategorySlug);
        if (discovery.selected) return discovery;
        await sleep(300);
      }
      return discovery;
    }
    async function actualAnchor(href) {
      return evaluate(`(()=>{const target=${JSON.stringify(itemForHref(href))};return [...document.querySelectorAll('a[href]')].filter(a=>{try{const u=new URL(a.getAttribute('href'),location.origin);u.hash='';return u.href===target}catch{return false}}).map(a=>{const s=getComputedStyle(a),r=a.getBoundingClientRect();return {raw:a.getAttribute('href'),text:a.innerText.trim().replace(/\\s+/g,' '),visible:s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0&&a.getClientRects().length>0,disabled:a.getAttribute('aria-disabled')==='true'||a.hasAttribute('disabled')||s.pointerEvents==='none'}})})()`);
    }
    async function waitActualAnchor(href, timeout = 20000) {
      const stop = Date.now() + timeout;
      let anchors = [];
      while (Date.now() < stop) {
        anchors = await actualAnchor(href);
        if (anchors.some(x => x.visible && !x.disabled)) return anchors;
        await sleep(300);
      }
      return anchors;
    }
    async function clickAndSettle(href, expectedItem, isIndexParent = false) {
      if (isIndexParent) {
        await navigate(new URL(INDEX_PATH, inventory.origin).href);
        await waitIndexActionable(itemForHref(href));
      }
      const before = await actualAnchor(href);
      const click = before.find(x => x.visible && !x.disabled);
      if (!click) return { clicked: false, href, actualAnchors: before, reason: "actual canonical anchor not actionable" };
      const result = await clickExact(href);
      if (!result.clicked) return { ...result, actualAnchors: before };
      const state = await settle(expectedItem);
      return { ...result, actualURL: state.url, title: state.title, canonical: state.canonical,
        h1: state.h1, bodyPrefixMatch: state.bodyPrefixMatch, settled: state.settled, eventTiming: await readEventTiming() };
    }
    async function returnToParentFromHistory(parent) {
      const target = new URL(parent.href, inventory.origin);
      const current = await evaluate(`location.href`);
      const currentUrl = new URL(current);
      if (currentUrl.origin === target.origin && currentUrl.pathname === target.pathname && !currentUrl.hash) {
        return await settle(parent);
      }
      const history = (await cdp("Page.getNavigationHistory")).result;
      const entry = history.entries.slice(0, history.currentIndex).reverse().find(x => {
        try {
          const u = new URL(x.url);
          return u.origin === target.origin && u.pathname === target.pathname && !u.search && !u.hash;
        } catch { return false; }
      });
      if (!entry) return { url: current, settled: false, bodyPrefixMatch: false, reason: "parent history entry unavailable" };
      await cdp("Page.navigateToHistoryEntry", { entryId: entry.id });
      return await settle(parent);
    }
    async function functionalPhase() {
      const old = (await fs.readFile(FUNCTIONAL, "utf8").catch(() => "")).split("\n").filter(Boolean).map(JSON.parse);
      const latest = new Map(); for (const r of old) latest.set(r.key, r);
      const file = await fs.open(FUNCTIONAL, "a");
      const allParents = items.filter(x => x.kind === "parent");
      const allChildren = items.filter(x => x.kind === "child");
      const onlyKey = process.argv.find(a => a.startsWith("--only-key="))?.slice(11) || null;
      const parents = allParents.filter(p => !onlyKey || onlyKey === `parent:${p.slug}` || onlyKey.startsWith(`child:${p.slug}/`));
      const children = allChildren.filter(c => !onlyKey || onlyKey === `child:${c.parentSlug}/${c.slug}`);
      const expectedKeys = [...allParents.map(p => `parent:${p.slug}`), ...allChildren.map(c => `child:${c.parentSlug}/${c.slug}`)];
      let done = 0;
      let consecutiveCdpTimeoutRows = 0;
      let activeChildParentSlug = null;
      const retryFailed = process.argv.includes("--retry-failed");
      const writeDiscovery = async () => {
        const rows = [...latest.values()];
        await fs.writeFile(DISCOVERY, JSON.stringify({ generatedAt: new Date().toISOString(), origin: inventory.origin,
          actualIndexRoute: new URL(INDEX_PATH, inventory.origin).href, inputRows: items.length,
          actualAnchorsUsed: "each click locates a rendered anchor by getAttribute('href') normalized against live origin after SSR marker removal",
          filterIdentity: "category and subcategory expectations are slug-based; source page IDs are never used as filter IDs",
          functionalRows: latest.size, expectedRows: 388,
          successfulRows: rows.filter(x => x.ok).length, failedRows: rows.filter(x => !x.ok).length,
          missingKeys: expectedKeys.filter(k => !latest.has(k)), failedKeys: rows.filter(x => !x.ok).map(x => x.key) }, null, 2));
      };
      const writeSummary = async () => {
        const rows = [...latest.values()];
        const parentRows = rows.filter(x => x.key.startsWith("parent:"));
        const childRows = rows.filter(x => x.key.startsWith("child:"));
        await fs.writeFile(FUNCTIONAL_SUMMARY, JSON.stringify({ generatedAt: new Date().toISOString(),
          expected: { parents: 194, children: 194, total: 388 },
          captured: { parents: parentRows.length, children: childRows.length, total: rows.length },
          successful: { parents: parentRows.filter(x => x.ok).length, children: childRows.filter(x => x.ok).length, total: rows.filter(x => x.ok).length },
          failed: { parents: parentRows.filter(x => !x.ok).length, children: childRows.filter(x => !x.ok).length, total: rows.filter(x => !x.ok).length },
          missingKeys: expectedKeys.filter(k => !latest.has(k)), rowsFile: FUNCTIONAL }, null, 2));
      };
      const append = async row => {
        row.attempts = (latest.get(row.key)?.attempts || 0) + 1;
        await file.appendFile(JSON.stringify(row) + "\n");
        latest.set(row.key, row); done++;
        await writeSummary(); await writeDiscovery();
        consecutiveCdpTimeoutRows = /CDP timeout Runtime\.evaluate/.test(String(row.error || ""))
          ? consecutiveCdpTimeoutRows + 1 : 0;
        console.log(JSON.stringify({ phase: "functional", done, captured: latest.size, key: row.key,
          ok: row.ok, attempts: row.attempts, filterVerified: row.filterVerified, consecutiveCdpTimeoutRows }));
        if (consecutiveCdpTimeoutRows >= 2) {
          throw new Error("Aborting functional batch after two consecutive Runtime.evaluate CDP timeouts; restart with a fresh browser profile.");
        }
      };
      const shouldSkip = key => {
        const previous = latest.get(key);
        return previous?.ok || (previous?.attempts || 0) >= (retryFailed ? 6 : 2);
      };
      const resultObserved = result => !!result && !result.timeout &&
        (result.count !== null || result.zeroState || result.visibleArticles > 0);
      const filterEvidence = (result, categorySlug, subcategorySlug = null, expectedTitle = "") => {
        const queryMatches = !!result && !result.timeout && result.queryCategory === categorySlug &&
          (result.querySubcategory || null) === subcategorySlug;
        const controlsPresent = !!result && (result.categoryControlPresent || result.subcategoryControlPresent);
        const controlsMatch = !!result && result.categoryControlPresent === true && result.category === categorySlug &&
          (subcategorySlug === null
            ? (result.subcategory || null) === null
            : result.subcategoryControlPresent === true && result.subcategory === subcategorySlug);
        const resultBody = norm(result?.body).toLocaleLowerCase("hu-HU");
        const expectedIdentity = norm(expectedTitle).toLocaleLowerCase("hu-HU");
        const identityTokens = expectedIdentity.split(/[^\p{L}\p{N}]+/u).filter(token => token.length >= 8);
        const resultIdentityMatchedTokens = identityTokens.filter(token => resultBody.includes(token));
        const resultIdentityMatch = !!result && !!expectedTitle &&
          (resultBody.includes(expectedIdentity) || resultIdentityMatchedTokens.length > 0);
        const stateObserved = resultObserved(result);
        const stateSource = controlsPresent
          ? "URL slug query + selected filter controls + result state"
          : "URL slug query + matching result text/empty state; this route exposes no filter controls";
        const verified = queryMatches && stateObserved &&
          (controlsPresent ? controlsMatch : (!!result?.zeroState || resultIdentityMatch));
        return { verified, queryMatches, controlsPresent, controlsMatch, resultIdentityMatch,
          resultIdentityMatchedTokens, stateObserved, stateSource };
      };
      try {
        // Search check runs against the live hydrated index; category filter identities remain slug-based.
        await cdp("Emulation.setDeviceMetricsOverride", { width: 1365, height: 900, deviceScaleFactor: 1, mobile: false });
        if (!onlyKey) {
        await navigate(new URL(INDEX_PATH, inventory.origin).href);
        const firstParentHref = parents[0]?.href;
        if (firstParentHref) await waitIndexActionable(itemForHref(firstParentHref));
        const searchFound = await evaluate(`(()=>{const i=document.querySelector('input[placeholder*="Keresés"]');if(!i)return false;i.focus();i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
        let searchState = { found: searchFound };
        if (searchFound) {
          await cdp("Input.insertText", { text: "Asztalos" });
          await sleep(250);
          searchState = await evaluate(`(()=>{const i=document.querySelector('input[placeholder*="Keresés"]');const base=${JSON.stringify(INDEX_PATH+'/')};const visible=a=>{for(let n=a;n&&n!==document;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden')return false}return !!a.getClientRects().length};const links=[...document.querySelectorAll('a[href]')].filter(a=>{try{return new URL(a.getAttribute('href'),location.origin).pathname.startsWith(base)}catch{return false}});return {value:i?.value,visibleCategoryLinks:links.filter(visible).map(a=>({href:a.getAttribute('href'),text:a.innerText.trim().replace(/\\s+/g,' ').slice(0,130),ariaPressed:a.getAttribute('aria-pressed'),ariaSelected:a.getAttribute('aria-selected'),ariaCurrent:a.getAttribute('aria-current')})),selectedControls:[...document.querySelectorAll('[aria-pressed="true"],[aria-selected="true"]')].map(e=>({role:e.getAttribute('role'),label:e.getAttribute('aria-label'),text:e.innerText.trim().slice(0,100),testid:e.getAttribute('data-testid')}))}})()`);
        }
        await fs.writeFile(SEARCH_STATE, JSON.stringify({ generatedAt: new Date().toISOString(), origin: inventory.origin, ...searchState }, null, 2));
        }
        for (const parent of parents) {
          const pKey = `parent:${parent.slug}`;
          if (!shouldSkip(pKey)) {
          await cdp("Emulation.setDeviceMetricsOverride", { width: 1365, height: 900, deviceScaleFactor: 1, mobile: false });
          let pClick = { clicked: false, reason: "parent flow not completed" };
          let pCta = null, pCtaCandidates = [], pResult = null, pError = null;
          try {
            pClick = await clickAndSettle(parent.href, parent, true);
            if (pClick.clicked) {
                const ctaDiscovery = await waitFinderCTA(parent.slug, null);
              pCta = ctaDiscovery.selected;
              pCtaCandidates = ctaDiscovery.candidates;
              if (pCta) {
                const clicked = await clickExact(pCta.raw || pCta.href);
                if (clicked.clicked) { pResult = await waitFinderResults(parent.slug, null); pResult.eventTiming = await readEventTiming(); }
              }
            }
          } catch (e) { pError = String(e); }
          const pEvidence = filterEvidence(pResult, parent.slug, null, parent.h1SSR);
          const pFilterOk = pEvidence.verified;
          const pResultOk = resultObserved(pResult);
          await append({ key: pKey, ok: !!pClick.clicked && pClick.settled && pClick.bodyPrefixMatch && pFilterOk && pResultOk,
            routeClickOk: !!pClick.clicked && pClick.settled && pClick.bodyPrefixMatch,
            filterVerified: pFilterOk, filterEvidence: pEvidence, resultObserved: pResultOk, error: pError,
            target: { sourcePageId: parent.id, categorySlug: parent.slug, path: parent.path, expectedH1: parent.h1SSR },
            expectedFilter: { categorySlug: parent.slug, subcategorySlug: null },
            click: pClick, searchCTA: pCta,
            searchCTACandidates: pCtaCandidates,
            searchResult: pResult,
            actualFilter: pResult ? { queryCategory: pResult.queryCategory, querySubcategory: pResult.querySubcategory,
              categoryControlPresent: pResult.categoryControlPresent, categorySelected: pResult.category, categoryLabel: pResult.categoryLabel,
              subcategoryControlPresent: pResult.subcategoryControlPresent, subcategorySelected: pResult.subcategory, subcategoryLabel: pResult.subcategoryLabel,
              url: pResult.url, count: pResult.count, visibleArticles: pResult.visibleArticles, legitimateEmpty: pResult.zeroState,
              filterStateSource: pEvidence.stateSource } : null });
          if (maxRowsArg && done >= maxRowsArg) return;
          }
          for (const child of children.filter(x => x.parentSlug === parent.slug)) {
            const cKey = `child:${parent.slug}/${child.slug}`;
            if (shouldSkip(cKey)) continue;
            let cClick = { clicked: false, href: child.href, reason: "child flow not completed" };
            let cCta = null, cCtaCandidates = [], cResult = null, cError = null;
            try {
              // Follow the index's actual parent anchor first; child anchors are rendered
              // in the parent's hydrated Alkategóriák region, not on the index itself.
              let parentState;
              if (activeChildParentSlug === parent.slug) {
                parentState = await returnToParentFromHistory(parent);
                if (!parentState.settled) parentState = await clickAndSettle(parent.href, parent, true);
              } else {
                parentState = await clickAndSettle(parent.href, parent, true);
              }
              const parentRouteMatches = parentState.actualURL === parent.expectedCanonical &&
                parentState.canonical === parent.expectedCanonical;
              if (parentState.settled || parentRouteMatches) activeChildParentSlug = parent.slug;
              const cAnchors = await waitActualAnchor(child.href);
              const cActual = cAnchors.find(x => x.visible && !x.disabled);
              cClick = { clicked: false, href: child.href, actualAnchors: cAnchors,
                parentRoute: { url: parentState.actualURL, canonical: parentState.canonical,
                  settled: parentState.settled, bodyPrefixMatch: parentState.bodyPrefixMatch, canonicalMatch: parentRouteMatches },
                reason: (parentState.settled || parentRouteMatches) ? "actual child href unavailable after parent hydration" : "parent route did not settle" };
              if ((parentState.settled || parentRouteMatches) && cActual) {
                const click = await clickExact(child.href);
                if (click.clicked) {
                  const state = await settle(child);
                  cClick = { ...click, actualURL: state.url, title: state.title, canonical: state.canonical, h1: state.h1,
                    bodyPrefixMatch: state.bodyPrefixMatch, settled: state.settled, eventTiming: await readEventTiming() };
                  const ctaDiscovery = await waitFinderCTA(parent.slug, child.slug);
                  cCta = ctaDiscovery.selected;
                  cCtaCandidates = ctaDiscovery.candidates;
                  if (cCta) {
                    const clicked = await clickExact(cCta.raw || cCta.href);
                    if (clicked.clicked) { cResult = await waitFinderResults(parent.slug, child.slug); cResult.eventTiming = await readEventTiming(); }
                  }
                }
              }
            } catch (e) { cError = String(e); }
            const cEvidence = filterEvidence(cResult, parent.slug, child.slug, child.h1SSR);
            const cFilterOk = cEvidence.verified;
            const cResultOk = resultObserved(cResult);
            await append({ key: cKey, ok: !!cClick.clicked && cClick.settled && cClick.bodyPrefixMatch && cFilterOk && cResultOk,
              routeClickOk: !!cClick.clicked && cClick.settled && cClick.bodyPrefixMatch,
              filterVerified: cFilterOk, filterEvidence: cEvidence, resultObserved: cResultOk, error: cError,
              target: { sourcePageId: child.id, sourceParentId: child.parentId,
                categorySlug: parent.slug, subcategorySlug: child.slug, parentSlug: child.parentSlug, path: child.path, expectedH1: child.h1SSR },
              expectedFilter: { categorySlug: parent.slug, subcategorySlug: child.slug },
              click: cClick, searchCTA: cCta,
              searchCTACandidates: cCtaCandidates,
              searchResult: cResult,
              actualFilter: cResult ? { queryCategory: cResult.queryCategory, querySubcategory: cResult.querySubcategory,
                categoryControlPresent: cResult.categoryControlPresent, categorySelected: cResult.category, categoryLabel: cResult.categoryLabel,
                subcategoryControlPresent: cResult.subcategoryControlPresent, subcategorySelected: cResult.subcategory, subcategoryLabel: cResult.subcategoryLabel,
                url: cResult.url, count: cResult.count, visibleArticles: cResult.visibleArticles, legitimateEmpty: cResult.zeroState,
                filterStateSource: cEvidence.stateSource } : null });
            if (maxRowsArg && done >= maxRowsArg) return;
          }
        }
      } finally {
        await file.close();
        await writeSummary();
        await writeDiscovery();
      }
    }
    if (phase === "clsdiag") await clsDiagnosticPhase();
    if (phase === "cls") await clsPhase();
    if (phase === "metrics" || phase === "both") await metricsPhase();
    if (phase === "functional" || phase === "both") await functionalPhase();
    console.log(`Done: phase=${phase}; metrics=${METRICS}; functional=${FUNCTIONAL}; summary=${SUMMARY}`);
  } finally {
    ws?.close(); proc.kill();
    await sleep(500);
    const profile = `/tmp/hu-cat-live-${process.pid}`;
    let browserStillActive = false;
    try {
      const pid = Number((await fs.readlink(profile + "/SingletonLock")).split("-").at(-1));
      if (pid > 1) {
        try { process.kill(pid, 0); browserStillActive = true; } catch {}
      }
    } catch {}
    if (!browserStillActive) await fs.rm(profile, { recursive: true, force: true })
      .catch(error => console.warn("Audit profile cleanup failed:", error.code));
  }
}

module.exports = { run };
