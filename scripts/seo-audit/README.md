# Szakmester.hu – csak olvasó SEO- és AI-keresési audit

Az eredetileg feltöltött Python-auditáló javított, projektfüggetlen csomagokat nem igénylő változata. **Nem javítómodul:** nincs FTP, adatbázis-kapcsolat, éles fájlírás, automatikus átirányítás-beállítás vagy fiókmódosítás.

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/seo-audit -p 'test_*.py'
PYTHONDONTWRITEBYTECODE=1 python3 scripts/seo-audit/audit.py
node scripts/seo-audit/primary.cjs
node scripts/seo-audit/browser.cjs
node scripts/seo-audit/report.cjs
```

Kimenet: `generated-artifacts/hu-seo-ai-audit/`, Gitből és kiadásból kizárva.

- A kanonikus magyar, www-s címet használja. Az átirányítások külön naplózva vannak, idegen termékre vagy privát útvonalra nem követi őket.
- Legfeljebb két párhuzamos HTTP-lekérés, kérések közti szünet, idő- és méretkorlátok.
- A sitemap indexeket és az összes robots.txt-ben felsorolt oldaltérképet is feldolgozza; a képek `image:loc` mezőit nem keveri oldal-URL-ekkel.
- A robotutasításoknál külön kezeli az egyedi robotcsoportokat és a hosszabb Allow-kivételeket.
- Ellenőrzi az llms.txt, Open Graph, JSON-LD, canonical, robots és script/CSS HTTP- és MIME-adatait.
- Az azonos kanonikus oldal átirányító aliasait nem jelöli automatikusan duplikált SEO-tartalomként.
- A nyers HTML-ből hiányzó H1 csak böngészőben ellenőrizendő jelzés, nem bizonyított működési hiba.
- A böngészős mintavétel minden nem GET/HEAD/OPTIONS kérést blokkol. Ezek saját auditkorlátozások, nem a weboldal hibái.
- Nincs belépés, e-mail-küldés, regisztráció, vásárlás vagy űrlapbeküldés.
- Nincs helyezés- vagy AI-indexelési ígéret, illetve valós felhasználói sebességmérés.

Az összes eredmény időponthoz kötött. A jelentés nem jogosít fel a weboldal automatikus módosítására.

A Python-rész önálló standard könyvtári program. A kiegészítő Node-ellenőrzők a projekt már meglévő HTML-feldolgozóját és a Replit Chromium futtatókörnyezetét használják. A `primary.cjs` a korábbi, csak olvasó magyar auditból kizárólag a fő oldaltérképet és annak script/CSS-erőforrásait ellenőrzi, új kimeneti helyre.

A fő crawler alapértelmezésben az alapoldaltérkép oldalait sorolja előre, majd mintavételt végez a többi hirdetésből. A `--max-pages` felső korlát: nem állítjuk, hogy minden felfedezett hirdetést átvizsgáltunk. A `--resume-existing` legfeljebb egyórás saját kimenetet használhat újra; nem új vizsgálatként kezeli azokat az adatokat.
