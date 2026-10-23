/* Unchanged HU public-source viewer. Native account/write pages stay on HU. */
(function () {
  "use strict";
  var SOURCE = "https://www.szakmester.hu", PREFIX = "/at", ASSET = "/at/_hu-copy/asset";
  var nativeLocation = window.location;
  var revision = document.currentScript && document.currentScript.src ?
    new URL(document.currentScript.src).searchParams.get("__hu_copy") : "";
  // This is not a second view of Austrian/German browser account state.
  function isolatedStorage(storage) {
    var prefix = "hu-copy-preview:";
    function keys() { return Object.keys(storage).filter(function (x) { return x.indexOf(prefix) === 0; }); }
    return new Proxy({}, {
      get: function (_, key) {
        if (key === "getItem") return function (x) { return storage.getItem(prefix + x); };
        if (key === "setItem") return function (x, value) { storage.setItem(prefix + x, value); };
        if (key === "removeItem") return function (x) { storage.removeItem(prefix + x); };
        if (key === "clear") return function () { keys().forEach(function (x) { storage.removeItem(x); }); };
        if (key === "length") return keys().length;
        if (key === "key") return function (i) { return (keys()[i] || "").slice(prefix.length) || null; };
        if (typeof key === "symbol") return undefined;
        return storage.getItem(prefix + key);
      },
      set: function (_, key, value) { storage.setItem(prefix + key, value); return true; },
      deleteProperty: function (_, key) { storage.removeItem(prefix + key); return true; },
      ownKeys: function () { return keys().map(function (x) { return x.slice(prefix.length); }); },
      getOwnPropertyDescriptor: function (_, key) {
        var value = storage.getItem(prefix + key);
        return value == null ? undefined : { enumerable: true, configurable: true, writable: true, value: value };
      }
    });
  }
  ["localStorage", "sessionStorage"].forEach(function (key) {
    try {
      var storage = isolatedStorage(window[key]);
      Object.defineProperty(window, key, { configurable: true, get: function () { return storage; } });
    } catch (_) { /* Browser-denied storage remains denied. */ }
  });
  if (window.indexedDB) {
    var database = window.indexedDB;
    var isolatedDatabase = new Proxy(database, { get: function (_, key) {
      if (key === "open" || key === "deleteDatabase") return function (name, version) {
        return key === "open" && version !== undefined ?
          database.open("hu-copy-preview:" + name, version) : database[key]("hu-copy-preview:" + name);
      };
      if (key === "databases") return function () { return database.databases().then(function (rows) {
        return rows.filter(function (x) { return x.name.indexOf("hu-copy-preview:") === 0; })
          .map(function (x) { return { name: x.name.slice(16), version: x.version }; });
      }); };
      return typeof database[key] === "function" ? database[key].bind(database) : database[key];
    } });
    try { Object.defineProperty(window, "indexedDB", { configurable: true, get: function () { return isolatedDatabase; } }); } catch (_) {}
  }
  var cookie = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
  if (cookie && cookie.get && cookie.set) {
    Object.defineProperty(document, "cookie", {
      configurable: true,
      get: function () {
        return cookie.get.call(document).split(/;\s*/).filter(function (x) {
          return x.indexOf("hu_copy_") === 0;
        }).map(function (x) { return x.slice(8); }).join("; ");
      },
      set: function (value) {
        var parts = String(value).split(";"), first = parts.shift();
        parts = parts.filter(function (x) { return !/^\s*(?:domain|path)\s*=/i.test(x); });
        cookie.set.call(document, "hu_copy_" + first + ";" + parts.join(";") + ";Path=/at/;Secure;SameSite=Lax");
      }
    });
  }
  if (window.BroadcastChannel) {
    var NativeChannel = window.BroadcastChannel;
    window.BroadcastChannel = function (name) { return new NativeChannel("hu-copy-preview:" + name); };
  }
  var originalPush = history.pushState.bind(history), originalReplace = history.replaceState.bind(history);
  function sourceUrl(value) {
    var url = new URL(String(value || "/"), SOURCE + virtualPath() + nativeLocation.search);
    if (url.origin === nativeLocation.origin && /^\/at(?:\/|$)/.test(url.pathname)) {
      var path = url.pathname.replace(/^\/at(?=\/|$)/, "");
      var copiedAsset = /^\/_hu-copy\/asset(?:\/|$)/.test(path);
      path = path.replace(/^\/_hu-copy\/asset(?=\/|$)/, "");
      url = new URL((path || "/") + url.search + url.hash, SOURCE);
      if (copiedAsset) url.searchParams.delete("__hu_copy");
    }
    return url;
  }
  function virtualPath() {
    var p = nativeLocation.pathname.replace(/^\/at(?=\/|$)/, "") || "/";
    return p.indexOf("/_hu-copy/") === 0 ? "/" : p;
  }
  function nativePage(url) {
    return /^\/(?:auth|admin|moderator|master|login|logout|registration|register|regisztracio|belepes|fiok|account)(?:[/.-]|$)/i.test(url.pathname);
  }
  function target(value) {
    var u = sourceUrl(value);
    if (!/(^|\.)szakmester\.hu$/i.test(u.hostname)) return u.href;
    return nativePage(u) ? u.href : nativeLocation.origin + PREFIX + u.pathname + u.search + u.hash;
  }
  function navigate(value, replace) {
    var u = target(value);
    if (replace) nativeLocation.replace(u); else nativeLocation.assign(u);
  }
  var v = {};
  ["protocol", "host", "hostname", "port", "origin"].forEach(function (key) {
    Object.defineProperty(v, key, { get: function () { return new URL(SOURCE)[key]; } });
  });
  ["href", "pathname", "search", "hash"].forEach(function (key) {
    Object.defineProperty(v, key, {
      get: function () { return sourceUrl(SOURCE + virtualPath() + nativeLocation.search + nativeLocation.hash)[key]; },
      set: function (value) {
        var url = sourceUrl(SOURCE + virtualPath() + nativeLocation.search + nativeLocation.hash);
        if (key === "href") url = sourceUrl(value); else url[key] = value;
        navigate(url.href, false);
      }
    });
  });
  v.assign = function (x) { navigate(x, false); };
  v.replace = function (x) { navigate(x, true); };
  v.reload = nativeLocation.reload.bind(nativeLocation);
  v.toString = function () { return v.href; };
  window.__HU_COPY_LOCATION__ = v;
  [["pushState", originalPush], ["replaceState", originalReplace]].forEach(function (pair) {
    history[pair[0]] = function (state, title, value) {
      if (value == null) return pair[1](state, title, value);
      var destination = target(value);
      if (new URL(destination).origin !== nativeLocation.origin ||
          !/^\/at(?:\/|$)/.test(new URL(destination).pathname)) return navigate(value, pair[0] === "replaceState");
      return pair[1](state, title, destination);
    };
  });
  function asset(value) {
    var u = sourceUrl(value);
    if (u.hostname !== "www.szakmester.hu" && u.hostname !== "szakmester.hu") return value;
    if (u.pathname.indexOf("/_hu-copy/") === 0) return value;
    var result = new URL(nativeLocation.origin + ASSET + u.pathname + u.search);
    if (revision) result.searchParams.set("__hu_copy", revision);
    return result.href;
  }
  function cssText(value) {
    return String(value).replace(/url\(\s*(["']?)([^)"']+)\1\s*\)/gi, function (all, quote, url) {
      if (/^(?:data:|#)/i.test(url)) return all;
      return 'url("' + asset(url) + '")';
    });
  }
  // Source helpers inject font faces after load; their URLs need the same
  // source-to-viewer mapping as parser-created stylesheet links.
  if (window.HTMLStyleElement) {
    [["textContent", Node.prototype], ["innerHTML", Element.prototype]].forEach(function (pair) {
      var descriptor = Object.getOwnPropertyDescriptor(pair[1], pair[0]);
      if (!descriptor || !descriptor.set) return;
      Object.defineProperty(HTMLStyleElement.prototype, pair[0], {
        configurable: true, enumerable: descriptor.enumerable, get: descriptor.get,
        set: function (value) { descriptor.set.call(this, cssText(value)); }
      });
    });
    var appendStyleChild = HTMLStyleElement.prototype.appendChild;
    HTMLStyleElement.prototype.appendChild = function (child) {
      if (child && child.nodeType === 3) child.data = cssText(child.data);
      return appendStyleChild.call(this, child);
    };
  }
  if (window.CSSStyleSheet && CSSStyleSheet.prototype.insertRule) {
    var insertRule = CSSStyleSheet.prototype.insertRule;
    CSSStyleSheet.prototype.insertRule = function (value, index) { return insertRule.call(this, cssText(value), index); };
  }
  function patchProperty(proto, key) {
    if (!proto) return;
    var d = Object.getOwnPropertyDescriptor(proto, key);
    if (!d || !d.set || !d.get) return;
    Object.defineProperty(proto, key, {
      configurable: d.configurable, enumerable: d.enumerable,
      get: function () {
        var value = d.get.call(this);
        return String(value).indexOf(nativeLocation.origin + ASSET + "/") === 0 ? sourceUrl(value).href : value;
      },
      set: function (value) { d.set.call(this, asset(value)); }
    });
  }
  patchProperty(window.HTMLScriptElement && HTMLScriptElement.prototype, "src");
  patchProperty(window.HTMLLinkElement && HTMLLinkElement.prototype, "href");
  var setAttribute = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (key, value) {
    if ((this.tagName === "SCRIPT" && key.toLowerCase() === "src") ||
      (this.tagName === "LINK" && key.toLowerCase() === "href")) value = asset(value);
    return setAttribute.call(this, key, value);
  };
  var originalFetch = window.fetch.bind(window);
  window.fetch = function (input, options) {
    var request = typeof Request !== "undefined" && input instanceof Request;
    var u = sourceUrl(request ? input.url : input);
    var method = String((options && options.method) || (request && input.method) || "GET").toUpperCase();
    if (!/(^|\.)szakmester\.hu$/i.test(u.hostname)) return originalFetch(input, options);
    if (u.pathname.indexOf("/_hu-copy/") === 0) return originalFetch(input, options);
    if (method !== "GET" && method !== "HEAD") {
      if (/(?:analytics|track|statistic|visit)/i.test(u.pathname)) {
        return Promise.resolve(new Response(null, { status: 204 }));
      }
      navigate(SOURCE + virtualPath(), false);
      return Promise.reject(new Error("A beküldés az eredeti magyar oldalon folytatható."));
    }
    var destination = nativeLocation.origin + "/at/_hu-copy/front.php?__hu_fetch=" +
      encodeURIComponent(u.pathname + u.search);
    var next = Object.assign({}, options || {}, { credentials: "omit" });
    if (request) {
      next.method = input.method;
      next.headers = input.headers;
    }
    return originalFetch(destination, next);
  };
  var originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, value) {
    var args = Array.prototype.slice.call(arguments), u = sourceUrl(value);
    if (/^(?:GET|HEAD)$/i.test(method) && /(^|\.)szakmester\.hu$/i.test(u.hostname)) {
      args[1] = nativeLocation.origin + "/at/_hu-copy/front.php?__hu_fetch=" + encodeURIComponent(u.pathname + u.search);
    }
    return originalOpen.apply(this, args);
  };
  window.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var a = event.target.closest && event.target.closest("a[href]");
    if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
    var href = a.getAttribute("href");
    if (!href || /^(?:#|mailto:|tel:|javascript:)/i.test(href)) return;
    var u = sourceUrl(a.href);
    if (!/(^|\.)szakmester\.hu$/i.test(u.hostname)) return;
    event.preventDefault();
    navigate(u.href, false);
  });
  // Parser-created forms resolve against the HU base URL. Do not proxy writes.
  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    var u = sourceUrl(form.action || v.href);
    if (/^get$/i.test(form.method || "get") && !nativePage(u)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    navigate(SOURCE + virtualPath() + nativeLocation.search, false);
  }, true);
})();
