/* HU residential insurance copy; independent of the review-number registry. */
(function () {
  "use strict";
  const script = document.currentScript;
  const base = new URL("../", script.src);
  const host = location.hostname.replace(/^www\./, "");
  if (host !== "szakmester.hu" && base.pathname !== "/szakmester/") return;
  if (window.SzakmesterResidentialInsurance) {
    window.SzakmesterResidentialInsurance.refresh();
    return;
  }
  const title = "Lakossági és vállalkozói biztosítások";
  const introduction = "Lakossági és vállalkozói biztosítások magánszemélyeknek, családoknak, mestereknek és vállalkozásoknak. Tájékozódjon otthona, vagyontárgyai, gépjárműve, élete és egészsége biztosításáról, és kérjen ingyenes, személyre szabott ajánlatot!";
  let scheduled = false;
  function replaceCopy(element, text, splitHeading) {
    if (element.textContent.replace(/\s+/g, " ").trim() === text) return;
    const walker = document.createTreeWalker(element, 4);
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) if (node.nodeValue.trim()) nodes.push(node);
    if (!nodes.length) {
      element.appendChild(document.createTextNode(text));
      return;
    }
    nodes.forEach((textNode, index) => {
      textNode.nodeValue = splitHeading && nodes.length > 1
        ? (index === 0 ? "Lakossági és " : index === 1 ? "vállalkozói biztosítások" : "")
        : index === 0 ? text : "";
    });
  }
  function refresh() {
    scheduled = false;
    const path = (location.hash.startsWith("#/") ? location.hash.slice(1) : location.pathname).split("?")[0];
    if (![base.pathname, base.pathname.replace(/\/$/, ""), "/", ""].includes(path.replace(/\/$/, "") || "/")) return;
    const heading = document.getElementById("insurance-heading");
    const column = heading && heading.parentElement;
    if (!column) return;
    if (/Védett\s+szakember|Biztosítás\s+mindenkinek|Lakossági és vállalkozói biztosítások/i.test(heading.textContent)) {
      replaceCopy(heading, title, true);
    }
    const description = Array.from(column.children).find(element => element.tagName === "P");
    if (description && /Felelősségbiztosítás nélkül|Biztosítási lehetőségek mindenkinek/i.test(description.textContent)) {
      replaceCopy(description, introduction, false);
    }
    if (column.querySelector("[data-hu-insurance-residential]") || !description) return;
    const box = document.createElement("div");
    box.setAttribute("data-hu-insurance-residential", "");
    box.style.cssText = "margin:24px 0;max-width:32rem;border-left:2px solid #fbbf24;padding-left:20px;color:#bfdbfe;line-height:1.75";
    const subtitle = document.createElement("h3");
    subtitle.textContent = "Lakossági biztosítás magánszemélyeknek és családoknak is";
    subtitle.style.cssText = "margin:0 0 12px;font-size:20px;font-weight:700;color:white";
    const body = document.createElement("p");
    body.style.margin = "0 0 12px";
    body.textContent = "Nemcsak mesterek és vállalkozások kérhetnek ajánlatot. Magánszemélyek és családok számára is elérhető a tájékoztatás ház- és lakásbiztosításról, vagyontárgyak és gépjármű biztosításáról, valamint élet- és egészségbiztosításról.";
    const offer = document.createElement("p");
    offer.style.margin = "0";
    offer.textContent = "Tájékozódjon, és kérjen ingyenes ajánlatot az itt található űrlapon! Az ajánlatkérés minden érdeklődő számára elérhető.";
    box.append(subtitle, body, offer);
    description.after(box);
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(refresh, 80);
  }
  window.SzakmesterResidentialInsurance = { refresh };
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  window.addEventListener("hashchange", schedule);
  window.addEventListener("popstate", schedule);
  refresh();
})();
