/* Compatibility for existing live bundles: render ONLY trusted new category icon URLs, not URL text. */
(function () {
  'use strict';
  var script = document.currentScript;
  var prefix = script ? new URL(script.src).pathname.split('/php/category-extension/')[0] : '';
  var queued = false;
  function render() {
    queued = false;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var changes = [], node;
    while ((node = walker.nextNode())) {
      var value = node.nodeValue.trim();
      if (/^\/images\/category-extension\/catalogue\.svg#[a-z0-9-]+$/.test(value)) changes.push([node, value]);
    }
    changes.forEach(function (pair) {
      var image = document.createElement('img');
      image.src = prefix + pair[1]; image.alt = ''; image.width = 32; image.height = 40;
      image.style.cssText = 'display:inline-block;object-fit:contain;max-width:100%;vertical-align:middle';
      pair[0].replaceWith(image);
    });
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(render); } }
  if (!document.body) return;
  new MutationObserver(schedule).observe(document.body, { childList: true, characterData: true, subtree: true });
  render();
})();

(function(){var s=document.currentScript;var next=document.createElement('script');next.src=new URL('catalogue.js',s.src).href;next.defer=true;document.head.appendChild(next);})();
