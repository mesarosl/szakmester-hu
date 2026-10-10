// Temporary browser-only fixture: never creates or edits published records.
const { connect } = require("../logo-factory/cdp-client.cjs");
const markets = require("./markets.cjs");
async function run() {
  const live = process.argv.includes("--live");
  const requested = process.argv.find(arg => arg.startsWith("--sites="))?.slice(8).split(",");
  const sites = (live ? Object.entries(markets).filter(([site]) => site !== "mastrolavoro") : [["szakmester", "preview"]])
    .filter(([site]) => !requested || requested.includes(site));
  if (!sites.length) throw Error("No configured active site selected");
  const browser = await connect();
  try {
    await browser.send("Network.enable");
    await browser.send("Network.setCacheDisabled", { cacheDisabled: true });
    await browser.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    for (const [site, host] of sites) {
      await browser.send("Page.navigate", { url: live ? "https://www." + host + "/" : "http://127.0.0.1:80/" + site + "/" });
      for (let attempt = 0; attempt < 60; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 200));
        if (await browser.evaluate("document.readyState === 'complete' && typeof window.SiteContentProtection === 'object'")) break;
      }
      const result = await browser.evaluate(`(async () => {
        const main = document.querySelector('main') || document.body.appendChild(document.createElement('main'));
        const article = document.createElement('article');
        article.innerHTML = '<span class="company-name">TESZT – nem valódi hirdető</span><a href="tel:+36000000000"><span>+36 00 000 0000</span></a><a href="mailto:test@example.invalid" style="background-color:green;color:black">test@example.invalid</a><a href="viber://chat?number=%2B36000000000">Viber</a><a href="https://wa.me/36000000000">WhatsApp</a><a href="tel:+36000000000" hidden>Hidden contact</a><a href="tel:+36000000000" class="hidden selectable-contact contact-intent">Hidden class</a><p>Protected article text</p>';
        main.appendChild(article);
        await new Promise(resolve => setTimeout(resolve, 150));
        try {
          const links = [...article.querySelectorAll('a')], span = links[0].querySelector('span');
          const selection = window.getSelection();
          selection.removeAllRanges();
          const event = (target, type, options = {}) => target.dispatchEvent(type === 'keydown'
            ? new KeyboardEvent(type, { bubbles: true, cancelable: true, ...options })
            : new Event(type, { bubbles: true, cancelable: true }));
          const nested = event(span, 'copy'), blocked = event(article.querySelector('p'), 'copy');
          const range = document.createRange();
          range.selectNodeContents(span);
          selection.addRange(range);
          const bodyCopy = event(document.body, 'copy'), ctrlC = event(document.body, 'keydown', { key: 'c', ctrlKey: true });
          const macC = event(document.body, 'keydown', { key: 'c', metaKey: true });
          selection.removeAllRanges();
          const mixed = document.createRange();
          mixed.setStart(span.firstChild, 0);
          mixed.setEnd(article.querySelector('p').firstChild, 5);
          selection.addRange(mixed);
          const mixedBlocked = !event(document.body, 'copy');
          selection.removeAllRanges();
          return {
            active: document.documentElement.classList.contains('site-content-protected'),
            nested, bodyCopy, ctrlC, macC, blocked, mixedBlocked,
            company: event(article.querySelector('.company-name'), 'copy'),
            selectable: getComputedStyle(span).userSelect,
            buttons: links.slice(0, 4).every(link => link.classList.contains('contact-intent') && link.getBoundingClientRect().height >= 44),
            emailColor: getComputedStyle(links[1]).backgroundColor,
            emailText: getComputedStyle(links[1]).color,
            hidden: getComputedStyle(links[4]).display,
            hiddenClass: getComputedStyle(links[5]).display,
            hrefs: links.slice(0, 4).map(link => link.getAttribute('href'))
          };
        } finally { window.getSelection().removeAllRanges(); article.remove(); }
      })()`);
      if (!result.active || !result.nested || !result.bodyCopy || !result.ctrlC || !result.macC || result.blocked ||
          !result.mixedBlocked || !result.company || result.selectable !== "text" || !result.buttons ||
          result.emailColor !== "rgb(16, 31, 66)" || result.emailText !== "rgb(255, 255, 255)" ||
          result.hidden !== "none" || result.hiddenClass !== "none" ||
          result.hrefs.join("|") !== "tel:+36000000000|mailto:test@example.invalid|viber://chat?number=%2B36000000000|https://wa.me/36000000000") {
        throw Error(host + ": contact/protected text/hidden visibility check failed: " + JSON.stringify(result));
      }
      console.log("PASS " + host + ": nested and body-target copy, Windows/Mac shortcuts, company names, protected/mixed text, four intents, mobile buttons, hidden contacts unchanged.");
    }
  } finally {
    await browser.send("Network.setCacheDisabled", { cacheDisabled: false });
    browser.close();
  }
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });
