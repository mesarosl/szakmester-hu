# HU owner invitations and advertisement lifecycle

Only szakmester.hu is in scope. Do not copy this release to sister sites.

- Owner admin → **Mesterregisztrációk és csomagok** → **Tulajdonosi meghívók**.
  Record the recipient's registration email and whether the personal invitation
  was by the owner's email or phone. An optional invitation email is sent by the
  existing site mailer, not through the owner's personal Gmail account.
- The verified recipient account receives twelve calendar months of Profi at
  approved activation. The public six-month campaign remains separate. Repeated
  recording or approval never starts another year. Existing approved free Profi
  trials can be extended to a year from their original activation; paid/higher
  packages are not downgraded.
- Registration account pages expose worker hide/show controls and owned job
  completion/reopening. Moderation and consent remain mandatory. Account-owned
  jobs do not disappear merely because their requested deadline passes.
- Completed public cards contain only a basic archive. Details, contact data,
  images and full descriptions are excluded by PHP. Detail requests get 410.
  A minimal archive survives removal from the working source list.
- Rules use the existing private registration store and lock. Approved managed
  content is not overwritten by preference changes or publishing.

Checks: `php scripts/owner-invites/test-policy.php`

Disposable browser fixture: `python scripts/owner-invites/qa.py`. It reuses the
registration fixture under ignored generated output and must never be published.

Release: capture current live baselines under
`generated-artifacts/hu-owner-trials/before/`, inspect them, run
`node scripts/owner-invites/publish-hu.cjs --prepare-only`, then run without the
flag. Existing PHP HTML bodies are preserved; only a loader is inserted at the
last body-output boundary and the complete result is linted. Every remote target
is compared before any write; uploads are staged, renamed, read back and removed.
