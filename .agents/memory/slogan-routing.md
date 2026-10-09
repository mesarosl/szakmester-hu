---
name: Shared slogan authority
description: Exact owner-approved host tokens, legacy aliases, multi-country export scope and live acceptance.
---

Use the owner's exact domain-specific slogan spellings and punctuation; do not independently normalize Polish wording or replace the supplied Romanian/Turkish phrases. Browser language and forwarded-host headers must not select production slogans. Future-language entries are seeds, not country-activation permission.

All visible branding tokens must be uppercase, including Unicode letters. The
owner's exact current matrix overrides older artwork and remembered quotes.
Visible Dutch branding may change without renaming a working domain or filename.

**Why:** The owner explicitly supplied a mandatory mapping after independent country tables and print exports diverged.

**How to apply:** Change the common configuration and its consumers together, preserving the existing real domains as explicit aliases where supplied names differ. A new alias never authorizes renaming the brand, moving DNS or launching a country.

The central multi-country admin's exports use each logo's destination host, not the active Hungarian admin host.

**Why:** Applying the otherwise correct active-host rule to all assets in one Hungarian gallery would restore Hungarian slogans on every foreign logo.

**How to apply:** Active HTTP_HOST chooses public/private page tokens; a catalog item explicitly resolves its own destination domain from the same authority.

Serbian .RS and legacy .EU require separate asset contexts, even though their
brand and language are identical. Download availability must validate token
metadata and file hashes, not merely image dimensions.

**Why:** Brand/language-only matching selected an EU-labelled image for RS; a
failed regeneration could otherwise make old mixed-case images downloadable.

**How to apply:** Assert each requested host's identity/domain label and refuse
stale PNGs after a generation failure instead of serving a same-size fallback.

A public homepage returning 200 and a successful FTP readback do not prove the uploaded PHP endpoint is served by that domain.

**Why:** Existing placeholder homepages were reachable while newly uploaded endpoint paths still returned 404.

**How to apply:** Require the public endpoint's JSON token and the rendered consumer, rather than treating uploaded bytes or homepage reachability as live completion. Do not silently change hosting/domain routes to compensate.
