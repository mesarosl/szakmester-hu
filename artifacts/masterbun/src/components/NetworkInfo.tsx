import copy from '../data/network-copy.json';

export function NetworkInfo() {
  return (
    <section className="network-info" id={copy.id} aria-labelledby="network-title">
      <h2 id="network-title">{copy.title}</h2>
      <p>{copy.intro}</p>
      <h3>{copy.whereHeading}</h3>
      <ul className="network-sites">
        {copy.sites.map(site => (
          <li key={site.domain}>
            <strong>{site.url ? <a href={site.url}>{site.domain}</a> : site.domain}</strong>
            <span>{site.country}</span>
            <small>{site.prelaunch ? copy.prelaunchLabel : copy.availableLabel}</small>
          </li>
        ))}
      </ul>
      <aside className="network-vote">
        <h3>{copy.voteHeading}</h3>
        <p>{copy.voteText}</p>
        <a href={copy.voteUrl}>{copy.voteLinkLabel}</a>
      </aside>
    </section>
  );
}