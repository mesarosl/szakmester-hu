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
      const item = desktop.tagName === "UL" ? document.createElement("li") : navLink("SOS 0–24", suitePath("sos-notdienst.php"));
      if (desktop.tagName === "UL") item.append(navLink("SOS 0–24", suitePath("sos-notdienst.php")));
      desktop.append(item);
    }
    const mobile = mobileContainer();
    if (mobile && !mobile.querySelector('[data-master-suite="sos-link"]')) {
      mobile.append(navLink("SOS 0–24", suitePath("sos-notdienst.php"), true));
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
    block.setAttribute("aria-label", "Fachhandwerker-SOS und Maximalista-Dienste");
    block.innerHTML = "<section><h2>Was bedeutet SOS 0–24?</h2><p>Sie können jederzeit um Hilfe bitten. Die Benachrichtigung im Umkreis von 60 km geht derzeit in den internen Meister-Posteingang des Systems; die Bereitschaft ist freiwillig, zeitlich begrenzt, kann höchstens 12 Stunden betragen und garantiert keine Antwort oder Ausfahrt. Beim Teilen via Viber oder WhatsApp wählt der Benutzer den Empfänger. Es gibt keinen automatischen Anruf, keine SMS oder soziale Nachrichtensendung.</p></section><section><h2>Maximalista · Brigaden · Maschinenvermietung</h2><p>Das Maximalista-Paket umfasst die Verwaltung beitragsbasierter Meisterbrigaden sowie das Schalten von Verkaufs- und Mietanzeigen für Maschinen und Geräte. Die Mietpreise sind Tagespreise, die Plattform erhebt keine Vermittlungsprovision. Abstimmung und Zahlung erfolgen separat und direkt mit dem Inserenten; es gibt keine Online-Zahlung.</p></section>";
    const marketLink = document.createElement("a");
    marketLink.href = suitePath("premium-shop/index.php?type=rental");
    marketLink.textContent = "Mietbare Maschinen öffnen";
    marketLink.className = "master-suite-footer-links";
    block.lastElementChild.append(marketLink);
    insertionPoint.before(block);
    const footerNav = [...footer.querySelectorAll("h3")].find((heading) => heading.textContent.trim() === "Navigation")?.nextElementSibling;
    if (footerNav && !footerNav.querySelector('[data-master-suite="dashboard-link"]')) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = suitePath("master/dashboard.php");
      link.textContent = "Bereich für Meister";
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
