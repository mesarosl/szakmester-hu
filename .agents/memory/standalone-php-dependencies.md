---
name: Önálló PHP-függőségek
description: Miért kell külön kezelni az adatnézetek és a médiakezelés induló függőségeit Loopia-kiadáskor.
---

A csak fiókokat, jelentkezéseket és forgalmi adatokat kezelő PHP-felület ne igényelje a képfeldolgozó alrendszer betöltését.

**Why:** A monorepóban működő képszolgáltatás-shim több szülőkönyvtárral feljebb keresi a valódi osztályt. Az önálló Loopia-könyvtárba és az izolált teszthelyre átmásolva ez nem ugyanazt a fájlt jelenti; egy adatösszesítés is végzetes betöltési hibát kaphat.

**How to apply:** Kiadás előtt a függőségi láncot a célkörnyezetben is ellenőrizd. Adatnézetnél könnyű betöltést használj; valódi képfeltöltésnél a teljes, önállóan működő médiaszolgáltatás kell, nem pusztán a monorepós shim másolása.

Új nyilvános végpont ugyanazt a kanonikus fiók-primitív modult használja, mint a már betöltött regisztrációs lánc; az azonos függvényeket tartalmazó másik fájl nem külön betölthető kiegészítés.

**Why:** A `require_once` fájlnév szerint véd, nem függvényazonosság szerint. Két külön néven tárolt primitívmásolat együtt üres HTTP 500 választ adhat, a szokásos JSON-hibakezelés előtt.

**How to apply:** Közös nyilvános profilolvasó mellé ne tölts be másik primitívmásolatot. A teljes végpontot valódi HTTP-kéréssel ellenőrizd; a PHP lint ezt a függőségi hibát nem fogja el.

A régi PHP-diszpécser korai validálási ágának függőségeit az ág meghívása előtt kell betölteni, nem elég egy későbbi felső szintű `require_once`.

**Why:** A függvénydeklaráció már meghívható lehet, miközben a később szereplő segédfájl-betöltés még nem futott le. Ez csak a teljes, érvényes beküldésnél okozhat üres HTTP 500 választ; a lint és a hiányos adatos próba is sikerülhet.

**How to apply:** A korai validátor minden segédfüggvényét az első használat előtt töltsd be. A pozitív kérés és a tényleges, privát jóváhagyási sor együtt bizonyítsa a beküldést; a hiányos adat elutasítása nem elég.
