(function () {
  'use strict';
  if (window.__nationalAnalyticsV2) return;
  window.__nationalAnalyticsV2 = true;
  const script = document.currentScript;
  const endpoint = new URL('../php/track.php', script.src).href;
  let session;
  try {
    session = sessionStorage.getItem('_sz_sid');
    if (!session) {
      session = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
      sessionStorage.setItem('_sz_sid', session);
    }
  } catch (_) { session = ''; }
  let current, start, finished;
  function send(type, duration) {
    if (!current) return;
    const body = JSON.stringify({
      type, page: current.page, session, pageViewId: current.id,
      eventId: `${current.id}-${type}`, duration,
      referrer: document.referrer ? new URL(document.referrer).origin : ''
    });
    try {
      if (type === 'duration' && navigator.sendBeacon) {
        navigator.sendBeacon(endpoint, new Blob([body], { type: 'application/json' }));
      } else {
        fetch(endpoint, { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {});
      }
    } catch (_) {}
  }
  function finish() {
    if (finished || !current) return;
    finished = true;
    send('duration', Math.max(0, Math.round((Date.now() - start) / 1000)));
  }
  function page() {
    const path = location.pathname + location.hash.split('?')[0];
    if (current && current.page === path) return;
    finish();
    if (/\/admin(?:\/|$)/.test(location.pathname)) { current = null; return; }
    current = { page: path, id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}` };
    start = Date.now(); finished = false;
    send('pageview', 0);
  }
  window.addEventListener('hashchange', page);
  window.addEventListener('popstate', page);
  window.addEventListener('pagehide', finish);
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(); });
  page();
})();
