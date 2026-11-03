# szakmester.hu — ELSŐDLEGES PROJEKT

> **Ez a repl fő projektje: szakmester.hu** — Magyarország szakember-kereső portálja.
> Megrendelők és helyi szakemberek összekapcsolása. Villanyszerelőtől a kőművestig, minden szakma egy helyen.
>
> A replben más projektek is vannak (fagyi.com, palacsinta.com) — ezek másodlagosak.

## Kötelező forrás és másolási sorrend

- A valódi, hiteles változat a **https://www.szakmester.hu/** éles oldal. Az itteni projekt és előnézet csak mentés, nem másolási forrás.
- Minden másolás a **www.szakmester.hu éles oldaláról** történjen, ne az itteni szerverről vagy helyi mentésből.
- Előbb az oldal teljes tartalmát és funkcióit kell átvinni és ellenőrizni; a nyelvi fordítás csak ezután folytatható.
- Ez a tulajdonos kötelező alaputasítása; más munkafolyamat vagy technikai kényelmi döntés nem írhatja felül.

## Jelenlegi fejlesztési fókusz

- **Az 1-es hirdetési hely követelményei:** a tulajdonos jóváhagyta a szakmester.hu háromhirdetéses sávját, és kérte: „minden oldalba es admin panelbe vezesd ezt be”. Az engedély minden országos testvérplatformra és azok meglévő védett adminjaira vonatkozik, nem a különálló fagyi/palacsinta termékekre. A regisztrációs és teljes piactéri indulási szünet továbbra is érvényes:
  - Minden országos oldalon a tulajdonos által jelzett helyen jelenjen meg a hirdetési rész.
  - A hirdetés lapozható slider legyen, **pontosan 3 diával**.
  - A képes diák **9 másodpercenként automatikusan váltsanak**. A videós hirdetés megjelenési ideje diákként állítható az adminban; ha nincs megadva, **legfeljebb 15 másodperc**, utána a következő hirdetés következik. Ez minden országos testvéroldalon érvényes.
  - **Általános szlogen: „Dolgozzunk együtt!”** A korábbi **„Ide egy szakmester kell!” kizárólag a Szakmester keresőben marad meg**, beleértve a főoldali keresőszakaszt. A testvéroldalak általános szlogenje ennek helyi nyelvű megfelelője; az indulás előtti tájékoztatók és szünetek maradnak.
  - A jóváhagyott kreatív magassága **278 px asztali**, **294 px mobil** nézetben. A videó mellett a szöveg az admin előnézet keskenyebb oszlopában is legyen olvasható.
  - Közös forrás és célzott Loopia-kiadás: `scripts/ad-slider/`. A klasszikus bannerek adatfájljait, országos jogosultságait és a meglévő admin funkcióit nem szabad tömegesen felülírni.
  - A vékony próbasávot a tulajdonos előbb **100 pixellel**, majd **további 50 pixellel magasabbra** kérte; a YouTube-videó **automatikusan induljon**, amikor a videós dia kerül sorra. A böngészők automatikus lejátszási korlátozása miatt kezdetben némított legyen, a hang a lejátszóban bekapcsolható.
  - A hirdetés fölött minden országos oldalon saját nyelvű hirdetésjelölés szerepeljen: magyarul **„Hirdetés”**, németül **„Werbung”**, szerbül **„Reklama”**. A felirat **narancssárga, nagyobb méretű, dőlt, kézzel ráírt hatású** legyen. A többi nyelvi változatban is az adott nyelv megfelelő hirdetésjelölését kell használni.
  - **Vékony, vízszintes hirdetési sáv** legyen, mint a korábbi hirdetés; **a fölötte lévő szekció teljes szélességét kövesse**. A nagy, négyzetes próba nem felelt meg a tulajdonosnak, nem ez a végleges irány. Képes és YouTube-videós hirdetés is ugyanebben a vékony sávban jelenjen meg.
  - A videókon írások, feliratok és szövegek is szerepelhessenek.
  - A hirdetés alján **keskeny kék sávban**, a hirdetés teljes szélességében, kisebb betűmérettel jelenjen meg a kiegészítő szöveg. A szöveg megadhatja, ki tette fel a hirdetést, kinek szól, vagy milyen célból szerepel itt. **Ezt a szöveget a tulajdonos/csapata írja be** a hirdetési rész adminisztrációs felületén.
  - A megjelenésben többféle betűtípus és dőlt betűs szöveg is szerepeljen.
  - Ennek a hirdetési résznek **külön adminisztrációs felülete legyen a főadmin adminisztrációján belül**.
  - A tulajdonos a nagy próba után pontosította a méretezést: „vékony legyen mint az előbbi hirdetés”, és „olyan széles mint a felette lévő szekciórész”. A mostani 1-es hirdetési helyet megtartva kell vékonyítani, nem másik helyre áthelyezni.
