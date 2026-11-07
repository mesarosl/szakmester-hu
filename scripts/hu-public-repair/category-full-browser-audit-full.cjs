"use strict";

// Sequential, resumable LIVE-browser audit. This is not a load test:
// one Chromium target, one page, one navigation at a time, unthrottled.
const fs = require("node:fs/promises");
const path = require("node:path");
const { spawn } = require("node:child_process");
const crypto = require("node:crypto");
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const outDir = "generated-artifacts/szakmester-category-full-audit";
const BASE = "/szakember-kategoria-mester-kategoriak-mestersegek-leirasai";
const viewports = [{ name: "desktop", width: 1365, height: 900 }, { name: "mobile", width: 390, height: 844 }];

async function run({ inventory, baseURL }) {
  if (new URL(baseURL).origin !== inventory.origin) throw new Error(`Live target required: ${inventory.origin}`);
  if (!baseURL.endsWith("/")) throw new Error("Pass --base=https://www.szakmester.hu/");
  const reportPath = path.join(outDir, "browser-audit.json");
  const rowPath = path.join(outDir, "browser-audit.jsonl");
  const functionalPath = path.join(outDir, "browser-functional.jsonl");
  const discoveryPath = path.join(outDir, "browser-discovery.json");
  const port = 19400 + Math.floor(Math.random() * 400);
  const proc = spawn("/repl/tools/bin/chromium", [
    "--headless", "--no-sandbox", "--disable-dev-shm-usage",
    `--remote-debugging-port=${port}`, `--user-data-dir=/tmp/hu-cat-full-${process.pid}`, "about:blank",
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
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout ${method}`)); }, 20000);
      pending.set(id, msg => { clearTimeout(timer); resolve(msg); });
      ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
    const target = await call("Target.createTarget", { url: "about:blank" });
    const attached = await call("Target.attachToTarget", { targetId: target.result.targetId, flatten: true });
    const sid = attached.result.sessionId, cdp = (method, params = {}) => call(method, params, sid);
    await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Network.enable");
    await fs.mkdir(outDir, { recursive: true });
    const observer = `(()=>{if(window.__huAudit)return;let prior=[];try{prior=JSON.parse(sessionStorage.getItem('__huAuditEvents')||'[]')}catch{}window.__huAudit={lcp:null,cls:0,events:prior,longTasks:[]};try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__huAudit.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})}catch{}try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__huAudit.cls+=e.value}).observe({type:'layout-shift',buffered:true})}catch{}try{new PerformanceObserver(l=>{for(const e of l.getEntries()){window.__huAudit.events.push({name:e.name,duration:e.duration,interactionId:e.interactionId||0,startTime:e.startTime});try{sessionStorage.setItem('__huAuditEvents',JSON.stringify(window.__huAudit.events))}catch{}}}).observe({type:'event',buffered:true,durationThreshold:16})}catch{}try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__huAudit.longTasks.push({duration:e.duration,startTime:e.startTime})}).observe({type:'longtask',buffered:true})}catch{}})();`;
    await cdp("Page.addScriptToEvaluateOnNewDocument", { source: observer });
    // CLS is the maximum session window, not the sum across unrelated windows.
    const clsObserver = `(()=>{const a=window.__huCLS={score:0,total:0,start:null,last:null,current:0,entries:[]};new PerformanceObserver(list=>{for(const e of list.getEntries()){if(e.hadRecentInput)continue;if(a.last!==null&&e.startTime-a.last<1000&&e.startTime-a.start<5000)a.current+=e.value;else{a.start=e.startTime;a.current=e.value}a.last=e.startTime;a.total+=e.value;a.score=Math.max(a.score,a.current);a.entries.push({startTime:e.startTime,value:e.value,sources:(e.sources||[]).map(s=>({tag:s.node?.tagName||null,id:s.node?.id||null,className:typeof s.node?.className==='string'?s.node.className:null,previousRect:s.previousRect,nextRect:s.currentRect}))})}}).observe({type:'layout-shift',buffered:true})})();`;
    await cdp("Page.addScriptToEvaluateOnNewDocument", { source: clsObserver });
    const evaluate = async expression => {
      expression = expression.replace("cls:a.cls??null",
        "cls:window.__huCLS?.score??null,clsMethod:'max-session-window',clsLegacyTotal:window.__huCLS?.total??null,layoutShiftEntries:window.__huCLS?.entries||[]");
      const r = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
      if (r.error) throw new Error(r.error.message);
      if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.text || "Browser evaluation error");
      return r.result?.result?.value;
    };
    const urlFor = href => new URL(href, inventory.origin).href;
    const navigate = async href => { await cdp("Page.navigate", { url: urlFor(href) }); };
    const waitHydrated = async (timeout = 25000) => {
      const end = Date.now() + timeout;
      while (Date.now() < end) {
        const v = await evaluate(`(()=>{const t=document.body?.innerText||'';return {ready:document.readyState==='complete',loading:/Kategóriák betöltése|Alkategória betöltése/.test(t),h1:!!document.querySelector('h1'),url:location.href}})()`);
        if (v?.ready && !v.loading && v.h1) return { ...v, timedOut: false };
        await sleep(350);
      }
      return { ...(await evaluate(`(()=>({ready:document.readyState==='complete',loading:/Kategóriák betöltése|Alkategória betöltése/.test(document.body?.innerText||''),h1:!!document.querySelector('h1'),url:location.href}))()`)), timedOut: true };
    };
    const clickHref = async href => {
      const found = await evaluate(`(()=>{try{sessionStorage.removeItem('__huAuditEvents')}catch{}if(window.__huAudit)window.__huAudit.events=[];const a=[...document.querySelectorAll('a[href]')].find(x=>x.href===${JSON.stringify(urlFor(href))});if(!a)return false;a.scrollIntoView({block:'center'});a.click();return true})()`);
      if (!found) return false;
      await sleep(80);
      return true;
    };
    const snapshot = async () => evaluate(`(()=>{const article=document.querySelector('main,article,[data-page-content]')||document.body;const ps=[...article.querySelectorAll('p')].map(p=>p.innerText.trim()).filter(Boolean);const norm=s=>s.replace(/\\s+/g,' ').trim();const counts={};for(const p of ps){const k=norm(p);counts[k]=(counts[k]||0)+1}const text=article.innerText||'';const base=${JSON.stringify(BASE)};const links=[...document.querySelectorAll('a[href]')].map(a=>({text:norm(a.innerText),href:a.href,rel:a.rel}));return {url:location.href,title:document.title,description:document.querySelector('meta[name="description"]')?.content||null,canonical:document.querySelector('link[rel="canonical"]')?.href||null,h1:[...document.querySelectorAll('h1')].map(x=>norm(x.innerText)),visibleDescriptionParagraphs:ps,paragraphDuplicateCounts:Object.fromEntries(Object.entries(counts).filter(([,n])=>n>1)),links,childLinks:links.filter(x=>{try{const p=new URL(x.href).pathname;return p.startsWith(base+'/')&&p.slice(base.length+1).split('/').filter(Boolean).length===2}catch{return false}}),searchCTAs:links.filter(x=>/szakmesterek keresése|mesterek keresése/i.test(x.text)),bodyMainText:text.slice(0,5000)}})()`);
    const clickResult = async (kind, expected, href, expectedCategory, expectedSubcategory = null) => {
      const clicked = await clickHref(href);
      const hydration = clicked ? await waitHydrated() : { timedOut: true, reason: "actual anchor not found" };
      const info = await evaluate(`(()=>({url:location.href,title:document.title,h1:[...document.querySelectorAll('h1')].map(x=>x.innerText.trim()),canonical:document.querySelector('link[rel="canonical"]')?.href||null}))()`);
      const eventTiming = await evaluate(`(()=>{const es=(window.__huAudit?.events||[]).filter(e=>e.interactionId>0);const m=new Map;for(const e of es)m.set(e.interactionId,Math.max(m.get(e.interactionId)||0,e.duration));const v=[...m.values()].sort((a,b)=>a-b);return {supported:PerformanceObserver.supportedEntryTypes?.includes('event')??false,qualifyingInteractions:v.length,p98Duration:v.length?v[Math.max(0,Math.ceil(v.length*.98)-1)]:null,maxDuration:v.length?Math.max(...v):null}})()`);
      const query = new URL(info.url).searchParams;
      const categoryRecord = inventory.categories.find(c => c.slug === expectedCategory);
      const subcategoryRecord = expectedSubcategory
        ? inventory.subcategories.find(s => s.parentSlug === expectedCategory && s.slug === expectedSubcategory) : null;
      const finderState = await evaluate(`(()=>{const vals=['nmf-category','nmf-subcategory'].map(id=>{const e=document.querySelector('[data-testid="'+id+'"]');return e?{testid:id,tag:e.tagName,value:e.value??null,text:e.selectedOptions?.[0]?.textContent?.trim()||e.innerText?.trim()||null,ariaLabel:e.getAttribute('aria-label'),ariaSelected:e.getAttribute('aria-selected')}:null}).filter(Boolean);const cards=[...document.querySelectorAll('[data-testid^="card-"],[data-testid*="master"],article')].filter(e=>e.getClientRects().length).length;const text=document.body.innerText;return {controls:vals,visibleResultCardCount:cards,zeroState:/nincs (találat|mester|szakember)|nem találtunk/i.test(text),zeroOrResultText:text.split('\\n').map(x=>x.trim()).filter(x=>/találat|mester|szakember/i.test(x)).slice(0,20)}})()`);
      const isSearch = kind.includes("search-cta");
      return { kind, expected, href, clicked, hydration, actualURL: info.url, actualH1: info.h1, canonical: info.canonical,
        expectedCategory, expectedCategoryId: categoryRecord?.id ?? null, expectedSubcategory, expectedSubcategoryId: subcategoryRecord?.id ?? null,
        actualCategory: query.get("category"), actualSubcategory: query.get("subcategory"),
        filterQueryMatches: isSearch ? [expectedCategory, categoryRecord?.id == null ? null : String(categoryRecord.id)].includes(query.get("category")) &&
          (expectedSubcategory ? [expectedSubcategory, subcategoryRecord?.id == null ? null : String(subcategoryRecord.id)].includes(query.get("subcategory")) : true) : null,
        eventTiming, finderState, displayedResultText: (await evaluate(`document.body.innerText.slice(0,2200)`)) };
    };
    const indexHref = `${BASE}`;
    await navigate(indexHref);
    let ready = await waitHydrated();
    let discovery = await evaluate(`(()=>{const b=${JSON.stringify(BASE)};const links=[...document.querySelectorAll('a[href]')].filter(a=>{try{const p=new URL(a.href).pathname;return p.startsWith(b+'/')&&p.slice(b.length+1).split('/').filter(Boolean).length===1}catch{return false}});return {url:location.href,links:[...new Map(links.map(a=>[new URL(a.href).pathname,a])).values()].map(a=>({href:a.href,text:a.innerText.trim().replace(/\\s+/g,' ').slice(0,180)})),searchPlaceholder:document.querySelector('input[placeholder*="Keresés"]')?.placeholder||null}})()`);
    if (!discovery.links.length) throw new Error(`Live category index yielded no actual parent links; hydration=${JSON.stringify(ready)}`);
    const parentBySlug = new Map(inventory.pages.map(p => [p.slug, p]));
    const catBySlug = new Map(inventory.categories.map(c => [c.slug, c]));
    const parents = discovery.links.map(link => {
      const slug = new URL(link.href).pathname.split("/").filter(Boolean).at(-1);
      return { ...link, slug, page: parentBySlug.get(slug), category: catBySlug.get(slug) };
    });
    const children = [];
    const functionalDone = new Set();
    try {
      const old = (await fs.readFile(functionalPath, "utf8").catch(() => "")).split("\n").filter(Boolean).map(JSON.parse);
      for (const row of old) if (row.ok) functionalDone.add(row.key);
    } catch {}
    const functionWrite = async row => {
      await fs.appendFile(functionalPath, JSON.stringify(row) + "\n");
      if (row.ok) functionalDone.add(row.key);
    };
    // Real search input interaction: capture matching links and accessible state.
    const searchBox = await evaluate(`(()=>{const i=document.querySelector('input[placeholder*="Keresés"]');if(!i)return null;i.focus();i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));return i.placeholder})()`);
    let searchResult = null;
    if (searchBox) {
      await cdp("Input.insertText", { text: "Ács" }); await sleep(250);
      searchResult = await evaluate(`(()=>{const b=${JSON.stringify(BASE)};const links=[...document.querySelectorAll('a[href]')].filter(a=>a.href.includes(b+'/'));return {value:document.querySelector('input[placeholder*="Keresés"]')?.value,visible:links.filter(a=>{for(let n=a;n&&n!==document;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden')return false}return !!a.getClientRects().length}).map(a=>({href:a.href,text:a.innerText.trim().replace(/\\s+/g,' ').slice(0,130),ariaPressed:a.getAttribute('aria-pressed'),ariaSelected:a.getAttribute('aria-selected'),ariaCurrent:a.getAttribute('aria-current')})),tradeSelected:[...document.querySelectorAll('[data-testid^="category-trade-"]')].filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.dataset.testid)}})()`);
      await navigate(indexHref); ready = await waitHydrated();
    }
    // Functional clicks follow only actual hrefs rendered by the live UI.
    for (const parent of parents) {
      const slug = parent.slug, expectedName = parent.page?.name || parent.category?.name || parent.text;
      const pKey = `parent:${slug}`;
      let pSnapshot;
      if (!functionalDone.has(pKey)) {
        await navigate(indexHref); await waitHydrated();
        const pClick = await clickResult("parent", expectedName, parent.href, slug);
        await navigate(parent.href); await waitHydrated();
        pSnapshot = await snapshot();
        const cta = pSnapshot.searchCTAs[0];
        let ctaCheck = null;
        if (cta) ctaCheck = await clickResult("category-search-cta", expectedName, cta.href, slug);
        const row = { key: pKey, ok: !!pClick.clicked && !!pSnapshot.h1.length, click: pClick, seo: { title: pSnapshot.title, canonical: pSnapshot.canonical, h1: pSnapshot.h1 }, searchCTA: ctaCheck, searchResult };
        await functionWrite(row);
      } else {
        await navigate(parent.href); await waitHydrated(); pSnapshot = await snapshot();
      }
      const actualChildren = pSnapshot.childLinks || [];
      for (const childLink of actualChildren) {
        const childSlug = new URL(childLink.href).pathname.split("/").filter(Boolean).at(-1);
        const expectedChild = inventory.subcategories.find(s => s.parentSlug === slug && s.slug === childSlug);
        children.push({ ...childLink, parentSlug: slug, childSlug, expectedChild: expectedChild || null });
        if (!expectedChild) continue;
        const cKey = `child:${slug}/${childSlug}`;
        if (functionalDone.has(cKey)) continue;
        const cClick = await clickResult("child", expectedChild.name, childLink.href, slug, childSlug);
        await navigate(childLink.href); await waitHydrated();
        const cSnapshot = await snapshot();
        const cta = cSnapshot.searchCTAs[0];
        let ctaCheck = null;
        if (cta) ctaCheck = await clickResult("subcategory-search-cta", expectedChild.name, cta.href, slug, childSlug);
        const row = { key: cKey, ok: !!cClick.clicked && !!cSnapshot.h1.length, click: cClick, seo: { title: cSnapshot.title, canonical: cSnapshot.canonical, h1: cSnapshot.h1 }, searchCTA: ctaCheck };
        await functionWrite(row);
        await navigate(parent.href); await waitHydrated(); pSnapshot = await snapshot();
      }
    }
    const actualChildKeys = new Set(children.map(c => `${c.parentSlug}/${c.childSlug}`));
    const missingChildren = inventory.subcategories.filter(s => !actualChildKeys.has(`${s.parentSlug}/${s.slug}`));
    await fs.writeFile(discoveryPath, JSON.stringify({
      generatedAt: new Date().toISOString(), origin: inventory.origin, index: indexHref,
      actualParentLinks: discovery.links.length, actualChildLinks: children.length,
      parents: discovery.links, children, missingExpectedParents: inventory.pages.filter(p => !parents.some(a => a.slug === p.slug)).map(p => p.slug),
      missingExpectedChildren: missingChildren.map(s => ({ parentSlug: s.parentSlug, slug: s.slug, name: s.name })),
      searchResult, searchBox, hydration: ready,
    }, null, 2));
    const discoveredPages = [
      ...parents.map(p => ({ type: "parent", href: p.href, slug: p.slug, expected: p.page?.name || p.category?.name || p.text, expectedId: p.category?.id ?? p.page?.id ?? null })),
      ...children.map(c => ({ type: "child", href: c.href, slug: c.childSlug, parentSlug: c.parentSlug, expected: c.expectedChild?.name || c.text, expectedId: c.expectedChild?.id ?? null })),
    ];
    const existingRows = (await fs.readFile(rowPath, "utf8").catch(() => "")).split("\n").filter(Boolean).map(JSON.parse);
    const done = new Set(existingRows.filter(r => r.success).map(r => `${r.pageKey}|${r.viewport}`));
    const file = await fs.open(rowPath, "a");
    const summary = async () => {
      const rows = (await fs.readFile(rowPath, "utf8").catch(() => "")).split("\n").filter(Boolean).map(JSON.parse);
      const successful = new Set(rows.filter(r => r.success).map(r => `${r.pageKey}|${r.viewport}`));
      const plannedKeys = discoveredPages.flatMap(p => viewports.map(v => `${p.type}:${p.parentSlug ? p.parentSlug + "/" : ""}${p.slug}|${v.name}`));
      const plannedPerViewport = inventory.pages.length + inventory.subcategories.length;
      const counts = Object.fromEntries(viewports.map(v => {
        const completed = discoveredPages.filter(p => successful.has(`${p.type}:${p.parentSlug ? p.parentSlug + "/" : ""}${p.slug}|${v.name}`)).length;
        return [v.name, { planned: plannedPerViewport, discovered: discoveredPages.length, completed, missing: Math.max(0, plannedPerViewport - completed) }];
      }));
      const report = { generatedAt: new Date().toISOString(), origin: inventory.origin, inventory: { categories: inventory.categories.length, editorialPages: inventory.pages.length, subcategories: inventory.subcategories.length },
        planned: { parents: inventory.pages.length, children: inventory.subcategories.length, descriptionURLs: plannedPerViewport, loadsPerViewport: plannedPerViewport, totalViewportLoads: plannedPerViewport * viewports.length },
        actual: { parents: parents.length, children: children.length, descriptionURLs: discoveredPages.length }, viewportCoverage: counts,
        performanceConfig: { browserContexts: 1, simultaneousPages: 1, sequence: "serial", cpuThrottling: "none", networkThrottling: "none", cache: "same context; browser HTTP cache enabled (warm after first visit)", viewport: viewports },
        functionalLog: functionalPath, discoveryFile: discoveryPath, rowFile: rowPath,
        functionalCounts: { planned: parents.length + children.length, completed: functionalDone.size, missing: Math.max(0, parents.length + children.length - functionalDone.size) } };
      await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
    };
    await summary();
    for (const viewport of viewports) {
      await cdp("Emulation.setDeviceMetricsOverride", { width: viewport.width, height: viewport.height, deviceScaleFactor: 1, mobile: viewport.name === "mobile" });
      for (const item of discoveredPages) {
        const pageKey = `${item.type}:${item.parentSlug ? item.parentSlug + "/" : ""}${item.slug}`;
        if (done.has(`${pageKey}|${viewport.name}`)) continue;
        let row;
        const measurementStarted = Date.now();
        try {
          await navigate(item.href);
          const hydration = await waitHydrated();
          await evaluate(`(()=>{try{sessionStorage.removeItem('__huAuditEvents')}catch{}if(window.__huAudit)window.__huAudit.events=[];return true})()`);
          // Resolve final LCP after the last observed paint has stopped changing.
          let last = null, stable = 0;
          for (let i = 0; i < 12 && stable < 2; i++) {
            const current = await evaluate(`window.__huAudit?.lcp ?? null`);
            if (current === last) stable++; else { stable = 0; last = current; }
            await sleep(350);
          }
          const data = await evaluate(`(()=>{const n=performance.getEntriesByType('navigation')[0];const a=window.__huAudit||{};const rs=performance.getEntriesByType('resource').map(x=>({name:x.name,transferSize:x.transferSize,encodedBodySize:x.encodedBodySize,duration:x.duration,initiatorType:x.initiatorType}));const tasks=a.longTasks||[];const events=(a.events||[]).filter(e=>e.interactionId>0);const ids=new Map;for(const e of events)ids.set(e.interactionId,Math.max(ids.get(e.interactionId)||0,e.duration));const inp=[...ids.values()].sort((x,y)=>x-y);const p98=inp.length?inp[Math.max(0,Math.ceil(inp.length*.98)-1)]:null;const article=document.querySelector('main,article,[data-page-content]')||document.body;const paras=[...article.querySelectorAll('p')].map(p=>p.innerText.trim()).filter(Boolean);const norm=s=>s.replace(/\\s+/g,' ').trim();const counts={};for(const p of paras){const k=norm(p);counts[k]=(counts[k]||0)+1}return {url:location.href,title:document.title,description:document.querySelector('meta[name="description"]')?.content||null,canonical:document.querySelector('link[rel="canonical"]')?.href||null,h1:[...document.querySelectorAll('h1')].map(x=>norm(x.innerText)),descriptionParagraphs:paras,duplicateParagraphs:Object.entries(counts).filter(([,n])=>n>1).map(([text,count])=>({text,count,hash:${JSON.stringify("")}})),lcp:a.lcp??null,cls:a.cls??null,ttfb:n? n.responseStart-n.requestStart:null,inp:{supported:PerformanceObserver.supportedEntryTypes?.includes('event')??false,qualifyingInteractions:inp.length,p98Duration:p98,maxDuration:inp.length?Math.max(...inp):null,source:'lab EventTiming interactionId only; not CrUX'},longTasks:{count:tasks.length,totalDuration:tasks.reduce((s,x)=>s+x.duration,0),largest:tasks.length?Math.max(...tasks.map(x=>x.duration)):null},resources:{count:rs.length,totalTransferBytes:rs.reduce((s,x)=>s+x.transferSize,0),imageTransferBytes:rs.filter(x=>x.initiatorType==='img'||/\\.(png|jpe?g|webp|avif|gif|svg)(\\?|$)/i.test(x.name)).reduce((s,x)=>s+x.transferSize,0),cssTransferBytes:rs.filter(x=>x.initiatorType==='link'||/\\.css(\\?|$)/i.test(x.name)).reduce((s,x)=>s+x.transferSize,0),largest:rs.sort((x,y)=>y.transferSize-x.transferSize).slice(0,10)},hydration}})()`);
          for (const d of data.duplicateParagraphs) d.hash = crypto.createHash("sha256").update(d.text).digest("hex");
          row = { pageKey, type: item.type, href: item.href, expected: item.expected, expectedId: item.expectedId, viewport: viewport.name, viewportPx: `${viewport.width}x${viewport.height}`, measuredAt: new Date().toISOString(), measurementDurationMs: Date.now() - measurementStarted, success: !hydration.timedOut, data };
        } catch (error) { row = { pageKey, type: item.type, href: item.href, viewport: viewport.name, success: false, error: String(error), measuredAt: new Date().toISOString() }; }
        await file.appendFile(JSON.stringify(row) + "\n"); if (row.success) done.add(`${pageKey}|${viewport.name}`);
        await summary();
        console.log(JSON.stringify({ pageKey, viewport: viewport.name, success: row.success }));
      }
    }
    await file.close();
    await summary();
    console.log(`Wrote ${reportPath}; rows ${rowPath}; functional ${functionalPath}; discovery ${discoveryPath}`);
  } finally {
    ws?.close(); proc.kill();
  }
}

module.exports = { run };
