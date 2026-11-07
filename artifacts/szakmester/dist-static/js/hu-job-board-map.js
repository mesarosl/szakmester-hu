/* HU job-only map bridge; other site maps and React-owned nodes are retained. */
(() => {
  "use strict";
  if(window.HuJobBoardMap)return;
  const script=document.currentScript,base=new URL("../",script.src);
  const jobRoute="/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok";
  const api=new URL("php/hu-job-board.php",base);
  let last=null,bound=null,formRequest=0;
  const route=()=>location.hash.startsWith("#/")?location.hash.slice(1).split("?")[0]:location.pathname;
  const isBoard=()=>route()===jobRoute||route()===base.pathname.replace(/\/$/,"")+jobRoute;
  const isIntake=()=>!!document.getElementById("hu-job-form");
  const normalize=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const text=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;return e;};
  function setNative(control,value,label){
    if(!control)return;
    let next=value;
    if(control.tagName==="SELECT"){
      const option=[...control.options].find(o=>o.value===value||normalize(o.textContent)===normalize(label));
      next=option?.value||"";
    }
    if(control.value===next)return;
    const proto=control.tagName==="SELECT"?HTMLSelectElement.prototype:HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto,"value").set.call(control,next);
    control.dispatchEvent(new Event("input",{bubbles:true}));control.dispatchEvent(new Event("change",{bubbles:true}));
  }
  function quickToNative(root){
    const selects=[...root.querySelectorAll(".nmf-form select")],region=selects[0],category=selects[1],sub=selects[2];
    const selectedCounty=region?.value?region.selectedOptions[0].textContent:"";
    const form=document.getElementById("hu-job-form");
    setNative(form?.elements.namedItem("county")||document.getElementById("job-county"),selectedCounty,selectedCounty);
    setNative(form?.elements.namedItem("category")||document.getElementById("job-category"),category?.value||"",category?.selectedOptions[0]?.textContent||"");
    setNative(document.getElementById("job-subcategory"),sub?.value?.split(":").pop()||"",sub?.selectedOptions[0]?.textContent||"");
    const city=root.querySelector("[data-job-map-city]")?.value.trim()||"";
    setNative(form?.elements.namedItem("city")||document.getElementById("job-city"),city,city);
    const only=document.querySelector("[data-hj-new-only]"),quickOnly=root.querySelector("[data-job-map-new]");
    if(only&&quickOnly&&only.checked!==quickOnly.checked){only.checked=quickOnly.checked;only.dispatchEvent(new Event("change",{bubbles:true}));}
    if(form)loadForForm();else window.HuJobBoardUI?.filterChanged();
  }
  async function loadForForm(){
    const form=document.getElementById("hu-job-form");if(!form)return;
    const version=++formRequest,url=new URL(api);
    const filters={county:form.elements.namedItem("county").value,city:form.elements.namedItem("city").value,category:form.elements.namedItem("category").value};
    Object.entries(filters).forEach(([k,v])=>{if(v)url.searchParams.set(k,v);});
    try{
      const r=await fetch(url,{credentials:"same-origin",cache:"no-store"}),d=await r.json();
      if(!r.ok||!d.map)throw Error(d.error||"Nem kérhetők le a munkaszámok.");
      if(version===formRequest)update({map:d.map,filters});
    }catch(e){if(bound)bound.querySelector("[data-job-map-note]").textContent=e.message;}
  }
  function update(value){
    last=value;scan();const root=bound;if(!root||!value?.map)return;
    const caption=root.querySelector("[data-job-map-caption]"),body=root.querySelector("[data-job-map-rows]");
    caption.textContent=(value.filters?.county||"Magyarország")+" – "+value.map.total+" hozzáférhető, aktív munka";
    body.replaceChildren();
    const rows=value.map.counties||[];
    rows.forEach(county=>{
      county.cities.forEach(city=>{
        const tr=document.createElement("tr"),name=text("td",county.county+" · "+city.city),count=text("td",String(city.count));
        const link=text("button","Munkák megjelenítése");link.type="button";
        link.onclick=()=>{
          if(isIntake()){
            setNative(document.querySelector('[name="county"]'),county.county,county.county);
            setNative(document.querySelector('[name="city"]'),city.city,city.city);
            loadForForm();
          }else{
            setNative(document.getElementById("job-county"),county.county,county.county);
            setNative(document.getElementById("job-city"),city.city,city.city);
            window.HuJobBoardUI?.refresh();
          }
        };
        const action=document.createElement("td");action.append(link);tr.append(name,count,action);body.append(tr);
      });
    });
    if(!body.children.length){const tr=document.createElement("tr"),td=text("td","A kiválasztott feltételekkel nincs hozzáférhető aktív munka.");td.colSpan=3;tr.append(td);body.append(tr);}
    root.querySelector("[data-job-map-note]").textContent="A számok az aktuális megye-, település-, kategória- és újdonságszűrést követik. A mesteri elsőbbség és a feladó engedélye miatt nem hozzáférhető munkák helye nem jelenik meg.";
    root.querySelectorAll("[data-region-id]").forEach(shape=>{
      const title=shape.querySelector("title");if(!title)return;
      const name=title.dataset.jobCounty||(title.dataset.jobCounty=title.textContent.split(" · ")[0]);
      const row=rows.find(c=>normalize(c.county)===normalize(name));
      title.textContent=name+" · "+(row?.count||0)+" munka";
      shape.dataset.jobCount=String(row?.count||0);
    });
    const quickCity=root.querySelector("[data-job-map-city]");
    if(quickCity&&document.activeElement!==quickCity)quickCity.value=value.filters?.city||"";
    const quickOnly=root.querySelector("[data-job-map-new]");
    if(quickOnly)quickOnly.checked=value.filters?.newOnly===true||value.filters?.newOnly==="1";
  }
  function scan(){
    const root=document.querySelector("[data-hu-map-activity]");
    if(!(isBoard()||isIntake())||!root){bound=null;return;}
    if(root===bound)return;
    const form=root.querySelector(".nmf-form"),summary=root.querySelector(".hu-map-activity__summary");
    if(!form||!summary)return;
    bound=root;root.dataset.huJobMap="";
    const title=root.querySelector("h2");if(title)title.textContent="Interaktív térkép – feladott munkák";
    const table=document.createElement("table");table.dataset.jobMapCounts="";
    const caption=text("caption","Munkaszámok betöltése…");caption.dataset.jobMapCaption="";
    const body=document.createElement("tbody");body.dataset.jobMapRows="";table.append(caption,body);
    const note=text("p","Csak a hozzáférhető munkák darabszámai jelennek meg.");note.dataset.jobMapNote="";summary.append(table,note);
    const label=text("label","Település"),city=document.createElement("input");city.type="search";city.dataset.jobMapCity="";city.placeholder="Pl. Szeged";
    label.append(city);form.insertBefore(label,form.querySelector("button[type=submit]")||form.lastElementChild);
    const newLabel=document.createElement("label"),check=document.createElement("input");check.type="checkbox";check.dataset.jobMapNew="";
    newLabel.append(check,document.createTextNode(" Csak új munkák (utóbbi 7 nap)"));form.append(newLabel);
    form.addEventListener("submit",e=>{e.preventDefault();e.stopImmediatePropagation();quickToNative(root);},true);
    form.addEventListener("change",e=>{if(e.target.closest("[data-hu-job-board-ui]"))return;quickToNative(root);},true);
    city.addEventListener("input",()=>{clearTimeout(city.jobTimer);city.jobTimer=setTimeout(()=>quickToNative(root),350);});
    if(isIntake()){document.getElementById("hu-job-form").addEventListener("change",loadForForm);loadForForm();}
    if(last)queueMicrotask(()=>update(last));
  }
  const style=document.createElement("style");
  style.textContent='[data-hu-job-map] .hu-map-activity__table,[data-hu-job-map] .hu-map-activity__status,[data-hu-job-map] .hu-map-activity__retry{display:none!important}[data-job-map-counts]{width:100%;border-collapse:collapse}[data-job-map-counts] td{padding:8px;border-bottom:1px solid #d7dce5}[data-job-map-counts] button{padding:6px 10px;cursor:pointer}[data-job-map-counts] caption{font-weight:700;padding:10px;text-align:left}[data-hu-job-map] .nmf-form label{min-width:0}[data-hu-job-map] [data-job-map-city]{width:100%;box-sizing:border-box;padding:10px}[data-hu-job-map] [data-job-map-new]{width:auto}';
  document.head.append(style);
  style.textContent+='[data-hu-job-map] .hu-map-activity__summary > .nmf-retry{display:none!important}';
  style.textContent+='.hu-job-area{position:relative;aspect-ratio:1;max-width:450px;max-height:450px;overflow:hidden;border:1px solid #cbd5e1}.hu-job-area iframe{position:absolute;width:100%;height:100%;border:0}.hu-job-area svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.hu-job-area-note{font-size:.9rem;line-height:1.5}';
  window.HuJobBoardMap={update};
  window.HuJobArea={async render(element,place){
    if(!element)return;
    const key=place.county+"|"+place.city;element.dataset.placeKey=key;element.replaceChildren();
    if(!place.county||!place.city){element.textContent="A település kiválasztása után megmutatjuk a tájékoztató 60 km-es körzetet.";return;}
    const status=text("p","Körzettérkép betöltése…");element.append(status);
    try{
      const url=new URL(api);url.searchParams.set("location","1");url.searchParams.set("county",place.county);url.searchParams.set("city",place.city);
      const r=await fetch(url,{credentials:"same-origin",cache:"no-store"}),d=await r.json();
      if(!r.ok||!d.locationArea)throw Error(d.error||"A körzettérkép nem érhető el.");
      if(element.dataset.placeKey!==key)return;
      const{lat,lon}=d.locationArea,dy=60/111*1.3,dx=dy/Math.cos(lat*Math.PI/180);
      const box=document.createElement("div");box.className="hu-job-area";
      const iframe=document.createElement("iframe");iframe.title=place.city+" – hozzávetőleges 60 km-es munkakörzet";iframe.loading="lazy";iframe.referrerPolicy="no-referrer";
      iframe.src="https://www.openstreetmap.org/export/embed.html?"+new URLSearchParams({bbox:[lon-dx,lat-dy,lon+dx,lat+dy].join(","),layer:"mapnik"});
      const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),circle=document.createElementNS(ns,"circle");
      svg.setAttribute("viewBox","0 0 100 100");svg.setAttribute("preserveAspectRatio","none");svg.setAttribute("aria-hidden","true");
      circle.setAttribute("cx","50");circle.setAttribute("cy","50");circle.setAttribute("r",String(50/1.3));circle.setAttribute("fill","#ff7a001c");circle.setAttribute("stroke","#ed6d00");circle.setAttribute("stroke-width","1");svg.append(circle);box.append(iframe,svg);
      const note=text("p",place.city+" körül kb. 60 km. A település középpontjához igazított tájékoztató körzet, nem pontos cím. © OpenStreetMap közreműködők.");note.className="hu-job-area-note";
      element.replaceChildren(box,note);
    }catch(e){if(element.dataset.placeKey===key){status.textContent=e.message;const retry=text("button","Körzettérkép újrapróbálása");retry.type="button";retry.onclick=()=>window.HuJobArea.render(element,place);element.append(retry);}}
  }};
  setInterval(scan,900);addEventListener("hashchange",scan);scan();
})();
