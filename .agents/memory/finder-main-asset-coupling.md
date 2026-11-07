---
name: Tiszta kereső és főbundle összetartozása
description: Főbundle-csere után a tiszta szakmakereső kompatibilitási változata és leképezése is frissítendő.
---

Az éles főbundle cseréjekor az ugyanabból a forrásból készült, virtuális helycímet használó keresőváltozatot és annak leképezését is együtt kell frissíteni.

**Why:** A leírásoldalak gyorsított főbundle-je önmagában működött, de a tiszta kereső továbbra is a korábbi főbundle nevét ismerte. Az új, át nem alakított kód a fizikai szakmaútvonalból hibás belső hash-útvonalat képzett, majd elveszítette a kategória- és alkategóriaszűrőt. A helyes hivatkozás és a kezdetben helyes URL nem igazolta a működést.

**How to apply:** A leképezést a tényleges éles HTML-ben hivatkozott főbundle-hez igazítsd, a többi segéd leképezését megőrizve. Alkategória keresőgombjának valódi kattintása után várd meg a végső állapotot, és az URL mellett a kiválasztott kategória- és alkategóriavezérlőt is ellenőrizd.
