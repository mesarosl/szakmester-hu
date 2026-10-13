/* Page-only placement. Existing controls, counters and footer nodes keep their handlers. */
(function () {
  'use strict';
  var parity = window.CareerCountryParity;
  var moved = [];
  var zone = null;
  var pending = false;
  var activeFooter = null;
  var flow = [];
  function isActive() {
    if (parity) return parity.isWorkerRoute();
    var route = location.hash.indexOf('#/') === 0 ? location.hash.slice(1) : location.pathname;
    return /\/munkat-keresok\/?(?:[?#]|$)/.test(route);
  }
  function node(tag, cls, text) {
    var item = document.createElement(tag);
    item.className = cls;
    if (text) item.textContent = text;
    return item;
  }
  function move(item, target) {
    if (!item || !target || target.contains(item)) return;
    var record = moved.find(function (entry) { return entry.item === item; });
    // The partner helper already supplies the complete replacement country
    // panel. Mirroring its hidden native source would show the countries twice.
    if (item.hasAttribute('data-network-footer-native')) {
      if (record && record.clone) { record.clone.remove(); record.clone = null; }
      item.removeAttribute('data-jst-clone-source');
      return;
    }
    var reactOwned = Object.keys(item).some(function (key) { return /^__react(?:Fiber|Props)\$/.test(key); });
    if (reactOwned) {
      if (!record) {
        record = { item: item, originalOrder: item.style.order };
        moved.push(record);
      }
      // Interactive React trees retain their DOM ownership and use sibling order.
      if (item.querySelector('button, input, select, textarea, form, video, audio, canvas, iframe')) {
        item.style.order = '950';
        return;
      }
      // Link/text-only advertisements can be mirrored safely, while the original
      // stays in its React parent for subsequent reconciliation.
      if (!record.clone || record.html !== item.innerHTML) {
        if (record.clone) record.clone.remove();
        record.clone = item.cloneNode(true);
        record.clone.removeAttribute('id');
        record.clone.querySelectorAll('[id]').forEach(function (child) { child.removeAttribute('id'); });
        record.clone.removeAttribute('hidden');
        record.clone.removeAttribute('data-jst-clone-source');
        record.clone.setAttribute('data-jst-footer-mirror', '');
        record.clone.style.removeProperty('display');
        record.html = item.innerHTML;
        target.appendChild(record.clone);
      } else if (record.clone.parentNode !== target) target.appendChild(record.clone);
      item.setAttribute('data-jst-clone-source', '');
      return;
    }
    if (!record) {
      var marker = document.createComment('career-layout-original-position');
      item.parentNode.insertBefore(marker, item);
      moved.push({ item: item, marker: marker });
    }
    target.appendChild(item);
  }
  function cleanup() {
    flow.forEach(function (record) { record.item.style.order = record.order; });
    flow = [];
    moved.forEach(function (record) {
      if (record.marker && record.marker.isConnected) record.marker.parentNode.replaceChild(record.item, record.marker);
      if (record.clone) record.clone.remove();
      record.item.removeAttribute('data-jst-clone-source');
      if (record.originalOrder !== undefined) record.item.style.order = record.originalOrder;
    });
    moved = [];
    if (zone) zone.remove();
    if (activeFooter) {
      activeFooter.removeAttribute('data-jst-bottom-active');
      activeFooter.style.removeProperty('order');
    }
    zone = null;
    activeFooter = null;
  }
  function flowOrder(item, order) {
    if (!item) return;
    if (!flow.some(function (record) { return record.item === item; })) {
      flow.push({ item: item, order: item.style.order });
    }
    if (item.style.order !== order) item.style.order = order;
  }
  function arrangeFlow(footer) {
    var parent = footer.parentElement;
    if (!parent) return;
    function sibling(item) {
      while (item && item.parentElement !== parent) item = item.parentElement;
      return item;
    }
    var main = sibling(document.querySelector('main.worker-search'));
    var toolkit = sibling(document.querySelector('section.js-toolkit'));
    var vote = sibling(document.querySelector('section[aria-labelledby="vote-heading"]'));
    // Keep React-owned siblings in their original parent. The resource toolkit
    // must finish BEFORE voting, partner promotions, and the final footer.
    if (main && main !== footer) flowOrder(main, '0');
    if (toolkit && toolkit !== main && toolkit !== footer) flowOrder(toolkit, '100');
    if (vote && vote !== main && vote !== footer) flowOrder(vote, '980');
  }
  function makeZone(footer) {
    var copyright = Array.prototype.find.call(footer.querySelectorAll('p, small'), function (item) {
      return /^©|copyright/i.test(item.textContent.trim());
    });
    var anchor = copyright;
    while (anchor && anchor.parentElement && anchor.parentElement !== footer &&
        anchor.parentElement.children.length === 1) anchor = anchor.parentElement;
    if (anchor && anchor.parentElement !== footer) {
      // The copyright row usually groups the copyright and the platform caption.
      anchor = copyright.parentElement;
    }
    zone = node('section', 'jst-footer-marketing');
    zone.setAttribute('data-jst-footer-marketing', '');
    zone.setAttribute('aria-label', "Promotions und Unternehmenskontakte");
    var promotion = node('article', 'jst-footer-banner jst-footer-banner-promotions');
    promotion.setAttribute('data-jst-promotion-banner', '');
    promotion.appendChild(node('p', 'jst-footer-banner-kicker', "FACHMEISTER-NETZWERK"));
    promotion.appendChild(node('h2', '', "Erste 600 Meister – Startpaket"));
    promotion.appendChild(node('p', 'jst-footer-promotion-note',
      "Die 600 sind der Rahmen des Startpakets, kein bestätigter Freiplatz-Zähler. Die aktuellen Bedingungen und der Anmeldestatus sind in der Preisliste zu finden."));
    var prices = footer.querySelector('a[href*="arjegyzek"]');
    if (prices) {
      var priceLink = prices.cloneNode(true);
      priceLink.textContent = "Paketbedingungen und Preisliste";
      priceLink.className = 'jst-footer-contact-cta';
      promotion.appendChild(priceLink);
    }
    var contact = node('article', 'jst-footer-banner jst-footer-banner-contact');
    contact.setAttribute('data-jst-contact-banner', '');
    contact.appendChild(node('p', 'jst-footer-banner-kicker', "UNTERNEHMEN UND AUFTRAGGEBER"));
    contact.appendChild(node('h2', '', "Lokale Kontakte und Werbemöglichkeiten"));
    zone.appendChild(promotion);
    zone.appendChild(contact);
    footer.parentElement.insertBefore(zone, footer);
    activeFooter = footer;
    footer.setAttribute('data-jst-bottom-active', '');
    footer.style.order = '1000';
    var contactHeading = Array.prototype.find.call(footer.querySelectorAll('h3'), function (heading) {
      return !zone.contains(heading) && /elérhetőség|kapcsolat/i.test(heading.textContent);
    });
    if (contactHeading && contactHeading.parentElement) move(contactHeading.parentElement, contact);
    var existingContact = footer.querySelector('a[href*="kontakt"], a[href*="contact"]');
    if (existingContact) {
      var cta = existingContact.cloneNode(true);
      cta.className = 'jst-footer-contact-cta';
      cta.textContent = "Kontaktaufnahme";
      contact.appendChild(cta);
    }
  }
  function arrange() {
    pending = false;
    if (!isActive()) { cleanup(); return; }
    var footer = document.querySelector('footer, [data-site-footer], .site-footer');
    if (!footer) return;
    if (zone && (!zone.isConnected || activeFooter !== footer)) cleanup();
    if (!zone) makeZone(footer);
    arrangeFlow(footer);
    var promotion = zone.querySelector('[data-jst-promotion-banner]');
    var contact = zone.querySelector('[data-jst-contact-banner]');
    var workerMain = document.querySelector('main.worker-search');
    var hero = workerMain && workerMain.querySelector('.worker-search__hero');
    if (hero && !hero.id) hero.id = 'worker-registration';
    var selectors = [
      '[data-network-ad-slider]', '.managed-banner-slot[data-banner-studio-live]',
      '[data-network-footer-section]', '.international-sisters', '.country-sister-platforms',
      'section[aria-labelledby="sister-platforms-heading"]',
      '[data-promo-counter]', '[data-free-master-counter]', '.banner-region'
    ].join(',');
    document.querySelectorAll(selectors).forEach(function (item) {
      if (zone.contains(item) || item.closest('nav, header, [role="dialog"]')) return;
      var target = item.matches('.managed-banner-slot[data-banner-studio-live], [data-network-ad-slider], .banner-region') ? contact : promotion;
      move(item, target);
    });
    document.querySelectorAll('img[src*="/flags/"]').forEach(function (image) {
      if (image.closest('nav, header, [role="dialog"], form, [data-jst-footer-marketing]')) return;
      var panel = image.closest('section');
      if (panel && !panel.querySelector('nav, form')) move(panel, promotion);
    });
  }
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(arrange, 100);
  }
  if (parity) parity.onRoute(schedule);
  else {
    window.addEventListener('hashchange', schedule);
    window.addEventListener('popstate', schedule);
  }
  window.addEventListener('network-ad-update', schedule);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule, { once: true });
  else schedule();
  new MutationObserver(function (records) {
    if (!isActive() && !zone) return;
    var relevant = records.some(function (record) {
      if (zone && zone.contains(record.target)) return false;
      if (record.type === 'characterData' || record.type === 'attributes') {
        return moved.some(function (entry) { return entry.item.contains(record.target); });
      }
      return Array.prototype.some.call(record.addedNodes, function (item) {
        return item.nodeType === 1 && item !== zone;
      });
    });
    if (relevant) schedule();
  }).observe(document.documentElement, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: ['href', 'src', 'hidden', 'data-network-footer-native']
  });
}());
