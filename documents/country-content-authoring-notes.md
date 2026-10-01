# Country category description localization notes

## Scope and invariants

The country category content files contain localized descriptions and SEO copy
only. Approved category IDs, parent/child relations, group assignments, and
existing localized labels remain unchanged and are read from
`/tmp/country-content-source/baseline142-content.json`. The generator writes
`parents` and `children` maps keyed by those stable IDs; it does not generate
catalogue labels or UI strings.

Long descriptions are translated from the full Hungarian source without
summarizing away service details. SEO titles and descriptions are written for
the local category and destination country. Copy is plain text. It must not
claim local listings or provider availability, introduce city/institution or
currency details, quote prices, or invent licensing, certification, guarantee,
or professional requirements.

When two approved category labels are identical in a market (for example,
Macedonian parent IDs 65 and 109), the labels remain untouched. The SEO title
uses an already-localized category keyword to distinguish their service scope.

## Source-missing child categories

Children **1**, **2**, and **92** are marked `sourceMissing` in the approved
baseline and have no usable full description. Their full and short copy is
authored neutrally from the already-approved localized category label and its
parent context, not represented as a translation of missing Hungarian prose.
The writing is restricted to ordinary task scope; it does not infer legal,
licensing, certification, or safety requirements.

- **ID 1 — Aluminium windows and doors:** describe replacement and fitting,
  accurate measurement, fitting/alignment, sealing, and checking operation,
  limited to what the label supports.
- **ID 2 — Window replacement and fitting:** describe replacement, fitting,
  alignment, sealing, and practical finish/operation checks without asserting
  a specific window material or installation method.
- **ID 92 — Gas appliance repair and maintenance:** describe the general scope
  of diagnosing, maintaining, and repairing gas appliances. Do not name
  unverified appliance types or assert who is legally allowed to perform work.

The approved per-market wording supplied to the generator is:

| ID | de | at | si | hr / ba | rsLat | rsCyr | me | mk |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Austausch und Montage von Aluminiumfenstern und -türen | Austausch und Montage von Aluminiumfenstern und -türen | Zamenjava in vgradnja aluminijastih oken in vrat | Zamjena i ugradnja aluminijskih prozora i vrata | Zamena i ugradnja aluminijumskih prozora i vrata | Замена и уградња алуминијумских прозора и врата | Zamjena i ugradnja aluminijumskih prozora i vrata | Замена и монтажа на алуминиумски прозорци и врати |
| 2 | Fensteraustausch und Fenstermontage | Fenstertausch und Fenstermontage | Menjava in vgradnja oken | Zamjena i ugradnja prozora | Zamena i ugradnja prozora | Замена и уградња прозора | Zamjena i ugradnja prozora | Замена и монтажа на прозорци |
| 92 | Reparatur und Wartung von Gasgeräten | Reparatur und Wartung von Gasgeräten | Popravilo in vzdrževanje plinskih naprav | Popravak i održavanje plinskih uređaja | Popravka i održavanje gasnih uređaja | Поправка и одржавање гасних уређаја | Popravka i održavanje gasnih uređaja | Поправка и одржување гасни уреди |

## Generation and review trail

The offline generator uses the configured Replit OpenAI integration SDK and
`gpt-5.4-mini`. It checkpoints successful category translations in
`/tmp/country-content-source/translation-cache` so reruns only process missing
entries. Automated checks enforce exact ID coverage, required fields,
non-truncated substantive descriptions, target-script use for Cyrillic
locales, absence of Hungarian city/currency/platform references and
unsupported price or qualification claims, and distinct SEO metadata.