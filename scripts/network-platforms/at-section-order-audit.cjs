"use strict";
// Read-only, public HU/AT audit. Never freezes references, submits forms or signs in.
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const out = "generated-artifacts/fachmeister-section-audit";
const atPaths = {
  1: "/at/", 2: "/at/gewerke/", 3: "/at/fachbetriebssuche/", 4: "/at/auftraege/",
  5: "/at/arbeitssuchende/", 6: "/at/tipps-tricks/", 7: "/at/ueber-uns/",
  8: "/at/kontakt/", 9: "/at/meisteranzeigen/",
  10: "/premium-shop/index.php?country=AT", 11: "/sos-notdienst.php?country=AT",
};
const collectExpression = `(() => {
  if (window.SectionReview) window.SectionReview.snapshot();
  const page = window.SectionReview?.page();
  const rows = [...document.querySelectorAll('[data-review-section]')].filter(el =>
    !el.closest('#section-review-layer,[hidden],[aria-hidden=true],dialog:not([open])') &&
    el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'
  ).map((el,index) => {
    const rect=el.getBoundingClientRect();
    const classes=[...el.classList].filter(c =>
      /^[a-z][a-z0-9_-]+$/i.test(c) &&
      !/^(?:flex|grid|block|inline|container|relative|absolute|sticky|hidden|items-|justify-|gap-|space-|rounded|shadow|text-|bg-|border|font-|leading-|tracking-|overflow-|min-|max-|w-|h-|p[trblxy]?-|m[trblxy]?-)/.test(c)
    );
    const title=el.tagName==='ARTICLE'?'Hirdetési kártya':
      (el.querySelector('h1,h2,h3,legend')?.textContent||'').replace(/\\s+/g,' ').trim().slice(0,140);
    const fields=[...el.querySelectorAll('input,select,textarea')].slice(0,35).map(n => ({
      name:n.name||n.id||'',type:n.type||n.tagName.toLowerCase(),disabled:n.disabled
    }));
    const links=[...el.querySelectorAll('a[href]')].slice(0,35).map(a => {
      try { const u=new URL(a.href,location.href);
        if(!/^https?:$/.test(u.protocol))return u.protocol;
        return u.origin+(u.hash.startsWith('#/')?u.hash.slice(1).split('?')[0]:u.pathname);
      }catch{return ''}
    });
    return {id:el.getAttribute('data-review-section'),tag:el.tagName.toLowerCase(),
      identity:el.id||el.dataset.testid||el.dataset.probaKind||'',
      classes,title: title||el.tagName.toLowerCase(),index,
      top:Math.round(rect.top+scrollY),left:Math.round(rect.left+scrollX),
      width:Math.round(rect.width),height:Math.round(rect.height),
      fields,links,buttons:el.querySelectorAll('button').length};
  }).sort((a,b)=>a.top-b.top||a.left-b.left||a.index-b.index);
  rows.forEach((row,i)=>row.order=i+1);
  return JSON.stringify({url:location.href,title:document.title,language:document.documentElement.lang,
    overlay:!!page,page:page?.page,route:page?.route,height:document.documentElement.scrollHeight,rows});
})()`;

function anchors(rows) {
  const result = new Map();
  for (const row of rows) {
    for (const key of [
      ...(row.identity ? ["id:" + row.tag + ":" + row.identity] : []),
      ...row.classes.map(c => "class:" + row.tag + ":" + c),
    ]) {
      if (!result.has(key)) result.set(key, []);
      result.get(key).push(row);
    }
  }
  return result;
}

