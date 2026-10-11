/* Idempotent shell repair. Never reparent a React-owned node or change an action. */
(function () {
  'use strict';
  if (window.__platformShellV1) return;
  window.__platformShellV1 = true;
  var script = document.currentScript;
  if (!document.querySelector('script[data-platform-slogan-engine]')) {
    var sloganEngine = document.createElement('script');
    sloganEngine.src = new URL('platform-slogan.js?v=uppercase-branding-2', script.src).href;
    sloganEngine.setAttribute('data-platform-slogan-engine', '');
    sloganEngine.defer = true;
    document.head.appendChild(sloganEngine);
  }
   var css = new URL('../css/platform-shell-v1.css?v=public-frame-1360-1', script.src);
  if (!document.querySelector('link[data-platform-shell-style]')) {
    var link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = css.href;
    link.setAttribute('data-platform-shell-style', '');
    document.head.appendChild(link);
  }
  var pattern = /^(Szak)(Mester)(\.hu)?$|^(Fach)(Meister)(\.eu)?$|^(Moj)(Majstor)(\.(?:eu|rs|hr))?$|^(Master)(Bun)(\.ro)?$|^(Dobry)(Mistrz)(\.pl)?$|^(Werk)(BijOns)(\.eu)?$|^(Wer)(Bijon)(\.eu)?$|^(Mastro)(Lavoro)(\.it)?$/i;
  function owned(node) {
    return Object.keys(node).some(function (k) { return /^__react(?:Fiber|Props)\$/.test(k); });
  }
  function identify(node) {
    if (node.querySelector('[data-brand-part]')) return;
    var text = node.textContent.replace(/[®™\s]/g, '');
    var match = text.match(pattern);
    if (!match) return;
    var parts = match.slice(1).filter(Boolean);
    var first, second;
    Array.prototype.forEach.call(node.querySelectorAll('span,b,strong,small'), function (child) {
      var value = child.textContent.trim();
      if (!first && value.toLowerCase() === parts[0].toLowerCase()) first = child;
      if (!second && value.toLowerCase() === parts[1].toLowerCase()) second = child;
      if (/^\.(hu|eu|ro|pl|it)$/i.test(value)) child.setAttribute('data-brand-domain', '');
    });
    if (!first && !owned(node)) {
      Array.prototype.forEach.call(node.childNodes, function (child) {
        if (child.nodeType === 3 && child.textContent.trim().toLowerCase() === parts[0].toLowerCase()) {
          first = document.createElement('span');
          child.replaceWith(first); first.appendChild(child);
        }
      });
    }
    if ((!first || !second) && !owned(node)) {
      var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      var texts = [], current;
      while ((current = walker.nextNode())) texts.push(current);
      texts.forEach(function (child) {
        if (owned(child.parentElement)) return;
        var value = child.textContent.trim().toLowerCase();
        if ((!first && value === parts[0].toLowerCase()) || (!second && value === parts[1].toLowerCase())) {
          var span = document.createElement('span');
          child.replaceWith(span); span.appendChild(child);
          if (value === parts[0].toLowerCase()) first = span;
          else second = span;
        }
      });
    }
    if (!first && !second && !owned(node) && Array.prototype.every.call(node.childNodes, function (child) { return child.nodeType === 3; })) {
      first = document.createElement('span'); first.textContent = parts[0];
      second = document.createElement('span'); second.textContent = parts[1];
      node.replaceChildren(first, second);
      if (parts[2]) {
        var domain = document.createElement('span');
        domain.textContent = parts[2]; domain.setAttribute('data-brand-domain', '');
        node.appendChild(domain);
      }
    }
    if (first && !second) {
      var readWalker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), raw;
      while ((raw = readWalker.nextNode())) {
        if (raw.textContent.trim().toLowerCase() === parts[1].toLowerCase() && raw.parentElement.contains(first)) {
          first.setAttribute('data-brand-part', 'first');
          raw.parentElement.setAttribute('data-platform-unsplit-second', parts[1]);
          break;
        }
      }
    }
    if (first && second) {
      first.setAttribute('data-brand-part', 'first');
      second.setAttribute('data-brand-part', 'second');
    }
  }
  function repair() {
    scheduled = false;
    document.querySelectorAll('header a, footer a, .sos-brand-name, .sm-brand, [data-site-logo], .site-logo, .logo').forEach(identify);
    document.querySelectorAll('[data-brand-part="first"]').forEach(function (first) {
      var word = first.parentElement;
      if (!word || (!word.querySelector('[data-brand-part="second"]') && !word.hasAttribute('data-platform-unsplit-second'))) return;
      if (word.tagName === 'FIGCAPTION' && !owned(word)) {
        var inner = document.createElement('span');
        while (word.firstChild) inner.appendChild(word.firstChild);
        word.appendChild(inner);
        word = inner;
      }
      word.setAttribute('data-platform-wordmark', '');
      if (!word.querySelector('[data-platform-trademark]')) {
        var mark = document.createElement('span');
        mark.textContent = '®'; mark.setAttribute('data-platform-trademark', '');
        mark.setAttribute('aria-hidden', 'true');
        word.appendChild(mark);
      }
    });
    var standalone = document.querySelector('.sm-shell');
    if (standalone && !document.querySelector('footer') && !document.body.classList.contains('sos-master-embedded')) {
      var source = document.querySelector('header [data-platform-wordmark]');
      if (source) {
        var final = document.createElement('footer');
        final.className = 'platform-site-footer';
        final.appendChild(source.cloneNode(true));
        var copyright = document.createElement('p');
        copyright.textContent = '© ' + new Date().getFullYear() + ' ' + location.hostname.replace(/^www\./, '');
        final.appendChild(copyright);
        standalone.appendChild(final);
      }
    }
    document.querySelectorAll('footer,[data-site-footer],.site-footer,.sos-footer').forEach(function (footer) {
      if (footer.closest('dialog,[role="dialog"],.jst-modal')) return;
      var parent = footer.parentElement;
      if (!parent) return;
      footer.setAttribute('data-platform-final-footer', '');
      if (!/flex|grid/.test(getComputedStyle(parent).display)) parent.setAttribute('data-platform-footer-flow', '');
      footer.querySelectorAll('.master-suite-footer-explainer,[data-jst-footer-marketing]').forEach(function (block) {
        if (!owned(block)) footer.before(block);
        // React-owned explainers keep their parent and are ordered above navigation.
      });
    });
  }
  var scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(repair);
  }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('hashchange', schedule);
  window.addEventListener('popstate', schedule);
  repair();
})();
/* COUNTRY_CURRENT_LOADER: also covers independently generated deep-link shells. */
(() => {
  "use strict";
  const script = document.currentScript;
  if (!script?.src) return;
  const base = new URL("../", script.src);
  const version = new URL(script.src).searchParams.get("v") || "country-current-20261011";
  const hosts = ["fachmeister.eu","mojmajstor.eu","werkbijons.eu","masterbun.ro","dobrymistrz.pl"];
  const previews = /\/(?:fachmeister|mojmajstor|werkbijons|masterbun|dobrymistrz)(?:\/|$)/;
  if (!hosts.includes(location.hostname.replace(/^www\./, "")) && !previews.test(base.pathname)) return;
  if (window.CountryCurrentLoaders) return;
  window.CountryCurrentLoaders = true;
  if (!document.querySelector('link[data-country-surface-parity]')) {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = new URL("css/country-surface-parity.css?v=" + encodeURIComponent(version), base).href;
    css.dataset.countrySurfaceParity = "true";
    document.head.appendChild(css);
  }
  const present = file => [...document.querySelectorAll("script[src]")].some(node => {
    try { return new URL(node.src).pathname === new URL(file, base).pathname; } catch { return false; }
  });
  for (const file of [
    "js/platform-slogan.js", "js/master-video-bootstrap.js",
    "js/online-market-identity.js", "js/community-forms.js",
    "js/package-modern.js", "js/profile-busy-notice-v1.js", "js/country-current-bridge.js",
    "js/country-surface-parity.js", "js/registration-loader.js",
  ]) {
    if (present(file)) continue;
    const node = document.createElement("script");
    node.async = false;
    node.src = new URL(file + "?v=" + encodeURIComponent(version), base).href;
    node.dataset.countryCurrentLoader = "true";
    if (file === "js/community-forms.js") node.dataset.base = base.pathname.replace(/\/$/, "");
    document.head.appendChild(node);
  }
})();

