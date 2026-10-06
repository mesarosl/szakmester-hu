---
name: Central category authority
description: The owner's central-only SQL direction overrides the earlier country-by-country category-storage approach.
---

The global category pack belongs exclusively to the central szakmester.hu SQL repository. International domains must read that repository through host-selected translations, not receive standalone database layers or independently seeded copies.

**Why:** The user explicitly issued “TARGET ONLY THE CENTRAL SYSTEM (SZAKMESTER.HU)” and prohibited satellite database layers. This supersedes the earlier JSON/PHP architecture choice for this category-pack work.

**How to apply:** Keep seeding, schema changes and write authority in the primary backend. Host lookup selects a translation, never a database. Preserve existing IDs, slugs, admin-owned values, profiles and tokens. Do not automatically apply this infrastructure change to satellite stores under the general sister-site synchronization preference.

Marketing nodes such as mesterek-szakemberek.hu remain fully static HTML SEO landing pages whose links forward traffic to verified active category paths on szakmester.hu.

**Why:** The user explicitly restricted their role to SEO and forwarding traffic to the core portal.

**How to apply:** Do not turn them into platforms, install database connections or replace their landing pages as part of category injection. Distinguish source/development verification from a published primary-host SQL cutover; source changes alone do not establish that production has switched storage.
