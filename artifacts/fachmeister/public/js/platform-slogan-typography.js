/* Public slogan lettering only. Words, logos, navigation and account state stay intact. */
(function () {
  "use strict";
  if (window.__sloganReferenceTypeface) return;
  window.__sloganReferenceTypeface = true;
  const root = new URL("../", document.currentScript.src);
  const style = document.createElement("style");
  style.dataset.sloganReferenceTypeface = "";
  style.textContent = '@font-face{font-family:"Szakmester Slogan Reference";font-style:normal;font-weight:700;font-display:swap;src:url("'
    + new URL("fonts/DancingScript-Bold.ttf", root).href
    + '") format("truetype")} [data-platform-slogan-font]{font-family:"Szakmester Slogan Reference",cursive!important;font-weight:700!important;font-style:normal!important;font-size:20px!important;line-height:28px!important;letter-spacing:normal!important;font-synthesis:none!important}';
  document.head.append(style);
  const tokens = [
    "Dolgozzunk össze!", "Dolgozzunk együtt!", "Da radimo zajedno",
    "Radimo zajedno!", "Arbeiten wir zusammen!", "Laten we samenwerken.",
    "Laten we samenwerken!", "Să lucrăm împreună!", "Pracujmy razem!",
    "Lavoriamo insieme!", "Birlikte çalışalım!", "¡Trabajemos juntos!",
    "Da, radimo zajedno!", "Da, radimo skupa!", "Hai să lucrăm împreună!",
    "Pracujme razem!", "Pracujmę razem!", "Beraber çalışalım!", "Packen wir's gemeinsam an!"
  ].map(value => value.normalize("NFC").toLowerCase());
  const selectors = '[data-logo-slogan],[data-platform-slogan],header .header-slogan,header .mobile-slogan,header .country-slogan,header .mb-slogan,header .slogan,header [style*="Dancing Script"],[data-finder-slogan]';
  function mark(node) {
    if ((node.matches('header .slogan,header .mb-slogan,.header-slogan,.mobile-slogan,.country-slogan,[data-finder-slogan]')
        || /Dancing Script/.test(node.getAttribute("style") || ""))
        && !node.hasAttribute("data-logo-slogan")) node.setAttribute("data-logo-slogan", "");
    if (!node.hasAttribute("data-platform-slogan-font")) node.setAttribute("data-platform-slogan-font", "");
  }
  function update() {
    if (!document.body) return;
    document.querySelectorAll(selectors).forEach(mark);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode, parent = node.parentElement;
      if (!parent || parent.closest("script,style,svg,input,textarea,[contenteditable]")) continue;
      if (tokens.includes(node.nodeValue.normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase())) mark(parent);
    }
  }
  let timer;
  function schedule() { clearTimeout(timer); timer = setTimeout(update, 70); }
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  window.addEventListener("hashchange", schedule);
  window.addEventListener("popstate", schedule);
  update();
})();
