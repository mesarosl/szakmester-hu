// Read-only live admin/download check. Credentials/cookies are never printed or saved.
const fs = require('node:fs/promises');
const crypto = require('node:crypto');
const sharp = require('../node_modules/sharp');
const { parseHTML } = require('../node_modules/linkedom');
const { connect } = require('./cdp-client.cjs');
const base = 'https://www.szakmester.hu';
const sha = data => crypto.createHash('sha256').update(data).digest('hex');

(async () => {
  if (!process.env.SZAKMESTER_ADMIN_NEW_PASSWORD) throw Error('Configured admin secret missing');
  const login = await fetch(`${base}/admin/index.php`, {
    method: 'POST', redirect: 'manual',
    headers: { Origin: base, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      login_role: 'admin', login_user: '',
      login_pw: process.env.SZAKMESTER_ADMIN_NEW_PASSWORD,
    }),
  });
  const cookies = login.headers.getSetCookie().map(header => header.split(';')[0]);
  if (login.status !== 302 || !cookies.length) throw Error('Live admin sign-in not confirmed');
  const response = await fetch(`${base}/admin/index.php?tab=brand-logos`, {
    headers: { Cookie: cookies.join('; ') }, redirect: 'manual',
  });
  const html = await response.text();
  const { document } = parseHTML(html);
  const button = document.querySelector('[data-testid="approved-footer-logo-download"]');
  if (!response.ok || !button || button.getAttribute('download') !== 'szakmester-jovahagyott-footer-logo.png') {
    throw Error('Authenticated live admin download control missing');
  }
  const url = new URL(button.getAttribute('href'), `${base}/admin/index.php`);
  if (url.origin !== base || url.pathname !== '/assets/logos/szakmester_footer_approved.png') {
    throw Error('Unexpected logo download URL');
  }
  const fileResponse = await fetch(url);
  const bytes = Buffer.from(await fileResponse.arrayBuffer());
  const local = await fs.readFile('artifacts/szakmester/public/assets/logos/szakmester_footer_approved.png');
  const metadata = await sharp(bytes).metadata();
  if (!fileResponse.ok || !fileResponse.headers.get('content-type')?.includes('image/png')
    || sha(bytes) !== sha(local) || metadata.width !== 4200 || !metadata.hasAlpha || metadata.density !== 300) {
    throw Error('Live PNG failed integrity/format checks');
  }
  const browser = await connect();
  let downloadDirectory;
  try {
    await browser.send('Network.clearBrowserCookies');
    await browser.send('Network.setCookies', { cookies: cookies.map(cookie => {
      const index = cookie.indexOf('=');
      return { name: cookie.slice(0,index), value: cookie.slice(index+1), url: `${base}/`, secure: true, httpOnly: true };
    }) });
    await browser.send('Emulation.setDeviceMetricsOverride', {
      width: 1280, height: 950, deviceScaleFactor: 1, mobile: false,
    });
    await browser.send('Page.navigate', { url: `${base}/admin/index.php?tab=brand-logos` });
    await new Promise(resolve => setTimeout(resolve, 3000));
    const ready = await browser.evaluate(`(() => {
      const card = document.querySelector('[data-testid="approved-footer-logo-card"]');
      const button = document.querySelector('[data-testid="approved-footer-logo-download"]');
      const image = document.querySelector('[data-testid="approved-footer-logo-preview"]');
      return !!(card && button && image?.complete && image.naturalWidth === 4200);
    })()`);
    if (!ready) throw Error('Signed-in live browser logo card/preview missing');
    downloadDirectory = await fs.mkdtemp('/tmp/approved-footer-download-');
    await fs.chmod(downloadDirectory, 0o700);
    await browser.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDirectory });
    await browser.evaluate(`document.querySelector('[data-testid="approved-footer-logo-download"]').click()`);
    let downloaded;
    for (let attempt=0; attempt<40; attempt++) {
      try { downloaded = await fs.readFile(`${downloadDirectory}/szakmester-jovahagyott-footer-logo.png`); break; }
      catch { await new Promise(resolve => setTimeout(resolve, 200)); }
    }
    if (!downloaded || sha(downloaded) !== sha(local)) throw Error('Browser click did not download the exact approved logo');
    await browser.evaluate(`document.querySelector('[data-testid="approved-footer-logo-card"]').scrollIntoView({block:'center'})`);
    const rect = await browser.evaluate(`(() => {
      const r=document.querySelector('[data-testid="approved-footer-logo-card"]').getBoundingClientRect();
      return {x:r.x,y:r.y,width:r.width,height:r.height};
    })()`);
    const screenshot = await browser.send('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: false, clip: { ...rect, scale: 1 },
    });
    await fs.mkdir('screenshots', { recursive:true });
    await fs.writeFile('screenshots/approved-footer-admin-download.png', Buffer.from(screenshot.data,'base64'));
    console.log('PASS: actual signed-in live admin card/preview, download click, downloaded PNG exact hash, 4200px, alpha, 300 dpi.');
  } finally {
    await browser.send('Network.clearBrowserCookies').catch(() => {});
    browser.close();
    if (downloadDirectory) await fs.rm(downloadDirectory, { recursive:true, force:true });
  }
})().catch(() => { console.error('Live admin/download verification failed; private details suppressed.'); process.exitCode = 1; });
