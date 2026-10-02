---
name: Országos közös UI ellenőrzése
description: A közös felület fordítási ellenőrzése, a lapozó CSS-sorrendje és a regisztrációs szünet közvetlen útvonalai.
---

A közös országos felület változását ne tekintsd ellenőrzöttnek pusztán a levélprojekt típusellenőrzése vagy a Vite build sikere alapján. Előbb a közös könyvtár deklarációit kell újraépíteni, utána a fogyasztókat ellenőrizni és legalább a változott állapotot megjeleníteni.

**Why:** Régi deklarációkkal a kötelező főoldali mező hiánya átment a korábbi ellenőrzésen, de a német országoldal futás közben összeomlott.

**How to apply:** Több országot használó közös komponensnél legyen külön közös-könyvtár és fogyasztói ellenőrzés. Az azonos specifikusságú régi lapozó CSS-t egy másodszori stílusimport felülírhatja; az illusztrált változatot külön, összetett osztályszelektorral és szűk képernyőn is ellenőrizd.

A fejléc szüneteltetési felirata önmagában nem szünetelteti a közvetlen régi regisztrációs űrlapokat.

**Why:** Országos szerepkör-tájékoztatók mellett régi közvetlen útvonalon még aktív küldési kezelő maradhatott.

**How to apply:** Szüneteltetésnél a szerepkörös és a régi közvetlen útvonalakat is vizsgáld. Az űrlap és tájékoztatása megmaradjon, de ne csak a gomb legyen szürke: legyen natív tiltás és kérés előtti kezelői védelem is. A szerveroldali tiltást külön kell igazolni; a kliensoldali tiltás ezt nem bizonyítja.