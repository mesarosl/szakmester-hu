(function () {
  'use strict';

  var ids = ['master', 'jobs', 'worker', 'ads', 'shop'];
  var zooms = Object.create(null);
  var ready = false;
  var mountObserver = null;
  var heroObserver = null;
  var hero = null;

  function validZoom(value) {
    return typeof value === 'number' && Number.isInteger(value) && value >= 50 && value <= 200
      ? value
      : 100;
  }

  function nativeZoomAvailable(root) {
    return Array.prototype.some.call(
      root.querySelectorAll('.direction-hero__column-art'),
      function (art) {
        return art.style.getPropertyValue('--tile-zoom-idle') !== ''
          || window.getComputedStyle(art).getPropertyValue('--tile-zoom-idle').trim() !== '';
      }
    );
  }

  function applyZooms() {
    if (!hero || !ready) return;
    if (nativeZoomAvailable(hero)) {
      if (heroObserver) heroObserver.disconnect();
      if (mountObserver) mountObserver.disconnect();
      return;
    }

    var columns = hero.querySelectorAll('.direction-hero__column');
    var arts = hero.querySelectorAll('.direction-hero__column-art');
    Array.prototype.forEach.call(arts, function (art, index) {
      var zoom = zooms[ids[index]] ? zooms[ids[index]].tileZoom : 100;
      if (zoom === 100) {
        art.style.removeProperty('transform');
        art.style.removeProperty('animation');
        return;
      }
      art.style.setProperty('transform', 'scale(' + (zoom / 100) + ')');
      // The active-card keyframe animates transform and otherwise overrides zoom.
      art.style.setProperty('animation', 'none');
    });

    var images = hero.querySelectorAll('.direction-hero__image');
    Array.prototype.forEach.call(images, function (image, index) {
      var zoom = (zooms[ids[index]] ? zooms[ids[index]].mediaZoom : 100) / 100;
      // The reviewed live stylesheet predates the native zoom CSS variables.
      // An inline transform therefore takes precedence over its active/inactive rules.
      if (zoom === 1) image.style.removeProperty('transform');
      else image.style.transform = 'scale(' + (image.classList.contains('is-active') ? zoom : zoom * 1.045) + ')';
    });

    var activeIndex = 0;
    Array.prototype.some.call(columns, function (column, index) {
      if (!column.classList.contains('is-active')) return false;
      activeIndex = index;
      return true;
    });
    var video = hero.querySelector('.direction-hero__video');
    if (video) {
      var mediaZoom = zooms[ids[activeIndex]] ? zooms[ids[activeIndex]].mediaZoom : 100;
      if (mediaZoom === 100) video.style.removeProperty('scale');
      else video.style.scale = String(mediaZoom / 100);
    }
  }

  function observeHero(root) {
    if (!root || root === hero) return;
    if (heroObserver) heroObserver.disconnect();
    hero = root;
    heroObserver = new MutationObserver(applyZooms);
    heroObserver.observe(hero, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    applyZooms();
  }

  function findHero() {
    var found = document.querySelector('.direction-hero');
    if (found) {
      observeHero(found);
      return true;
    }
    return false;
  }

  fetch('/api/content.php', { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('Hero content unavailable');
      return response.json();
    })
    .then(function (data) {
      var entries = data && data.homeHero && Array.isArray(data.homeHero.entries)
        ? data.homeHero.entries
        : [];
      entries.forEach(function (entry) {
        if (!entry || typeof entry.id !== 'string' || ids.indexOf(entry.id) === -1) return;
        zooms[entry.id] = {
          tileZoom: validZoom(entry.tileZoom),
          mediaZoom: validZoom(entry.mediaZoom)
        };
      });
      ids.forEach(function (id) {
        var entry = zooms[id];
        zooms[id] = entry || { tileZoom: 100, mediaZoom: 100 };
      });
      ready = true;
      findHero();
      if (document.documentElement) {
        mountObserver = new MutationObserver(findHero);
        mountObserver.observe(document.documentElement, { childList: true, subtree: true });
      }
    })
    .catch(function () {
      // Keep the existing hero styling when the optional compatibility data is unavailable.
    });
})();