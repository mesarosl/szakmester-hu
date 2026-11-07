/* HU homepage: current public worker projection only, never promotional example portraits. */
(() => {
  "use strict";
  const script = document.currentScript;
  const preview = script?.dataset.preview === "hu";
  if (!/^(www\.)?szakmester\.hu$/i.test(location.hostname) && !preview) return;
  if (window.__huHomeWorkersInstalled) return;
  window.__huHomeWorkersInstalled = true;
  const base = preview ? new URL("../",script.src).pathname : "/";
  const endpoint = script?.dataset.endpoint || new URL("../php/public-workers.php?country=HU&limit=8&sort=latest",script.src).href;
  let rows = [], state = "loading", revision = "", pending = false, deepHandled = "";
  let professionNames = new Map();
  const professionEndpoint = new URL("worker-professions.php", endpoint).href;
  const workLabels = slugs => Array.isArray(slugs) ? slugs.map(slug => professionNames.get(slug) || slug).join(" · ") : "";
  const el = (tag,value,className) => {
    const node = document.createElement(tag);
    if (value != null) node.textContent = value;
    if (className) node.className = className;
    return node;
  };
  function isHome() {
    let path = location.hash.startsWith("#/") ? location.hash.slice(1).split("?")[0] : location.pathname;
    if (preview && path.startsWith(base)) path = "/"+path.slice(base.length);
    return /^\/(?:index\.html?|index\.php|home)?\/?$/.test(path);
  }
  function mapped(worker,index) {
    const id = worker.id;
    return {
      ...worker,
      id:"worker:"+(id ?? "public-"+index),kind:"worker",
      name:worker.displayName || "Munkát kereső",
      category:"Munkát keres",
      city:"",county:worker.county || (worker.workCounties || []).join(", "),
      description:[Number.isInteger(worker.age) ? `Életkor: ${worker.age} év` : "",
        `Korábban végzett munkák: ${workLabels(worker.experienceCategorySlugs) || "Nincs megadva"}`,
        `Jövőben keresett munkák: ${workLabels(worker.desiredCategorySlugs || worker.categorySlugs) || "Nincs megadva"}`,
        worker.publicBio || worker.bio,worker.experienceDescription].filter(Boolean).join("\n\n"),
      imageUrl:worker.avatarUrl || "",subcategories:worker.subcategories || [],
      displayName:worker.displayName || "Munkát kereső",
      age:Number.isInteger(worker.age) ? worker.age : undefined,
      originCountry:worker.originCountry || "",
      originCountryName:worker.originCountryName || "",
      approvedAt:worker.approvedAt || worker.publishedAt || "",
      publicUrl:id ? `https://www.szakmester.hu/?worker=${encodeURIComponent(id)}` : "https://www.szakmester.hu/#/allasborze-allashirdetesek-allas-kereses",
    };
  }
  function ensureSection() {
    if (!isHome()) return null;
    const anchor = document.querySelector("[data-testid='status-home-top-empty'],[data-testid='home-master-slots'],[data-testid='home-master-placeholder-0']")?.closest("section");
    if (!anchor) return null;
    let section = document.querySelector("[data-hu-public-repair='home-workers']");
    if (!section) {
      section = el("section","","editorial-top hu-home-workers");
      section.dataset.huPublicRepair = "home-workers";
      section.setAttribute("aria-labelledby","hu-home-workers-title");
      const shell = el("div","","editorial-shell");
      const heading = el("h2","Legújabb 8 munkakeresői hirdetés","hu-public-results__title");
      heading.id = "hu-home-workers-title";
      const link = el("a","Összes munkát kereső megtekintése","editorial-link");
      link.href = preview ? base+"allasborze-allashirdetesek-allas-kereses" : "/#/allasborze-allashirdetesek-allas-kereses";
      const content = el("div","","hu-home-workers__content");
      content.dataset.huHomeWorkersContent = "true";
      // Masters may have moved above news; workers keep the original lower slot.
      const stats=document.querySelector(".editorial-stats"),news=document.querySelector(".promotions-editorial");
      const relocated=anchor.hasAttribute("data-hu-latest-before-news")||!!(news&&(anchor.compareDocumentPosition(news)&Node.DOCUMENT_POSITION_FOLLOWING));
      const placement=relocated&&stats?.parentElement===anchor.parentElement?stats:anchor;
      shell.append(heading,link,content);section.append(shell);placement.after(section);
    }
    return section;
  }
  function render() {
    const section = ensureSection();
    if (!section || !window.HuPublicRepair?.renderCards) return;
    const signature = state+"|"+revision;
    if (section.dataset.huWorkersSignature === signature) return;
    section.dataset.huWorkersSignature = signature;
    const content = section.querySelector("[data-hu-home-workers-content]");
    content.replaceChildren();
    if (state !== "ready" || !rows.length) {
      const message = state === "loading" ? "A legújabb munkakeresői hirdetések betöltése…"
        : state === "error" ? "A munkakeresői hirdetések most nem tölthetők be."
        : "Jelenleg nincs jóváhagyott nyilvános munkakeresői hirdetés.";
      const status = el("div","","hu-public-state");
      status.setAttribute("role",state==="error"?"alert":"status");
      status.append(el("strong",message));
      if (state === "error") {
        const retry = el("button","Újrapróbálás","hu-button");
        retry.type="button";retry.addEventListener("click",load);status.append(retry);
      } else if (state === "ready") status.append(el("p","Itt automatikusan a legújabb, legfeljebb 8 jóváhagyott hirdetés jelenik meg."));
      content.append(status);return;
    }
    const grid = el("div","","hu-master-grid hu-master-grid--home");
    window.HuPublicRepair.renderCards(rows.map(mapped),grid);
    [...grid.children].forEach((card,index)=>{
      card.classList.add("hu-master-card--home");
      card.dataset.huHomeWorkerIndex = String(index);
    });
    content.append(grid);
  }
  async function load() {
    if (pending) return;
    pending=true;state="loading";render();
    try {
      const [response,catalogueResponse] = await Promise.all([
        fetch(endpoint,{cache:"no-store",credentials:"same-origin"}),
        fetch(professionEndpoint,{cache:"no-store",credentials:"same-origin"})
      ]);
      if (!response.ok || !catalogueResponse.ok) throw Error("PUBLIC_WORKERS_UNAVAILABLE");
      const result = await response.json();
      const catalogue = await catalogueResponse.json();
      if (!Array.isArray(catalogue) || !catalogue.every(row=>typeof row.slug==="string"&&typeof row.name==="string")) throw Error("INVALID_WORKER_PROFESSIONS");
      professionNames=new Map(catalogue.map(row=>[row.slug,row.name]));
      if (!Array.isArray(result.items)) throw Error("INVALID_PUBLIC_WORKERS");
      rows=result.items.slice(0,8);
      revision=JSON.stringify([rows,[...professionNames]]);state="ready";
    } catch (_) {rows=[];state="error";}
    finally {pending=false;render();}
  }
  window.addEventListener("click",event=>{
    if (!(event.target instanceof Element)) return;
    const card = event.target.closest("[data-hu-home-worker-index]");
    if (!card) return;
    const index = Number(card.dataset.huHomeWorkerIndex),worker=rows[index];
    if (worker && window.HuPublicRepair?.openMaster) {
      event.preventDefault();event.stopImmediatePropagation();
      window.HuPublicRepair.openMaster(mapped(worker,index));
    }
  },true);
  async function openSharedWorker() {
    if (!isHome() || !window.HuPublicRepair?.openMaster) return;
    const id = new URLSearchParams(location.search).get("worker");
    if (!/^[1-9]\d{0,17}$/.test(id || "") || deepHandled===id) return;
    deepHandled=id;
    try {
      const url=new URL(endpoint);url.searchParams.set("id",id);url.searchParams.set("limit","1");
      const [response,catalogueResponse]=await Promise.all([
        fetch(url,{cache:"no-store",credentials:"same-origin"}),
        fetch(professionEndpoint,{cache:"no-store",credentials:"same-origin"})
      ]);
      if(!response.ok||!catalogueResponse.ok)throw Error("UNAVAILABLE");
      const catalogue=await catalogueResponse.json();
      if(!Array.isArray(catalogue)||!catalogue.every(row=>row&&typeof row.slug==="string"&&typeof row.name==="string"))throw Error("INVALID_WORKER_PROFESSIONS");
      professionNames=new Map(catalogue.map(row=>[row.slug,row.name]));
      const result=await response.json();
      const worker=result.items?.find(row=>String(row.id)===id);
      if(!worker)throw Error("NO_PUBLIC_WORKER");
      window.HuPublicRepair.openMaster(mapped(worker,0));
    } catch (_) {
      const section=ensureSection();
      if(section && !section.querySelector("[data-hu-worker-link-error]")) {
        const notice=el("p","A megosztott munkakeresői hirdetés most nem érhető el.","hu-public-state");
        notice.dataset.huWorkerLinkError="true";notice.setAttribute("role","alert");
        section.querySelector(".editorial-shell").append(notice);
      }
    }
  }
  const observer = new MutationObserver(()=>{render();openSharedWorker();});
  observer.observe(document.body,{childList:true,subtree:true});
  window.addEventListener("popstate",()=>{render();openSharedWorker();});
  window.addEventListener("hashchange",()=>{render();openSharedWorker();});
  window.setInterval(()=>{if(!document.hidden && isHome())load();},60000);
  load();openSharedWorker();
})();
