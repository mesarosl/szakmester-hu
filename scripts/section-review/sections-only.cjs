"use strict";
// A numbering-only patch: retain historical attributes used by layout helpers.
function patch(source) {
  if (source.includes("HU_SECTIONS_ONLY_NUMBERING")) return source;
  const anchor = "  function collect(){";
  if (!source.includes(anchor)) throw Error("Unrecognized numbering collector");
  source = source.replace(anchor, `  // HU_SECTIONS_ONLY_NUMBERING: other countries keep their existing references.
  function sectionsOnly(){
    return host==="szakmester.hu"||base.pathname==="/szakmester/";
  }
  function sectionRows(){
    if(route()==="/")document.querySelectorAll("[data-home-workflow]").forEach(function(el){
      el.setAttribute("data-review-layout-shell","home-workflow");
      el.removeAttribute("data-review-section");
    });
    var selector="header,nav,footer,section,aside,[role=banner],[role=contentinfo],[role=alert],[data-hu-map-activity],.hero,.direction-hero,.worker-promo,.worker-live,.job-live,.master-search,.site-desktop-navigation,[data-proba-test-ads]";
    var list=Array.from(document.querySelectorAll(selector)).filter(function(el){
      if(!visible(el)||el.closest("dialog,article,form,fieldset"))return false;
      var parent=el.parentElement&&el.parentElement.closest(selector);
      if(parent&&visible(parent))return false;
      var r=el.getBoundingClientRect();return r.width>=100&&r.height>=18;
    });
    return list.map(function(el,index){
      return {el:el,key:"section-only:"+index,tag:el.tagName.toLowerCase(),identity:el.id||"",
        title:(el.querySelector("h1,h2,h3")?.textContent||el.getAttribute("aria-label")||el.tagName.toLowerCase()).replace(/\\s+/g," ").trim().slice(0,120)};
    }).sort(function(a,b){
      if(a.tag==="footer"&&b.tag!=="footer")return 1;
      if(b.tag==="footer"&&a.tag!=="footer")return -1;
      return a.el.compareDocumentPosition(b.el)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1;
    });
  }
  function collect(){
    if(sectionsOnly())return sectionRows();`);
  const scan = "    var next=Math.max(0,...Object.values(saved.blocks).map(function(v){return v.number;}))+1;";
  if (!source.includes(scan)) throw Error("Unrecognized numbering assignment");
  source = source.replace(scan, `    if(sectionsOnly()){
      saved={page:prefix,blocks:{}};
      rows.forEach(function(row,index){
        row.id=prefix+"."+(index+1);
        row.el.setAttribute("data-review-visible-section",row.id);
        saved.blocks[row.key]={number:index+1,title:row.title,tag:row.tag,identity:row.identity};
      });
      registry[key]=saved;entries=rows;current=path;remember();draw();return;
    }
` + scan);
  return source;
}
module.exports = { patch };