- A szakmester.hu az összes országos platformoldal működési és vizuális mintája, a lengyel és román oldalakat is beleértve. A tulajdonos teljes, minden pontra kiterjedő azonosságot és ellenőrzést kér minden országos főoldalon és minden aloldalon: kiírások, térképek, fejléc, menü, lábléc, az oldalon elhelyezkedő elemek és szakaszok, keresők, szűrők, adatlapok, valamint minden funkció működése és kinézete. A nyelv, az ország, a márkanév és az ellenőrzött helyi adatok eltérhetnek. Kizárólag a mojmajstor.eu és a fachmeister.eu központi, országválasztó kezdőoldala kivétel a magyar kezdőoldal megjelenési mintája alól; ezek külön felépítését őrizd meg. A kivétel nem vonatkozik az országos oldalaikra vagy aloldalaikra. A tényleges éles szakmester.hu-t is vizsgáld, mert a jelenlegi forrás és az éles kiadás eltérhet; részleges egyezést ne jelents teljes azonosságként. Önálló új dizájn, egyszerűsített kereső vagy tájékoztató helyettesítő oldal nem teljesíti ezt a kérést. Egy részjavítás lezárása nem jelenti a teljes országos egyezőség elkészültét; a teljes kérés állapotát külön, egyértelműen közöld.
- A teljes megjelenési javítást ne állítsd meg felesleges jóváhagyó kérdésekkel. A biztosítási rész, a valódi országzászlók, a testvéroldalak és minden szakasz felosztása is a magyar éles mintát kövesse. A főmenü éles mintája: Főoldal, Kategóriák, Szakmesterek, Munkabörze, Munkát keresők, Tippek és trükkök, Rólunk, Kapcsolat, Mesterek hirdetései, Webshop — az adott ország nyelvén, ebben a sorrendben. Az országváltás ne keveredjen és ne ismétlődjön a főmenüben; a többi meglévő oldal maradjon elérhető a megfelelő másodlagos navigációban.
- **Kötelező automatikus javításátvezetés:** ha a szakmester.hu-n javítást alkalmazunk, ugyanannak a javításnak ugyanabban a munkakörben, külön országonkénti kérés nélkül kell megjelennie az összes országos testvéroldal megfelelő részén is. Érintett: fachmeister.eu (AT, DE), mojmajstor.eu (SI, HR, RS latin és cirill, BA, ME, MK), werkbijons.eu (NL), minden megfelelő fő- és aloldallal. A javítás csak az összes érintett oldal ellenőrzött Loopia-éles átvezetésével tekinthető késznek; akadály esetén a kimaradt országokat és az okot külön jelezni kell. Ez a szabály minden platform saját AGENTS.md jegyzetében is szerepel.
- Cél a közös kód ellenőrzött, automatikus élesítése minden érintett ország sikeres vizsgálata után. Ez még nem engedély a jelenlegi eltérő éles fájlok, adminadatok vagy helyi szerkesztői tartalom tömeges felülírására.
- A helyi hirdetés országon belül marad; csak kifejezetten nemzetközinek jelölt és jóváhagyott hirdetés jelenhet meg más országban. A kategória- és tartalomváltozások országos jóváhagyása továbbra is kötelező.
- A fachmeister.eu `/at` és `/de` országos platform teljes működésű első élesítését halaszd addig, amíg a szakmester.hu minden megfelelő része és működése elkészült, és az éles oldalon ellenőrzött. A `/de` szöveg legyen természetes németországi német, a `/at` pedig természetes ausztriai német; a két ország saját adatai és hirdetései maradjanak külön.
- Az addigi előkészítő állapotban minden országos weboldal legyen nyilvánosan látható: a regisztráció nélkül használható oldalak és navigáció működjenek, az üres hirdetés- és keresőrészek ne mutassanak kitalált adatot, regisztráció még ne induljon. A meglévő, jóváhagyott kategóriák és alkategóriák saját szöveggel, működő oldalakként jelenjenek meg; a jóvá nem hagyott országos kategóriatervezeteket ne publikáld hallgatólagosan.
- Az országos kategóriatervezetek alapja a szakmester.hu aktuális, élő, jóváhagyott kategória- és alkategória-struktúrája. Minden kategóriát, alkategóriát és hozzájuk tartozó szöveget az adott ország nyelvére és piacára kell lefordítani, a három csoportot és a kategóriák megfeleltetését megőrizve. Az országonkénti konkrét elnevezéseket és szövegeket publikálás előtt részletesen dokumentáld és egyeztesd a tulajdonossal.

## Kötelező változtatási és éles működési szabályok

