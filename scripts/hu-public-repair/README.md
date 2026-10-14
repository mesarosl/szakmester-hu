# Szakmester.hu public repair integration

These are dependency-free, HU-only browser modules. They do not alter React-owned
nodes, the legacy page scripts, backend code, or any sister-site behavior.

## Activation and order

1. Include `scripts/hu-public-repair/public.js` on the Szakmester.hu root/home
   document and the static deep-link document, **after the React page bundle**.
   The module creates its own stylesheet link for `public.css`.
2. Include `scripts/hu-public-repair/tips.js` on those same HU documents **after
   `scripts/daily-tips/client.js`**. It adds sharing to the existing open tip
   dialog without replacing its article body or images. It loads `tips.css`.
3. On the HU native admin pages only, create the dedicated
   `#hu-masters-admin-overview` mount and set
   `window.HuMastersAdminConfig = {endpoint:"?tab=platform-category-ads",csrf:"opaque",country:"hu"}`
   before loading `scripts/hu-public-repair/admin.js`. It runs only for the
   `masters` and `platform-category-ads` tabs and loads `admin.css`. Do not mount
   over the existing native table or other admin sections.
4. If the existing old platform-category-ad renderer is also included on HU,
   remove only that legacy renderer's HU script activation as a separate
   integration change to avoid duplicate own-company cards. Leave it enabled on
   every other country/site. The repair itself does not edit it.

Optional attributes: `data-endpoint="/php/hu-public-masters.php"` and
`data-styles="/scripts/hu-public-repair/public.css"` on `public.js`;
`data-styles="/scripts/hu-public-repair/tips.css"` on `tips.js`. For an
explicitly opted-in Replit HU preview, set `data-preview="hu"` on both public
and tips scripts; production host allowlisting remains strict by default. A Messenger
web dialog is only offered if the operator supplies a real
`data-messenger-app-id` value; no app ID is assumed or fabricated.

## Placement and behavior

- Homepage: append-only child container inside
  `[data-testid="status-home-top-empty"]` or
  `[data-testid="home-master-slots"]`; newest eight approved records by
  `approvedAt`, including own company records with a visibly distinct label.
  On the editorial homepage, only obsolete placeholder children in that slot
  and the old paused-profile copy are suppressed. Existing React parents and
  the rest of the page remain intact.
- Master search: add a separate section in the existing search main, before
  `.master-search__guide` when present. It watches URL/hash query changes and
  existing input/select controls (including the React page's test-id controls),
  and supports category, subcategory, city, county, and text filtering. City
  and county filters use exact normalized/slug matches rather than substring
  matches, so Budapest cannot match Pest by accident.
- Deep link: `?master=<id>` or a hash-route `master=<id>` opens only a record
  returned by the approved-public endpoint.
- Tip deep links accept both `?tip=<id>` and the existing `?daily-tip=<id>`.
  Tip shares always use the canonical
  `https://www.szakmester.hu/?tip=<id>#/tippek-trukkok` URL.
- Dialog and cards: `window.HuPublicRepair.openMaster(record)`,
  `window.HuPublicRepair.renderCards(records, container)`,
  `window.HuPublicRepair.openTip(article)`, and
  `window.HuPublicRepair.share({title,text,url}, trigger)`.
- Native sharing is called directly from the user's button gesture. iOS may
  offer installed apps such as Messenger; the browser cannot guarantee which
  apps appear. When native sharing is unavailable, supported web/app links,
  email, and copy-link are offered. Messenger is not forced into an app URL.

## Data contract

`GET /php/hu-public-masters.php` returns
`{ok:true,records:[{id,kind:"master"|"platform",name,category,categorySlug,categoryId,city,county,description,imageUrl,phone,email,website,approvedAt,publicUrl,subcategories}]}`.
The endpoint must return approved public rows only. `platform` rows are
operator-owned advertisements and are always labeled as such; they are not
represented as human registrations.

The admin module expects the configured endpoint to accept
`action=platform-state&country=hu` GET and the existing
`action=platform-save&country=hu` POST contract. It sends
`X-CSRF-Token`, the current optimistic `revision`, explicit status/dates/payment
fields, and only uploads a user-selected PDF. Invoice sending is separate from
payment status; after uncertain send results, sending stays blocked until a
successful state refresh reconciles the invoice.
Payment is left unrecorded unless the operator explicitly chooses `pending` or
`paid`; absent legacy payment data is never displayed as a liability. The
editable owner-email default is the existing `szamla@szakmester.hu` copy
address. `notify-owner` sends an administrative billing summary, not a legal
invoice, and does not change invoice acceptance or payment status.
The owner-email value accompanies PDF upload and is sent with the stored invoice
when sending it. `notify-owner` uses its own notification status and never
changes the invoice `status` or `paymentStatus`.

## Syntax checks

Run from the workspace root:

```sh
node --check scripts/hu-public-repair/public.js
node --check scripts/hu-public-repair/tips.js
node --check scripts/hu-public-repair/admin.js
```
