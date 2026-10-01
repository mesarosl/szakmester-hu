# Country information and legal-content provenance

## Delivery and UI contract

This work adds information data only; it does not change routes, public UI,
submissions, account flows, hosting, or deployment.

Both modules export `COUNTRY_INFO_CONTENT`, keyed by locale. Every locale has
`labels`, `contact`, and `pages`; each page is exactly:

```ts
{
  title: string;
  lead: string;
  sections: Array<{ title: string; paragraphs: string[] }>;
}
```

The nine page keys, present in every locale, are `information`, `privacy`,
`cookies`, `terms`, `about`, `contact`, `howItWorks`, `advertising`, and
`imprint`. `labels.pages` maps those keys to localized navigation labels.
`contact` includes the existing configured `publicEmail`, identifies its
source, explicitly sets `emailDeliveryVerified: false`, and leaves `phone`
and `postalAddress` null. The configured email may be displayed only with
that caveat until its deliverability and permitted use are confirmed.

* `artifacts/fachmeister/src/data/country-info-content.ts`:
  `FachmeisterInfoLocale` is `"de-AT" | "de-DE"`. The UI mapping is `/at` →
  `de-AT`, `/de` → `de-DE`.
* `artifacts/mojmajstor/src/lib/country-info-content.ts`:
  `MojMajstorInfoLocale` is `"si" | "hr" | "ba" | "rs-Latn" | "rs-Cyrl" |
  "me" | "mk"`. The existing catalogue's Serbian keys are `"rs-lat"` and
  `"rs-cyr"`; UI code must map those to `"rs-Latn"` and `"rs-Cyrl"`.

The operator/brand name in `labels.brand` is only the website's existing
brand/domain, not a verified legal entity. Do not turn it into the provider's
legal name. The copy deliberately describes a readable pre-launch country
catalogue and does not promise active listings, user accounts, submissions,
mediation, advertising inventory, prices, response times, or a launched
marketplace. The terms, privacy, cookie and imprint text are honest
pre-launch disclosures, not a claim that a complete legal review has taken
place.

## Sources checked

* `replit.md`, especially the public pre-launch policy: country sites should
  expose readable, registration-free public information, while registration
  and submissions remain closed and unapproved data must not be published.
* Fachmeister `src/pages/CountryPublicPages.tsx` and `src/lib/country-routes.ts`:
  separate AT/DE country catalogue copy and country-scoped paths; its empty
  state explicitly says unapproved public profiles and submissions are not
  available.
* MojMajstor `src/pages/CountryPage.tsx`, `src/lib/country-catalogue.ts`,
  `src/lib/country.ts`, and `src/components/layout/Layout.tsx`: country
  catalogue locales, Serbian script choice, country-route layout isolation,
  and the explicit pre-launch message that profiles, advertisements and
  requests are unavailable.
* Both applications' `src/index.css` and `index.html`: Google Fonts are
  requested from `fonts.googleapis.com` and `fonts.gstatic.com`. MojMajstor's
  CSS also imports Google Fonts.
* Both `src/lib/static-fetch-interceptor.ts` files and country-page code:
  country listing/search routes, local browser behavior and submission paths.
* Existing `src/hooks/useSiteConfig.ts` and HTML metadata: current configured
  email strings are `info@fachmeister.eu` and `info@mojmajstor.eu`. Their
  operational delivery has not been tested.
* Existing Hungarian legal-page files in the two artifacts and the
  corresponding `szakmester` pages. Those pages contain country/operator,
  date, retention, cookie, payment, contact and compliance claims which are
  not reliable evidence for these country catalogues. The new copy does not
  carry those claims forward.

## Browser processing reflected in the copy

The disclosures are scoped to the prepared country catalogue routes, not
assertions about every legacy route or administrator screen in either app.

* **Search and location:** catalogue search filters the locally available
  category data in the page; the country catalogue code does not call the
  browser GPS/geolocation API. The country catalogues do not ask for precise
  device location. A search string is kept in page state rather than saved as
  a persistent search profile.
* **Local storage:** the Serbian country page remembers the visitor's chosen
  Latin/Cyrillic script under `mojmajstor:serbian-script`; the choice is also
  reflected in its `script` URL parameter. The legal text distinguishes this
  from a cookie. Other source components use storage in other areas, but the
  country-page layout bypasses the shared hub layout; their behavior must not
  be silently described as country-catalogue behavior.