- A tulajdonos kifejezett kérése és előzetes jóváhagyása nélkül **ne törölj, rejts el vagy szüntess meg** meglévő főmenüt, menüpontot, oldalt, adminfunkciót vagy más látható tartalmat. A hiányzó korábbi elemet hibának tekintsd, ne hallgatólagos egyszerűsítésnek.
- A szakmester.hu minden érintett weboldalrésze és adminfunkciója a **Loopia éles szerverén is legyen elérhető és működőképes**. A Replit-előnézet vagy egy helyi sikeres ellenőrzés önmagában nem jelenti a feladat befejezését. Ugyanez vonatkozik a többi Loopia-oldalra, ha a tulajdonos később azok módosítását kéri.
- Éles változtatásnál a kapcsolódó fájlokat és függőségeiket együtt ellenőrizd; a meglévő éles menük, oldalak és adminadatok megőrzését, valamint az érintett funkciók működését a Loopia oldalon ellenőrizd. Ha az éles ellenőrzés vagy megvalósítás nem lehetséges, ezt egyértelműen jelezd; ne állítsd, hogy kész.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/szakmester/` — főoldal (React + Vite)
- `artifacts/admin-panel/` — adminisztrációs panel
- `artifacts/api-server/` — Express backend
- `lib/db/` — Drizzle ORM schema (source of truth)
- `lib/api-spec/` — OpenAPI spec (source of truth for API contract)
- `artifacts/szakmester/src/components/home/HungaryMap.tsx` — interaktív térkép + kategória ikonok
- `artifacts/szakmester/src/components/home/hungaryData.ts` — SVG county paths (valódi GeoJSON-ból)
- `artifacts/szakmester/src/components/shared/MasterCard.tsx` — mester kártya komponens

## Architecture decisions

- SVG térkép valódi GeoJSON adatokból generálva (codeforamerica/click_that_hood), 20 megye
- react-icons v5 telepítve a szakmester artifactban (SiTiktok stb.)
- Kategória ikonok: ház-csoport / autó-csoport / egyéb-csoport
- Pre-existing typecheck errors in JobDetail, MasterProfile, Munkaborze, Kontakt — nem nyúlunk hozzájuk

## Product

- Interaktív Magyarország térkép: megye-alapú keresés szakemberek után
- Mesterkereső: 12+ szakma kategória, 60 km-es körzetszűrő (tervezett)
- Munkabörze: megrendelők hirdethetnek elvégzendő munkát
- Mester kártyák: fotó, TikTok/IG/FB linkek, ház+kör+emoji ikon
- Referencia fotógaléria: 15 demo munkafotó szűrőkkel
- Biztosítási ajánlatkérő form
- Hirdetési bannerek (leaderboard, billboard, floating)

## User preferences

- Logo: SZAK #f97316 (narancs) + MESTER fehér, nincs ikon, nagybetűs bold — SOHA ne változtasd
- Az oldalakon található minden logó típusa és színe változatlanul megőrzendő; nem változtatható meg.
- A jóváhagyott saját logónk a szakmester.hu láblécében (footer) található változat.
- A Fachmeister, MojMajstor és WerkBijOns szöveges fejléc-logója minden oldalon a szakmester.hu feliratának tipográfiáját kövesse: Inter, 900-as vastagság, 30 px mobilon / 36 px asztali nézetben, -0,025em betűköz; az első márkanévrész #f97316, a többi fehér. Csak a márkanév és az országvégződés különbözhet; a végződés 10 px-es, halvány fehér, és mobilon nem látszik. A többi szövegstílust nem szabad emiatt általánosan átírni.
- A fejléc szlogenje nem része a kötött szöveges logónak: országonként, helyi nyelven változhat. Javasolt új szlogent csak külön elfogadás után tegyél élesbe; nyilvános keresés alapján ne állítsd egy kifejezésről, hogy biztosan védjegymentes.
- A WerkBijOns.eu tulajdonos által elfogadott holland fejlécszlogenje: „Laten we samenwerken.” A szöveges WERKBIJONS logó ettől függetlenül változatlan marad.
- Fejléc: bal=logo, közép=kurzív arany szöveg, jobb=social + telefon + Belépés
- Színek: primary #0f1f4a (sötét navy), accent #1e3a8a (kék), orange #f97316, arany #fbbf24
- Sorrend: térkép → kategória ikonok → többi fejlesztés

## Gotchas

- Ne futtasd `pnpm dev`-t a workspace gyökérből
- `pnpm --filter @workspace/szakmester run typecheck` — így ellenőrzöm
- Port mapping: workflows a .replit [[ports]]-ban regisztráltak

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Fejlesztési spec: `.agents/memory/szakmester-spec.md`

## Szakmester központi rendszervédelem

A tulajdonos a megjelenés és szerkezet változtatását saját jóváhagyásához kötötte.
A központi Python-vezérlő használata: `scripts/platform-heart/README.md`.
Az élő főadminban a **Rendszervédelem** menü kezeli a referenciát és a kiadásokat.
Amint az első referencia jóváhagyott, a magyar oldal program- és elrendezésfájljainak
frissítését a `heart.py propose` privát előkészítési folyamatán keresztül kell végezni,
majd tulajdonosi adminjóváhagyás szükséges. Régi FTPS-publisherrel ezt nem szabad megkerülni.
Az `install.cjs` kizárólag az első telepítésre való, aktív referencia mellett elutasít.
Adat-, fiók-, cikk- és hirdetéstárakat nem szabad a programfájl-referenciába tenni.
Az országmásolat-konfiguráció nem engedély országindításra vagy automatikus teljes fordításra.
