/* Account-bound favorites: same private account session, real CSRF-protected server writes. */
(() => {
  "use strict";
  if (window.SMMasterFavorites) return;
  const script = document.currentScript;
  const endpoint = new URL("../php/szakmester_favorit_motor.php", script?.src || document.baseURI);
  let state = { authenticated: false, savedIds: [] }, flight = null, generation = 0;
  const buttons = new Set();
  const el = (tag, cls, value) => { const n=document.createElement(tag); if(cls)n.className=cls; if(value!=null)n.textContent=value; return n; };
  const feedback = (button, message, login = false) => {
    const root=button.closest("dialog") || button.closest(".sm-master-card") || button.parentElement;
    let status=root.querySelector(".sm-favorite-feedback");
    if(!status){status=el("p","sm-favorite-feedback");status.setAttribute("role","status");root.append(status);}
    status.replaceChildren(document.createTextNode(message));
    if(login){const a=el("a","","Belépés a fiókba");a.href=new URL("../master/dashboard.php",endpoint).href;status.append(document.createTextNode(" "),a);}
  };
  function sync() {
    buttons.forEach(button=>{
      if(!button.isConnected && button.dataset.wasConnected==="1"){buttons.delete(button);return;}
      if(button.isConnected)button.dataset.wasConnected="1";
      const saved=state.savedIds.includes(button.dataset.favoriteAdId);
      button.classList.toggle("active",saved);
      button.setAttribute("aria-pressed",String(saved));
      button.setAttribute("aria-label",saved?"Mester eltávolítása az elmentett mesterek közül":"Mester mentése a saját fiókba");
      button.title=button.getAttribute("aria-label");
    });
    window.dispatchEvent(new window.CustomEvent("sm-master-favorites-changed",{detail:{authenticated:state.authenticated,savedIds:[...state.savedIds]}}));
  }
  async function load(force=false) {
    if(flight&&!force)return flight;
    const current=++generation;
    if(force){state={authenticated:false,savedIds:[]};sync();}
    flight=(async()=>{
      const response=await fetch(endpoint,{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}});
      const body=await response.json();
      if(!response.ok||body.ok!==true||!Array.isArray(body.savedIds))throw Error(body.error||"A kedvencek betöltése nem sikerült.");
      if(current===generation){state=body;sync();}
      return body;
    })().finally(()=>{if(current===generation)flight=null;});
    return flight;
  }
  async function save(adId,saved) {
    if(!state.authenticated||!state.csrfToken)await load();
    if(!state.authenticated)throw Object.assign(Error("A kedvencek mentéséhez jelentkezzen be."),{login:true});
    const accountId=state.accountId,current=generation;
    const response=await fetch(endpoint,{method:"POST",credentials:"same-origin",cache:"no-store",
      headers:{"Content-Type":"application/json",Accept:"application/json"},
      body:JSON.stringify({adId,saved,csrfToken:state.csrfToken})});
    const body=await response.json();
    if(!response.ok||body.ok!==true||!Array.isArray(body.savedIds)){
      if(response.status===401||response.status===403)await load(true);
      throw Object.assign(Error(body.error||"A mentés nem sikerült."),{login:response.status===401});
    }
    if(current!==generation||body.accountId!==accountId){await load(true);throw Error("A fiók megváltozott. Ellenőrizze a kedvenceket.");}
    state=body;sync();return body;
  }
  function createButton(adId) {
    const button=el("button","sm-fav-btn");
    button.type="button";button.dataset.favoriteAdId=String(adId);button.setAttribute("aria-pressed","false");
    button.setAttribute("aria-label","Mester mentése a saját fiókba");
    button.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
    buttons.add(button);sync();
    load().catch(()=>{}); // The explicit error is displayed when a save is requested, never a false success.
    button.addEventListener("click",async event=>{
      event.stopPropagation();if(button.disabled)return;button.disabled=true;
      try {
        await load();
        const saved=!state.savedIds.includes(String(adId));await save(String(adId),saved);
        feedback(button,saved?"Elmentve a saját fiók „Elmentett mesterek” listájába.":"Eltávolítva az elmentett mesterek közül.");
      } catch(error){feedback(button,error.message,!!error.login);}
      finally{button.disabled=false;}
    });
    return button;
  }
  async function mountSaved(container) {
    container.replaceChildren(el("p","","Elmentett mesterek betöltése…"));
    try {
      const url=new URL(endpoint);url.searchParams.set("action","list");
      const response=await fetch(url,{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}});
      const body=await response.json();
      if(!response.ok||body.ok!==true)throw Error(body.error||"A lista nem tölthető be.");
      state=body;sync();container.replaceChildren();
      if(!body.authenticated){container.append(el("p","","Az elmentett mesterek megtekintéséhez jelentkezzen be a saját fiókjába."));return;}
      const grid=el("div","sm-saved-master-grid");
      for(const record of body.records||[]){
        const card=el("article","sm-saved-master-card");
        const link=el("a","sm-saved-master-link");
        const url=new URL(record.publicUrl,location.origin);
        if(url.protocol!=="https:"||!["szakmester.hu","www.szakmester.hu"].includes(url.hostname))continue;
        link.href=new URL(url.pathname+url.search+url.hash,location.origin).href;
        if(record.imageUrl){const image=el("img");const imageUrl=new URL(record.imageUrl,location.origin);if(["https:","http:"].includes(imageUrl.protocol)){image.src=imageUrl.href;image.alt=record.name;image.loading="lazy";link.append(image);}}
        link.append(el("strong","",record.name),el("span","",record.category||""));
        const remove=el("button","","Eltávolítás");remove.type="button";
        remove.addEventListener("click",async()=>{remove.disabled=true;try{await save(record.id,false);await mountSaved(container);}catch(error){remove.disabled=false;container.append(el("p","",error.message));}});
        card.append(link,remove);grid.append(card);
      }
      for(const id of body.unavailableIds||[]){
        const row=el("article","sm-saved-master-card");row.append(el("p","","Ez a korábban elmentett hirdetés már nem nyilvános."));
        const remove=el("button","","Eltávolítás");remove.type="button";
        remove.addEventListener("click",async()=>{remove.disabled=true;try{await save(id,false);await mountSaved(container);}catch(error){remove.disabled=false;container.append(el("p","",error.message));}});
        row.append(remove);grid.append(row);
      }
      container.append(grid);
      if(!grid.childElementCount)container.append(el("p","","Még nincs elmentett mestere. A hirdetéseknél a szívvel menthet."));
    }catch(error){container.replaceChildren(el("p","",error.message));const retry=el("button","","Újrapróbálás");retry.type="button";retry.addEventListener("click",()=>mountSaved(container),{once:true});container.append(retry);}
  }
  window.SMMasterFavorites={createButton,load,save,mountSaved};
  window.addEventListener("focus",()=>{load(true).catch(()=>{});});
  const dashboard=document.querySelector("[data-saved-masters]");
  if(dashboard){mountSaved(dashboard);window.addEventListener("focus",()=>mountSaved(dashboard));}
})();