/* COUNTRY_CATEGORY_PARITY_BEGIN */
/* Existing native category content remains authoritative. Preserve React node
 * parents, links, input state and country selection while correcting the UI. */
(function () {
  "use strict";
  const copies = {
    nl: ["Categorieën", "Encyclopedie van beroepen", "Beschrijvingen van beroepen", "Uitgebreide beschrijvingen van ieder beroep. Lees wat vakmensen doen, wanneer u ze inschakelt en wat u kunt verwachten."],
    pl: ["Kategorie", "Encyklopedia zawodów", "Opisy zawodów", "Szczegółowe opisy poszczególnych zawodów. Dowiedz się, czym zajmują się fachowcy, kiedy warto ich wezwać i czego można oczekiwać."],
    ro: ["Categorii", "Enciclopedia meseriilor", "Descrierea meseriilor", "Descrieri detaliate ale fiecărei meserii. Aflați ce fac meșterii, când să apelați la ei și la ce să vă așteptați."],
    de: ["Kategorien", "Berufslexikon", "Beschreibungen der Berufe", "Ausführliche Beschreibungen der einzelnen Berufe. Erfahren Sie, was Fachkräfte tun, wann Sie sie beauftragen und was Sie erwarten können."],
    si: ["Kategorije", "Enciklopedija poklicev", "Opisi poklicev", "Podrobni opisi posameznih poklicev. Spoznajte, kaj mojstri počnejo, kdaj jih poklicati in kaj lahko pričakujete."],
    hr: ["Kategorije", "Enciklopedija zanata", "Opisi zanata", "Detaljni opisi pojedinih zanata. Saznajte što majstori rade, kada ih pozvati i što možete očekivati."],
    ba: ["Kategorije", "Enciklopedija zanata", "Opisi zanata", "Detaljni opisi pojedinih zanata. Saznajte šta majstori rade, kada ih pozvati i šta možete očekivati."],
    me: ["Kategorije", "Enciklopedija zanata", "Opisi zanata", "Detaljni opisi pojedinih zanata. Saznajte šta majstori rade, kada ih pozvati i šta možete očekivati."],
    rs: ["Kategorije", "Enciklopedija zanata", "Opisi zanata", "Detaljni opisi pojedinih zanata. Saznajte šta majstori rade, kada ih pozvati i šta možete očekivati."],
    rsCyr: ["Категорије", "Енциклопедија заната", "Описи заната", "Детаљни описи појединих заната. Сазнајте шта мајстори раде, када их позвати и шта можете очекивати."],
    mk: ["Категории", "Енциклопедија на занаетите", "Описи на занаетите", "Детални описи на секој занает. Дознајте што работат мајсторите, кога да ги повикате и што можете да очекувате."],
  };
  const categorySegments = new Set(["categorieen", "kategorie", "categorii", "gewerke", "berufe", "categories", "kategorije", "zanati"]);
  const catalogues = {}, loading = {}, nativeIds = {};
  let labelHints;
  let assetsBase, refresh;
  const fold = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  function localeOf(ctx){return ctx.locale==="de"&&ctx.bits[0]==="at"?"at":ctx.locale==="rs"?"rsLat":ctx.locale;}
  function jsonRequest(endpoint){
    // The legacy applications mock window.fetch; editorial files must come
    // from the real server rather than their bundled, untranslated snapshots.
    if(typeof XMLHttpRequest==="undefined")return fetch(endpoint).then(r=>{if(!r.ok)throw Error("Editorial copy unavailable");return r.json()});
    return new Promise((resolve,reject)=>{
      const request=new XMLHttpRequest();request.open("GET",endpoint.href,true);request.timeout=15000;
      request.onload=()=>{try{if(request.status<200||request.status>=300)throw Error("Editorial copy unavailable");resolve(JSON.parse(request.responseText))}catch(error){reject(error)}};
      request.onerror=request.ontimeout=()=>reject(Error("Editorial copy request failed"));
      request.send();
    });
  }
  function loadCatalogue(locale){
    if(catalogues[locale]||loading[locale]||!assetsBase)return;
    const endpoint=new URL("php/category-extension/catalogue-"+locale+".json",assetsBase);
    endpoint.searchParams.set("v","native-category-xhr-20261012");
    loading[locale]=jsonRequest(endpoint)
      .then(value=>{if(!Array.isArray(value.entries))throw Error("Invalid approved catalogue");catalogues[locale]=value.entries;refresh()})
      .catch(error=>{console.warn("Country category reference: "+error.message);loading[locale]=null});
  }
  function localizedCopy(document,ctx,main,url){
    const locale=localeOf(ctx);
    loadCatalogue(locale);
    const entries=catalogues[locale];
    if(!entries)return;
    const replacements=new Map();
    for(const entry of entries){
      if(!entry.translationOriginal)continue;
      for(const field of ["name","shortDescription","longDescription","title","description","itemName","parentName","fullDescription"]){
        const before=entry.translationOriginal[field],after=entry[field];
        if(typeof before!=="string"||typeof after!=="string"||before===after)continue;
        replacements.set(before.trim(),after);
        if(field==="longDescription"||field==="fullDescription"){
          const oldParagraphs=before.split(/\n+/),newParagraphs=after.split(/\n+/);
          if(oldParagraphs.length===newParagraphs.length)oldParagraphs.forEach((paragraph,i)=>replacements.set(paragraph.trim(),newParagraphs[i]));
        }
      }
    }
    if(replacements.size){
      const walker=document.createTreeWalker(main,4),changes=[];
      while(walker.nextNode()){
        const node=walker.currentNode;
        if(node.parentElement?.closest("svg,script,style,textarea"))continue;
        const value=replacements.get(node.nodeValue.trim());
        if(value&&node.nodeValue.trim()!==value.trim())changes.push([node,value]);
      }
      changes.forEach(([node,value])=>{node.nodeValue=value});
    }
    // Bundled labels can use an older spelling than the editorial original.
    // Match those cards by their existing central ID, never by a loose name.
    const reference=window.SzakmesterPublicCategoryReference||[];
    main.querySelectorAll("[data-country-core-id]").forEach(card=>{
      const row=reference.find(row=>row.id===Number(card.dataset.countryCoreId));
      const entry=row&&entries.find(entry=>entry.kind==="category"&&(entry.slug===row.slug||entry.key==="category:"+row.slug));
      const heading=card.querySelector("h3,strong");
      if(entry?.translationOriginal&&heading&&/[őű]|tisztítás|szőnyeg|tetováló|készítés/i.test(heading.textContent))text(heading,entry.name);
    });
    if(!ctx.indexPage){
      const entry=entries.find(item=>new URL(item.canonical).pathname.replace(/\/$/,"")===pathOf(url).replace(/\/$/,""));
      if(entry){
        text(main.querySelector("h1"),entry.name);
        const title=entry.title||entry.seoTitle||entry.name;
        if(document.title!==title)document.title=title;
        const description=document.querySelector('meta[name="description"]');
        if(description)description.content=entry.description||entry.seoDescription||entry.shortDescription;
        const hero=main.querySelector("h1")?.closest("header,[class*='hero']");
        if(hero){const lead=hero.querySelector(".country-page__lead,.page-lead");if(lead)text(lead,entry.shortDescription);}
      }
    }else if(["nl","pl","ro"].includes(ctx.locale)){
      const input=[...main.querySelectorAll("input")].at(-1),query=fold(input?.value?.trim()||"");
      let result=main.querySelector("[data-country-localized-results]");
      const rendered=new Set([...main.querySelectorAll("[data-country-category-card] a[href],[data-country-category-card][href]")].filter(a=>!a.closest("[data-country-localized-results]")).map(a=>new URL(a.getAttribute("href"),url).pathname));
      const signature=query+"|"+[...rendered].sort().join("|");
      if(result&&result.dataset.countryLocalizedResults!==signature){result.remove();result=null;}
      if(query){
        const matches=entries.filter(entry=>entry.kind==="category"&&fold(entry.name+" "+entry.shortDescription).includes(query)&&!rendered.has(new URL(entry.canonical).pathname));
        if(matches.length&&!result){
          result=document.createElement("section");result.dataset.countryLocalizedResults=signature;
          const grid=document.createElement("div");grid.dataset.countryCategoryGrid="";
          for(const entry of matches){
            const card=document.createElement("article"),link=document.createElement("a"),heading=document.createElement("h3"),description=document.createElement("p");
            card.dataset.countryCategoryCard="";card.dataset.countryLocalizedMatch="";
            link.href=entry.canonical;heading.textContent=entry.name;description.textContent=entry.shortDescription;
            link.append(heading,description);card.append(link);grid.append(card);
          }
          result.append(grid);main.append(result);
        }
      }
      main.querySelectorAll("p,div,[role='status']").forEach(node=>{
        if(node.childElementCount||!/^(?:Geen (?:resultaten|beroepen|treffers)|Brak (?:wyników|zawodów)|Nie znaleziono|Nici(?:o|un)|Nu s-au)/i.test(node.textContent.trim()))return;
        node.dataset.countryCategorySearchHidden=String(!!result&&!!query);
      });
    }
    const supplement=document.getElementById("approved-category-extension");
    if(supplement&&!main.contains(supplement)){
      const footer=main.querySelector("footer");
      if(footer)footer.before(supplement);else main.append(supplement);
    }
  }
  function extendApprovedIndex(document, ctx, main) {
    if (!ctx.indexPage || !["ro","de","si","hr","ba","me","rs","rsCyr","mk"].includes(ctx.locale) || !assetsBase) return;
    const locale = ctx.locale === "de" && ctx.bits[0] === "at" ? "at" : ctx.locale === "rs" ? "rsLat" : ctx.locale;
    const german=ctx.locale==="de";
    if (!window.SzakmesterPublicCategoryReference) {
      if (!document.querySelector("[data-central-category-reference]")) {
        const script = document.createElement("script");
        script.dataset.centralCategoryReference = "";
        script.src = "https://www.szakmester.hu/php/public-category-reference.php";
        script.onload = refresh;
        document.head.appendChild(script);
      }
      return;
    }
    if (!catalogues[locale]) {
      loadCatalogue(locale);
      return;
    }
    if (!labelHints) {
      if(!loading.hints) loading.hints=jsonRequest(new URL("php/category-extension/base-label-hints.json",assetsBase))
        .then(value=>{labelHints=value;refresh()})
        .catch(error=>console.warn("Country label hints: "+error.message));
      return;
    }
    const core = window.SzakmesterPublicCategoryReference, byId = new Map(core.map(row=>[row.id,row]));
    const entries = catalogues[locale].filter(row=>row.kind==="category"), grids = new Map(), represented = new Set();
    const known=nativeIds[locale]||(nativeIds[locale]=new Set());
    const names=Object.entries(labelHints[locale]||{}).filter(([,name])=>typeof name==="string").sort((a,b)=>b[1].length-a[1].length);
    const inputs=[...main.querySelectorAll("input")],filter=inputs[inputs.length-1],query=fold(filter?.value?.trim()||"");
    main.querySelectorAll("[data-country-category-card]").forEach(card => {
      if (card.dataset.countryAddedCategory && card.dataset.countryAddedCategory !== locale) { card.remove(); return; }
      const anchor = card.matches("a") ? card : card.querySelector("a[href]");
      let id = Number(card.dataset.countryCoreId || anchor?.getAttribute("href")?.match(/--(\d+)(?:[/?#]|$)/)?.[1]);
      if(!id&&anchor){
        const candidate=fold((card.querySelector("h3,strong")||anchor).textContent.trim());
        const matching=names.filter(([,name])=>candidate.startsWith(fold(name)));
        const hint=matching.find(([sourceId])=>!represented.has(Number(sourceId)))||matching[0];
        if(hint)id=Number(hint[0]);
        else{
          const match=entries.find(entry=>new URL(entry.canonical).pathname===new URL(anchor.href).pathname);
          if(match)id=core.find(row=>match.key==="category:"+row.slug||match.slug===row.slug)?.id;
        }
      }
      if (!id) return;
      card.dataset.countryCoreId=String(id);
      const reference=byId.get(id);
      if (reference) {
        represented.add(id);
        if(!card.dataset.countryAddedCategory)known.add(id);
        grids.set(reference.group,card.parentElement);
        card.dataset.countryCanonicalCategory="true";
      } else if (!card.querySelector("[data-country-legacy-category]")) {
        // Keep old routes and cards, visibly distinguish them; never delete them.
        const note=document.createElement("small");
        note.dataset.countryLegacyCategory="";
        note.textContent=german?"Frühere Bezeichnung":locale==="rsCyr"?"Ранији назив":locale==="mk"?"Поранешен назив":locale==="si"?"Prejšnje poimenovanje":"Raniji naziv";
        card.appendChild(note);
      }
    });
    for (const row of core) {
      if (represented.has(row.id)) continue;
      if(query&&known.has(row.id))continue;
      const entry=entries.find(item=>item.key==="category:"+row.slug || item.slug===row.slug);
      if (!entry) continue;
      const search=fold([entry.name,entry.shortDescription,entry.longDescription,entry.keywords,...catalogues[locale].filter(child=>child.kind!=="category"&&child.parentSlug===entry.parentSlug).map(child=>child.name)].join(" "));
      if(query&&!search.includes(query))continue;
      let grid=grids.get(row.group);
      if(!grid&&query){
        let section=main.querySelector('[data-country-added-search-group="'+row.group+'"]');
        if(!section){
          section=document.createElement("section");section.dataset.countryAddedSearchGroup=row.group;
          const heading=document.createElement("h2");heading.textContent=entry.groupLabel;
          grid=document.createElement("div");grid.dataset.countryCategoryGrid="";section.append(heading,grid);main.appendChild(section);
        }else grid=section.querySelector("[data-country-category-grid]");
        grids.set(row.group,grid);
      }
      if(!grid)continue;
      const card=document.createElement("article"),link=document.createElement("a"),heading=document.createElement("h3"),description=document.createElement("p"),more=document.createElement("span");
      card.dataset.countryCategoryCard="";card.dataset.countryAddedCategory=locale;card.dataset.countryCoreId=String(row.id);card.dataset.countryCanonicalCategory="true";
      card.dataset.countryApprovedSearch=search;
      const target=new URL(entry.canonical);
      if (locale==="rsCyr") target.searchParams.set("script","cyr");
      link.href=target.href;
      heading.textContent=entry.name;description.textContent=entry.shortDescription;
      more.textContent=german?"Details":locale==="rsCyr"?"Детаљи":locale==="mk"?"Детали":locale==="si"?"Podrobnosti":"Detalji";
      more.className="country-category-details-link";
      link.append(heading,description,more);card.appendChild(link);grid.appendChild(card);
      represented.add(row.id);
    }
    if(!query)main.dataset.countryCanonicalCategoryCount=String(represented.size);
    let addedMatches=0;
    main.querySelectorAll("[data-country-category-card]").forEach(card=>{
      const groupHeading=card.parentElement.parentElement?.querySelector("h2")?.textContent||"";
      const matches=!query||fold(card.textContent+" "+groupHeading+" "+(card.dataset.countryApprovedSearch||"")).includes(query);
      card.dataset.countryCategorySearchHidden=String(!matches);
      if(matches&&card.dataset.countryAddedCategory)addedMatches++;
    });
    if(query&&addedMatches){
      main.querySelectorAll('[role="status"],.country-category-index p,.country-category-index div').forEach(node=>{
        if(/^(?:Keine Treffer|Keine passenden|Nema rezultata|Ni zadetkov|Нема резултата|Нема резултати)/i.test(node.textContent.trim()))node.dataset.countryCategorySearchHidden="true";
      });
    }else main.querySelectorAll('[data-country-category-search-hidden="true"]:not([data-country-category-card])').forEach(node=>node.removeAttribute("data-country-category-search-hidden"));
    if(!query)main.querySelectorAll("[data-country-added-search-group]").forEach(node=>node.remove());
    const count=main.querySelector('[data-testid="text-taxonomy-count"]');
    if (count && represented.size===core.length) text(count,count.textContent.replace(/^\s*\d+/,String(core.length)));
    // Omit only exact duplicate links from our old additive list. Its unique
    // aliases and every subcategory shortcut remain visible and usable.
    const supplement=main.querySelector("#approved-category-extension") || document.getElementById("approved-category-extension");
    if (represented.size===core.length && supplement) {
      const added=new Set([...main.querySelectorAll("[data-country-added-category] a[href]")].map(a=>new URL(a.href).pathname));
      supplement.querySelectorAll("li").forEach(item=>{
        const links=item.querySelectorAll("a[href]");
        item.dataset.countryCanonicalSupplementDuplicate=String(links.length===1 && added.has(new URL(links[0].href).pathname));
      });
    }
  }
  function pathOf(url) {
    return (url.hash.startsWith("#/") ? url.hash.slice(1) : url.pathname).split("?")[0];
  }
  function context(url, previewSite) {
    const host = url.hostname.replace(/^www\./, "");
    const site = previewSite || host.split(".")[0];
    const path = pathOf(url);
    const bits = path.split("/").filter(Boolean);
    if (previewSite && bits[0] === previewSite) bits.shift();
    const market = bits[0];
    let locale = site === "werkbijons" ? "nl" : site === "dobrymistrz" ? "pl" : site === "masterbun" ? "ro" : site === "fachmeister" ? "de" : null;
    if (site === "mojmajstor") {
      locale = ({ slovenija: "si", si: "si", hrvatska: "hr", hr: "hr", bosna: "ba", ba: "ba", "crna-gora": "me", me: "me", srbija: "rs", rs: "rs", makedonija: "mk", mk: "mk" })[market] || "rs";
      const query = new URLSearchParams(url.search + (url.hash.includes("?") ? "&" + url.hash.split("?")[1] : ""));
      if (locale === "rs" && query.get("script") === "cyr") locale = "rsCyr";
    }
    const index = bits.findIndex(bit => categorySegments.has(bit));
    return { locale, bits, category: index >= 0, indexPage: index >= 0 && index === bits.length - 1, categoryIndex: index };
  }
  // Edit text nodes only: React-owned elements and their parents survive.
  function text(element, value) {
    if (!element || element.textContent.trim() === value) return;
    const walker = element.ownerDocument.createTreeWalker(element, 4);
    const nodes = [];
    while (walker.nextNode()) {
      if (!walker.currentNode.parentElement?.closest("svg")) nodes.push(walker.currentNode);
    }
    if (!nodes.length) { element.appendChild(element.ownerDocument.createTextNode(value)); return; }
    nodes.forEach((node, index) => { node.nodeValue = index === 0 ? value : ""; });
  }
  function menu(document, url, ctx, previewSite) {
    const copy = copies[ctx.locale];
    if (!copy) return;
    document.querySelectorAll("header nav a[href],.site-nav a[href],.site-mobile-nav a[href],.nav a[href],.mb-nav a[href]").forEach(link => {
      let target;
      try { target = context(new URL(link.getAttribute("href"), url), previewSite); } catch { return; }
      if (!target.indexPage) return;
      text(link, copy[0]);
      const item = link.closest("li") || link;
      const parent = item.parentElement;
      if (!parent || parent.children.length < 4 ||
          parent.querySelectorAll("a[href]").length < 4 ||
          !parent.children[0].querySelector?.("a[href]") && parent.children[0].tagName !== "A") return;
      // Reorder within the SAME parent, retaining React ownership and handlers.
      if (parent.children[1] !== item) parent.insertBefore(item, parent.children[1]);
      parent.dataset.countryCategoryMenu = "true";
    });
  }
  function apply(document, url, previewSite) {
    const ctx = context(url, previewSite), main = document.querySelector("main");
    menu(document, url, ctx, previewSite);
    if(ctx.locale==="nl")document.querySelectorAll(".category-scenes__feature-copy h2,.category-scenes__selector strong").forEach(node=>{
      if(fold(node.textContent.trim())==="loodgieter")text(node,"Zinkwerker");
    });
    if (!ctx.indexPage) {
      document.querySelectorAll("[data-country-category-badge]").forEach(node => node.remove());
      for (const attribute of ["data-country-category-hero","data-country-category-title","data-country-category-lead"]) {
        document.querySelectorAll("["+attribute+"]").forEach(node => node.removeAttribute(attribute));
      }
    }
    if (!main) return;
    if (!ctx.category || !copies[ctx.locale]) {
      main.removeAttribute("data-country-category-page");
      main.removeAttribute("data-country-category-index");
      return;
    }
    main.dataset.countryCategoryPage = ctx.locale;
    main.dataset.countryCategoryIndex = String(ctx.indexPage);
    main.querySelectorAll('a[href]').forEach(link => {
      let target;
      try { target = context(new URL(link.getAttribute("href"), url), previewSite); } catch { return; }
      if (!target.category || target.bits.length !== target.categoryIndex + 2) return;
      const card = link.closest("article") || link.closest("li") || link;
      if (card.closest("#approved-category-extension")) return;
      card.dataset.countryCategoryCard = "";
      const grid = card.parentElement;
      if (grid && grid.children.length > 1 && !grid.closest("[data-country-category-card]")) grid.dataset.countryCategoryGrid = "";
    });
    if (typeof window !== "undefined") extendApprovedIndex(document,ctx,main);
    if (typeof window !== "undefined" && assetsBase) localizedCopy(document,ctx,main,url);
    if (!ctx.indexPage) return;
    const copy = copies[ctx.locale], title = main.querySelector("h1");
    if (!title) return;
    text(title, copy[2]);
    title.dataset.countryCategoryTitle = "";
    const hero = title.closest("header,[class*='hero']");
    const headingParent = hero || title.parentElement;
    if (hero) hero.dataset.countryCategoryHero = "";
    else headingParent.dataset.countryFlatCategoryHeader = "";
    let badge = headingParent.querySelector("[data-country-category-badge]");
    if (!badge) {
      badge = document.createElement("div");
      badge.dataset.countryCategoryBadge = "";
      title.parentElement.insertBefore(badge, title);
    }
    text(badge, copy[1]);
    const lead = headingParent.querySelector(".category-journey__lead,.page-lead,.country-page__lead") ||
      (title.nextElementSibling?.tagName === "P" ? title.nextElementSibling : null);
    if (lead) { text(lead, copy[3]); lead.dataset.countryCategoryLead = ""; }
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { context, text, apply, copies };
  if (typeof window === "undefined" || !window.document) return;
  if (window.CountryCategoryParityStarted) return;
  window.CountryCategoryParityStarted = true;
  if (document.currentScript?.src && !document.querySelector("link[data-country-category-parity]")) {
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.dataset.countryCategoryParity = "";
    style.href = new URL("../css/category-page-parity.css?v=category-parity-20261011b", document.currentScript.src).href;
    document.head.appendChild(style);
  }
  const previewSite = (document.currentScript?.src || "").match(/\/(werkbijons|dobrymistrz|masterbun|fachmeister|mojmajstor)\//)?.[1];
  window.CountryCategoryParityPreviewSite = previewSite;
  assetsBase=new URL("../",document.currentScript.src);
  let timer;
  const update = () => {
    clearTimeout(timer);
    timer = setTimeout(() => apply(document, new URL(location.href), previewSite), 80);
  };
  refresh=update;
  window.addEventListener("szakmester:category-reference",update);
  new MutationObserver(update).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  window.addEventListener("hashchange", update);
  window.addEventListener("popstate", update);
  window.addEventListener("country:script-change", update);
  document.addEventListener("input",update,true);
  update();
})();

/* COUNTRY_CATEGORY_PARITY_END */

/* SLOGAN_TYPEFACE_BEGIN */
(function(){var s=document.currentScript;if(!s||window.__sloganReferenceTypeface||document.querySelector("[data-slogan-typeface-loader]"))return;var n=document.createElement("script");n.dataset.sloganTypefaceLoader="";n.src=new URL("platform-slogan-typography.js?v=b32ae088dbd9",s.src).href;document.head.appendChild(n)})();
/* SLOGAN_TYPEFACE_END */
