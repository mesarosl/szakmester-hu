/* Keep the chosen country on shared AT/DE service calls; never change another host. */
(function () {
  window.__fachNativeCareer = true;
  var marketBase = new URL('../', document.currentScript.src);
  var masterLabelsUrl = new URL('../data/fachmeister-master-labels.de.json?v=1', document.currentScript.src).href;
  var masterLabelsPromise;
  if (window.__fachServiceCountry) return;
  window.__fachServiceCountry = true;
  function country() {
    var hashRoute = location.hash.replace(/^#/, "");
    var match = hashRoute.match(/(?:^|\/)(at|de)(?:\/|$)/i) ||
      location.pathname.match(/(?:^|\/)(at|de)(?:\/|$)/i);
    var query = new URLSearchParams(location.search).get("country");
    return match ? match[1].toUpperCase() : /^(AT|DE)$/i.test(query || "") ? query.toUpperCase() : document.documentElement.dataset.country || "AT";
  }
  document.documentElement.dataset.country = country();
  document.documentElement.lang = "de-" + country();
  document.addEventListener("DOMContentLoaded", function () {
    var selected = country();
    document.querySelectorAll("a[href]").forEach(function (link) {
      var url;
      try { url = new URL(link.href, location.href); } catch (_) { return; }
      if (url.origin !== location.origin) return;
      var nativeRoutes = {"/munkat-keresok":"/arbeitssuchende","/munkaborze":"/auftraege","/szakmesterek":"/fachbetriebssuche","/kategoriak":"/gewerke","/kategoria":"/gewerke","/araink":"/werbung","/rolunk":"/ueber-uns","/kontakt":"/kontakt","/webshop":"/webshop"};
      var oldRoute = url.hash.replace(/^#/, "").replace(/\/$/, "");
      if (nativeRoutes[oldRoute]) { url.pathname = "/" + selected.toLowerCase() + nativeRoutes[oldRoute]; url.hash = ""; }
      if (/\/(?:sos-notdienst\.php|master\/dashboard\.php|premium-shop\/index\.php)$/.test(url.pathname) && !url.searchParams.has("country")) url.searchParams.set("country", selected);
      if (url.pathname === "/" && !url.hash) url.hash = "/" + selected.toLowerCase();
      link.href = url.href;
    });
  });
  var original = window.fetch;
  window.fetch = function (input, init) {
    var url;
    try { url = new URL(input instanceof Request ? input.url : String(input), location.href); } catch (_) { return original.call(this, input, init); }
    if (url.origin === location.origin && /\/php\/(?:sos|master-suite|master-onboarding|master-account-service|worker-account|worker-quiz|worker-photo)\.php$/.test(url.pathname) && !url.searchParams.has("country")) {
      url.searchParams.set("country", country());
      input = input instanceof Request ? new Request(url.href, input) : url.href;
    }
    return original.call(this, input, init);
  };
  function mobileMarkets() {
    if (window.innerWidth >= 768) return;
    document.querySelectorAll('#main-mobile-navigation, #sos-mobile-menu, .country-site-header details[open] nav, .country-site-header [aria-label="Mobile Hauptnavigation"]').forEach(function (menu) {
      if (menu.querySelector('[data-fach-mobile-markets]')) return;
      var existing = menu.querySelector('[aria-label="Länderauswahl"]');
      if (existing && existing.getBoundingClientRect().width) return;
      var group = document.createElement('div');
      group.dataset.fachMobileMarkets = 'true';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', 'Land wechseln');
      group.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;padding:12px 0;border-top:1px solid #ffffff33';
      [['at','Österreich'],['de','Deutschland']].forEach(function (market) {
        var link = document.createElement('a');
        var url = new URL(location.href);
        if (/\.php$/.test(url.pathname)) url.searchParams.set('country', market[0]);
        else {
          var prefix = marketBase.pathname.replace(/\/$/, '');
          var hashRoute = location.hash.indexOf('#/') === 0;
          var route = hashRoute ? location.hash.slice(1) : location.pathname.slice(prefix.length) || '/';
          var destination = /^\/(?:at|de)(?=\/|$)/i.test(route)
            ? route.replace(/^\/(?:at|de)(?=\/|$)/i, '/' + market[0])
            : '/' + market[0];
          if (hashRoute) {url.pathname = marketBase.pathname;url.hash = destination;}
          else {url.pathname = prefix + destination;url.hash = '';}
        }
        link.href = url.href;
        var flag = document.createElement('img');
        flag.src = new URL('flags/' + market[0] + '.svg', marketBase).href;
        flag.alt = '';
        flag.width = 20;
        flag.height = 14;
        flag.loading = 'eager';
        flag.setAttribute('aria-hidden', 'true');
        link.textContent = market[1];
        link.prepend(flag);
        link.style.cssText = 'display:flex;align-items:center;gap:8px;min-height:44px;padding:8px 12px;color:inherit;border:1px solid currentColor';
        if (country().toLowerCase() === market[0]) link.setAttribute('aria-current', 'page');
        group.appendChild(link);
      });
      var content = menu.querySelector('.container') || menu;
      content.insertBefore(group, content === menu ? content.firstChild : content.firstElementChild.nextSibling);
    });
  }
  function masterLabels() {
    document.querySelectorAll('szakmester-registration-form').forEach(function (form) {
      var root = form.shadowRoot || form;
      if (root.__fachLabelsObserved) return;
      root.__fachLabelsObserved = true;
      if (!masterLabelsPromise) masterLabelsPromise = fetch(masterLabelsUrl, {cache:'no-cache'}).then(function (response) {
        if (!response.ok) throw Error('Die deutschen Formulartexte konnten nicht geladen werden.');
        return response.json();
      });
      masterLabelsPromise.then(function (dictionary) {
        var sectionPrefixes = Object.keys(dictionary)
          .filter(function (key) {return key.length > 5 && /[·:–]$/.test(key);})
          .sort(function (left, right) {return right.length - left.length;});
        function localize() {
          var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
          var node;
          while ((node = walker.nextNode())) {
            if (!node.parentElement || node.parentElement.closest('style,script,input,textarea,[data-user-content],.sm-profile-preview,.sm-header-actions strong') ||
                !node.parentElement.closest('label,button,legend,summary,option,[role="alert"],.sm-head h1,.sm-head p,.sm-header-actions,.sm-loading,.sm-kicker,.sm-section-title,.sm-field-label,.sm-field-note,.sm-note,.sm-notice,.sm-status-badge')) continue;
            var original = node.data.trim();
            var replacement = dictionary[original];
            if (!replacement && node.parentElement.closest('.sm-section-title')) {
              var prefix = sectionPrefixes.find(function (key) {return original.startsWith(key) && /^[\s·:–]/.test(original.slice(key.length));});
              if (prefix) replacement = dictionary[prefix] + original.slice(prefix.length);
            }
            if (replacement && replacement !== original) node.data = node.data.replace(original, replacement);
          }
          root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(function (element) {
            if (element.closest('[data-user-content],.sm-profile-preview')) return;
            ['placeholder','title','aria-label'].forEach(function (attribute) {
              var value = element.getAttribute(attribute);
              if (value && dictionary[value] && dictionary[value] !== value) element.setAttribute(attribute, dictionary[value]);
            });
          });
        }
        localize();
        var pending = false;
        new MutationObserver(function () {
          if (pending) return;
          pending = true;
          requestAnimationFrame(function () {pending=false;localize();});
        }).observe(root, {childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']});
      }).catch(function (error) {
        console.error(error.message);
        var notice = document.createElement('p');
        notice.setAttribute('role', 'alert');
        notice.textContent = error.message;
        root.appendChild(notice);
      });
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    mobileMarkets();
    masterLabels();
    customElements.whenDefined('szakmester-registration-form').then(masterLabels);
    var queued = false;
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; mobileMarkets();masterLabels(); });
    }).observe(document.body, {childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  });
})();
