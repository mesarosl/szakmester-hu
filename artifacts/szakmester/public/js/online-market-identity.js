(() => {
  "use strict";
  const script = document.currentScript;
  const names = { hu:"Online piac és bérlés", pl:"Rynek online i wynajem", ro:"Piață online și închirieri", de:"Online-Marktplatz und Vermietung", nl:"Online marktplaats en verhuur", sr:"Online pijaca i iznajmljivanje", hr:"Online tržište i najam", sl:"Spletna tržnica in najem", mk:"Онлајн пазар и изнајмување", it:"Mercato online e noleggio" };
  const aliases = new Set(["Webshop","Prémium shop","Premium shop","Shop","Sklep","Magazin","Trgovina","Prodavnica","Продавница","Магазин","Winkel","Negozio"]);
  let scheduled = false;
  function update() {
    scheduled = false;
    const code = document.documentElement.lang.split("-")[0] || script?.dataset.marketLanguage || "hu";
    const name = names[code] || names[script?.dataset.marketLanguage] || names.hu;
    document.querySelectorAll("a[href],h1,h2,h3,[data-market-name],.direction-hero__column-label span").forEach(node => {
      // The HU homepage slider has owner-approved copy; leave other menus intact.
      if (code === "hu" && node.closest(".hu-home-slider-copy")) return;
      for (const child of node.childNodes) {
        if (child.nodeType === Node.TEXT_NODE && aliases.has(child.textContent.trim())) {
          const localized = code === "sr" && /[А-Яа-яЉЊЋЂЏљњћђџ]/u.test(child.textContent) ? "Онлајн пијаца и изнајмљивање" : name;
          child.textContent = child.textContent.replace(child.textContent.trim(), localized);
        }
      }
    });
    if (/^(Webshop|Prémium shop|Shop|Sklep|Magazin|Trgovina|Prodavnica|Winkel)(\s|$)/u.test(document.title)) document.title = document.title.replace(/^(Webshop|Prémium shop|Shop|Sklep|Magazin|Trgovina|Prodavnica|Winkel)/u, name);
    const route = location.pathname + location.hash;
    if (/(?:webshop|magazin|sklep|trgovina|prodavnica|premium-shop)(?:\/|$|[?#])/u.test(route) && !route.includes("catalogue-reference") && !document.getElementById("approved-market-reference-link")) {
      const main = document.querySelector("main");
      if (main) {
        const box = document.createElement("section"); box.id = "approved-market-reference-link";
        Object.assign(box.style,{padding:"20px",margin:"20px",border:"1px solid #94a3b8",borderRadius:"0",background:"#fff",color:"#17254b"});
        const label = {hu:"Jóváhagyott kategóriák: 425 + 210 — referencialista, nem működő termékkatalógus",pl:"Zatwierdzone kategorie: 425 + 210 — lista referencyjna, nie aktywny katalog produktów",ro:"Categorii aprobate: 425 + 210 — listă de referință, nu catalog activ de produse",de:"Genehmigte Kategorien: 425 + 210 — Referenzliste, kein aktiver Produktkatalog",nl:"Goedgekeurde categorieën: 425 + 210 — referentielijst, geen actieve productcatalogus",sr:"Odobrene kategorije: 425 + 210 — referentna lista, ne aktivan katalog proizvoda"};
        const link = document.createElement("a");
        const base = script?.src ? new URL("../", script.src) : new URL("/", location.href);
        const url = new URL("premium-shop/catalogue-reference.php",base); url.searchParams.set("lang",code);
        link.href = url.href; link.textContent = label[code] || label[script?.dataset.marketLanguage] || label.hu;
        box.append(link); main.append(box);
      }
    }
  }
  function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }
  new MutationObserver(schedule).observe(document.documentElement, { childList:true, subtree:true, characterData:true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", schedule);
  else schedule();
})();