function compare(pair) {
  const sourceAnchors = anchors(pair.hu.rows), targetAnchors = anchors(pair.at.rows);
  const targetIds = new Map();
  for (const row of pair.at.rows) {
    if (!targetIds.has(row.id)) targetIds.set(row.id, []);
    targetIds.get(row.id).push(row);
  }
  const matches = pair.hu.rows.map(source => {
    const candidates = new Map();
    for (const [key, sourceRows] of sourceAnchors) {
      if (sourceRows.length !== 1 || sourceRows[0] !== source) continue;
      const targets = targetAnchors.get(key);
      if (targets?.length !== 1) continue;
      candidates.set(targets[0], (candidates.get(targets[0]) || 0) + (key.startsWith("id:") ? 100 : 20));
    }
    const ranked = [...candidates].sort((a,b)=>b[1]-a[1]);
    const target = ranked.length && (ranked.length === 1 || ranked[0][1] > ranked[1][1]) ? ranked[0][0] : null;
    return { source, target, score: target ? ranked[0][1] : 0,
      sameNumberElsewhere: (targetIds.get(source.id)||[]).map(r=>({title:r.title,order:r.order})) };
  });
  // One AT element cannot establish the identity of two different HU blocks.
  const used = new Map();
  for (const row of matches) if (row.target) {
    if (!used.has(row.target)) used.set(row.target, []);
    used.get(row.target).push(row);
  }
  for (const shared of used.values()) if (shared.length > 1) for (const row of shared) row.target = null;
  const ordered = matches.filter(r=>r.target);
  for (const row of matches) {
    row.orderConflicts = row.target ? ordered.filter(other =>
      (other.source.order - row.source.order) * (other.target.order - row.target.order) < 0
    ).map(other=>other.source.id) : [];
    row.status = pair.at.overlay === false ? "Az osztrák ellenőrző számozás nem aktív; az egyezés nem igazolható"
      : !row.target ? "Nincs egyértelműen igazolt osztrák megfelelő"
      : row.source.id !== row.target.id ? "Eltérő sorszám"
      : row.orderConflicts.length ? "Azonos szám, eltérő relatív sorrend"
      : "Azonos szám és egyeztetett blokksorrend; működés nincs igazolva";
    row.controlsDiffer = row.target
      ? JSON.stringify(row.source.fields.map(f=>f.type).sort()) !== JSON.stringify(row.target.fields.map(f=>f.type).sort())
        || row.source.buttons !== row.target.buttons
      : null;
  }
  return matches;
}

