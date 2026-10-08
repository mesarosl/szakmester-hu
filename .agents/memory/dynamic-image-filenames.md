---
name: Dinamikus képfájlnevek
description: A tulajdonos által kért többországos képfájlnév-minták és dinamikus metaadatforrások.
---

The image naming engine must not hardcode `magyarorszag` or `csongrad`. Resolve the country from the active domain/user profile registry and the target posting metadata. Resolve province and city from the location selected during ad setup or profile configuration, and category and business/first name from the authenticated user's actual records.

**Why:** The user explicitly requested multi-country relational metadata rather than fixed Hungarian geography.

**How to apply:** Patch the actual image naming engine and its authenticated metadata integration, not an unconnected replacement class. Validate the active host against the country registry and validate ownership and geographic relationships before using metadata. Keep existing image references working.

Requested filename patterns, with lowercase accent-free metadata:

- Employers: `mestert_keresek_erre_a_munkara_{province}_{city}_{category}_{unique_hash}.webp`
- Workers: `munkat_keresek_{country}_{province}_{user_name}_{category}.webp`
- Masters: `szakmester_szaki_szakember_{country}_{province}_{city}_{category}_{user_name}.webp`

The user's requested examples include `Szeged` → `szeged`, `München` → `munchen`, `Otwock` → `otwock`, and `Varsó` → `warso`. The last spelling is an explicit requested example, not the usual mechanical transliteration `varso`.


## Staged images and collision handling

A draft photo may be uploaded before its location/trade is complete. Preserve its opaque private ID and defer descriptive naming; never fabricate geography or expose a legal name for anonymous workers.

**Why:** Existing registration lets owners add images before all profile fields, and the requested master/worker templates contain no unique suffix.

**How to apply:** Keep unique per-image directories around the exact descriptive basename. Add aliases without removing old bytes before a manifest/database commit; failed processing must retain stored image references. Metadata naming failures must not prevent unrelated profile edits.
