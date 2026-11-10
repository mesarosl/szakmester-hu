---
name: Account identity parity
description: Keep legacy and email-registration identity projections aligned and test both real response paths.
---

Identity/privacy fixes must cover both the legacy account entry point and the newer email-registration entry point. Do not assume a shared function name means both requests load the same implementation.

**Why:** The two entry points load separate copies of their basic helpers. Updating and unit-testing one copy still left the other authenticated response offering a private login identifier as a real first name.

**How to apply:** Verify both authenticated response paths after a projection change. Keep actual supplied names intact, and never silently convert a login identifier into a public application name. Avoid a broad authentication refactor during a targeted live repair.

## Updated login identifiers do not change ownership

The user requires login with the updated email or phone while keeping the same saved profile and own advertisements. Phone login is an alternative identifier plus password, not proof of phone ownership. Never select among duplicate legacy phone numbers by guessing or merge their accounts; require a unique number for an update.

**Why:** Changing contact information must not move advertisements between accounts or silently overwrite independently approved public contact/company information.

**How to apply:** Preserve the immutable account identity across profile, confirmed email and phone updates. Keep login identifiers private unless the advertiser separately chooses them for a public listing. After a password change, retain the current authenticated session and revoke the others.
