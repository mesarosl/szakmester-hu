---
name: Dinamikus képfájlnevek
description: A tulajdonos által kért többországos képfájlnév-minták és dinamikus metaadatforrások.
---

A tulajdonos kötelező szabálya: „az összes kép méretezése felhelyezés közben
és a nevek átírása a megfelelő névre”. Minden oldalra felhelyezett képnek
kisebb, webre optimalizált változat és beszédes fájlnév kell; ne legyen például
„slide 4653537”. A név az adott weboldal márkáját, országát és a képen szereplő
szakmát/kategóriát tükrözze, például „szakmester-magyarorszag-haz-es-lakas-mesterei”.

**Why:** A tulajdonos ismételten kérte; a keresőkben megjelenő képek neve is
érthető és az oldalhoz illő legyen.

**How to apply:** Új vagy lecserélt webes képnél a publikáció része legyen az
optimalizálás és a megfelelő átnevezés. Kategória-illusztrációnál az országos
márka és kategória a forrás; fiókképeknél az alábbi hiteles metaadatszabályok
maradnak. Ne nagyíts az eredeti felbontás fölé, és a ténylegesen megjelenő
képhivatkozásokat is váltsd az új nevekre.

The image naming engine must not hardcode `magyarorszag` or `csongrad`. Resolve the country from the active domain/user profile registry and the target posting metadata. Resolve province and city from the location selected during ad setup or profile configuration, and category and business/first name from the authenticated user's actual records.

**Why:** The user explicitly requested multi-country relational metadata rather than fixed Hungarian geography.

**How to apply:** Patch the actual image naming engine and its authenticated metadata integration, not an unconnected replacement class. Validate the active host against the country registry and validate ownership and geographic relationships before using metadata. Keep existing image references working.

Requested filename patterns, with lowercase accent-free metadata:

- Employers: `mestert_keresek_erre_a_munkara_{province}_{city}_{category}_{unique_hash}.webp`
- Workers: `munkat_keresek_{country}_{province}_{user_name}_{category}.webp`
- Masters: `szakmester_szaki_szakember_{country}_{province}_{city}_{category}_{user_name}.webp`

The user's requested examples include `Szeged` → `szeged`, `München` → `munchen`, `Otwock` → `otwock`, and `Varsó` → `warso`. The last spelling is an explicit requested example, not the usual mechanical transliteration `varso`.

Minden szakmester-, munkakereső-, termék-, bérlési és munkafeladási hirdetésre kiterjed a szabály: az újonnan feltöltött támogatott képek valódi WebP-ként és beszédes névvel legyenek tárolva, ne pusztán átnevezett JPG-ként.

**Why:** A tulajdonos ezt az öt hirdetéstípust külön felsorolta, és a Google-képkeresőben is megtalálható saját képeket kért.

**How to apply:** A tényleges szerveroldali képkódolást, MIME-típust, elnevezést, nyilvános képleírást és keresőrobot-hozzáférést együtt ellenőrizd. A piszkozat és a privát kép nem lehet indexelhető. A meglévő képek tömeges visszamenőleges cseréje külön művelet; a régi hivatkozások ne sérüljenek.


## Staged images and collision handling

A draft photo may be uploaded before its location/trade is complete. Preserve its opaque private ID and defer descriptive naming; never fabricate geography or expose a legal name for anonymous workers.

**Why:** Existing registration lets owners add images before all profile fields, and the requested master/worker templates contain no unique suffix.

**How to apply:** Keep unique per-image directories around the exact descriptive basename. Add aliases without removing old bytes before a manifest/database commit; failed processing must retain stored image references. Metadata naming failures must not prevent unrelated profile edits.
