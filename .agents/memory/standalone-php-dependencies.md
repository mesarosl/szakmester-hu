---
name: Önálló PHP-függőségek
description: Miért kell külön kezelni az adatnézetek és a médiakezelés induló függőségeit Loopia-kiadáskor.
---

A csak fiókokat, jelentkezéseket és forgalmi adatokat kezelő PHP-felület ne igényelje a képfeldolgozó alrendszer betöltését.

**Why:** A monorepóban működő képszolgáltatás-shim több szülőkönyvtárral feljebb keresi a valódi osztályt. Az önálló Loopia-könyvtárba és az izolált teszthelyre átmásolva ez nem ugyanazt a fájlt jelenti; egy adatösszesítés is végzetes betöltési hibát kaphat.

**How to apply:** Kiadás előtt a függőségi láncot a célkörnyezetben is ellenőrizd. Adatnézetnél könnyű betöltést használj; valódi képfeltöltésnél a teljes, önállóan működő médiaszolgáltatás kell, nem pusztán a monorepós shim másolása.
