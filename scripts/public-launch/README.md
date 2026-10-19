# Public browsing and registration access

The owner wants public content readable and indexable, positive service copy everywhere, and the November/temporary-registration notice only in the INFO strip. This does not authorize new public profiles, fictitious members, payments or public account creation.

HU is open by explicit owner instruction: no prelaunch registration code and no general submission pause on szakmester.hu. E-mail verification, authenticated writes, CSRF, validation and moderated publication remain required. The old code policy below is historical for HU; it must not be restored by a shared release.

Outside HU there are no valid registration codes. The code endpoint, `worker-account.php` (`register`, `verify`), `master-onboarding.php` (`start`, `complete`) and every `submit.php?type=register-*` action remain closed unless separately authorized. Existing status, authenticated private drafts and non-registration insurance requests are not blocked.

`copy.cjs` holds translated copy and the narrowly scoped availability-text cleaner. The production presentation layer retains React DOM ownership, all navigation, ordinary INFO rotation and demo labelling. It gates only account-registration controls; public service presentations remain visible.

Run `node scripts/public-launch/test.cjs` and `node scripts/public-launch/sync-local.cjs` after changing the shared templates. Preview asset sources are root-relative: Vite prefixes them; `%BASE_URL%` would produce a duplicated preview prefix.

The targeted FTPS publisher captures and verifies live baselines, stages uploads, reads them back and compares protected live data. It modifies existing public HTML only, adds its isolated JS/CSS/PHP assets, and prepends its early hook to existing account entry points. It does not activate an absent country app or overwrite admin-managed records.

Commands:
- `node scripts/public-launch/release.cjs --capture`
- `node scripts/public-launch/release.cjs`
- `--site=szakmester` limits a run; multiple `--site=` arguments are supported.
- `--root-only` updates the existing root entries without crawling nested static documents.

Never enable codes automatically in November. Code issuance and reopening registration require the owner's explicit approval.

The Replit preview API has the same early freeze in `artifacts/api-server/src/routes/szakmester-auth.ts` before its legacy account-writing handlers. Registration and new email activation are rejected; login/logout/account reads stay on their existing paths.
