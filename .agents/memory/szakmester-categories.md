---
name: Szakmester categories shared source
description: Where category data lives, how many, and which components import from it
---

## Rule
All category data for szakmester.hu lives in ONE place:
`artifacts/szakmester/src/lib/categories.ts`

**Why:** Categories used to be duplicated in 5 files (HungaryMap, MesterRegisztracio, MunkakersoRegisztracio, Szakmesterek, MunkatKeresok), causing drift. Now they all import derived helpers from the shared file.

## Current count: 74 categories
- 🏠 Ház & Lakás: 30 (villany, viz, gáz, kőműves, vakoló, gipsz, festő, tapétázó, burkoló, padlós, ács, tetőfedő, szigetelő, asztalos, lakatos, riasztó, klíma, napelem, medence, kútfúrás, beépített bútor, garázskapu, ablakcsere, lomtalanítás, fa kivágás, tűzifa, takarítás, kertész, belsőépítész, vízszigetelés)
- 🚗 Autó & Jármű: 14 (autószerelő, fényező, kárpitos, gumis, kézi automosó, autóbontó, villamossági, üvegcsere, klímatöltés, futómű, vontatás, diagnosztika, műszaki, teherautó)
- ⭐ Egyéb: 30 (fodrász, körmös, műszempilla, kozmetikus, sminktetoválás, tetováló, masszőr, személyi edző, jóga, kutyaszalon, állatsétáltató, babysitter, idős gondozó, virágüzlet, szállítás, szakács, rendezvény, esküvő, fotós, zenész, fordító, könyvelő, ügyvéd, informatikus, közösségi média, varrónő, nyelvtanár, pincér, kisüzlet, egyéb)

## DB seed
`scripts/src/seed-szakmester-categories.ts` — run with:
```
pnpm --filter @workspace/scripts exec tsx src/seed-szakmester-categories.ts
```
Uses `onConflictDoUpdate` on slug — safe to re-run anytime.

## Derived exports (use these in components)
- `HAZ_TRADES`, `AUTO_TRADES`, `EGYEB_TRADES` → HungaryMap icon grids
- `MESTER_CATEGORY_GROUPS` → MesterRegisztracio (group/items shape)
- `MUNKAS_CATEGORIES` → MunkakersoRegisztracio (flat id/emoji/label)
- `SZAKMESTER_CATEGORY_GROUPS` → Szakmesterek (groups with slug/name/emoji)
- `MUNKAKERESO_SPECIALTIES`, `MUNKAKERESO_EMOJI_MAP` → MunkatKeresok

**How to apply:** When adding/editing a category, only edit `categories.ts` and re-run the seed script. Never add categories directly to individual component files.
