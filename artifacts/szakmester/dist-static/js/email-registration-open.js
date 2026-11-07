/* Owner-approved email signup. Original menus and non-registration routes stay intact. */
(() => {
  const hosts={"szakmester.hu":"hu","masterbun.ro":"ro","dobrymistrz.pl":"pl","werkbijons.eu":"nl","fachmeister.eu":"at","mojmajstor.eu":"hr"};
  const actualHost=location.hostname.replace(/^www\./,"");
  const artifactHosts={szakmester:"szakmester.hu",masterbun:"masterbun.ro",dobrymistrz:"dobrymistrz.pl",werkbijons:"werkbijons.eu",fachmeister:"fachmeister.eu",mojmajstor:"mojmajstor.eu"};
  const artifact=location.pathname.split("/")[1];
  const preview=!hosts[actualHost]&&/\.replit\.dev$/i.test(location.hostname)&&!!artifactHosts[artifact];
  const host=hosts[actualHost]?actualHost:preview?artifactHosts[artifact]:actualHost;
  if(!hosts[host]||window.EmailRegistrationOpen)return;
  window.EmailRegistrationOpen=true;
  const marketPrefixes={at:"/at",de:"/de",hr:"/hrvatska",si:"/slovenija",rs:"/srbija",ba:"/bosna",me:"/crna-gora",mk:"/makedonija"};
  const slugs={
    master:["master","mester","handwerker","meserias","fachowiec","vakman","majstor"],
    worker:["worker","munkas","munkakereso","munkavallalo","arbeiter","arbeitssuchender","arbeitssuchende","arbeitnehmer","bewerber","lucrator","candidat","angajat","pracownik","kandydat","werkzoekende","werknemer","radnik","trazitelj-posla","trazilac-posla","iskalec","delavec","радник","барач","барател-на-работа"],
    megrendelo:["megrendelo","auftraggeber","arbeitgeber","client","angajator","zlecajacy","zleceniodawca","pracodawca","opdrachtgever","klant","narudzba","narucilac","narucitelj","poslodavac","narocnik","наручилац","нарачател"],
    advertiser:["advertiser","reklamozo","werbekunde","publicitate","reklamodawca","adverteerder","oglasivac"]
  };
  function target(value){
    const url=new URL(value,location.href);
    if(url.hostname.replace(/^www\./,"")!==host&&!(preview&&url.origin===location.origin))return null;
    // Keep the original detailed master/profile/package workflow reachable.
    // This does not bypass that workflow's existing server permissions.
    if(url.searchParams.get("view")==="details"
      ||new URLSearchParams(url.hash.split("?")[1]||"").get("view")==="details")return null;
    const pathname=preview?url.pathname.replace(new RegExp("^/"+artifact+"(?=/|$)"),""):url.pathname;
    if(pathname==="/registration.php")return new URL("/registration.php"+url.search,"https://www."+host).href;
    const route=(url.hash.startsWith("#/")?url.hash.slice(1):pathname).split("?")[0].replace(/\/+$/,"");
    if(host==="szakmester.hu"&&/^\/(?:belépés|belep%C3%A9s|belepes)$/i.test(route)) {
      return new URL("/registration.php?country=hu&role=master&mode=login","https://www."+host).href;
    }
    if(!/(?:^|\/)(?:regisztracio|registrierung|inregistrare|rejestracja|registratie|registracija|регистрација|регистрация)(?:\/|$)/i.test(route))return null;
    let country=hosts[host];
    for(const [key,prefix] of Object.entries(marketPrefixes))if(route===prefix||route.startsWith(prefix+"/"))country=key;
    const tail=route.split("/").filter(Boolean).pop();
    const role=Object.keys(slugs).find(key=>slugs[key].includes(tail))||"master";
    const out=new URL("/registration.php","https://www."+host);
    out.searchParams.set("country",country);out.searchParams.set("role",role);
    const script=url.searchParams.get("script")||new URLSearchParams(url.hash.split("?")[1]||"").get("script");
    if(script==="cyr")out.searchParams.set("script","cyr");
    return out.href;
  }
  const registrationWord=/(?:regisztr|registr|rejestr|inreg|регистраци)/i;
  function registrationGroup(link){
    for(let node=link.parentElement,depth=0;node&&depth<5;node=node.parentElement,depth++){
      if(node.matches("header,footer,main,body"))break;
      const trigger=node.querySelector(":scope > button,:scope > summary,:scope > h3,:scope > h4,:scope > [role=button]");
      if(trigger&&registrationWord.test(trigger.textContent))return trigger;
    }
    return null;
  }
  function linkTarget(link){
    const direct=target(link.href),group=registrationGroup(link);
    if(!group)return direct;
    const url=new URL(link.href,location.href);
    if(url.searchParams.get("view")==="details"
      ||new URLSearchParams(url.hash.split("?")[1]||"").get("view")==="details")return null;
    if(url.hostname.replace(/^www\./,"")!==host&&!(preview&&url.origin===location.origin))return null;
    const pathname=preview?url.pathname.replace(new RegExp("^/"+artifact+"(?=/|$)"),""):url.pathname;
    const route=url.hash.startsWith("#/")?url.hash.slice(1):pathname;
    let country=hosts[host];
    for(const[key,prefix]of Object.entries(marketPrefixes))if(route===prefix||route.startsWith(prefix+"/"))country=key;
    const label=link.textContent.toLowerCase();
    const role=/arbeitssuch|suche.*arbeit|munkakeres|werkzoek|zoek.*werk|pracownik|szukam.*prac|lucrator|caut.*(?:munc|lucr)|radni|delav|tr[aă][žz].*pos|i[sš][cč]em.*delo|iskal|тражим.*пос|барам.*работа|барател/.test(label)?"worker"
      :/auftrag|opdracht|megrendel|zlec|client|naruc|naruč|naroc|naroč|poslod|tr[aă][žz].*majst|i[sš][cč]em.*mojstr|zoek.*vakman|szukam.*fach|caut.*meser|тражим.*мајст|барам.*мајст|послода|работода/.test(label)?"megrendelo"
      :/werbekund|adverteerd|rekl[aá]mo|ogla[sš]iv|огласува|оглаш/.test(label)?"advertiser":direct?new URL(direct).searchParams.get("role")||"master"
        :/arbeitssuch|arbeitssuche/.test(route)?"worker":/auftrag/.test(route)?"megrendelo":"master";
    if(direct){
      const out=new URL(direct);out.searchParams.set("role",role);return out.href;
    }
    const out=new URL("/registration.php","https://www."+host);
    out.searchParams.set("country",country);out.searchParams.set("role",role);
    const script=url.searchParams.get("script")||new URLSearchParams(url.hash.split("?")[1]||"").get("script");
    if(script==="cyr")out.searchParams.set("script","cyr");
    return out.href;
  }
  document.addEventListener("click",event=>{
    const link=event.target.closest?.("a[href]");
    if(!link){
      const control=event.target.closest?.("button,[role=button]");
      if(!control||control.hasAttribute("aria-expanded")||control.hasAttribute("aria-controls")
        ||control.closest("nav[aria-label*=admin],[data-admin-panel],[data-email-registration]"))return;
      const label=control.textContent.trim();
      const registrationMode=control.getAttribute("data-auth-mode")==="register"
        ||(control.getAttribute("data-action")==="auth-mode"&&control.getAttribute("data-mode")==="register");
      if(!registrationMode&&!/(?:regisztr|registr|rejestr|inreg|регистраци)/i.test(label))return;
      const url=new URL("/registration.php","https://www."+host);
      let country=hosts[host];
       const route=(location.hash.startsWith("#/")?location.hash.slice(1):preview?location.pathname.replace(new RegExp("^/"+artifact+"(?=/|$)"),""):location.pathname).split("?")[0].replace(/\/+$/,"");
       for(const[key,prefix]of Object.entries(marketPrefixes))if(route===prefix||route.startsWith(prefix+"/"))country=key;
      url.searchParams.set("country",country);
       const script=new URLSearchParams(location.search||"").get("script")||new URLSearchParams(location.hash.split("?")[1]||"").get("script");
       if(script==="cyr")url.searchParams.set("script","cyr");
      event.preventDefault();event.stopImmediatePropagation();
      if(preview)window.open(url.href,"_blank","noopener");else location.assign(url.href);return;
    }
    if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||link.target==="_blank")return;
    const next=linkTarget(link);
    if(next){event.preventDefault();event.stopImmediatePropagation();if(preview)window.open(next,"_blank","noopener");else location.assign(next);}
  },true);
  const current=target(location.href);if(current&&!preview)location.replace(current);
  function openingCaption(trigger){
    const basic={"szakmester.hu":"E-mailes regisztráció","masterbun.ro":"Înregistrare prin e-mail","dobrymistrz.pl":"Rejestracja przez e-mail","werkbijons.eu":"Registratie via e-mail","fachmeister.eu":"Registrierung per E-Mail"};
    if(basic[host])return basic[host];
    if(/[А-Яа-яЃѓЌќЈј]/u.test(trigger.textContent))return document.documentElement.lang.startsWith("mk")?"Регистрација преку е-пошта":"Регистрација путем е-поште";
    return document.documentElement.lang.startsWith("sl")?"Registracija po e-pošti":"Registracija putem e-pošte";
  }
  function cleanRegistrationGroup(trigger){
    const caption=openingCaption(trigger),scope=trigger.parentElement;
    const paused=/szünet|paus|pauz|suspend|wstrzym|curând|binnenkort|čekanju|cekanju|чекању|пауз|nije dostupna|није доступна/i;
    const walker=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const text=walker.currentNode;
      if(!paused.test(text.nodeValue))continue;
      text.nodeValue=text.nodeValue
        .replace(/registracija trenutno nije dostupna|регистрација тренутно није доступна|Derzeit pausiert\s*[·–—-]?\s*Informationen/giu,caption)
        .replace(/\s*\([^)]*(?:szünet|paus|pauz|suspend|wstrzym|curând|binnenkort|čekanju|cekanju|чекању|пауз)[^)]*\)/giu,"")
        .replace(/(?:Derzeit\s+)?(?:pausiert|pauzirano|паузирано|gepauzeerd|szünetel|suspendată|wstrzymana|paused)/giu,"")
        .replace(/^[\s·–—-]+|[\s·–—-]+$/g,"");
    }
    for(const element of scope.querySelectorAll("[aria-label],[title]"))for(const attribute of["aria-label","title"]){
      const value=element.getAttribute(attribute);if(value&&paused.test(value))element.setAttribute(attribute,caption);
    }
  }
  function addAdvertiserLink(root){
    const scope=root&&typeof root.querySelectorAll==="function"?root:document;
    const candidates=[...scope.querySelectorAll("a[href]")];
    if(scope.matches?.("a[href]"))candidates.unshift(scope);
    const links=candidates.filter(a=>linkTarget(a));
    for(const link of links){
      const trigger=registrationGroup(link);
      if(trigger)cleanRegistrationGroup(trigger);
      const destination=linkTarget(link);
      if(link.href!==destination)link.href=destination;
      if(preview){link.target="_blank";link.rel="noopener";}
    }
    // A fourth role is available on the account page without replacing site navigation.
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",addAdvertiserLink);else addAdvertiserLink();
  const observe=()=>{
    const observer=new MutationObserver((changes)=>{
      const roots=new Set();
      for(const change of changes)for(const node of change.addedNodes){
        if(node.nodeType===1)roots.add(node);
        else {const link=change.target.closest?.("a[href]");if(link)roots.add(link);}
      }
      for(const root of roots)addAdvertiserLink(root);
    });
    observer.observe(document.body,{childList:true,subtree:true});
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",observe);else observe();
})();
