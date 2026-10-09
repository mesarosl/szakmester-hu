(() => {
  "use strict";
  const script = document.currentScript;
  const baseFromScript = script?.dataset.baseUrl;
  const baseFromMeta = document.querySelector('meta[name="base-url"]')?.content;
  const configuredBase = (baseFromScript || baseFromMeta || (script?.src ? new URL("../", script.src).pathname : "/")).replace(/\/?$/, "/");
  const suitePath = (path) => `${configuredBase}${path}`;
  const cssPath = script?.dataset.cssUrl || suitePath("css/master-suite-integration.css?v=20261009");
  if (!document.querySelector('link[data-master-suite-style],link[href*="/css/master-suite-integration.css"]')) {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = cssPath;
    stylesheet.dataset.masterSuiteStyle = "true";
    document.head.append(stylesheet);
  }
  let scheduled = false;
  const desktopContainer = () => document.querySelector(".site-desktop-navigation ul") || document.querySelector(".site-desktop-navigation > div");
  const mobileContainer = () => document.querySelector(".site-mobile-navigation nav") || document.querySelector("nav.site-mobile-navigation");
  function navLink(label, href, mobile = false) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    link.className = mobile ? "master-suite-sos-link" : "master-suite-sos-link";
    link.dataset.masterSuite = "sos-link";
    if (mobile) link.addEventListener("click", () => {
      const toggle = document.querySelector(".site-mobile-navigation-toggle");
      if (toggle?.getAttribute("aria-expanded") === "true") toggle.click();
    });
    return link;
  }
  function appendNavigation() {
    const desktop = desktopContainer();
    if (desktop && !desktop.querySelector('[data-master-suite="sos-link"]')) {
      const item = desktop.tagName === "UL" ? document.createElement("li") : navLink("SOS 0–24", suitePath("sos-mentoszolgalat.php"));
      if (desktop.tagName === "UL") item.append(navLink("SOS 0–24", suitePath("sos-mentoszolgalat.php")));
      desktop.append(item);
    }
    const mobile = mobileContainer();
    if (mobile && !mobile.querySelector('[data-master-suite="sos-link"]')) {
      mobile.append(navLink("SOS 0–24", suitePath("sos-mentoszolgalat.php"), true));
    }
  }
  function appendFooter() {
    const footer = document.querySelector("footer");
    if (!footer || footer.querySelector('[data-master-suite="footer-explainer"]')) return;
    const copyright = [...footer.querySelectorAll("p")].find((node) => node.textContent.trim().startsWith("©"));
    const insertionPoint = copyright?.closest(".border-t") || copyright?.parentElement;
    if (!insertionPoint) return;
    const block = document.createElement("section");
    block.className = "master-suite-footer-explainer";
    block.dataset.masterSuite = "footer-explainer";
    block.setAttribute("aria-label", "Szakmester SOS és Maximalista szolgáltatások");
    block.innerHTML = `<section><h2>Mit jelent az SOS 0–24?</h2><p>Segítségkérést bármikor be lehet küldeni. A 60 km-es körzeti értesítés jelenleg a rendszer belső mester inboxába érkezik; a készenlét önkéntes, véges, legfeljebb 12 órára vállalható, és nem garantál választ vagy kiszállást. Viber- vagy WhatsApp-megosztásnál a felhasználó választja ki a címzettet. Automatikus telefonhívás, SMS vagy közösségi üzenetküldés nincs.</p></section><section><h2>Maximalista · brigádok · gépbérlet</h2><p>A Maximalista csomaghoz tartozik a hozzájárulással működő mesterbrigádok kezelése, valamint az eladó és bérbeadó gép- és eszközhirdetések feladása. A bérleti árak napi díjak, a platform nem számít fel közvetítői jutalékot. Az egyeztetés és a fizetés külön, közvetlenül a hirdetővel megállapodva történik; online fizetés nincs.</p></section>`;
    const marketLink = document.createElement("a");
    marketLink.href = suitePath("premium-shop/index.php?type=rental");
    marketLink.textContent = "Bérelhető gépek megnyitása";
    marketLink.className = "master-suite-footer-links";
    block.lastElementChild.append(marketLink);
    insertionPoint.before(block);
    const footerNav = [...footer.querySelectorAll("h3")].find((heading) => heading.textContent.trim() === "Navigáció")?.nextElementSibling;
    if (footerNav && !footerNav.querySelector('[data-master-suite="dashboard-link"]')) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = suitePath("master/dashboard.php");
      link.textContent = "Mesteri felület";
      link.dataset.masterSuite = "dashboard-link";
      link.className = "master-suite-footer-links";
      item.append(link);
      footerNav.append(item);
    }
  }
  function inject() {
    scheduled = false;
    appendNavigation();
    appendFooter();
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(inject);
  }
  inject();
  const observer = new MutationObserver(() => {
    const desktopMissing = desktopContainer() && !desktopContainer().querySelector('[data-master-suite="sos-link"]');
    const mobileMissing = mobileContainer() && !mobileContainer().querySelector('[data-master-suite="sos-link"]');
    const footerMissing = document.querySelector("footer") && !document.querySelector('[data-master-suite="footer-explainer"]');
    if (desktopMissing || mobileMissing || footerMissing) schedule();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
