# Shared host-selected slogan engine

`config.json` is the authoritative presentation-token configuration. It contains
the owner's exact 14 domain mappings, the existing `masterbun.ro` and
`mojmajstor.eu` aliases, explicit Austrian overrides and five dormant expansion
language entries. Spelling and punctuation are intentional: do not “correct”
owner-approved tokens independently in a country bundle.

Production PHP resolves the active `$_SERVER['HTTP_HOST']` only after stripping
`www.`, normalizing case and validating the optional port. Unknown or malicious
hosts fail explicitly; forwarded-host headers and browser language never select
a country. An Austrian subdomain or the dedicated `/at`, `/austria`,
`/oesterreich` route under a configured German/Austrian shared host selects
`PACKEN WIR'S GEMEINSAM AN!`; normal German routes retain the German token.
The route parameter only controls presentation, never country permissions.

The public JSON endpoint is `php/platform-slogan.php`. A no-store response
prevents cross-host caching. The shared frontend consumer supplies headers,
footers and transparent-logo text wrappers, including elements created after
navigation. Development preview routing is explicit and isolated from the
production host resolver. Existing menus, event handlers and React node
ownership are preserved.

The existing private Field-Sales views include `admin/meghivo.php`, a protected
footer partial using the same existing `canDo('field-sales')` gate. Direct
requests do not render it. This does not send or persist invitations.

The central multi-country print catalog resolves each image's **destination
domain**, not the Hungarian admin host. Otherwise every international image
would receive the Hungarian admin's token. Both consumers read the same config.

All brand names and slogan values are now exact uppercase Unicode tokens.
The latest mandate intentionally changes HU wording to DOLGOZZUNK EGYÜTT!,
Polish spelling to PRACUJMĘ RAZEM!, and the visible Dutch wordmark to WERBIJON.
Existing Dutch URLs and compatibility filenames are not renamed. Brand parts
and suffixes come from the same authority as slogans; `\p{Ll}` validation rejects
mixed-case tokens, including non-ASCII lowercase letters.

Commands:

```
php scripts/slogan-engine/tests.php
node scripts/ad-slider/test-slogans.cjs
node scripts/slogan-engine/build.cjs
node scripts/logo-factory/build.cjs
node scripts/slogan-engine/publish.cjs --live
```

Release uses fresh existing public entries and private footer inclusion points,
staged readback hashes and drift detection. Protected auth/data files are
checked but never replaced. Configuration entries do not register domains,
create new public country pages, activate subscriptions or launch countries.
