/* Modernise existing public master filters without replacing React-owned nodes,
   releasing paused profiles, or changing any country catalogue. */
(function () {
  "use strict";
  var active = null;
  var labels = {
    hu:["Alkategória keresése","Keresési szempontok mentve","Az alkategóriák nem tölthetők be. Újrapróbálkozás"],
    de:["Unterkategorie suchen","Suchkriterien gespeichert","Unterkategorien konnten nicht geladen werden. Erneut versuchen"],
    at:["Unterkategorie suchen","Suchkriterien gespeichert","Unterkategorien konnten nicht geladen werden. Erneut versuchen"],
    nl:["Zoek een vakrichting","Zoekcriteria opgeslagen","Vakrichtingen konden niet geladen worden. Opnieuw proberen"],
    hr:["Pretražite potkategorije","Kriteriji pretraživanja spremljeni","Potkategorije nisu dostupne. Pokušajte ponovno"],
    si:["Poiščite podkategorijo","Iskalni pogoji shranjeni","Podkategorij ni mogoče naložiti. Poskusite znova"],
    ba:["Pretražite potkategorije","Kriteriji pretrage spremljeni","Potkategorije nisu dostupne. Pokušajte ponovo"],
    me:["Pretražite potkategorije","Kriterijumi pretrage sačuvani","Potkategorije nisu dostupne. Pokušajte ponovo"],
    mk:["Пребарајте поткатегорија","Критериумите се зачувани","Поткатегориите не се достапни. Обидете се повторно"],
    "rs-lat":["Pretražite potkategorije","Kriterijumi pretrage sačuvani","Potkategorije nisu dostupne. Pokušajte ponovo"],
    "rs-cyr":["Претражите поткатегорије","Критеријуми претраге сачувани","Поткатегорије нису доступне. Покушајте поново"],
    ro:["Căutați o subcategorie","Criteriile de căutare au fost salvate","Subcategoriile nu sunt disponibile. Reîncercați"],
    pl:["Szukaj podkategorii","Kryteria wyszukiwania zapisane","Podkategorie są niedostępne. Spróbuj ponownie"],
    it:["Cerca una sottocategoria","Criteri di ricerca salvati","Sottocategorie non disponibili. Riprova"]
  };
  function params() {
    var p=new URLSearchParams(location.search);
    if(location.hash.includes("?"))new URLSearchParams(location.hash.split("?")[1]).forEach((v,k)=>p.set(k,v));
    return p;
  }
  function cleanup() {
    if(!active)return;
    active.abort?.abort();
    active.owned.forEach(n=>n.remove());
    active.originals.forEach(n=>delete n.dataset.nmfMasterNative);
    active.form?.removeEventListener("submit",active.submit,true);
    active.resets?.forEach(button=>button.removeEventListener("click",active.reset,true));
    document.documentElement.removeAttribute("data-nmf-search-stable");
    active=null;
  }
  function field(select) {return select.closest("label") || select.closest(".master-search__field,.country-search-field,.country-filter-field") || select.parentElement;}
  function scan(config, transport) {
    var route=(location.hash||location.pathname).split("?")[0].replace(/\/+$/,"");
    if(!/(?:^|\/)(?:szakmesterek[^/]*|vakmensen|handwerker|meister|fachleute|masters-search|majstori|мајстори|meșteri|mesteri|fachowcy)$/.test(route)){cleanup();return;}
    var candidates=[...document.querySelectorAll("main select")].filter(s=>!s.closest("[data-nmf-owned],.network-map-finder"));
    var scored=candidates.map(select=>({select,score:[...select.options].filter(o=>config.categories.some(c=>String(c.id)===o.value||NetworkMapFinderCore.normalize(c.name)===NetworkMapFinderCore.normalize(o.textContent))).length})).sort((a,b)=>b.score-a.score);
    var parent=scored[0]?.score>2?scored[0].select:null;
    if(!parent){cleanup();return;}
    if(parent.closest("[data-independent-master-filter]")){cleanup();return;}
    if(active?.parent===parent&&active.config===config)return;
    cleanup();
    var child=candidates.find(s=>s!==parent&&/subcategor|subcategory|vakrichting|potkategor|podkategor/i.test((s.id||"")+" "+(s.dataset.testid||"")+" "+s.getAttribute("aria-label")));
    if(!child)child=candidates[candidates.indexOf(parent)+1];
    if(!child)return;
    var words=labels[config.locale]||labels[config.code],p=params(),originals=[field(parent),field(child)],owned=[];
    function cloneField(original, originalSelect) {
      var clone=original.cloneNode(true);clone.dataset.nmfOwned="true";
      clone.removeAttribute("data-nmf-master-native");
      var select=clone.querySelector("select");select.disabled=false;select.id="nmf-master-"+owned.length;
      select.dataset.testid=owned.length?"select-subcategory-modern":"select-category-modern";
      clone.querySelectorAll("button,[role=alert],.master-search__subcategory-error").forEach(n=>n.remove());
      if(clone.tagName==="LABEL")clone.htmlFor=select.id;
      else clone.querySelector("label")?.setAttribute("for",select.id);
      original.before(clone);owned.push(clone);return {root:clone,select};
    }
    originals.forEach(n=>n.dataset.nmfMasterNative="true");
    var main=cloneField(originals[0],parent),sub=cloneField(originals[1],child);
    document.querySelectorAll('main input[autocomplete="street-address"],main input[data-testid*="street"]').forEach(input=>{
      var row=field(input);row.dataset.nmfMasterNative="true";originals.push(row);
    });
    var input=document.createElement("input");input.type="search";input.className="nmf-child-query";
    input.placeholder=words[0];input.setAttribute("aria-label",words[0]);input.dataset.testid="input-subcategory-search";
    sub.select.before(input);
    var status=document.createElement("p");status.className="nmf-master-status";status.setAttribute("role","status");status.setAttribute("aria-live","polite");
    sub.root.append(status);
    var retry=document.createElement("button");retry.type="button";retry.className="nmf-retry";retry.textContent=config.copy.retry;retry.hidden=true;sub.root.append(retry);
    var form=parent.closest("form"),button=document.createElement("button");
    button.type="button";button.className="nmf-submit";button.textContent=config.copy.show;button.dataset.testid="button-search-modern";
    sub.root.append(button);
    var category=p.get("category")||p.get("vakgebied")||parent.value;
    main.select.value=[...main.select.options].some(o=>o.value===category)?category:"";
    var instance=active={parent,config,originals,owned,form,main,sub,status,input,button,rows:[],child:null};
    document.documentElement.dataset.nmfSearchStable="true";
    function parentId(){var option=main.select.selectedOptions[0];return config.categories.find(c=>String(c.id)===main.select.value||NetworkMapFinderCore.normalize(c.name)===NetworkMapFinderCore.normalize(option?.textContent))?.id||main.select.value;}
    function persist() {
      var q=params(),url=new URL(location.href),chosen=instance.child;
      ["category","subcategory","subcategoryParent","vakgebied","vakrichting","vakrichtingParent","subcategorie","straat","street","utca"].forEach(k=>q.delete(k));
      if(main.select.value)q.set("category",main.select.value);
      if(chosen){q.set("subcategory",config.code==="hu"?chosen.slug:chosen.id);q.set("subcategoryParent",chosen.parentId);}
      if(config.code==="nl"){if(main.select.value)q.set("vakgebied",main.select.value);if(chosen){q.set("subcategorie",chosen.id);q.set("vakrichtingParent",chosen.parentId);}}
      if(url.hash){url.hash=url.hash.split("?")[0]+(q.size?"?"+q:"");url.search=q.toString();}
      else url.search=q.toString();
      history.replaceState(history.state,"",url);
    }
    function render() {
      if(active!==instance)return;
      var id=parentId(),needle=NetworkMapFinderCore.normalize(input.value);
      var list=instance.rows.filter(r=>(!id||r.parentId===id)&&(!needle||NetworkMapFinderCore.normalize(r.name).includes(needle)));
      sub.select.replaceChildren(new Option(words[0],""));
      list.forEach(r=>{
        var name=r.name,owner=config.categories.find(c=>String(c.id)===r.parentId);
        sub.select.add(new Option(name+(!id&&owner?" — "+owner.name:""),r.key));
      });
      sub.select.value=instance.child?.key||"";
      sub.select.disabled=false;button.disabled=false;
    }
    function apply(event) {
      event?.preventDefault();event?.stopImmediatePropagation();
      persist();
      var q=params(),url=new URL(location.href);
      document.querySelectorAll("main input,main select").forEach(control=>{
        if(control.closest("[data-nmf-owned],[data-nmf-master-native]"))return;
        var id=(control.dataset.testid||"")+" "+control.id;
        var key=/postcode|zip-code/.test(id)?"postcode":/province/.test(id)?"provincie":/county/.test(id)?"region":/city/.test(id)?"city":/keyword|input-search/.test(id)?"q":null;
        if(key){if(control.value.trim())q.set(key,control.value.trim());else q.delete(key);}
      });
      if(url.hash)url.hash=url.hash.split("?")[0]+(q.size?"?"+q:"");url.search=q.toString();history.replaceState(history.state,"",url);
      status.textContent=words[1]+": "+[main.select.selectedOptions[0]?.textContent,instance.child?.name].filter(Boolean).join(" · ");
    }
    instance.submit=apply;form?.addEventListener("submit",apply,true);button.addEventListener("click",apply);
    main.select.addEventListener("change",()=>{if(main.select.value&&instance.child?.parentId!==parentId())instance.child=null;input.value="";render();persist();status.textContent="";});
    sub.select.addEventListener("change",()=>{instance.child=instance.rows.find(r=>r.key===sub.select.value)||null;persist();status.textContent="";});
    input.addEventListener("input",()=>{render();if(instance.child&&!sub.select.value){instance.child=null;persist();}});
    instance.resets=[...document.querySelectorAll('main button[data-testid*="reset"],main button[type="reset"],main .master-search__reset')];
    instance.reset=function(event){
      event.preventDefault();event.stopImmediatePropagation();
      instance.child=null;main.select.value="";input.value="";status.textContent="";render();
      document.querySelectorAll("main input,main select").forEach(control=>{
        if(control.closest("[data-nmf-owned],[data-nmf-master-native]"))return;
        if(control.type==="checkbox"){if(control.checked)control.click();return;}
        var proto=control.tagName==="SELECT"?HTMLSelectElement.prototype:HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto,"value").set.call(control,"");
        control.dispatchEvent(new Event(control.tagName==="SELECT"?"change":"input",{bubbles:true}));
      });
      var url=new URL(location.href),q=params();
      ["region","county","city","postcode","provincie","q","sort"].forEach(k=>q.delete(k));
      url.search=q.toString();if(url.hash)url.hash=url.hash.split("?")[0]+(q.size?"?"+q:"");history.replaceState(history.state,"",url);persist();
    };
    instance.resets.forEach(button=>button.addEventListener("click",instance.reset,true));
    retry.addEventListener("click",load);
    async function load() {
      instance.abort?.abort();instance.abort=new AbortController();sub.select.disabled=true;button.disabled=true;retry.hidden=true;
      try {
        var data;
        if(config.code==="hu"){
          var response=await transport(new URL("php/subcategories.php?all=1",config.publicOrigin),{cache:"no-store",signal:instance.abort.signal});
          if(!response.ok)throw Error("Catalogue unavailable");
          data=await response.json();
          if(!Array.isArray(data)||!data.every(r=>typeof r.parentSlug==="string"&&typeof r.slug==="string"&&typeof r.name==="string"))throw Error("Invalid catalogue");
          instance.rows=data.map(r=>({id:String(r.id),slug:r.slug,parentId:r.parentSlug,name:r.name,key:r.parentSlug+":"+r.slug}));
        }else{
          data=window.NetworkMapFinderSubcategories?.[config.locale];
          if(!Array.isArray(data))throw Error("Missing catalogue");
          instance.rows=data.map(r=>({...r,key:r.parentId+":"+r.id}));
        }
        if(active!==instance||instance.abort.signal.aborted)return;
        var requested=p.get("subcategory")||p.get("subcategorie"),owner=p.get("subcategoryParent")||p.get("vakrichtingParent")||parentId();
        instance.child=instance.rows.find(r=>(r.slug===requested||r.id===requested||r.key===requested)&&(!owner||r.parentId===owner))||null;
        status.textContent="";render();persist();
      }catch(error){if(active!==instance||error.name==="AbortError")return;status.textContent=words[2];retry.hidden=false;}
    }
    load();
  }
  window.NetworkMasterSearchEnhancer={scan,cleanup};
})();
