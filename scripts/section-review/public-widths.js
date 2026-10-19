/* Owner-approved HU public page widths. No content, order, IDs or controls change. */
(function(){
  "use strict";
  var version="hu-public-responsive-widths-20261019-3";
  if(window.HuPublicFluidWidths&&window.HuPublicFluidWidths.version===version)return;
  var script=document.currentScript;
  var base=script&&script.src?new URL("../",script.src).pathname:"";
  var hu=location.hostname.replace(/^www\./,"")==="szakmester.hu"||base==="/szakmester/";
  if(!hu)return;
  document.querySelectorAll("style[data-hu-public-width-style]").forEach(function(node){node.remove();});
  var style=document.createElement("style");
  style.setAttribute("data-hu-public-width-style","");
  var scope="html[data-hu-fluid-public] ";
  var containers=[
    ".container",
    ".mx-auto[class*='max-w-']",
    "main.prose","article.prose","section.prose",
    ".banner-region__list",
    "section[data-network-footer-section]>div[data-network-footer-inner]",
    "section[data-network-footer-section] div[data-network-footer-grid]"
  ];
  var shells=[
    ".editorial-shell",".community-suggestions-mount",".community-suggestions",".hu-service-guide",
    ".information-guide",".context-routes",".proba-test-ads",
    ".tyre-guide",".daily-tips",".country-home-notes-section",".master-suite-footer-explainer",".mb2b-wrap",
    ".hu-map-activity",".sos-shell",".sm-wrap",".sm-topbar-inner",
    ".master-search__hero-inner",".master-search__body",
    ".job-search__hero-inner",".job-search__body",".job-search__shell",".job-search__container",
    ".worker-search__hero-inner",".worker-search__body",".worker-search__shell",".worker-search__container",".jst-wrap",
    ".worker-promo__inner",".worker-live__inner",".job-live__inner"
  ];
  var innerContent=[
    ".information-guide__free",".community-suggestions__header",
    ".community-suggestions__header>p",".information-guide__copy>p",
    ".direction-hero__story p",".master-search__intro",".jst-quiz-hero-copy",".sos-hero-copy"
  ];
  // Keep dialogs, account/editor layouts, embedded adverts and inner form fields
  // at their existing usable widths; only public section/layout shells expand.
  var exclude=':not(:where(dialog *,[role="dialog"] *,form *,article *,#networkAdEditor *,[data-hu-home-masters-strip]))';
  function selectors(list){return list.map(function(s){return scope+s+exclude;}).join(",");}
  // Tailwind's important utilities are layered. Unlayered !important rules lose
  // to them; use the existing first layer for this explicitly approved override.
  style.textContent="@layer theme{"+
    selectors(containers)+"{width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    selectors(shells)+"{width:calc(100% - 32px)!important;max-width:none!important;min-width:0;box-sizing:border-box;margin-inline:auto!important}"+
    selectors(innerContent)+"{width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    // This is absolutely positioned: auto width must keep BOTH responsive insets.
    scope+".direction-hero__story,"+scope+".category-scenes__feature-copy{width:auto!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    scope+".worker-search__field.worker-search__keyword{width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    scope+".sza-trial__body{max-width:none!important;min-width:0;box-sizing:border-box}"+
    scope+".banner-region:not(.banner-region--floating){width:100%!important;max-width:none!important;padding-inline:16px!important;box-sizing:border-box}"+
    scope+".banner-region:not(.banner-region--floating)>.banner-region__list>.banner-card{width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    scope+".managed-banner-slot>.managed-banner--editorial{width:100%!important;max-width:none!important;min-width:0;box-sizing:border-box}"+
    scope+".community-suggestions-mount>.community-suggestions{width:100%!important}"+
    scope+".sos-app{padding-inline:0!important}"+
    "}";
  document.head.appendChild(style);
  function apply(){
    var path=(location.hash.startsWith("#/")?location.hash.slice(1):location.pathname).split("?")[0];
    var enabled=/(?:^|\/)regisztracio(?:\/|$)/i.test(path)||!/(?:^|\/)(?:admin|master|dashboard|fiokom|mesterfiok|mester-fiok)(?:\/|$)/i.test(path);
    if(enabled)document.documentElement.setAttribute("data-hu-fluid-public","");
    else document.documentElement.removeAttribute("data-hu-fluid-public");
    return enabled;
  }
  window.HuPublicFluidWidths={apply:apply,version:version};
  apply();addEventListener("hashchange",apply);addEventListener("popstate",apply);
})();
