// Legacy script filename. Captures the existing site wordmark, with the requested ®.
// Never redraws/recolors the brand letters; does not change any public website logo.
// Uses an isolated local browser; it does not edit the public website.
const fs = require('node:fs/promises');
const crypto = require('node:crypto');
const sharp = require('../node_modules/sharp');
const { connect } = require('./cdp-client.cjs');
const directory = 'artifacts/szakmester/public/assets/logos';
const sourceUrl = 'https://www.szakmester.hu/';
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');

(async () => {
  const browser = await connect();
  try {
    await browser.send('Emulation.setDeviceMetricsOverride', {
      width: 1280, height: 900, deviceScaleFactor: 1, mobile: false,
    });
    await browser.send('Page.navigate', { url: sourceUrl });
    await new Promise(resolve => setTimeout(resolve, 9000));
    const original = await browser.evaluate(`(async () => {
      await document.fonts.ready;
      const anchor = [...document.querySelectorAll('header a')].find(el =>
        el.querySelector('[data-brand-part="first"]')?.textContent === 'SZAK'
        && el.querySelector('[data-brand-part="second"]')?.textContent === 'MESTER');
      if (!anchor) throw Error('Existing site wordmark missing');
      const logo = anchor;
      const spans = [...logo.querySelectorAll('[data-brand-part], [data-brand-domain]')];
      const styles = spans.map(el => {
        const s = getComputedStyle(el);
        return {text: el.textContent, color: s.color, fontFamily: s.fontFamily,
          fontSize: s.fontSize, fontWeight: s.fontWeight, letterSpacing: s.letterSpacing};
      });
      if (spans.length !== 3 || !styles.every(s => s.fontFamily.includes('Inter'))
        || styles[0].fontWeight !== '900' || styles[1].fontWeight !== '900'
        || styles[0].color !== 'rgb(255, 255, 255)' || styles[1].color !== 'rgb(249, 115, 22)'
        || ![...document.fonts].some(f => f.family.includes('Inter') && f.status === 'loaded')) {
        throw Error('Existing site typography/colors changed; refuse a guessed export');
      }
      const clone = logo.cloneNode(true);
      for (const [index, original] of [logo, ...logo.querySelectorAll('*')].entries()) {
        const copy = [clone, ...clone.querySelectorAll('*')][index];
        const computed = getComputedStyle(original);
        for (const property of computed) copy.style.setProperty(property, computed.getPropertyValue(property));
      }
      // Make room for the new mark without wrapping or altering any brand glyph.
      clone.style.width = 'max-content';
      clone.style.height = 'auto';
      clone.style.display = 'inline-block';
      clone.style.position = 'relative';
      clone.style.paddingRight = '0.6em';
      const trademark = document.createElement('span');
      logo.querySelectorAll('[data-platform-trademark]').forEach(el => el.remove());
      trademark.textContent = '®';
      trademark.style.cssText = 'position:absolute;top:0;right:0;display:inline-block;font-weight:700;'
        + 'font-size:0.38em;line-height:1;letter-spacing:0;'
        + 'font-family:' + styles[0].fontFamily + ';color:' + styles[0].color;
      clone.querySelector('[data-brand-part="second"]').after(trademark);
      const fontLinks = [...document.querySelectorAll('link[rel="stylesheet"]')]
        .map(link => link.href).filter(url => url.startsWith('https://fonts.googleapis.com/'));
      if (!fontLinks.length) throw Error('Original font source missing');
      return {styles, markup: anchor.outerHTML, exportMarkup: clone.outerHTML, fontLinks};
    })()`);
    // An empty document is essential: live-site mutation observers/ad overlays
    // can otherwise contaminate a logo-only capture after a viewport resize.
    await browser.send('Page.navigate', { url: 'about:blank' });
    await new Promise(resolve => setTimeout(resolve, 200));
    const exportHtml = '<!doctype html><html><head><meta charset="utf-8">'
      + original.fontLinks.map(url => `<link rel="stylesheet" href="${url.replace(/&/g, '&amp;')}">`).join('')
      + '<style>html,body{overflow:hidden;background:transparent}</style>'
      + '</head><body style="margin:0;background:transparent"><div id="approved-footer-export" '
      + 'style="position:absolute;left:12px;top:12px;display:inline-block;padding:4px;background:transparent">'
      + original.exportMarkup + '</div></body></html>';
    await browser.evaluate(`document.open();document.write(${JSON.stringify(exportHtml)});document.close();true`);
    await new Promise(resolve => setTimeout(resolve, 1500));
    await browser.evaluate(`(async()=>{await document.fonts.ready;
      if(![...document.fonts].some(f=>f.family.includes('Inter') && f.status==='loaded'))
        throw Error('Isolated original font not loaded'); return true;})()`);
    await browser.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    const clean = await browser.evaluate(`(() => {
      const exportRoot=document.getElementById('approved-footer-export');
      return document.body.children.length===1 && exportRoot.textContent==='SZAKMESTER®.HU'
        && !document.scripts.length;
    })()`);
    if (!clean) throw Error('Unexpected content in isolated logo export');
    const rect = await browser.evaluate(`(() => {
      const r = document.getElementById('approved-footer-export').getBoundingClientRect();
      return {x:r.x,y:r.y,width:r.width,height:r.height};
    })()`);
    const clip = {
      x: Math.floor(rect.x), y: Math.floor(rect.y),
      width: Math.ceil(rect.width), height: Math.ceil(rect.height), scale: 1,
    };
    // Scale the rasterizer, not the capture clip: Chromium's scaled-clip path
    // flattens transparency and rounds fractional CSS widths.
    await browser.send('Emulation.setDeviceMetricsOverride', {
      width: Math.ceil(rect.x + clip.width + 12),
      height: Math.ceil(rect.y + clip.height + 12),
      deviceScaleFactor: 4200 / clip.width, mobile: false,
    });
    await browser.send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    const capture = await browser.send('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: false, clip,
    });
    const captured = Buffer.from(capture.data, 'base64');
    const output = await sharp(captured).withMetadata({ density: 300 }).png().toBuffer();
    const rawBefore = await sharp(captured).raw().toBuffer();
    const rawAfter = await sharp(output).raw().toBuffer();
    if (!rawBefore.equals(rawAfter)) throw Error('Metadata conversion changed logo pixels');
    const metadata = await sharp(output).metadata();
    if (metadata.width !== 4200 || !metadata.hasAlpha || metadata.density !== 300) {
      throw Error('Incorrect approved export dimensions/transparency/density');
    }
    const file = 'szakmester_footer_approved.png';
    await fs.writeFile(`${directory}/${file}`, output);
    await fs.writeFile(`${directory}/approved-footer.json`, JSON.stringify({
      file, sourceUrl, sourceElement: 'header a containing data-brand-part', symbol: '®',
      width: metadata.width, height: metadata.height, density: metadata.density,
      bytes: output.length, sha256: hash(output), typography: original.styles,
      method: 'Direct Chromium capture; original computed styles and loaded Inter font; no redraw or recolor',
    }, null, 2) + '\n');
    console.log(`Original site wordmark + ® exported: ${metadata.width}×${metadata.height}, transparent, 300 dpi; original typography/colors preserved.`);
  } finally { browser.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