async function reports(pairs) {
  const csv = [["Oldal","HU szám","HU képernyősorrend","HU blokk","AT szám","AT képernyősorrend","AT blokk",
    "Ellenőrzési állapot","HU sorrenddel ütköző blokkok","Eltérő látható vezérlők","HU URL","AT URL"]];
  const summary = [];
  const details = [];
  for (const pair of pairs) {
    const rows = compare(pair);
    const counts = { page: pair.page, huBlocks: pair.hu.rows.length, atBlocks: pair.at.rows.length,
      matched: rows.filter(r=>r.target).length,
      differentNumber: rows.filter(r=>r.target&&r.source.id!==r.target.id).length,
      orderConflict: rows.filter(r=>r.orderConflicts.length).length,
      unconfirmed: rows.filter(r=>!r.target).length,
      huOverlay: pair.hu.overlay, atOverlay: pair.at.overlay, atPageNumber: pair.at.page,
      controlsDiffer: rows.filter(r=>r.controlsDiffer).length };
    summary.push(counts);
    for (const row of rows) csv.push([pair.page,row.source.id,row.source.order,row.source.title,
      row.target?.id||"",row.target?.order||"",row.target?.title||"",row.status,row.orderConflicts.join(", "),
      row.controlsDiffer===null?"":row.controlsDiffer?"Igen":"Nem",pair.hu.url,pair.at.url]);
    details.push({page:pair.page,rows});
  }
  await fs.writeFile(out+"/comparison.json",JSON.stringify({summary,details},null,2));
  const safeCell = value => {
    let text = String(value ?? "");
    if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"','""') + '"';
  };
  await fs.writeFile(out+"/szamozott-blokkok-ellenorzese.csv","\ufeff"+csv.map(row=>row.map(safeCell).join(";")).join("\r\n"));
  await fs.writeFile(out+"/summary.json",JSON.stringify(summary,null,2));
  const escape = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const names = {1:"Főoldal",2:"Kategóriák",3:"Szakmesterek",4:"Munkabörze",5:"Munkakeresők",
    6:"Tippek és trükkök",7:"Rólunk",8:"Kapcsolat",9:"Mesterek hirdetései",10:"Piactér és bérlés",11:"SOS"};
  const sourceCount = summary.reduce((total,row)=>total+row.huBlocks,0);
  const missingOverlays = summary.filter(row=>!row.atOverlay).length;
  const differentNumbers = summary.reduce((total,row)=>total+row.differentNumber,0);
  const orderConflicts = summary.reduce((total,row)=>total+row.orderConflict,0);
  const content = details.map(detail => {
    const pair = pairs.find(p=>p.page===detail.page);
    return `<details><summary>${escape(detail.page)}. ${escape(names[detail.page])} — ${detail.rows.length} magyar blokk</summary>
      <p><a href="${escape(pair.hu.url)}">Magyar referencia</a> · <a href="${escape(pair.at.url)}">Osztrák oldal</a></p>
      <table><thead><tr><th>HU szám</th><th>HU hely</th><th>HU tartalom</th><th>AT szám / tartalom</th><th>Megállapítás</th></tr></thead>
      <tbody>${detail.rows.map(row=>`<tr><td>${escape(row.source.id)}</td><td>${escape(row.source.order)}</td>
        <td>${escape(row.source.title)}</td><td>${escape(row.target?.id||"—")}<br>${escape(row.target?.title||"Nincs igazolt párosítás")}</td>
        <td>${escape(row.status)}${row.orderConflicts.length?"<br>Sorrendütközés: "+escape(row.orderConflicts.join(", ")):""}
        ${row.controlsDiffer?"<br>A látható vezérlők készlete is eltér.":""}</td></tr>`).join("")}</tbody></table></details>`;
  }).join("");
  const html = `<!doctype html><html lang="hu"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Szakmester → Fachmeister AT: számozás és blokksorrend</title><style>
    *{box-sizing:border-box}body{margin:0;background:#f7f7f5;color:#182333;font:15px/1.55 system-ui,sans-serif}
    main{max-width:1250px;margin:auto;padding:30px 20px 60px}h1{font-size:29px;line-height:1.2}h2{font-size:20px}
    .notice{background:#fff1df;border-left:5px solid #c56b05;padding:16px 20px}.note{color:#485769}
    details{background:white;border:1px solid #ccd3da;margin:14px 0;padding:14px;overflow:auto}summary{font-weight:700;cursor:pointer}
    table{border-collapse:collapse;width:100%;font-size:13px}th,td{text-align:left;vertical-align:top;padding:10px;border-bottom:1px solid #dce1e6}
    th{background:#edf0f3}td:first-child{white-space:nowrap;font-weight:700}a{color:#17569b}
    @media(max-width:700px){main{padding:18px 10px}h1{font-size:24px}table{min-width:720px}}
    </style><main><p>Éles, nyilvános oldalak · ${escape(new Date().toLocaleString("hu-HU",{timeZone:"Europe/Vienna"}))}</p>
    <h1>Számozás és blokksorrend ellenőrzése</h1><p>Szakmester.hu → kizárólag Fachmeister Österreich</p>
    <div class="notice"><strong>A számozás és a sorrend nem egyezik.</strong><br>${pairs.length} oldalpár, ${sourceCount} látható, számozott magyar elem.
    ${differentNumbers} párosított elem eltérő sorszámmal szerepel; ${orderConflicts} elemnél eltér a párosított blokkok egymáshoz viszonyított sorrendje.
    A két hibaszám átfedhet. ${missingOverlays?missingOverlays+" osztrák céloldalon nem aktív az ellenőrző számozás.":""}
    A pusztán azonos szám nem igazolja, hogy ugyanaz a funkció tartozik hozzá. A nem párosítható elemek egyezését nem tekintjük igazoltnak.</div>
    <h2>Oldalankénti összesítés</h2><div style="overflow:auto"><table><thead><tr><th>Oldal</th><th>Magyar számozott elem</th>
    <th>Osztrák számozott elem</th><th>Osztrák számozás</th><th>Nem igazolt párosítás</th></tr></thead><tbody>
    ${summary.map(row=>`<tr><td>${row.page}. ${escape(names[row.page])}</td><td>${row.huBlocks}</td><td>${row.atBlocks}</td>
      <td>${row.atOverlay?"Aktív":"Nem aktív"}</td><td>${row.unconfirmed}</td></tr>`).join("")}</tbody></table></div>
    <h2>Tételes magyar referencialista</h2><p>Az egyes sorok a tényleges, felülről lefelé olvasott képernyősorrendet mutatják; ez nem feltétlenül növekvő sorszám.</p>
    ${content}<h2>Az ellenőrzés határai</h2><p class="note">1440 × 1000 képpontos asztali nézet, végiggörgetett nyilvános oldalak.
    A rejtett ablakok és a belépés utáni admin- és fiókállapotok nem részei ennek az ellenőrzésnek. Nem történt űrlapküldés vagy szerveroldali adatváltoztatás.
    A tartalmak és látható vezérlők összehasonlítása nem teljes működési teszt. A nem igazolt párosítás nem jelenti automatikusan a tartalom hiányát:
    eltérő szerkezetű blokkoknál további kézi egyeztetés szükséges. A magyar eredeti számozás nem változott.</p></main></html>`;
  await fs.writeFile(out+"/szamozas-es-sorrend-ellenorzese.html",html);
  console.log("SUMMARY",JSON.stringify(summary));
}

