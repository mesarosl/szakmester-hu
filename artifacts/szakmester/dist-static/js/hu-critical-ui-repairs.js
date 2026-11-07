/* Exact approved Hungarian label corrections and the existing fifth mobile tile. */
(()=>{
  if(window.__huCriticalUiRepairs)return;
  window.__huCriticalUiRepairs=true;
  const names=new Map([
    ["Zárszerelö-lakatos","Zárszerelő és lakatos"],
    ["Gipszkartonozó-szárazépitő","Gipszkartonozó és szárazépítő"],
    ["Kútfúró és kúttisztitó","Kútfúró és kúttisztító"],
    ["Ház és lakás takaritás","Ház- és lakástakarítás"],
    ["Lomtalanítás és szemét elszállitás","Lomtalanítás és szemétszállítás"]
  ]);
  const style=document.createElement("style");
  style.dataset.huCriticalMobileLabel="";
  style.textContent='@media(max-width:640px){[data-testid="link-hero-direction-5"] .direction-hero__column-label{white-space:normal;overflow-wrap:anywhere}}';
  const nonce=document.querySelector("script[nonce]")?.nonce;
  if(nonce)style.nonce=nonce;
  document.head.append(style);
  let scheduled=false;
  function correct(){
    scheduled=false;
    for(const element of document.querySelectorAll("h1,h2,h3,h4,option,label,.nmf-field,.category-detail-hero__copy")){
      if(element.closest("textarea,input,[contenteditable]"))continue;
      const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
      let node;
      while((node=walker.nextNode())){
        if(node.parentElement?.closest("script,style,textarea,input,[contenteditable]"))continue;
        const replacement=names.get(node.nodeValue.trim());
        if(replacement)node.nodeValue=node.nodeValue.replace(node.nodeValue.trim(),replacement);
      }
    }
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(correct);}}
  function start(){correct();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,characterData:true});}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();
