// Read-only checks: real DOM, decoded photos, direct links and synchronized clock.
const assert = require('node:assert/strict');
const { connect } = require('../logo-factory/cdp-client.cjs');
const targets = process.argv.includes('--live') ? [
  ['hu', 'https://www.szakmester.hu/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester'],
  ['de', 'https://www.fachmeister.eu/at/meister'],
  ['ro', 'https://www.masterbun.ro/mesteri'],
  ['pl', 'https://www.dobrymistrz.pl/fachowcy'],
  ['nl', 'https://www.werkbijons.eu/vakmensen'],
  ['sr', 'https://www.mojmajstor.eu/srbija/majstori'],
  ['hr', 'https://www.mojmajstor.eu/hrvatska/majstori'],
] : [['preview', 'http://127.0.0.1:80/szakmester/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester']];

async function main() {
  const browser = await connect();
  try {
    await browser.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 1080, deviceScaleFactor: 1, mobile: false });
    await browser.send('Page.enable');
    await browser.send('Page.addScriptToEvaluateOnNewDocument', { source: `
      (() => {
        const set = window.setTimeout, clear = window.clearTimeout;
        let id = 1000000;
        const pending = new Map();
        window.setTimeout = function(fn, delay, ...args) {
          if (typeof fn === 'function' && String(fn).includes('state.active++')) {
            pending.set(++id, {fn, delay}); return id;
          }
          return set.call(window, fn, delay, ...args);
        };
        window.clearTimeout = function(id) { if (!pending.delete(id)) clear.call(window, id); };
        window.__finderTick = () => {
          const next = pending.entries().next().value;
          if (!next) throw Error('No active finder clock');
          pending.delete(next[0]); next[1].fn(); return next[1].delay;
        };
      })();` });
    const only = process.argv.find(arg => arg.startsWith('--only='))?.slice(7).split(',');
    for (const [country, url] of targets.filter(([country]) => !only || only.includes(country))) {
      await browser.send('Page.navigate', { url });
      let ready = false;
      for (let i = 0; i < 100; i++) {
        await new Promise(r => setTimeout(r, 200));
        ready = await browser.evaluate(`!!document.querySelector('.master-finder-slider a[data-trade-index]')`);
        if (ready) break;
      }
      assert.ok(ready, `${country}: finder mounted`);
      // Legacy clean-to-hash redirects and native search initialization may
      // replace the first mount. Freeze only the slider clock, then wait for
      // the real mounted node and URL to settle before measuring its cycle.
      for (let i = 0; i < 40; i++) {
        await new Promise(r => setTimeout(r, 200));
        const stable = await browser.evaluate(`(()=>{
          const node=document.querySelector('.master-finder-slider');
          window.__finderStableCount=window.__finderPreviousNode===node&&window.__finderPreviousUrl===location.href
            ?(window.__finderStableCount||0)+1:0;
          window.__finderPreviousNode=node;window.__finderPreviousUrl=location.href;
          return !!node&&window.__finderStableCount>=8;
        })()`);
        if (stable) break;
      }
      await browser.evaluate(`document.querySelector('.master-finder-slider').scrollIntoView({block:'start'})`);
      await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1278, y: 1078 });
      await new Promise(r => setTimeout(r, 200));
      await browser.evaluate(`window.__savedSearch=[...document.querySelectorAll('input')].find(i=>!i.closest('.master-finder-slider'));window.__savedSearchParent=window.__savedSearch?.parentElement;void 0`);
      const steps = [];
      for (let i = 0; i < 24; i++) {
        const step = await browser.evaluate(`(async()=>{
          const m=document.querySelector('.master-finder-slider');
          const img=m.querySelector('.master-finder-slider__feature img');
          const images=[...m.querySelectorAll('img')];
          await Promise.all(images.map(i=>i.decode().catch(()=>{})));
          const active=m.querySelector('.master-finder-slider__trade.is-active');
          return {
            group:Number(m.querySelector('.master-finder-slider__group.is-active').dataset.groupIndex),
            active:Number(active.dataset.tradeIndex),
            groups:m.querySelectorAll('[data-group-index]').length,
            links:[...m.querySelectorAll('a[data-trade-index]')].map(a=>a.getAttribute('href')),
            decoded:images.every(i=>i.complete&&i.naturalWidth>0),
            image:img?.currentSrc,
            searchPreserved:!window.__savedSearch||window.__savedSearch.isConnected&&window.__savedSearch.parentElement===window.__savedSearchParent,
          };
        })()`);
        assert.equal(step.group, Math.floor(i / 8), `${country}: 40-second group position`);
        assert.equal(step.active, i % 8, `${country}: 5-second photo position`);
        assert.equal(step.groups, 3);
        assert.equal(step.links.length, 8);
        assert.ok(step.links.every(href => href.startsWith('/') && !href.includes('?')));
        assert.ok(step.decoded, `${country}: all new photos decoded`);
        assert.ok(step.searchPreserved, `${country}: original search parent preserved`);
        steps.push(step);
        const tick = await browser.evaluate(`(()=>{try{return {delay:window.__finderTick()}}catch(e){return {error:e.message,paused:document.querySelector('.master-finder-slider')?.className}}})()`);
        assert.ok(!tick.error, JSON.stringify(tick));
        assert.equal(tick.delay, 5000);
      }
      assert.equal(new Set(steps.map(s => s.image)).size, 24, `${country}: 24 distinct large pictures`);
      // A lower main-group selector resets to that group's first photo.
      const manual = await browser.evaluate(`(()=>{
        document.querySelector('[data-group-index="2"]').click();
        const m=document.querySelector('.master-finder-slider');
        return {group:Number(m.querySelector('.master-finder-slider__group.is-active').dataset.groupIndex),
          active:Number(m.querySelector('.master-finder-slider__trade.is-active').dataset.tradeIndex)};
      })()`);
      assert.deepEqual(manual, { group: 2, active: 0 });
      console.log(`${country}: 24 photos, 5s/40s synchronized cycle, eight direct links, three selectors and preserved search PASS`);
    }
  } finally { browser.close(); }
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
