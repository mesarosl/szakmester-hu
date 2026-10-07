(function(){const __mirrorBase=new URL("../../",document.currentScript?.src||location.href).pathname.replace(/\/$/,"");function __mirrorPath(){const path=window.location.pathname;return __mirrorBase&&path.startsWith(__mirrorBase+"/")?path.slice(__mirrorBase.length):path;}
(() => {
  "use strict";
  const script = document.currentScript;
  const source = script?.src;
  if (!source) return;
  const originBase = new URL("../../", source);
  function mount() {
    const path = location.hash.replace(/^#/, "").split("?")[0] || __mirrorPath();
    if (!/^\/regisztracio\/mester\/?$/.test(path)) return;
    if (document.querySelector("szakmester-registration-form")) return;
    // Existing account/login/reset UI is preserved; add the complete new form above it.
    const main = document.querySelector("main");
    if (!main) return;
    let link = document.querySelector("link[data-master-onboarding-live]");
    if (!link) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = new URL("css/master-onboarding-349189013b6105c4.css", originBase).href;
      link.dataset.masterOnboardingLive = "true";
      document.head.append(link);
    }
    const form = document.createElement("szakmester-registration-form");
    form.setAttribute("base", originBase.pathname);
    form.setAttribute("css", new URL("css/master-onboarding-349189013b6105c4.css", originBase).href);
    form.setAttribute("data-live-registration", "true");
    main.prepend(form);
    if (!document.querySelector("script[data-master-onboarding-ui]")) {
      const ui = document.createElement("script");
      ui.src = new URL("js/master-onboarding-2e5ad35149119522.js", originBase).href;
      ui.dataset.masterOnboardingUi = "true";
      ui.onerror = () => { form.textContent = "Formularul nu poate fi încărcat. Reîmprospătează pagina."; };
      document.head.append(ui);
    }
  }
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; mount(); });
  };
  addEventListener("hashchange", schedule);
  addEventListener("popstate", schedule);
  new MutationObserver(schedule).observe(document.documentElement, {childList: true, subtree: true});
  schedule();
})();
})();