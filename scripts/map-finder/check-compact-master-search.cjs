"use strict";
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const assert = (condition, message) => { if (!condition) throw Error(message); };
(async () => {
  const dir = await fs.mkdtemp("/tmp/hu-compact-search-check-");
  const browser = spawn("chromium", ["--headless","--no-sandbox","--disable-gpu","--remote-debugging-port=0","--remote-allow-origins=*","--user-data-dir="+dir+"/browser","about:blank"], {stdio:"ignore"});
  let socket, browserSocket;
  const commands = new Map();
  try {
    let port;
    for (let i=0;i<120;i++) {
      try { port = Number((await fs.readFile(dir+"/browser/DevToolsActivePort","utf8")).split("\n")[0]); if(port)break; } catch {}
      await pause(100);
    }
    assert(port, "Browser did not start");
    const version = await (await fetch("http://127.0.0.1:"+port+"/json/version")).json();
    browserSocket = version.webSocketDebuggerUrl;
    const tabs = await (await fetch("http://127.0.0.1:"+port+"/json")).json();
    const page = tabs.find(t => t.type === "page");
    assert(page, "No browser page");
    socket = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve,reject) => { socket.onopen=resolve;socket.onerror=reject; });
    let sequence=0;
    socket.onmessage = event => {
      const reply=JSON.parse(event.data), pending=commands.get(reply.id);
      if (!pending) return;
      commands.delete(reply.id);clearTimeout(pending.timer);
      reply.error ? pending.reject(Error(reply.error.message)) : pending.resolve(reply.result);
    };
    function call(method,params={}) {
      return new Promise((resolve,reject) => {
        const id=++sequence,timer=setTimeout(()=>{commands.delete(id);reject(Error("Browser command timed out: "+method));},15000);
        commands.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));
      });
    }
    async function evaluate(expression) {
      const result=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
      if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
      return result.result.value;
    }
    async function until(expression,label,limit=180) {
      for(let i=0;i<limit;i++){if(await evaluate(expression))return;await pause(200);}
      throw Error("Not ready: "+label);
    }
    await call("Page.enable");await call("Runtime.enable");await call("Network.enable");
    if(process.argv.includes("--performance")){
      await call("Performance.enable");
      await call("Page.addScriptToEvaluateOnNewDocument",{source:`window.__huPerf={observers:{},longTasks:[]};new PerformanceObserver(list=>window.__huPerf.longTasks.push(...list.getEntries().map(e=>({start:e.startTime,duration:e.duration})))).observe({type:'longtask',buffered:true});const OriginalObserver=window.MutationObserver;window.MutationObserver=class extends OriginalObserver{constructor(callback){const label=(new Error().stack.split('\\n')[2]||'unknown')+' '+String(callback).slice(0,70);super((records,observer)=>{const start=performance.now();try{callback(records,observer);}finally{const row=window.__huPerf.observers[label]||(window.__huPerf.observers[label]={calls:0,ms:0});row.calls++;row.ms+=performance.now()-start;}});}};`});
    }
    await call("Page.addScriptToEvaluateOnNewDocument",{source:"window.__huFooterErrors=[];window.addEventListener('error',e=>window.__huFooterErrors.push(e.message||e.target?.src||'resource error'),true);"});
    await call("Network.setCacheDisabled",{cacheDisabled:true});
    await call("Page.addScriptToEvaluateOnNewDocument",{source:"window.__huSearchQA={last:null,events:0};window.addEventListener('hu:master-search-snapshot',e=>{window.__huSearchQA.last=e.detail;window.__huSearchQA.events++;});"});
    if(process.argv.includes("--paged-only"))await call("Page.addScriptToEvaluateOnNewDocument",{source:`window.__huPageLoads=[];const pageFetch=window.fetch;window.fetch=function(...args){return pageFetch.apply(this,args).then(response=>{const url=new URL(typeof args[0]==='string'?args[0]:args[0]?.url||String(args[0]),location.href);if(url.pathname.includes('hu-public-masters.php'))response.clone().json().then(p=>window.__huPageLoads.push({view:url.searchParams.get('view')||'full',records:p.records?.length||0,index:p.index?.rows?.length||0,fields:p.index?.fields||[],ids:p.records?.map(r=>String(r.id))||[]})).catch(()=>{});return response;});};`});
    await call("Emulation.setDeviceMetricsOverride",{width:1920,height:1000,deviceScaleFactor:1,mobile:false});
    const domain=process.env.HU_MASTER_CHECK_ORIGIN||"https://www.szakmester.hu";
    const route=domain.includes("szakmester.hu")?"/#/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester":"/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester";
    await call("Page.navigate",{url:domain+route});
    await until("window.__huSearchQA?.last?.rows?.length>20 && document.querySelectorAll('.hu-public-results .hu-master-card').length===20","public records, compact search and first 20 cards");
    const inspect = `(()=>{
      const root=document.querySelector('.hu-map-activity--masters'),map=root?.querySelector('.nmf-map'),summary=root?.querySelector('.hu-map-activity__summary');
      const box=n=>n?({x:n.getBoundingClientRect().x,y:n.getBoundingClientRect().y,width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height}):null;
      const rows=window.__huSearchQA.last.rows;
      const panel=root?.closest('[data-hu-master-search-slot],.master-search__panel');
      return {map:box(map),summary:box(summary),root:box(root),panel:box(panel),viewport:document.documentElement.clientWidth,inHero:!!root?.closest('.master-search__hero'),integrated:!!panel?.hasAttribute('data-hu-master-search-integrated'),visibleLegacy:panel?[...panel.querySelectorAll('[data-hu-master-search-legacy]')].filter(e=>e.getClientRects().length).length:0,cards:document.querySelectorAll('.hu-public-results .hu-master-card').length,total:rows.length,
        count:[...root.querySelectorAll('[data-hu-county-count]')].reduce((sum,label)=>sum+Number(label.textContent.replace(/\\D/g,'')),0),
        fields:[...root.querySelectorAll('input,select')].map(e=>({tag:e.tagName,name:e.name,testid:e.dataset.testid,value:e.value})),
        more:document.querySelectorAll('.hu-public-results [data-hu-load-more]').length,
        recentCount:document.querySelector('[data-testid="hu-seven-day-count"]')?.textContent,
        expectedRecent:rows.filter(row=>{const date=Date.parse(row.firstPublishedAt||row.publishedAt||row.approvedAt||'');return row.kind==='master'&&!row.isTest&&!row.isFictional&&row.isRealMember!==false&&row.countInRealStatistics!==false&&date<=Date.now()&&date>=Date.now()-7*86400000;}).length,
        overflow:document.documentElement.scrollWidth>innerWidth+2};
    })()`;
    const first=await evaluate(inspect);
    if(process.argv.includes("--independent-only")){
      async function set(field,value){
        await evaluate(`(()=>{const e=document.querySelector('.hu-map-activity--masters [name='+CSS.escape(${JSON.stringify(field)})+']');if(e.disabled)throw Error('Disabled standalone filter: '+${JSON.stringify(field)});e.value=${JSON.stringify(value)};if(e.value!==${JSON.stringify(value)})throw Error('Unavailable choice: '+${JSON.stringify(field)});e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}));})()`);
        await until(`(()=>{const s=window.__huSearchQA.last,cards=[...document.querySelectorAll('.hu-public-results .hu-master-card')].map(c=>c.dataset.masterId),labels=[...document.querySelectorAll('[data-hu-county-count]')];return s.filters[${JSON.stringify(field)}]===${JSON.stringify(value)}&&JSON.stringify(cards)===JSON.stringify(s.rows.slice(0,20).map(r=>String(r.id)))&&labels.length===20&&labels.reduce((n,l)=>n+Number(l.textContent.replace(/\\D/g,'')),0)===s.rows.length;})()`,"automatic independent filter "+field);
        return evaluate("window.__huSearchQA.last.rows.length");
      }
      const category=await evaluate(`[...document.querySelector('.hu-map-activity--masters [name="category"]').options].find(o=>o.value&&/^villanyszerel/i.test(o.textContent)).value`);
      const county=await evaluate(`[...document.querySelector('.hu-map-activity--masters [name="county"]').options].find(o=>o.textContent==='Budapest').value`);
      const company=await evaluate("window.__huSearchQA.last.rows[0].name");
      await until(`!document.querySelector('.hu-map-activity--masters [name="subcategory"]').disabled`,"standalone subcategories");
      const child=await evaluate(`[...document.querySelector('.hu-map-activity--masters [name="subcategory"]').options].find(o=>o.value.startsWith(${JSON.stringify(category+":")})).value`);
      for(const [field,value]of Object.entries({categoryGroup:"auto",county,category,subcategory:child,company,postcode:"1051"})){
        const count=await set(field,value);
        assert(count>0&&count<first.total,field+" alone narrows all advertisements");
        assert(await evaluate(`Object.entries(window.__huSearchQA.last.filters).every(([k,v])=>k===${JSON.stringify(field)}||!v)`),"No other field is required or silently selected for "+field);
        console.log("PASS independent "+field+": "+count+" matches; cards and map updated without clicking Search");
        await set(field,"");
        await until(`window.__huSearchQA.last.rows.length===${first.total}`,"standalone reset");
      }
      let previous=first.total;
      for(const [field,value]of Object.entries({categoryGroup:"haz",county,category})){
        const count=await set(field,value);
        assert(count>0&&count<=previous,field+" refines earlier filters");
        previous=count;
      }
      await until(`!document.querySelector('.hu-map-activity--masters [name="subcategory"]').disabled`,"refined subcategories");
      const selected=child.split(":").pop();
      previous=await set("subcategory",selected);
      assert(previous>0,"Combined subcategory has real public matches");
      await set("categoryGroup","");
      await until(`window.__huSearchQA.last.filters.category===${JSON.stringify(category)}&&window.__huSearchQA.last.filters.subcategory===${JSON.stringify(selected)}`,"clearing a broader group preserves category and subcategory");
      await set("category","");
      await until(`window.__huSearchQA.last.filters.subcategory===${JSON.stringify(child)}`,"clearing parent preserves standalone subcategory");
      const refined=await evaluate("window.__huSearchQA.last.rows[0]");
      previous=await set("company",refined.name);
      if(refined.zip){
        const narrowed=await set("postcode",refined.zip);
        assert(narrowed>0&&narrowed<=previous,"Last field only refines all earlier conditions");
      }
      assert(await evaluate("performance.getEntriesByType('navigation').length===1"),"No reload during any filter change");
      await evaluate("document.querySelector('.hu-map-activity--masters .nmf-form').scrollIntoView({block:'start'})");
      const capture=await call("Page.captureScreenshot",{format:"jpeg",quality:80});await fs.writeFile(dir+"/independent-filters.jpg",Buffer.from(capture.data,"base64"));
      console.log("PASS progressive refinement, valid finer choices retained on broader reset, first-20 limit retained. Screenshot: "+dir+"/independent-filters.jpg");
      return;
    }
    if(process.argv.includes("--paged-only")){
      await until("window.__huPageLoads?.some(p=>p.view==='search')","paged search response");
      const initial=await evaluate("window.__huPageLoads");
      const seed=initial.find(p=>p.view==="search");
      assert(seed.records===20&&seed.index===first.total,"Only twenty full advertisements accompany the lightweight index: "+JSON.stringify(seed));
      assert(!seed.fields.some(f=>['description','images','video','phone','email'].includes(f)),"Initial index contains no full descriptions, galleries or contact details");
      assert(initial.every(p=>p.view==='search'),"No full-directory or eager card-page download");
      const ids=await evaluate("[...document.querySelectorAll('.hu-public-results .hu-master-card')].map(c=>c.dataset.masterId)");
      await evaluate("window.scrollTo(0,document.documentElement.scrollHeight)");await pause(450);
      assert(await evaluate("document.querySelectorAll('.hu-master-card').length===20&&window.__huPageLoads.filter(p=>p.view==='cards').length===0"),"Scrolling never loads more cards or requests a next page");
      for(const count of [40,60]){
        await evaluate("document.querySelector('[data-hu-load-more]').click()");
        await until(`document.querySelectorAll('.hu-public-results .hu-master-card').length===${count}`,"explicit twenty-card batch "+count);
      }
      const expanded=await evaluate("window.__huPageLoads");
      assert(expanded.filter(p=>p.view==='cards').length===2&&expanded.filter(p=>p.view==='cards').every(p=>p.records===20),"Each explicit click requests exactly twenty full records");
      assert(await evaluate("new Set([...document.querySelectorAll('.hu-master-card')].map(c=>c.dataset.masterId)).size===60"),"No duplicate or hidden advertisements");
      assert(await evaluate(`JSON.stringify([...document.querySelectorAll('.hu-master-card')].slice(0,20).map(c=>c.dataset.masterId))===${JSON.stringify(JSON.stringify(ids))}`),"Initial twenty retained when the next pages append");
      await evaluate("(()=>{const input=document.querySelector('[name=\"company\"][data-hu-map-filter]');input.value='NINCS-ILYEN-CEG-493720';input.dispatchEvent(new Event('input',{bubbles:true}));})()");
      await until("window.__huSearchQA.last.rows.length===0&&document.querySelectorAll('.hu-master-card').length===0","empty filter has no cards");
      await evaluate("(()=>{const input=document.querySelector('[name=\"company\"][data-hu-map-filter]');input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));})()");
      await until("document.querySelectorAll('.hu-master-card').length===20","filter reset returns to twenty, not sixty");
      await evaluate("document.querySelector('.hu-master-card__open').click()");
      await until("document.querySelector('.hu-master-dialog[open]')","complete first-page advertisement opens");
      await evaluate("document.querySelector('.hu-master-dialog').close()");
      const bytes=await evaluate("performance.getEntriesByType('resource').find(r=>r.name.includes('hu-public-masters.php')&&r.name.includes('view=search'))?.decodedBodySize");
      console.log("PASS 20 initial full ads; no scroll/autoload; click-only 20→40→60; no duplicates; filter reset to 20; complete detail retained. Initial payload: "+bytes+" bytes; "+first.total+" lightweight search entries.");
      await evaluate("document.querySelector('.hu-public-results').scrollIntoView({block:'start'})");
      const capture=await call("Page.captureScreenshot",{format:"jpeg",quality:80});await fs.writeFile(dir+"/paged-masters.jpg",Buffer.from(capture.data,"base64"));
      console.log("Screenshot: "+dir+"/paged-masters.jpg");
      return;
    }
    if(process.argv.includes("--diagnose-limits")){
      console.log(JSON.stringify(await evaluate(`(()=>{const selectors=['.hu-master-card','.sm-master-card','[data-platform-category-ad-id]','[data-proba-test-ads]','.hu-public-results','.hu-master-grid','article'];return{counts:selectors.map(s=>({selector:s,total:document.querySelectorAll(s).length,outsideResults:[...document.querySelectorAll(s)].filter(e=>!e.closest('.hu-public-results')).length})),visibleRows:document.querySelector('.hu-public-results')?.dataset.huVisibleRows,otherCards:[...document.querySelectorAll('article,[data-platform-category-ad-id]')].filter(e=>!e.closest('.hu-public-results')).slice(0,5).map(e=>({class:e.className,parent:e.parentElement?.className,ancestor:e.parentElement?.parentElement?.className})),requests:performance.getEntriesByType('resource').filter(r=>/masters|ads|category/i.test(r.name)).map(r=>({url:r.name.split('/').slice(-2).join('/'),bytes:r.decodedBodySize,ms:Math.round(r.duration)})),height:document.documentElement.scrollHeight};})()`),null,2));
      return;
    }
    if(process.argv.includes("--compact-sidebar-only")){
      const overview=`(()=>{const root=document.querySelector('[data-hu-master-summary-compact]'),summary=root.querySelector('.hu-map-activity__summary'),rows=[...summary.querySelectorAll('tbody tr')];return{height:summary.getBoundingClientRect().height,rows:rows.map(r=>({city:r.querySelector('th').textContent,count:Number(r.querySelector('td').textContent.replace(/\\D/g,''))})),recent:summary.querySelector('[data-hu-seven-day-count]').textContent,first:summary.firstElementChild.className,old:!!root.querySelector('ul,time,.hu-map-activity__master-total,.hu-map-activity__disclosure,#hu-master-new-advertisers')};})()`;
      await until("document.querySelector('[data-hu-master-summary-compact] tbody tr')","compact overview rows");
      const initial=await evaluate(overview);
      assert(initial.rows.length<=4&&initial.rows.length>0&&!initial.old,"At most four rows, no old totals, details, dates or duplicate counter");
      assert(/^[\d\s]+$/.test(initial.recent)&&initial.first.includes('__latest'),"First row is a numeric-only recent count");
      assert(initial.rows.every((r,i,rows)=>i===0||rows[i-1].count>=r.count),"Four leaders are ranked by advertisement count");
      assert(initial.height<260,"Right panel is compact: "+initial.height+"px");
      console.log("PASS compact overview: "+initial.rows.length+" rows; "+Math.round(initial.height)+"px; recent count="+initial.recent);
      await evaluate("document.querySelector('.hu-map-activity--masters').scrollIntoView({block:'start'})");
      let capture=await call("Page.captureScreenshot",{format:"jpeg",quality:80});
      await fs.writeFile(dir+"/compact-sidebar.jpg",Buffer.from(capture.data,"base64"));
      const county=await evaluate(`[...document.querySelector('.hu-map-activity--masters [name="county"]').options].find(o=>o.textContent==='Pest').value`);
      await evaluate(`(()=>{const input=document.querySelector('.hu-map-activity--masters [name="county"]');input.value=${JSON.stringify(county)};input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
      await until(`window.__huSearchQA.last.filters.county===${JSON.stringify(county)}&&document.querySelectorAll('[data-hu-master-summary-compact] tbody tr').length===5`,"five population-ranked county towns");
      const selected=await evaluate(overview);
      const response=await fetch(domain+"/php/map-activity.php"),feed=await response.json();
      const cities=feed.masterStats.counties.find(c=>c.county==='Pest').largestCities.slice(0,5).map(c=>c.city);
      assert(JSON.stringify(cities)===JSON.stringify(selected.rows.map(r=>r.city)),"County towns follow the actual population ranking");
      assert(!selected.old&&/^[\d\s]+$/.test(selected.recent),"No explanations or extra fields in selected county");
      assert(selected.rows.every(r=>Number.isSafeInteger(r.count)&&r.count>=0),"Town rows contain only names and numeric recent counts");
      console.log("PASS selected county: exactly five population-ranked towns, latest-count numbers only; filters and map retained");
      await call("Emulation.setDeviceMetricsOverride",{width:390,height:900,deviceScaleFactor:1,mobile:true});await pause(220);
      assert(await evaluate("document.documentElement.scrollWidth<=innerWidth+2"),"Compact mobile sidebar fits the screen");
      await evaluate("document.querySelector('[data-hu-master-summary-compact]').scrollIntoView({block:'start'})");
      capture=await call("Page.captureScreenshot",{format:"jpeg",quality:80});
      await fs.writeFile(dir+"/compact-sidebar-mobile.jpg",Buffer.from(capture.data,"base64"));
      console.log("PASS mobile. Screenshots: "+dir+"/compact-sidebar.jpg and "+dir+"/compact-sidebar-mobile.jpg");
      return;
    }
    if(process.argv.includes("--filter-details-only")){
      async function setFilter(field,value){
        await evaluate(`(()=>{const input=document.querySelector('.hu-map-activity--masters [name='+CSS.escape(${JSON.stringify(field)})+']');input.value=${JSON.stringify(value)};input.dispatchEvent(new Event(input.tagName==='SELECT'?'change':'input',{bubbles:true}));})()`);
        await until(`(()=>{const snapshot=window.__huSearchQA.last,ids=[...document.querySelectorAll('.hu-public-results .hu-master-card')].map(c=>c.dataset.masterId),labels=[...document.querySelectorAll('[data-hu-county-count]')];return snapshot.filters[${JSON.stringify(field)}]===${JSON.stringify(value)}&&JSON.stringify(ids)===JSON.stringify(snapshot.rows.slice(0,20).map(r=>String(r.id)))&&labels.length===20&&labels.reduce((n,l)=>n+Number(l.textContent.replace(/\\D/g,'')),0)===snapshot.rows.length;})()`,"cards and county numbers for "+field);
        return evaluate("window.__huSearchQA.last.rows.length");
      }
      const category=await evaluate(`[...document.querySelector('.hu-map-activity--masters [name="category"]').options].find(o=>o.value&&/^villanyszerel/i.test(o.textContent))?.value`);
      assert(category,"Existing electrician category is selectable");
      const categoryCount=await setFilter("category",category);
      assert(categoryCount>0,"Existing electrician listings must match their native category");
      console.log("PASS category change: "+categoryCount+" matching cards/map records");
      await until(`document.querySelector('.hu-map-activity--masters [name="subcategory"]').options.length>1`,"existing subcategories load");
      const child=await evaluate(`document.querySelector('.hu-map-activity--masters [name="subcategory"]').options[1].value`);
      const childCount=await setFilter("subcategory",child);
      assert(childCount<=categoryCount,"Subcategory must narrow, never expand the parent category");
      console.log("PASS subcategory change: "+childCount+" matching cards/map records");
      const postcodeCount=await setFilter("postcode","1051");
      assert(postcodeCount<=childCount,"Postcode must not expand the combined filter");
      assert(await evaluate(`window.__huSearchQA.last.rows.every(r=>!r.zip||String(r.zip).startsWith('1051'))`),"Displayed postcodes satisfy the input");
      console.log("PASS postcode+category+subcategory combined: "+postcodeCount+" matching cards/map records");
      await setFilter("subcategory","");await setFilter("category","");await setFilter("postcode","");
      await call("Emulation.setDeviceMetricsOverride",{width:390,height:900,deviceScaleFactor:1,mobile:true});
      await evaluate("document.querySelector('.hu-public-results').scrollIntoView({block:'start'})");
      await pause(250);
      assert(await evaluate("document.documentElement.scrollWidth<=innerWidth+2"),"No mobile overflow with all twenty matching cards");
      assert(await evaluate(`(()=>{const form=document.querySelector('.hu-map-activity--masters .nmf-form');return form.nextElementSibling?.classList.contains('hu-public-results');})()`),"Mobile results remain immediately under quick search");
      const capture=await call("Page.captureScreenshot",{format:"jpeg",quality:80});
      await fs.writeFile(dir+"/live-results-mobile.jpg",Buffer.from(capture.data,"base64"));
      console.log("PASS mobile placement, twenty restored cards and no horizontal overflow. Screenshot: "+dir+"/live-results-mobile.jpg");
      return;
    }
    if(process.argv.includes("--live-results")){
      assert(await evaluate(`(()=>{const form=document.querySelector('.hu-map-activity--masters .nmf-form'),results=document.querySelector('.hu-public-results');return form.nextElementSibling===results&&results.parentElement===form.parentElement;})()`),"Actual professional ads must sit immediately after the quick-search form");
      const apiRequestsBefore=await evaluate("performance.getEntriesByType('resource').filter(r=>r.name.includes('/php/hu-public-masters.php')).length");
      const name=await evaluate("window.__huSearchQA.last.rows[0].name");
      async function measureFilter(field,value){
        return evaluate(`new Promise((resolve,reject)=>{const input=document.querySelector('.hu-map-activity--masters [name='+CSS.escape(${JSON.stringify(field)})+']'),start=performance.now(),events=window.__huSearchQA.events;input.focus();input.value=${JSON.stringify(value)};input.dispatchEvent(new Event(input.tagName==='SELECT'?'change':'input',{bubbles:true}));function check(){const snapshot=window.__huSearchQA.last,ids=[...document.querySelectorAll('.hu-public-results .hu-master-card')].map(c=>c.dataset.masterId),labels=[...document.querySelectorAll('[data-hu-county-count]')],expected=snapshot.rows.slice(0,20).map(r=>String(r.id)),sum=labels.reduce((n,l)=>n+Number(l.textContent.replace(/\\D/g,'')),0);if(window.__huSearchQA.events>events&&snapshot.filters[${JSON.stringify(field)}]===${JSON.stringify(value)}&&JSON.stringify(ids)===JSON.stringify(expected)&&labels.length===20&&sum===snapshot.rows.length){resolve({field:${JSON.stringify(field)},ms:Math.round(performance.now()-start),count:snapshot.rows.length,focus:document.activeElement===input});return;}if(performance.now()-start>4000){reject(Error('Live result refresh timed out: '+${JSON.stringify(field)}));return;}requestAnimationFrame(check);}requestAnimationFrame(check);})`);
      }
      for(const value of [name,"NINCS-ILYEN-CEG-493720",""]){
        const measured=await measureFilter("company",value);
        assert(measured.ms<1500&&measured.focus,"Fast local refresh without focus loss: "+JSON.stringify(measured));
        console.log("PASS live company cards + map refresh: "+measured.ms+"ms; "+measured.count+" matches; input focus retained");
      }
      const apiRequestsAfter=await evaluate("performance.getEntriesByType('resource').filter(r=>r.name.includes('/php/hu-public-masters.php')).length");
      assert(apiRequestsAfter===apiRequestsBefore,"Typing must filter the loaded records without repeated master API downloads");
      const county=await evaluate(`[...document.querySelector('.hu-map-activity--masters select[name="county"]').options].find(o=>o.textContent==='Pest').value`);
      console.log("PASS county refresh: "+JSON.stringify(await measureFilter("county",county)));
      await measureFilter("county","");
      console.log("PASS main category refresh: "+JSON.stringify(await measureFilter("categoryGroup","auto")));
      await measureFilter("categoryGroup","");
      await evaluate("document.querySelector('.hu-map-activity--masters .nmf-form').scrollIntoView({block:'start'})");
      const capture=await call("Page.captureScreenshot",{format:"jpeg",quality:80});
      await fs.writeFile(dir+"/live-results.jpg",Buffer.from(capture.data,"base64"));
      console.log("PASS results directly below search; no reload or new per-keystroke API request. Screenshot: "+dir+"/live-results.jpg");
    }
    if(process.argv.includes("--county-labels-only")){
      await until(`document.querySelectorAll('[data-hu-county-count]').length===20`,"twenty county labels");
      assert(await evaluate(`(()=>{const labels=[...document.querySelectorAll('[data-hu-county-count]')],rects=labels.map(l=>l.getBoundingClientRect());return rects.every((a,i)=>rects.every((b,j)=>i===j||a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top));})()`),"County numbers must not overlap, including Budapest and Pest");
      await evaluate("document.querySelector('.hu-map-activity--masters').scrollIntoView({block:'start'})");
      const capture=await call("Page.captureScreenshot",{format:"jpeg",quality:80});
      await fs.writeFile(dir+"/county-counts.jpg",Buffer.from(capture.data,"base64"));
      console.log("PASS all twenty county count labels are separated. Screenshot: "+dir+"/county-counts.jpg");
      return;
    }
    if(process.argv.includes("--quick-search")){
      const checkCounts=`(()=>{const root=document.querySelector('.hu-map-activity--masters'),labels=[...root.querySelectorAll('[data-hu-county-count]')],rows=window.__huSearchQA.last.rows,key=v=>String(v||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^csongrad$/,'csongradcsanad'),counts={};for(const row of rows){const k=key(row.county);counts[k]=(counts[k]||0)+1;}return labels.length===20&&labels.every(label=>Number(label.textContent.replace(/\\D/g,''))===(counts[key(label.dataset.countyName)]||0))&&labels.reduce((n,l)=>n+Number(l.textContent.replace(/\\D/g,'')),0)===rows.length;})()`;
      await until(checkCounts,"all twenty county numbers equal the filtered listings");
      const order=await evaluate(`[...document.querySelectorAll('.hu-map-activity--masters .nmf-form > label')].map(label=>label.querySelector('select,input')?.name)`);
      assert(JSON.stringify(order)===JSON.stringify(["categoryGroup","county","category","subcategory","company","postcode"]),"Exact six-field quick-search order: "+JSON.stringify(order));
      assert(await evaluate(`document.querySelector('[name="categoryGroup"]').getAttribute('aria-label')==='Főkategória'`),"Main category label must be Főkategória");
      console.log("PASS six fields: Főkategória → Megye → Kategória → Alkategória → Cégnév → Irányítószám; twenty accurate county numbers");
      async function company(value){
        await evaluate(`(()=>{const input=document.querySelector('[data-testid="master-map-company"]');input.value=${JSON.stringify(value)};input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
        await until(`window.__huSearchQA.last.filters.company===${JSON.stringify(value)}&&${checkCounts}`,"company filter and map numbers: "+value);
      }
      const name=await evaluate("window.__huSearchQA.last.rows[0].name");
      await company(name);
      assert(await evaluate(`window.__huSearchQA.last.rows.length>0&&window.__huSearchQA.last.rows.length<${first.total}`),"Company filter narrows real listings");
      assert(await evaluate(`new URLSearchParams(location.hash.split('?')[1]||location.search).get('company')===${JSON.stringify(name)}`),"Company filter is saved in URL");
      await company("NINCS-ILYEN-CEG-493720");
      assert(await evaluate("window.__huSearchQA.last.rows.length===0&&document.querySelectorAll('.hu-map-activity--masters .nmf-map-region').length===20"),"Zero matches retains every county and its zero count");
      await company("");
      await until(`window.__huSearchQA.last.rows.length===${first.total}&&document.querySelectorAll('.hu-public-results .hu-master-card').length===20`,"cleared company restores counts and first twenty");
      console.log("PASS immediate company filtering, URL persistence, all-zero map and reset; no hidden or duplicated counties");
      globalThis.__checkCountyNumbers=checkCounts;
    }
    if(process.argv.includes("--card-grid")){
      for(const [width,columns]of [[2560,5],[1920,5],[1440,4],[1024,4],[768,4],[390,2],[320,2]]){
        await call("Emulation.setDeviceMetricsOverride",{width,height:1400,deviceScaleFactor:1,mobile:width<768});await pause(180);
        const grid=await evaluate(`(()=>{const g=document.querySelector('.hu-public-results > .hu-master-grid'),cards=[...g.children],rows=new Map();for(const card of cards){const y=Math.round(card.getBoundingClientRect().top);rows.set(y,(rows.get(y)||0)+1);}return{columns:getComputedStyle(g).gridTemplateColumns.split(' ').length,rows:[...rows.values()],count:cards.length,maxWidth:Math.max(...cards.map(c=>c.getBoundingClientRect().width)),overflow:document.documentElement.scrollWidth>innerWidth+2,cardOverflow:cards.some(c=>c.scrollWidth>c.clientWidth+1),readableHeaders:cards.every(c=>getComputedStyle(c.querySelector('.sm-card-header')).display==='grid'&&c.querySelector('.sm-card-identity').getBoundingClientRect().width>c.getBoundingClientRect().width*.7)};})()`);
        assert(grid.columns===columns&&grid.count===20&&grid.rows.every(n=>n===columns)&&!grid.overflow&&!grid.cardOverflow&&grid.maxWidth<width/columns&&grid.readableHeaders,"Compact full rows at "+width+"px: "+JSON.stringify(grid));
        console.log("PASS "+width+"px: "+grid.rows.length+" complete rows × "+columns+" compact cards");
        if(width===1920||width===390){
          await evaluate("document.querySelector('.hu-public-results').scrollIntoView({block:'start'})");
          await pause(180);const capture=await call("Page.captureScreenshot",{format:"jpeg",quality:76});
          await fs.writeFile(dir+"/cards-"+width+".jpg",Buffer.from(capture.data,"base64"));
          console.log("Cards screenshot: "+dir+"/cards-"+width+".jpg");
        }
      }
      await call("Emulation.setDeviceMetricsOverride",{width:1920,height:1000,deviceScaleFactor:1,mobile:false});
      if(process.argv.includes("--card-grid-only"))return;
    }
    if(process.argv.includes("--no-status-323")){
      assert(await evaluate(`!document.querySelector('[data-review-section="3.23"],.master-search__availability,[data-testid="status-profiles-paused"]')&&!!document.querySelector('.hu-map-activity--masters .hu-map-activity__master-total')&&!!document.querySelector('.hu-public-results')&&!!document.querySelector('.master-search__guide')`),"Only obsolete status 3.23 must be removed; interactive counts, results and guide remain");
      console.log("PASS deleted section 3.23; interactive map totals, results and guide preserved");
    }
    if(process.argv.includes("--performance")){
      console.log("PERF ready: "+JSON.stringify(await evaluate(`({navigation:performance.getEntriesByType('navigation').map(n=>({ttfb:n.responseStart,dom:n.domContentLoadedEventEnd,load:n.loadEventEnd})),paint:performance.getEntriesByType('paint').map(n=>({name:n.name,ms:n.startTime})),readyMs:performance.now(),resources:performance.getEntriesByType('resource').sort((a,b)=>b.transferSize-a.transferSize).slice(0,12).map(r=>({url:r.name,bytes:r.transferSize,ms:r.duration})),observers:window.__huPerf,longTasks:window.__huPerf.longTasks})`)));
      const before=await call("Performance.getMetrics");await pause(2500);const after=await call("Performance.getMetrics");
      const value=(metrics,key)=>metrics.metrics.find(x=>x.name===key)?.value||0;
      console.log("PERF idle 2500ms: "+JSON.stringify({cpuMs:(value(after,"TaskDuration")-value(before,"TaskDuration"))*1000,jsMs:(value(after,"ScriptDuration")-value(before,"ScriptDuration"))*1000,layouts:value(after,"LayoutCount")-value(before,"LayoutCount"),stats:await evaluate("window.__huPerf")}));
      if(process.argv.includes("--performance-only"))return;
    }
    if(process.argv.includes("--map-in-place")){
      await until(`!!document.querySelector('.master-finder-slider')`,"existing picture slider preserved above the replacement map");
      assert(await evaluate(`(()=>{const main=document.querySelector('main.master-search[data-hu-map-replaces-intro]'),slot=main?.querySelector(':scope > [data-hu-master-search-slot]'),map=slot?.querySelector('.hu-map-activity--masters');return !!map&&main.firstElementChild===slot&&!document.querySelector('.master-search__hero')&&document.querySelectorAll('[data-hu-master-search-slot]').length===1&&Math.abs(main.getBoundingClientRect().top-map.getBoundingClientRect().top)<=2;})()`),"The deleted 3.8 intro must be replaced by one map, not hidden or left above it");
      for(const width of [1920,2560]){
        await call("Emulation.setDeviceMetricsOverride",{width,height:1000,deviceScaleFactor:1,mobile:false});
        const geometry=await evaluate(`(()=>{const map=document.querySelector('.hu-map-activity--masters'),r=map.getBoundingClientRect();return {fit:r.left<=1&&Math.abs(r.width-document.documentElement.clientWidth)<=2&&document.documentElement.scrollWidth<=innerWidth+2,viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,nodes:[map.parentElement.parentElement,map.parentElement,map,map.firstElementChild].map(el=>({class:el.className,x:el.getBoundingClientRect().x,width:el.getBoundingClientRect().width,max:getComputedStyle(el).maxWidth,margin:getComputedStyle(el).margin,padding:getComputedStyle(el).padding}))};})()`);
        if(!geometry.fit)console.log("Width rules: "+JSON.stringify(await evaluate(`({inline:document.querySelector('.hu-map-activity--masters').getAttribute('style'),scripts:[...document.scripts].filter(s=>s.src.includes('map-finder.js')).map(s=>s.src),rules:[...document.querySelectorAll('style')].filter(s=>s.textContent.includes('hu-map-replaces-intro')).map(s=>s.textContent.slice(-1000))})`)));
        assert(geometry.fit,"Map section must span the entire page at "+width+"px: "+JSON.stringify(geometry));
      }
      await call("Emulation.setDeviceMetricsOverride",{width:1920,height:1000,deviceScaleFactor:1,mobile:false});
      await evaluate("document.querySelector('.hu-map-activity--masters').scrollIntoView({block:'start'})");
      const capture=await call("Page.captureScreenshot",{format:"jpeg",quality:76});
      await fs.writeFile(dir+"/map-replaces-intro.jpg",Buffer.from(capture.data,"base64"));
      console.log("PASS deleted 3.8 intro replaced by one full-page-width map at 1920px and 2560px; screenshot: "+dir+"/map-replaces-intro.jpg");
    }
    if(process.argv.includes("--map-counter")){
      await until(`!!document.querySelector('[data-hu-master-map-summary]>#hu-master-new-advertisers .hu-map-new-advertisers__value[data-unavailable="false"]')`,"24-hour advertiser count INSIDE the map");
      assert(await evaluate(`document.querySelectorAll('#hu-master-new-advertisers').length===1&&!document.querySelector('header #hu-master-new-advertisers,[data-info-strip] #hu-master-new-advertisers')&&!!document.querySelector('[data-hu-map-activity] [data-hu-master-map-summary]>#hu-master-new-advertisers')`),"One counter belongs to the map, not the header/info strip");
      console.log("PASS one live 24-hour advertiser counter inside interactive map");
    }
    if(process.argv.includes("--verify-footer")){
      await until(`!![...document.querySelectorAll('footer a')].find(a=>a.textContent.trim()==='Kategóriák – mesterségek leírása')`,"visible footer category menu");
      const menu=await evaluate(`(()=>{const links=[...document.querySelectorAll('footer a')].filter(a=>a.textContent.trim()==='Kategóriák – mesterségek leírása');const a=links[0];a.scrollIntoView({block:'center'});return{count:links.length,href:a.getAttribute('href'),visible:!!a.getClientRects().length};})()`);
      assert(menu.count===1&&menu.visible&&menu.href.includes('szakember-kategoria-mester-kategoriak-mestersegek-leirasai'),"One visible footer category menu must open the existing category page");
      await pause(250);
      const capture=await call("Page.captureScreenshot",{format:"jpeg",quality:76});
      await fs.writeFile(dir+"/footer-categories.jpg",Buffer.from(capture.data,"base64"));
      await evaluate(`[...document.querySelectorAll('footer a')].find(a=>a.textContent.trim()==='Kategóriák – mesterségek leírása').click()`);
      if(process.argv.includes("--inspect-footer-click")){
        await pause(6500);
        console.log(await evaluate(`JSON.stringify({url:location.href,ready:document.readyState,errors:window.__huFooterErrors,title:document.title,body:document.body?.innerText.slice(0,1900),headings:[...document.querySelectorAll('h1,h2')].map(e=>e.textContent).slice(0,8),links:[...document.querySelectorAll('a')].filter(a=>!a.closest('header,footer')&&/kateg|mesterseg|mesterség/i.test(a.href+' '+a.textContent)).slice(0,6).map(a=>({text:a.textContent,href:a.href}))})`));
        const destination=await call("Page.captureScreenshot",{format:"jpeg",quality:76});
        await fs.writeFile(dir+"/footer-category-destination.jpg",Buffer.from(destination.data,"base64"));
        console.log("Destination screenshot: "+dir+"/footer-category-destination.jpg");
        return;
      }
      await until(`location.href.includes('szakember-kategoria-mester-kategoriak-mestersegek-leirasai')&&[...document.querySelectorAll('h1,h2')].some(h=>/Mesterségek leírása/.test(h.textContent))&&[...document.querySelectorAll('a')].filter(a=>!a.closest('header,footer')&&(a.getAttribute('href')||'').includes('szakember-kategoria-mester-kategoriak-mestersegek-leirasai/')).length>2`,"existing category descriptions and category links");
      console.log("PASS visible footer Kategóriák menu; click opens existing category descriptions. Screenshot: "+dir+"/footer-categories.jpg");
      return;
    }
    if(process.argv.includes("--inspect-footer")){
      console.log(await evaluate(`JSON.stringify([...document.querySelectorAll('footer')].map(f=>({text:f.innerText.slice(0,2600),links:[...f.querySelectorAll('a')].map(a=>({text:a.textContent.trim(),href:a.getAttribute('href'),visible:!!a.getClientRects().length})),class:f.className})))`));
      return;
    }
    if(process.argv.includes("--inspect-layout")){
      console.log(await evaluate(`JSON.stringify((()=>{const p=document.querySelector('section.master-search__panel');return{panel:p.outerHTML.slice(0,700),rect:p.getBoundingClientRect().toJSON(),parent:p.parentElement.className,fields:[...p.querySelectorAll('input,select')].map(i=>({name:i.name,id:i.id,testid:i.dataset.testid,placeholder:i.placeholder,visible:!!i.getClientRects().length}))}})())`));
      console.log(await evaluate(`(()=>{const root=document.querySelector('.hu-map-activity--masters');const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};let p=root;const parents=[];while(p&&parents.length<7){parents.push({tag:p.tagName,class:p.className,rect:rect(p)});p=p.parentElement;}return{parents,panels:[...document.querySelectorAll('[class*="master-search__panel"],[class*="master-search__form"]')].map(e=>({tag:e.tagName,class:e.className,rect:rect(e),inputs:[...e.querySelectorAll('input,select')].map(i=>({name:i.name,id:i.id,testid:i.dataset.testid,placeholder:i.placeholder,visible:!!i.getClientRects().length}))}))};})()`));
      return;
    }
    assert(first.map&&first.map.height<=460&&first.map.height>=130,"Map must be compact, not enormous");
    if(process.argv.includes("--retired-search")){
      assert(await evaluate(`!document.querySelector('.master-search__panel,#master-filter-heading')&&['3.18','3.19','3.20','3.21','3.22'].every(id=>!document.querySelector('[data-review-section="'+id+'"]'))`),"Obsolete sections 3.18–3.22 must be removed, not hidden or renamed");
      assert(await evaluate(`!!document.querySelector('[data-hu-master-search-slot]>.hu-map-activity--masters')`),"Interactive map must stay in its dedicated search slot");
      assert(await evaluate(`[...document.querySelectorAll('footer a')].some(a=>a.textContent.includes('Kategóriák'))`),"Footer category menu must remain");
      console.log("PASS obsolete sections 3.18–3.22 removed; interactive search, results and footer menu retained");
    }
    assert(first.integrated&&!first.inHero&&first.visibleLegacy===0,"Search must REPLACE the original search panel, not sit inside its hero or duplicate the original form");
    assert(first.root.width>=first.viewport-100,"Search must fill the available page width on a large monitor");
    console.log("PASS integrated original search section, full desktop width="+Math.round(first.root.width)+"px");
    assert(first.summary&&first.summary.x>first.map.x+first.map.width*.7&&Math.abs(first.summary.y-first.map.y)<100,"Information must appear to the RIGHT of map");
    assert(first.cards===20&&first.more===1&&!first.overflow,"Initial twenty cards, one more button, no overflow");
    assert(first.count===first.total,"Map count must match the SAME filtered records as cards");
    assert(Number(first.recentCount?.match(/\d+/)?.[0])===first.expectedRecent,"Seven-day count must follow real filtered advertisements, not demo/platform activity");
    console.log("PASS compact two-column map, unified count and initial 20; total="+first.total);
    if(process.argv.includes("--map-palette")){
      await evaluate("document.querySelector('.hu-map-activity--masters .nmf-map').scrollIntoView({block:'center'})");
      const point=await evaluate(`(()=>{const p=[...document.querySelectorAll('.hu-map-activity--masters .nmf-map-region')].find(p=>p.getAttribute('aria-label')==='Pest'||p.querySelector('title')?.textContent==='Pest');if(!p)throw Error('Pest county missing');const r=p.getBoundingClientRect();for(const fx of [.5,.35,.65,.2,.8])for(const fy of [.5,.35,.65,.2,.8]){const x=r.x+r.width*fx,y=r.y+r.height*fy;if(document.elementFromPoint(x,y)===p)return{x,y};}throw Error('County must have a visible clickable area');})()`);
      await call("Input.dispatchMouseEvent",{type:"mouseMoved",...point});
      await until(`(()=>{const p=[...document.querySelectorAll('.hu-map-activity--masters .nmf-map-region')].find(p=>p.matches(':hover'));return !!p&&getComputedStyle(p).fill==='rgb(249, 115, 22)';})()`,"orange hover after the existing fill transition",15);
      await call("Input.dispatchMouseEvent",{type:"mousePressed",...point,button:"left",clickCount:1});
      await call("Input.dispatchMouseEvent",{type:"mouseReleased",...point,button:"left",clickCount:1});
      await call("Input.dispatchMouseEvent",{type:"mouseMoved",x:5,y:5});
      await until(`window.__huSearchQA.last?.filters?.county==='pest'&&document.querySelectorAll('.hu-map-activity__table tbody tr').length===5`,"selected county and five settlements");
      await pause(250);
      console.log("Selected county colours: "+JSON.stringify(await evaluate(`[...document.querySelectorAll('.hu-map-activity--masters .nmf-map-region')].map(p=>({id:p.dataset.regionId,fill:getComputedStyle(p).fill,hover:p.matches(':hover'),focus:p.matches(':focus-visible')})).filter(p=>{const c=p.fill.match(/\\d+/g)?.map(Number);return !c||c[2]<=c[1]||c[1]<=c[0]||p.hover||p.focus})`)));
      await until(`!document.querySelector('.hu-map-activity--masters .nmf-map-region:hover')&&[...document.querySelectorAll('.hu-map-activity--masters .nmf-map-region')].every(p=>{const rgb=getComputedStyle(p).fill.match(/\\d+/g)?.map(Number);return rgb&&rgb[2]>rgb[1]&&rgb[1]>rgb[0];})`,"blue fills after pointer leaves and the existing transition ends",15);
      assert(await evaluate(`(()=>{const paths=[...document.querySelectorAll('.hu-map-activity--masters .nmf-map-region')];return paths.length>=20&&paths.every(p=>{const c=getComputedStyle(p),rgb=c.fill.match(/\\d+/g)?.map(Number);return rgb&&rgb[2]>rgb[1]&&rgb[1]>rgb[0]&&c.opacity==='1'&&c.fillOpacity==='1';});})()`),"ALL counties must remain visible in blue after selection, including the other counties");
      assert(await evaluate(`[...document.querySelectorAll('.hu-map-activity__table tbody th')].every(th=>{const c=getComputedStyle(th);return th.textContent.trim()&&c.color==='rgb(16, 43, 80)'&&c.opacity==='1';})`),"Every settlement name must remain dark and readable");
      const selectedCapture=await call("Page.captureScreenshot",{format:"jpeg",quality:76});
      await fs.writeFile(dir+"/map-palette-selected.jpg",Buffer.from(selectedCapture.data,"base64"));
      console.log("PASS orange hover; county click keeps all counties blue and all five settlement names readable. Screenshot: "+dir+"/map-palette-selected.jpg");
      await evaluate(`(()=>{const s=[...document.querySelectorAll('.hu-map-activity--masters select')].find(s=>[...s.options].some(o=>o.textContent==='Pest'));if(!s)throw Error('County reset control missing');s.value='';s.dispatchEvent(new Event('change',{bubbles:true}));})()`);
      await until(`!window.__huSearchQA.last?.filters?.county&&window.__huSearchQA.last?.rows?.length===${first.total}`,"county reset");
    }
    await evaluate(`[...document.querySelectorAll('.hu-public-results button')].find(e=>e.textContent.includes('Többi szakmester')).click()`);
    await until("document.querySelectorAll('.hu-public-results .hu-master-card').length===40","next 20 results");
    await evaluate(`[...document.querySelectorAll('.hu-public-results button')].find(e=>e.textContent.includes('Többi szakmester')).click()`);
    await until("document.querySelectorAll('.hu-public-results .hu-master-card').length===60","third 20 results");
    assert(await evaluate("new Set([...document.querySelectorAll('.hu-public-results .hu-master-card')].map(e=>e.dataset.masterId)).size===60"),"Repeated more clicks must not duplicate advertisements");
    console.log("PASS more button appends successive pages: 20→40→60, without duplicates");
    const groupName=first.fields.find(e=>/category.?group|szakcsoport/i.test(e.name+" "+(e.testid||"")))?.name;
    assert(groupName,"Three-group filter must be present in the map search");
    await evaluate(`(()=>{const el=document.querySelector('.hu-map-activity--masters select[name='+CSS.escape(${JSON.stringify(groupName)})+']');const option=[...el.options].find(o=>o.value==='auto');if(!option)throw Error('Existing auto group missing');el.value=option.value;el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await until("window.__huSearchQA.last?.filters?.categoryGroup==='auto' && document.querySelectorAll('.hu-public-results .hu-master-card').length===Math.min(20,window.__huSearchQA.last.rows.length)","group filter and pagination reset");
    const grouped=await evaluate(inspect);
    if(process.argv.includes("--quick-search"))assert(await evaluate(globalThis.__checkCountyNumbers),"County numbers follow main category filtering");
    assert(grouped.total>0&&grouped.total<first.total&&grouped.count===grouped.total,"Auto group changes cards and map count together");
    assert(Number(grouped.recentCount?.match(/\d+/)?.[0])===grouped.expectedRecent,"Seven-day count must also follow group changes");
    console.log("PASS group-only filter, shared map count and reset to 20; auto="+grouped.total);
    const postcode=grouped.fields.find(e=>/postcode|zip|postal/i.test(e.name))?.name;
    assert(postcode,"Postcode input must be present in wide map search");
    await evaluate(`(()=>{const el=document.querySelector('.hu-map-activity--masters input[name='+CSS.escape(${JSON.stringify(postcode)})+']');el.value='1051';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    await until("window.__huSearchQA.last?.filters?.postcode==='1051'","postcode snapshot");
    await pause(250);
    const postal=await evaluate(inspect);
    if(process.argv.includes("--quick-search"))assert(await evaluate(globalThis.__checkCountyNumbers),"County numbers follow postcode plus category filtering");
    assert(postal.total<=grouped.total&&postal.count===postal.total&&postal.cards===Math.min(20,postal.total),"Postcode must update result count, map and first page together: "+JSON.stringify({postal,groupedTotal:grouped.total}));
    assert(Number(postal.recentCount?.match(/\d+/)?.[0])===postal.expectedRecent,"Seven-day count must also follow postcode changes");
    console.log("PASS postcode+group synchronisation; matching="+postal.total);
    await evaluate("document.querySelector('.hu-map-activity--masters').scrollIntoView({block:'start'})");await pause(250);
    const capture=await call("Page.captureScreenshot",{format:"jpeg",quality:72});
    await fs.writeFile(dir+"/compact-desktop.jpg",Buffer.from(capture.data,"base64"));
    await call("Emulation.setDeviceMetricsOverride",{width:390,height:900,deviceScaleFactor:1,mobile:true});await pause(300);
    assert(await evaluate("document.documentElement.scrollWidth<=innerWidth+2"),"No mobile horizontal overflow");
    console.log("PASS mobile no horizontal overflow");
    console.log("Screenshot: "+dir+"/compact-desktop.jpg");
  } finally {
    for(const pending of commands.values()){clearTimeout(pending.timer);pending.reject(Error("Browser closed"));}
    socket?.close();
    if(browserSocket) {
      try{const closer=new WebSocket(browserSocket);closer.onopen=()=>closer.send(JSON.stringify({id:1,method:"Browser.close"}));await pause(350);closer.close();}catch{}
    }
    browser.kill();
  }
})().catch(error=>{console.error(error.message);process.exitCode=1;});
