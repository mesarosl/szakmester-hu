# Live HU source cleanup

This procedure is for **szakmester.hu only**. It does not publish a locally rebuilt
React frontend, modify databases or inspect user records.

## Source and safety boundaries

- The current Loopia dispatcher, HTML, PHP helpers and browser scripts are the
  source of the running site. Local templates are not assumed to match them.
- `live-source-inventory.cjs` uses read-only FTPS. Unlike the older `audit.cjs
  --live-read-only`, it does **not** upload a temporary SQL helper.
- Private data, accounts, databases, uploaded images, vendor trees and other
  countries are outside this cleanup.
- All non-versioned source files are conservative dependency roots, including
  separate native/admin pages. Referenced versioned scripts are followed
  transitively. Dynamic directory-based code discovery blocks automatic pruning.
- Only the explicitly reviewed filename families and the named old root entries
  are candidates. An old name, empty table or missing homepage reference alone
  is not sufficient evidence.

## Commands

```sh
node --test scripts/hu-cleanup/live-entry-repair.test.cjs
node scripts/hu-cleanup/live-source-inventory.cjs
node scripts/hu-cleanup/publish-live-source-cleanup.cjs prepare
# Review the private reference report and manifest before this step:
node scripts/hu-cleanup/publish-live-source-cleanup.cjs apply
```

If EPSV data transfers repeatedly time out, add `--pasv` to preparation and
publication. This selects IPv4/PASV without disabling TLS or certificate checks.
The publisher deliberately pins the reviewed candidate count and PHP boundaries:
a future cleanup needs a fresh review, not weakened guards.

Discovery and preparation are read-only on Loopia. Preparation stores private
working copies under `/tmp/szakmester-live-cleanup`; they are not app artifacts.
The apply step verifies the three current entry hashes, checks dependency
presence/sizes, creates and reads back a compressed backup as ordered,
individually hashed parts **outside public_html**, atomically replaces the three reviewed entries, and checks each
candidate's SHA before deleting it. It then verifies the retained dependencies.
The private restore manifest lists every part and the complete archive SHA.
Readbacks use fresh FTPS connections; long batches periodically reconnect.

The retirement rule requests a 301 from the old `index.static.html` URL to the
canonical HTTPS homepage. Verify the raw HTTP status independently; displaying
the current homepage in a screenshot is not by itself proof of a redirect.
The retired diagnostic/staging PHP paths return 404 instead of executing an
outdated copy. Existing security rules, active script order, public menus and
approved data are preserved.

Release results go to the ignored
`generated-artifacts/hu-live-source-repair/release.json`. That report is an FTPS
verification record, not proof that every signed-in user journey passed.
Use independent public HTTPS/browser checks as well. A workspace network timeout
does not prove the public site is unavailable.

Interrupted preparation may reuse completed local backups. Every reused copy's
SHA is still checked against the server before deletion. Do not blindly repeat
an interrupted **apply**: inspect its release journal and current live state first.
After verified backup and installation of all three entries, `resume-prune
--pasv` can finish the remaining candidates without replacing entries or repeating
the backup. It checks the installed hashes and private restore manifest first,
uses at most three independent single-transfer connections, and serializes
atomic journal writes. It verifies retained dependency hashes at completion.
The guarded `retain-contact --pasv` finalization preserves the existing telephone
in the operational error fallback and matches the no-JS registration notice to
the already-published info strip; it does not change account permissions.

Local static build templates remain build inputs; do not mistake an input named
`index.static.html` for permission to republish the retired alternate live entry.