async function main() {
  await fs.mkdir(out,{recursive:true});
  const response=await fetch("https://www.szakmester.hu/data/section-review.json");
  if(!response.ok)throw Error("LIVE_HU_REFERENCE_UNAVAILABLE");
  const reference=await response.json();
  const pages=Object.entries(reference.routes||{}).filter(([route,row])=>!route.startsWith("__")&&atPaths[Number(row.page)])
    .map(([route,row])=>({page:Number(row.page),hu:"https://www.szakmester.hu"+route,at:"https://www.fachmeister.eu"+atPaths[Number(row.page)]}))
    .sort((a,b)=>a.page-b.page);
  if(pages.length!==11)throw Error("UNEXPECTED_HU_PAGE_REFERENCE");
  const refreshArgument = process.argv.find(arg=>arg.startsWith("--refresh-at="));
  const refreshPage = refreshArgument ? Number(refreshArgument.split("=")[1]) : null;
  if(refreshArgument&&!atPaths[refreshPage])throw Error("INVALID_REFRESH_PAGE");
  const previous = refreshPage ? JSON.parse(await fs.readFile(out+"/snapshots.json","utf8")) : [];
  const profile=await fs.mkdtemp("/tmp/at-section-audit-");
  const browser=spawn("/repl/tools/bin/chromium",["--headless=new","--no-sandbox","--disable-dev-shm-usage",
    "--remote-debugging-port=9261","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
  let socket;
  const pairs=[];
  try {
    let page;
    for(let i=0;i<60&&!page;i++){try{page=(await(await fetch("http://127.0.0.1:9261/json")).json()).find(r=>r.type==="page")}catch{}if(!page)await pause(200)}
    if(!page)throw Error("BROWSER_NOT_READY");
    socket=new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject});
    let id=0;const pending=new Map();
    socket.onmessage=event=>{const data=JSON.parse(event.data),request=pending.get(data.id);if(!request)return;pending.delete(data.id);clearTimeout(request.timer);data.error?request.reject(Error(data.error.message)):request.resolve(data.result)};
    const call=(method,params={})=>new Promise((resolve,reject)=>{const next=++id,timer=setTimeout(()=>reject(Error("CDP_TIMEOUT")),30000);pending.set(next,{resolve,reject,timer});socket.send(JSON.stringify({id:next,method,params}))});
    const evaluate=async expression=>(await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true})).result.value;
    await call("Page.enable");
    await call("Emulation.setDeviceMetricsOverride",{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
    for(const entry of pages){
      const existing = previous.find(pair=>pair.page===entry.page);
      if(refreshPage&&entry.page!==refreshPage){
        if(!existing)throw Error("MISSING_PREVIOUS_PAGE");
        pairs.push(existing);
        continue;
      }
      const pair=existing?{...existing}:{page:entry.page};
      for(const market of refreshPage?["at"]:["hu","at"]){
        await call("Page.navigate",{url:entry[market]});
        // The API is installed before the async registry and delayed first scan.
        // A nonempty route confirms that scan actually ran, not just script load.
        for(let i=0;i<32;i++){await pause(700);if(await evaluate("document.readyState==='complete'&&!!window.SectionReview?.page()?.route"))break}
        await evaluate(`(async()=>{let y=0;for(let i=0;i<65;i++){const height=Math.min(document.documentElement.scrollHeight,90000);if(y>=height)break;scrollTo(0,y);y+=900;await new Promise(r=>setTimeout(r,110));}scrollTo(0,0);await new Promise(r=>setTimeout(r,900));})()`);
        pair[market]=JSON.parse(await evaluate(collectExpression));
        await fs.writeFile(out+"/"+entry.page+"-"+market+".json",JSON.stringify(pair[market],null,2));
        console.log("AUDIT",entry.page,market,pair[market].page,pair[market].rows.length,pair[market].url);
      }
      pairs.push(pair);
      await fs.writeFile(out+"/snapshots.json",JSON.stringify(pairs,null,2));
    }
    await reports(pairs);
  }finally{socket?.close();browser.kill();await fs.rm(profile,{recursive:true,force:true}).catch(()=>{})}
}
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1});
module.exports={anchors,compare,reports};
