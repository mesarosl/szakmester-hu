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