* **Cookies and analytics:** neither reviewed country catalogue implements a
  cookie-consent panel or sets analytics/advertising cookies. No analytics
  provider is assumed. Both artifacts contain an unused sidebar UI component
  with cookie-writing code, which is not evidence that it runs on these
  country routes. Fachmeister's `AdSenseAutoAds` explicitly returns `null`;
  advertising-unit code exists elsewhere and can load Google's ad script only
  when a publisher ID and slot are configured. The scoped catalogue pages do
  not use those units.
* **External resources:** Google Fonts is loaded remotely. A browser makes
  requests to Google to retrieve font resources; the provider's actual
  handling, transfer mechanism, legal basis and any consent requirement still
  need an operator/legal review. The copy does not claim that remote fonts are
  local, cookieless in every configuration, or legally compliant.
* **Network logs:** normal page delivery necessarily makes network requests.
  The code reviewed does not establish which hosting or delivery provider
  logs which fields, the actual log retention, or the controller's legal
  basis. The copy therefore identifies these as facts to verify rather than
  asserting a retention period or asserting that logs are or are not kept.
* **IP-location source not used by country routes:** `mojmajstor/src/pages/EuropeMapLanding.tsx`
  contains a fetch to `ip-api.com` and `localStorage` dismissal state, but
  source search found no route importing that component in the current
  `App.tsx`. It is not described as active geolocation for the country
  catalogue. Re-check route reachability before any future disclosure change.

## External blockers — required before legal pages can be treated as complete

These are substantive missing facts, not copy-editing tasks. Do not fill them
with the brand, a guessed address, placeholders presented as real details, or
legacy page values.

1. **Identify the actual operator for each country site.** Supply the
   registered legal name, legal form, jurisdiction, registered and postal
   address, and the person(s) authorised to represent it. Confirm whether AT,
   DE, SI, HR, BA, RS, ME and MK have the same operator or distinct local
   providers.
2. **Verify direct contact routes.** Test the configured email inboxes and
   confirm who monitors them, their allowed purpose, and whether they are
   suitable for privacy requests, service questions and legal notices. Supply
   any public telephone number only if it is real and intended for that
   purpose. The source code's old phone/address values are not verified.
3. **Complete each country's provider/imprint details.** Have local counsel
   identify the applicable mandatory provider disclosures and provide
   verified company/register identifiers, registration authority, applicable
   VAT/tax details, trade or professional authorisations, supervisory or
   chamber details, and responsible/editorial/contact persons where legally
   required. Which fields apply depends on the actual provider and service;
   none has been assumed here.
4. **Name the privacy controller and any required representatives.** Confirm
   the controller's full identity and address, a working privacy contact,
   whether a data-protection officer is appointed or legally required, and
   whether a representative is required for any relevant territory. Verify
   local privacy rights and regulator/escalation details separately for EU
   and non-EU country deployments.
5. **Inventory actual infrastructure and processors.** Identify the production
   host, CDN, static/PHP/API/mail services, database and backups, access
   controls, contractual processors, data locations, cross-border transfers
   and safeguards. Document actual request/server logs, fields collected,
   purposes, lawful bases, retention/deletion periods and security measures.
   The code alone cannot prove those operational facts.
6. **Make a page-by-page third-party inventory.** Confirm whether remote
   Google Fonts will remain, be self-hosted, or require a consent/transfer
   arrangement; inspect the exact live CSP, font requests and provider terms.
   Verify actual AdSense publisher/slot configuration, any other advertising,
   embeds, social widgets, pixels or analytics on each country route. The
   current copy makes no fake analytics claim and does not infer a service
   merely because an unused component or a conditional integration exists.
7. **Approve actual launch functionality before final terms.** Confirm which
   profile, account, listing, application, contact, payment, advertising and
   moderation features will really launch, who receives submitted content,
   applicable fee/refund/cancellation arrangements, content rights, complaint
   and removal processes, consumer disclosures, dispute/ADR route, governing
   law and forum. No pricing, fee, service or launch date has been invented.
8. **Obtain country-specific legal review and approval.** Counsel/operator
   must review the final translated disclosures against the real operator,
   processing, consumer rules, electronic communications/cookies,
   intermediary/platform duties and deployed service. This copy is not legal
   advice, a compliance certificate, or a substitute for that review.

## Existing facts deliberately rejected as unverified

Older pages contain conspicuously example-like addresses and telephone
numbers as well as unsupported company identities, dates, compliance claims,
analytics/cookie lists, retention periods, pricing and service promises. For
example, older content uses street names such as “Fachmeister Straße 1” and
“Primjer ulica 1”, and phone values such as `+43 1 234 5678` and
`+385 1 234 5678`. Those values are not copied into the new modules. The
configured email strings are disclosed only with their source and the
explicit unverified-delivery status described above.