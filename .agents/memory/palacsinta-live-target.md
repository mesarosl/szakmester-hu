---
name: Palacsinta live target
description: Do not confuse the Palacsinta React admin with the separate WordPress installation on Loopia.
---

Do not treat the palacsintaklub.hu WordPress installation as the deployment destination for the palacsinta.com React admin without explicit confirmation.

**Why:** The Loopia account contained palacsintaklub.hu but no palacsinta.com directory when checked on 2026-10-05. Both apex and www palacsinta.com HTTPS requests failed certificate validation. Uploading the React build to the similarly named WordPress site could replace a different product.

**How to apply:** Recheck the live domain and FTP inventory before publishing Palacsinta changes. If a verified Palacsinta admin destination is still missing, report the blocker and leave the WordPress installation unchanged.
