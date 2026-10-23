# Loopia web protection and incident-review limits

## Verified live scope

The HTTP protection prefix is installed and verified on:

- frisspiac.hu
- szakmester.hu
- fachmeister.eu
- mojmajstor.eu
- masterbun.ro
- dobrymistrz.pl
- werkbijons.eu
- fagyi.com

Only the root `.htaccess` changed. Existing application/routing bytes were
preserved after the prefix; no account, content, SMTP configuration, or user
data was uploaded or deleted. Each successful publication had an FTPS
readback, a working HTTPS homepage with `nosniff`, and four denied-path checks.
Some sensitive paths are intercepted by Loopia's pre-existing WAF instead
of reaching Apache. This is distinguished in the publication receipt.

**mastrolavoro.it is not verified/protected by this release.** Its attempted
change did not pass the HTTP/header check and its original `.htaccess` was
restored. The source contains the prefix ready for a future verified release;
do not mistake that for live activation. No Palacsinta target was changed:
the known WordPress domain is not a verified deployment destination of the
React project.

## What this does, and does not, protect

The prefix denies HTTP access to selected hidden configuration files, source
control directories, database/backup/log extensions, and script paths under
root `uploads/` and `media/`. It also adds MIME-sniffing and referrer headers.
It does not intercept every upload, inspect incoming email, sandbox PHP,
protect every possible storage directory, or prevent a stolen FTP account
from changing the files.

Web access restrictions are **not** server-side execution isolation. If two
applications run as the same filesystem user, a compromised application may
still modify a sibling site's files. Loopia must confirm the execution-user,
filesystem and mail-service isolation. Separate FTP logins alone are not
proof of separate PHP execution identities.

## Frisspiac review

The currently accessible public document root was inventoried read-only over
FTPS. Nineteen PHP/HTML source files were retrieved into private `/tmp`
storage and checked as text, never executed. Its contact form only displays
a browser alert; no mail-sending implementation was found in these files.
The limited signature review found no matching suspicious pattern.

This is **not a malware-free declaration**. Mailboxes, SMTP/authentication
logs, scheduled jobs, provider quarantine, other account directories,
deleted files and the whole hosting filesystem were not inspected. The
reported email incident cannot be attributed or cleared without the
provider's alert or relevant logs. Do not send test mail from suspect code.

## Workspace review

- Limited static payload review: Szakmester public directory, 668 inspected
  files; Fachmeister public directory, 492 inspected files; no matches after
  eliminating false positives from random binary `<?=` bytes.
- Dependency audit: 16 critical, 110 high, 60 moderate and 10 low advisory
  records. These include development tools and repeated advisories for the
  same dependency; they are not proof of live malware. Examples include
  Orval 8.9.1, proxy-addr 2.0.7 and Pillow 12.3.0. Dependencies were not upgraded
  in this incident-containment change; the findings remain unresolved.
- Static-code scanner reported `incomplete: true`; no complete SAST clearance
  can be claimed. Privacy/dataflow scanner returned no findings.

## Legacy cPanel uploader

The legacy source uploader now derives extensions from validated file bytes,
not attacker-controlled filenames/MIME claims, checks dimensions and upload
errors, generates random filenames, and checks write success. The existing
authentication requirement is retained. Twelve image-validation tests pass.

This source fix **was not published**: no corresponding live uploader was
identified in the Frisspiac directory. If this legacy package is deployed,
ship `admin/image-validation.php` together with `admin/upload.php`, verify
GD/fileinfo availability, and verify the actual authenticated upload flow.
This is not an assertion that every project's uploader has been audited.

## Repeatable checks

```sh
node --test scripts/security/loopia-hardening.test.cjs
php scripts/security/image-validation.test.php
node scripts/security/check-payloads.cjs artifacts/szakmester/public
node scripts/security/check-payloads.cjs artifacts/fachmeister/public
```

The static checker returns nonzero on suspect patterns. Findings require
manual review; it never executes or deletes the inspected files. Large
files, symlinks and dependency/vendor directories are skipped and counted.

The publisher requires private, freshly reviewed `/tmp` inventory/baseline
files. It checks live hashes again before its atomic rename and refuses to
overwrite concurrent changes. Do not run it against an old baseline or assume
that a workspace restart preserves private incident evidence.

## Remaining incident response

Obtain the Loopia incident notification and affected-file or mailbox details,
have the provider inspect outgoing-mail/authentication logs and the complete
account, remove confirmed malicious code only after preserving evidence,
and rotate affected credentials through provider/secure secret settings.
Do not post credentials in chat. Suspect devices must be checked before new
credentials are entered on them. Resume new Frisspiac feature work only after
the incident scope has been established.
