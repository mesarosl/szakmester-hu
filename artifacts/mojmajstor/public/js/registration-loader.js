/* Small public-route bootstrap; never activates signup or changes auth state. */
(() => {
  const script = document.currentScript;
  if (!script?.src || window.CountryRegistrationLoader) return;
  const base = new URL("../", script.src), host = location.hostname.replace(/^www\./,"");
  const families = ["szakmester","fachmeister","mojmajstor","werkbijons","masterbun","dobrymistrz"];
  if (!["szakmester.hu","fachmeister.eu","mojmajstor.eu","werkbijons.eu","masterbun.ro","dobrymistrz.pl"].includes(host)
    && !families.some(key=>base.pathname.startsWith("/"+key+"/"))) return;
  window.CountryRegistrationLoader = true;
  let promise;
  const version = new URL(script.src).searchParams.get("v") || "registration-pages";
  // Load the small route registry on homepages too: native menu links must
  // navigate to preparation pages rather than opening the old code modal.
  const contextReady = window.CountryRegistrationContext ? Promise.resolve() : new Promise((resolve,reject)=>{
    const node=document.createElement("script");
    node.src=new URL("js/registration-context.js?v="+encodeURIComponent(version),base).href;
    node.dataset.countryRegistrationLoader="";
    node.onload=resolve;node.onerror=()=>reject(Error("Registration route registry unavailable"));
    document.head.append(node);
  });
  contextReady.catch(()=>console.error("Registration route registry could not be loaded."));
  function load() {
    const route = location.pathname + location.hash;
    if (!/regisztracio|registrierung|registratie|registracija|inregistrare|rejestracja/i.test(route)) return;
    if (promise) return;
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.dataset.countryRegistrationStyle = "";
    css.href = new URL("css/registration-page.css?v="+encodeURIComponent(version),base).href;
    document.head.append(css);
    promise = (async()=>{
      await contextReady;
      for (const file of ["registration-gate-copy.js","registration-copy.js","registration-page.js","registration-integration.js"]) {
        await new Promise((resolve,reject)=>{
          const node=document.createElement("script"); node.async=false;
          node.src=new URL("js/"+file+"?v="+encodeURIComponent(version),base).href;
          node.dataset.countryRegistrationLoader="";
          node.onload=resolve;node.onerror=()=>reject(Error("Registration page dependency unavailable"));
          document.head.append(node);
        });
      }
    })().catch(()=>{
      promise=null;css.remove();
      const message=document.createElement("p");message.setAttribute("role","alert");
      const locale=window.CountryRegistrationContext?.resolve(location,base)?.locale || document.documentElement.lang.split("-")[0];
      const errors={hu:"A regisztrációs oldal nem töltődött be. Frissítsd az oldalt.",de:"Die Registrierungsseite konnte nicht geladen werden. Bitte neu laden.",
        nl:"De registratiepagina kon niet worden geladen. Vernieuw de pagina.",ro:"Pagina de înregistrare nu s-a încărcat. Reîncărcați pagina.",
        pl:"Nie udało się wczytać strony rejestracji. Odśwież stronę.",hr:"Stranica za registraciju nije učitana. Osvježite stranicu.",
        sl:"Registracijska stran se ni naložila. Osvežite stran.",bs:"Stranica za registraciju nije učitana. Osvježite stranicu.",
        sr:"Stranica za registraciju nije učitana. Osvežite stranicu.","sr-Cyrl":"Страница за регистрацију није учитана. Освежите страницу.",
        mk:"Страницата за регистрација не се вчита. Освежете ја страницата."};
      message.textContent=errors[locale]||"Registration page could not be loaded. Please reload.";
      const main=document.querySelector("main");if(main)main.prepend(message);
      console.error("Registration page dependencies could not be loaded.");
    });
  }
  load(); window.addEventListener("hashchange",load);window.addEventListener("popstate",load);
})();
