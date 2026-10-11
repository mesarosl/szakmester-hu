/* Adds missing preparation pages; native working HU account forms stay owned by React. */
(() => {
  const script = document.currentScript, base = script && new URL("../",script.src);
  if (!base || window.CountryRegistrationIntegration) return;
  window.CountryRegistrationIntegration = true;
  let mounted, timer;
  function localizeGate(context) {
    const copy = window.CountryRegistrationGateCopy?.[context.locale];
    if (!copy) return;
    document.querySelectorAll("[data-registration-access-gate]").forEach(gate=>{
      if (gate.dataset.countryGateLocale === context.locale) return;
      const heading=gate.querySelector("h1,h2"), intro=gate.querySelector(":scope > p"),
        label=gate.querySelector("label"), submit=gate.querySelector("button[type=submit]"),
        back=gate.querySelector(".registration-access-back");
      for(const [node,key] of [[heading,"title"],[intro,"intro"],[label,"label"],[submit,"submit"],[back,"close"]]) if(node)node.textContent=copy[key];
      gate.dataset.countryGateLocale=context.locale;
      gate.lang=context.locale;
    });
  }
  function clear() {
    if (!mounted) return;
    if (document.title===mounted.title)document.title=mounted.previousTitle;
    window.CountryRegistrationPage.destroy(mounted.container);
    mounted.container.remove();
    mounted=null;
  }
  function refresh() {
    const context=window.CountryRegistrationContext.resolve(location,base);
    if (!context) {clear();return;}
    localizeGate(context);
    // Existing Hungarian account forms/services are not replaced.
    const nativeForms=[...document.querySelectorAll("main form")].some(form=>
      !form.closest("[data-registration-access-gate],[data-country-registration-page]"));
    if (context.family==="szakmester" && ((context.role && context.role!=="worker") || nativeForms
      || document.querySelector("szakmester-registration-form,[data-worker-account]"))) {clear();return;}
    const key=[context.market,context.locale,context.role].join(":");
    if (mounted && mounted.key===key && mounted.container.isConnected) return;
    clear();
    const main=document.querySelector("main,.mb-account-page,.mb-page,.page");
    const footer=document.querySelector("footer,.footer,.mb-footer,[data-network-shell-footer]");
    if (!main && !footer) return;
    const container=document.createElement("section");
    container.dataset.countryRegistrationContainer="";
    container.lang=context.locale;
    if(main)main.prepend(container); else footer.parentElement.insertBefore(container,footer);
    context.pageTitleExisting=!!(main?.querySelector("h1"));
    window.CountryRegistrationPage.mount(container,context);
    const own=container.querySelector("[data-country-registration-page]");
    if(own)own.lang=context.locale;
    const copy=window.CountryRegistrationCopy?.[context.locale];
    const title=copy?.[{master:"titleMaster",worker:"titleWorker",customer:"titleCustomer"}[context.role]]||copy?.heading;
    const previousTitle=document.title;
    if(title)document.title=title+" | "+context.brand;
    mounted={key,container,previousTitle,title:document.title};
  }
  const schedule=()=>{clearTimeout(timer);timer=setTimeout(refresh,120);};
  new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener("hashchange",()=>{clear();schedule();});
  window.addEventListener("popstate",()=>{clear();schedule();});
  refresh();
})();
