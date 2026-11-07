/* HU-only approved pricing and an owned-node bridge for the legacy package layout. */
(function () {
  "use strict";
  if (window.__huApprovedPackagePrices) return;
  var script = document.currentScript;
  var base = new URL("../", script.src);
  if (location.hostname.replace(/^www\./, "") !== "szakmester.hu" && base.pathname !== "/szakmester/") return;
  window.__huApprovedPackagePrices = true;
  var plans = null, scheduled = false, pending = false;
  var style = document.createElement("style");
    style.textContent = '[data-hu-approved-price]{margin:1rem 0;min-width:0}[data-hu-approved-price] .hu-package-price{font-size:clamp(1.5rem,2.1vw,2.3rem);font-weight:900;line-height:1.2;letter-spacing:-.04em;color:#102047;margin:0 0 .65rem}[data-hu-approved-price] .hu-package-gift{padding:.7rem;border-left:3px solid #f97316;background:#fff0df;color:#8a370e;font-size:.82rem;font-weight:700;line-height:1.5;margin:0}[data-hu-approved-price] .hu-package-note{font-size:.77rem;color:#536171;line-height:1.5;margin:.6rem 0 0}[data-package-panel] [data-hu-approved-price] .hu-package-price{font-size:1.8rem}[data-hu-package-price-error]{color:#943a22;font-size:.85rem}';
  document.head.appendChild(style);
   function titleOf(card) {
     return card && card.querySelector("[data-package-name],h3,h4,.font-black.text-xl,.mb-6 > span.uppercase");
   }
   function planName(value) {
     return String(value || "").trim().toLocaleLowerCase("hu");
   }
   function collectPlanCards(root) {
     var found = [];
     var seen = new Set();
     Array.from(root.querySelectorAll("article,[data-package-card],.grid > *")).forEach(function(candidate) {
       var title = titleOf(candidate);
       if (!title) return;
       var card = title.closest("[data-package-card]") || title.closest("article") || title.closest(".grid > *");
       if (!card || seen.has(card)) return;
       var name = planName(title.textContent);
       if (plans.some(function(plan) { return planName(plan.name) === name; })) {
         seen.add(card);
         found.push({card:card, title:title, name:name});
       }
     });
     return found;
   }
   function matchingRoots() {
     var roots = [];
     document.querySelectorAll("section[aria-label='Szakmester csomagok'],section").forEach(function(root) {
       if (root.closest("[data-package-panel]")) return;
       if (collectPlanCards(root).length < 3) return;
       roots.push(root);
     });
     return roots;
   }
   function createTrialCard() {
     var card = document.createElement("article");
     card.className = "border-2 p-7";
     card.setAttribute("data-package-hu-trial", "");
     card.setAttribute("data-testid", "card-package-profi-trial-information");
     var heading = document.createElement("h3");
     heading.className = "text-2xl font-black";
     heading.textContent = "Hat hónap Profi ajándék";
     var mark = document.createElement("span");
     mark.className = "hu-trial-mark";
     mark.textContent = "Próbálja ki, aztán döntsön";
     var description = document.createElement("p");
     description.className = "mt-3 leading-relaxed";
     description.textContent = "Az első 600 magyarországi mesternek a jóváhagyás és aktiválás után 6 hónapig ajándék a Profi csomag.";
     var points = document.createElement("div");
      card.setAttribute("data-hu-bridge-owned-trial", "");
     points.className = "hu-trial-points";
     var decision = document.createElement("p");
     decision.textContent = "A próba után Ön választhat: Minimalista, Profi vagy Maximalista csomagot.";
     var noRenewal = document.createElement("p");
     noRenewal.textContent = "Nincs automatikus fizetős megújulás.";
     points.append(decision, noRenewal);
     card.append(heading, mark, description, points);
     return card;
   }
   function addEntitlement(card, slug) {
     if (card.querySelector(".hu-plan-entitlement,[data-hu-plan-entitlement]")) return;
     var note = document.createElement("p");
     note.className = "hu-plan-entitlement";
     note.setAttribute("data-package-information", "");
     note.setAttribute("data-hu-plan-entitlement", slug);
     var label = document.createElement("strong");
     label.textContent = "Külön jogosultság · Szakember hirdetések";
     note.appendChild(label);
     note.appendChild(document.createTextNode(slug === "profi"
       ? "Legfeljebb 3 aktív mesterhirdetés egyszerre."
       : "Legfeljebb 15 aktív mesterhirdetés egyszerre."));
     card.appendChild(note);
   }
   function prepareHungarianLayout() {
     var cards = [];
     matchingRoots().forEach(function(root) {
       var planCards = collectPlanCards(root);
       var grid = planCards[0].card.closest("[data-package-grid]") || planCards[0].card.closest(".grid");
       if (!grid || !planCards.every(function(item) { return grid.contains(item.card); })) {
         grid = planCards[0].card.parentElement;
       }
       if (!grid || !planCards.every(function(item) { return grid.contains(item.card); })) return;
       root.setAttribute("data-package-section", "");
       grid.setAttribute("data-package-grid", "");
        root.querySelectorAll("section[aria-labelledby='lucky-heading']").forEach(function(lucky) {
         lucky.setAttribute("data-hu-lucky-secondary", "");
          lucky.setAttribute("aria-hidden", "true");
          lucky.hidden = true;
       });
       root.querySelectorAll("h3,h4,[data-package-name]").forEach(function(title) {
         if (!/szerencs[eé]s/i.test(title.textContent || "")) return;
         var luckyCard = title.closest("[data-package-card]") || title.closest("article");
          if (luckyCard) {
            luckyCard.setAttribute("data-hu-lucky-secondary", "");
            luckyCard.setAttribute("aria-hidden", "true");
            luckyCard.hidden = true;
          }
       });
       if (!root.querySelector("[data-package-hu-trial]")) grid.appendChild(createTrialCard());
       planCards.forEach(function(item) {
         var slug = plans.find(function(plan) { return planName(plan.name) === item.name; }).slug;
         if (slug === "profi" || slug === "maximalista") addEntitlement(item.card, slug);
         cards.push(item.card);
       });
       var trial = root.querySelector("[data-package-hu-trial]");
        if (trial && !trial.hasAttribute("data-hu-bridge-owned-trial")) {
          root.setAttribute("data-hu-native-pricing", "");
        }
       if (trial && grid.contains(trial)) cards.push(trial);
     });
     // Legacy Tailwind !important layers override unlayered modern CSS.
     cards.forEach(function(card) { card.style.setProperty("border-radius", "0", "important"); });
     return cards;
   }
  function scan() {
    scheduled = false;
    if (!plans) return;
     var packageCards = prepareHungarianLayout();
     var allCards = new Set(packageCards);
     document.querySelectorAll("[data-package-card],section[aria-label='Szakmester csomagok'] article").forEach(function(card) { allCards.add(card); });
     allCards.forEach(function(card) {
      if (card.closest("[data-package-panel]")) return;
      var title = card.querySelector("[data-package-name],h3,h4");
      if (!title) return;
      var name = title.textContent.trim().toLocaleLowerCase("hu");
      var plan = plans.find(function(row) { return row.name.trim().toLocaleLowerCase("hu") === name; });
      if (!plan) return;
       var stamp = JSON.stringify([plan.slug, plan.price, plan.description, plan.features]);
       var nativePrice = card.querySelector("[data-package-price]");
        // data-package-modern marks decoration, not React/data freshness.
        // Both legacy and current cards still need their published price.
       // Legacy presentation layers also style paragraph text. Fees must remain
       // prominent even when those layers are loaded after the package stylesheet.
       if (nativePrice) {
         nativePrice.style.setProperty("font-size", "clamp(1.7rem, 2.25vw, 2.35rem)", "important");
         nativePrice.style.setProperty("font-weight", "900", "important");
         nativePrice.style.setProperty("line-height", "1.2", "important");
       }
      var box = card.querySelector("[data-hu-approved-price]");
       if (nativePrice && box && (box.compareDocumentPosition(nativePrice) & 4)) nativePrice.after(box);
      if (box && box.dataset.huApprovedPrice === stamp) return;
      if (!box) {
        box = document.createElement("div");
        box.setAttribute("data-package-information", "");
        // Add one owned sibling; never move or replace React-owned content.
         var description = card.querySelector(".modern-package-description") || title.nextElementSibling;
         (nativePrice || description || title).after(box);
      }
      box.dataset.huApprovedPrice = stamp;
      box.replaceChildren();
      if (!nativePrice && plan.price) {
        var price = document.createElement("p");
        price.className = "hu-package-price"; price.textContent = plan.price;
        price.style.setProperty("font-size", "clamp(1.7rem, 2.25vw, 2.35rem)", "important");
        price.style.setProperty("font-weight", "900", "important");
        box.appendChild(price);
      }
      if (plan.slug === "profi") {
        var gift = document.createElement("p");
        gift.className = "hu-package-gift";
         gift.textContent = "Az első 600 magyarországi mesternek 6 hónap ajándék, jóváhagyás és aktiválás után.";
        box.appendChild(gift);
      }
       if (!card.closest("[data-hu-native-pricing]") && typeof plan.description === "string" && Array.isArray(plan.features)) {
        var oldContents = Array.from(card.querySelectorAll(".modern-package-description, ul")).filter(function(node) {
           return !node.closest("[data-hu-package-content]");
         });
        var legacyDescription = title.nextElementSibling;
        if (legacyDescription && legacyDescription.tagName === "P" &&
            !legacyDescription.hasAttribute("data-package-price") &&
            oldContents.indexOf(legacyDescription) === -1) oldContents.push(legacyDescription);
         oldContents.forEach(function(node) {
           node.setAttribute("data-hu-replaced-package-content", "");
           node.setAttribute("aria-hidden", "true");
           node.hidden = true;
         });
         var content = card.querySelector("[data-hu-package-content]");
         if (!content) {
           content = document.createElement("div");
           content.setAttribute("data-hu-package-content", "");
           content.setAttribute("data-package-information", "");
           var anchor = card.querySelector("[data-hu-approved-price]") || title;
           anchor.after(content);
         }
         content.replaceChildren();
         var publishedDescription = document.createElement("p");
         publishedDescription.className = "modern-package-description";
         publishedDescription.textContent = plan.description;
         var publishedFeatures = document.createElement("ul");
         publishedFeatures.className = "modern-package-features";
         plan.features.forEach(function(feature) {
           var li = document.createElement("li");
           li.textContent = feature;
           publishedFeatures.appendChild(li);
         });
         content.append(publishedDescription, publishedFeatures);
       }
      card.querySelectorAll("[data-hu-package-price-error]").forEach(function(node) { node.remove(); });
    });
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true; setTimeout(scan, 70);
  }
  async function load() {
    if (pending) return;
    pending = true;
    try {
      var response = await fetch(new URL("php/pricing.php", base), {cache:"no-store"});
      if (!response.ok) throw new Error("HTTP " + response.status);
      var data = await response.json();
      if (!Array.isArray(data.plans) || data.plans.length !== 3 || !data.plans.every(function(p) {
         return p && typeof p.slug === "string" && typeof p.name === "string" && typeof p.price === "string" && p.price.length <= 80 &&
           typeof p.description === "string" && Array.isArray(p.features) && p.features.every(function(feature) { return typeof feature === "string"; });
      })) throw new Error("Invalid published prices");
      plans = data.plans; schedule();
    } catch (error) {
      document.querySelectorAll("[data-package-section]").forEach(function(root) {
        if (root.querySelector("[data-hu-package-price-error]")) return;
        var note = document.createElement("p"); note.dataset.huPackagePriceError = "";
        note.setAttribute("role","status");
        note.textContent = "Az aktuális havidíjakat nem sikerült betölteni. A csomagleírások továbbra is elérhetők.";
        root.appendChild(note);
      });
    } finally { pending = false; }
  }
  new MutationObserver(schedule).observe(document.documentElement, {childList:true,subtree:true});
  window.addEventListener("hashchange", schedule);
  window.addEventListener("package-modern-ready", schedule);
  window.addEventListener("focus", function() { void load(); });
  void load();
})();
