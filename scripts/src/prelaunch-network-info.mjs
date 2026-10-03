/** Static, indexable network information; existing server-backed poll stays external. */
export function renderNetworkInfo(copy) {
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  if (copy.sites.length !== 7 || new Set(copy.sites.map(site => site.domain)).size !== 7) {
    throw new Error('Expected all seven work-portal domains, without duplicates.');
  }
  for (const url of [...copy.sites.map(site => site.url).filter(Boolean), copy.voteUrl]) {
    if (!url.startsWith('https://')) throw new Error('Only public HTTPS network links are allowed.');
  }
  return `<section class="network-info" id="${escape(copy.id)}" aria-labelledby="network-title">
    <h2 id="network-title">${escape(copy.title)}</h2><p>${escape(copy.intro)}</p>
    <h3>${escape(copy.whereHeading)}</h3>
    <ul class="network-sites">${copy.sites.map(site => `<li>
      <strong>${site.url ? `<a href="${escape(site.url)}">${escape(site.domain)}</a>` : escape(site.domain)}</strong>
      <span>${escape(site.country)}</span><small>${escape(site.prelaunch ? copy.prelaunchLabel : copy.availableLabel)}</small>
    </li>`).join('')}</ul>
    <aside class="network-vote"><h3>${escape(copy.voteHeading)}</h3><p>${escape(copy.voteText)}</p>
      <a href="${escape(copy.voteUrl)}">${escape(copy.voteLinkLabel)}</a>
    </aside>
  </section>`;
}