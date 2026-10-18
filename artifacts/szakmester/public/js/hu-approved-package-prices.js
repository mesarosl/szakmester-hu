/* HU-only approved prices. Preserves the existing cards and popup renderer. */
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
  function scan() {
    scheduled = false;
    if (!plans) return;
    document.querySelectorAll("[data-package-card],section[aria-label='Szakmester csomagok'] article").forEach(function(card) {
      if (card.closest("[data-package-panel]")) return;
      var title = card.querySelector("[data-package-name],h3,h4");
      if (!title) return;
      var name = title.textContent.trim().toLocaleLowerCase("hu");
      var plan = plans.find(function(row) { return row.name.trim().toLocaleLowerCase("hu") === name; });
      if (!plan) return;
      var stamp = JSON.stringify([plan.slug, plan.price]);
      var box = card.querySelector("[data-hu-approved-price]");
      if (box && box.dataset.huApprovedPrice === stamp) return;
      if (!box) {
        box = document.createElement("div");
        box.setAttribute("data-package-information", "");
        // Add one owned sibling; never move or replace React-owned content.
        var description = card.querySelector(".modern-package-description") || title.nextElementSibling;
        (description || title).after(box);
      }
      box.dataset.huApprovedPrice = stamp;
      box.replaceChildren();
      var nativePrice = card.querySelector("[data-package-price]");
      if (!nativePrice && plan.price) {
        var price = document.createElement("p");
        price.className = "hu-package-price"; price.textContent = plan.price;
        box.appendChild(price);
      }
      if (plan.slug === "profi") {
        var gift = document.createElement("p");
        gift.className = "hu-package-gift";
        gift.textContent = "Most 6 hónapig ajándék Profi csomag az első 600 magyarországi mesternek, jóváhagyás és aktiválás után.";
        box.appendChild(gift);
        var upgrade = document.createElement("p");
        upgrade.className = "hu-package-note";
        upgrade.textContent = "Ha időközben magasabb csomagra lenne szüksége, jelezze az info@szakmester.hu címen. Az ajándék időszak nem vált automatikusan fizetős csomagra.";
        box.appendChild(upgrade);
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
        return p && typeof p.slug === "string" && typeof p.name === "string" && typeof p.price === "string" && p.price.length <= 80;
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
