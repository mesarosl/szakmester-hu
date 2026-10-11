(() => {
  "use strict";
  const matrix=window.AdrFriendMatrix;
  const panel=document.getElementById("view-friends");
  if(!matrix||!panel)return;
  for(const name of ["apple-mobile-web-app-capable","mobile-web-app-capable"]){
    if(!document.querySelector('meta[name="'+name+'"]')){
      const meta=document.createElement("meta");meta.name=name;meta.content="yes";document.head.append(meta);
    }
  }
  const get=id=>document.getElementById("friend-"+id);
  let message="";
  for(const c of matrix.countries){
    const option=document.createElement("option");option.value=c.code;
    option.textContent=c.label+" — "+(c.domain||"tervezett, célcím szükséges");
    get("country").append(option);
  }
  get("country").value="hu";
  function render(changeCountry=false) {
    const c=matrix.countries.find(c=>c.code===get("country").value);
    if(!c)return;
    if(changeCountry)get("url").value=c.domain?"https://"+c.domain:"";
    get("title").textContent=c.title;get("slogan").textContent=c.slogan;
    get("preview").lang=c.locale;
    let error="";
    try{message=matrix.compose(c.code,get("variation").value,get("name").value,get("company").value,get("url").value);}
    catch(e){message="";error=e.message;}
    get("preview").value=message;
    const ready=!!message&&!!get("name").value.trim();
    const urls=matrix.links(message,c.title);
    for(const channel of ["whatsapp","viber","mail"]){
      const a=get(channel);a.setAttribute("aria-disabled",String(!ready));
      if(ready)a.href=urls[channel];else a.removeAttribute("href");
    }
    get("copy").disabled=!ready;
    get("share").disabled=!ready||!navigator.share;
    get("status").textContent=error||(!get("name").value.trim()?"Add meg a meghívó küldőjének nevét.":"A szöveg kész. A címzettet a megnyíló alkalmazásban választhatod ki.");
  }
  get("country").addEventListener("change",()=>render(true));
  for(const id of ["name","company","url","variation"])get(id).addEventListener("input",()=>render());
  get("copy").addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(message);get("status").textContent="A meghívót a vágólapra másoltam.";}
    catch{get("preview").focus();get("preview").select();get("status").textContent="A szöveget kijelöltem. Válaszd a Másolás műveletet.";}
  });
  get("share").addEventListener("click",async()=>{
    try{await navigator.share({title:get("title").textContent,text:message});get("status").textContent="A megosztó bezárult; a kézbesítést az alkalmazás kezeli.";}
    catch(e){get("status").textContent=e.name==="AbortError"?"A megosztást megszakítottad.":"A megosztás nem érhető el; használd a másolást vagy a közvetlen csatornákat.";}
  });
  // Authentication boundary: do not leave sender details available after logout.
  new MutationObserver(()=>{
    const workspace=document.getElementById("workspace");
    if(workspace?.classList.contains("is-hidden")){
      get("name").value="";get("company").value="";render(true);
    }
  }).observe(document.getElementById("workspace"),{attributes:true,attributeFilter:["class"]});
  render(true);
})();
