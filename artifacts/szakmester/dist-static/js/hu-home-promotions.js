(function () {
  "use strict";

  var script = document.currentScript;
  if (!script || !script.src || window.HuHomeCommunityAction) return;

  var scriptUrl;
  var assetBase;
  var assetVersion;
  try {
    scriptUrl = new URL(script.src, document.baseURI);
    assetBase = new URL("../", scriptUrl).href;
    assetVersion = scriptUrl.searchParams.get("v");
  } catch (_) {
    return;
  }

  var artifactPrefix = scriptUrl.pathname.indexOf("/szakmester/") !== -1;
  var huHost = location.hostname.replace(/^www\./, "").toLowerCase() === "szakmester.hu";
  if (!huHost && !artifactPrefix) return;

  var STYLE_ID = "hu-home-community-action-style";
  var NODE_ID = "hu-home-community-action";
  var sectionSelector = "section.promotions-editorial";
  var observer = null;
  var scheduled = false;

  var style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    style.setAttribute("data-hu-home-community-action", "");
    style.textContent = [
      "@layer theme {",
      "  @media (min-width:1200px) {",
      "    html[data-hu-home-community-action-enabled] " + sectionSelector + " {",
       "      box-sizing:border-box!important;width:100%!important;max-width:none!important;",
       "      margin-inline:0!important;",
      "    }",
      "    html[data-hu-home-community-action-enabled] " + sectionSelector + " > .editorial-shell {",
       "      box-sizing:border-box!important;width:calc(100% - 32px)!important;",
      "      max-width:none!important;min-width:0!important;margin-inline:auto!important;",
      "    }",
      "  }",
      "  html[data-hu-home-community-action-enabled] " + sectionSelector + " > .editorial-shell {",
      "    min-width:0!important;",
      "  }",
      "  html[data-hu-home-community-action-enabled] #" + NODE_ID + " {",
      "    box-sizing:border-box!important;display:grid!important;grid-template-columns:minmax(0,1.06fr) minmax(280px,.94fr)!important;",
      "    align-items:stretch!important;overflow:hidden!important;width:100%!important;min-width:0!important;",
       "    margin:clamp(28px,4vw,64px) 0 0!important;border:1px solid #ded9ce!important;",
       "    border-radius:0!important;background:#f6f3ec!important;color:#102446!important;",
      "  }",
      "  html[data-hu-home-community-action-enabled] #" + NODE_ID + " .hu-community-action__copy {",
      "    align-self:center!important;padding:clamp(26px,4.5vw,68px)!important;",
      "  }",
      "  html[data-hu-home-community-action-enabled] #" + NODE_ID + " .hu-community-action__eyebrow {",
       "    display:inline-block!important;margin:0 0 14px!important;color:#c8540a!important;",
      "    font:700 11px/1.3 system-ui,sans-serif!important;letter-spacing:.16em!important;text-transform:uppercase!important;",
      "  }",
      "  html[data-hu-home-community-action-enabled] #" + NODE_ID + " h3 {",
       "    max-width:24ch!important;margin:0 0 20px!important;color:#102446!important;",
      "    font:650 clamp(28px,3.2vw,46px)/1.08 Georgia,'Times New Roman',serif!important;letter-spacing:-.035em!important;",
      "  }",
      "  html[data-hu-home-community-action-enabled] #" + NODE_ID + " p {",
       "    max-width:62ch!important;margin:0 0 13px!important;color:#4b5563!important;",
      "    font:400 clamp(15px,1.15vw,17px)/1.7 system-ui,sans-serif!important;",
      "  }",
      "  html[data-hu-home-community-action-enabled] #" + NODE_ID + " p:last-child { margin-bottom:0!important; }",
      "  html[data-hu-home-community-action-enabled] #" + NODE_ID + " .hu-community-action__image {",
      "    display:block!important;position:relative!important;min-height:100%!important;overflow:hidden!important;",
       "    background:#e5e0d5!important;",
      "  }",
      "  html[data-hu-home-community-action-enabled] #" + NODE_ID + " img {",
      "    display:block!important;width:100%!important;height:100%!important;min-height:360px!important;",
       "    object-fit:cover!important;object-position:center 15%!important;",
      "  }",
      "  @media (max-width:767px) {",
      "    html[data-hu-home-community-action-enabled] " + sectionSelector + " { width:100%!important;max-width:100%!important;margin-inline:0!important; }",
      "    html[data-hu-home-community-action-enabled] " + sectionSelector + " > .editorial-shell { width:calc(100% - 32px)!important;margin-inline:auto!important; }",
      "    html[data-hu-home-community-action-enabled] #" + NODE_ID + " {",
       "      grid-template-columns:minmax(0,1fr)!important;margin-top:28px!important;border-radius:0!important;",
      "    }",
      "    html[data-hu-home-community-action-enabled] #" + NODE_ID + " .hu-community-action__copy { padding:26px 22px 28px!important; }",
      "    html[data-hu-home-community-action-enabled] #" + NODE_ID + " h3 { font-size:32px!important; }",
      "    html[data-hu-home-community-action-enabled] #" + NODE_ID + " .hu-community-action__image { grid-row:1!important;max-height:230px!important; }",
      "    html[data-hu-home-community-action-enabled] #" + NODE_ID + " img { min-height:0!important;height:220px!important; }",
      "  }",
      "  @media (prefers-reduced-motion:no-preference) {",
      "    html[data-hu-home-community-action-enabled] #" + NODE_ID + " img { transition:transform .7s cubic-bezier(.2,.7,.2,1)!important; }",
      "    html[data-hu-home-community-action-enabled] #" + NODE_ID + ":hover img { transform:scale(1.025)!important; }",
      "  }",
      "}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function currentRoute() {
    var route = location.hash.indexOf("#/") === 0
      ? location.hash.slice(1).split("?")[0]
      : location.pathname.split("?")[0];
    route = route.replace(/\/+$/, "") || "/";

    if (route === "/") return true;
    if (artifactPrefix && (route === "/szakmester" || route === "/szakmester/")) return true;
    return false;
  }

  function setEnabled(enabled) {
    if (enabled) document.documentElement.setAttribute("data-hu-home-community-action-enabled", "");
    else document.documentElement.removeAttribute("data-hu-home-community-action-enabled");
  }

  function createInvitation() {
    var invitation = document.createElement("aside");
    var imageUrl = new URL("images/szakmester-magyarorszag-kozos-munkalehetosegek.webp", assetBase);
    if (assetVersion) imageUrl.searchParams.set("v", assetVersion);
    invitation.id = NODE_ID;
    invitation.className = "hu-community-action";
    invitation.setAttribute("aria-labelledby", "hu-home-community-action-title");
    invitation.innerHTML =
      '<div class="hu-community-action__copy">' +
        '<span class="hu-community-action__eyebrow">Közösségben könnyebb</span>' +
        '<h3 id="hu-home-community-action-title">A jobb lehetőségekért együtt is tehetünk.</h3>' +
        '<p>Ahhoz, hogy megtaláld a helyed, tenned is kell egy kicsit. Cselekedj és keress, hogy jobbra változzon az életed.</p>' +
        '<p>Minél többen vagyunk ezen az oldalon, annál több lehetőség találhat ránk. Hívd meg ismerőseidet és a mestereket, hogy csatlakozzanak! Növeld az esélyét, hogy jobb munkalehetőséggel találkozz, mert mi együtt dolgozunk.</p>' +
      '</div>' +
      '<div class="hu-community-action__image">' +
        '<img src="' + imageUrl.href + '"' +
        ' alt="Magyar szakemberek együttműködése és közös munkalehetőségei" loading="lazy" decoding="async">' +
      '</div>';
    return invitation;
  }

  function sync() {
    scheduled = false;
    var enabled = currentRoute();
    setEnabled(enabled);
    var existing = document.getElementById(NODE_ID);

    if (!enabled) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }

    var section = document.querySelector(sectionSelector);
    var shell = section && section.querySelector(":scope > .editorial-shell");
    if (!shell) return;

    if (!existing) {
      shell.appendChild(createInvitation());
    } else if (existing.parentNode !== shell) {
      existing.parentNode && existing.parentNode.removeChild(existing);
      shell.appendChild(existing);
    }
  }

  function scheduleSync() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(sync);
  }

  window.HuHomeCommunityAction = {
    refresh: scheduleSync
  };

  sync();
  observer = new MutationObserver(function () {
    if (currentRoute() && document.getElementById(NODE_ID)) return;
    scheduleSync();
  });
  if (document.documentElement) {
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
  window.addEventListener("popstate", scheduleSync);
  window.addEventListener("hashchange", scheduleSync);
})();
