---
name: Loopia FTPS passzív átviteli mód
description: Sikeres bejelentkezés mellett is lehet adatcsatorna-időtúllépés; az explicit IPv4/PASV mód megoldhatja.
---

Ha a Loopia FTPS-bejelentkezés és egyes olvasások sikerülnek, de más átvitelek ismételten adatcsatorna-időtúllépéssel megállnak, próbálj explicit IPv4/PASV adatátvitelt az alapértelmezett EPSV helyett.

**Why:** Ugyanaz az ellenőrzött régi webes fájl az alapértelmezett móddal két külön kapcsolatban sem töltődött le; explicit PASV móddal teljes méretben megérkezett. A tünet önmagában nem igazolta a fájl sérülését vagy feleslegességét.

**How to apply:** A TLS-t és a tanúsítvány-ellenőrzést tartsd bekapcsolva. Sikertelen mentés után ne törölj; az új móddal is ellenőrizd a tartalmat és a privát szerveroldali mentés visszaolvasását. Egy félbeszakadt éles törlést ne kezdj újra vakon.

A feltöltés utáni ellenőrző olvasáshoz szükség lehet külön friss FTPS-kapcsolatra, hosszú kötegelt művelet közben pedig a kapcsolatok rendszeres újranyitására.

**Why:** A már feltöltött privát mentés visszaolvasása a hosszú kapcsolaton megakadt, ugyanaz a fájl külön friss kapcsolatról teljes méretben és egyező ellenőrzőösszeggel megérkezett.

**How to apply:** Nagy mentésnél használhatsz rendezett, külön ellenőrzött darabokat és teljes archívum-ellenőrzőösszeget. A kapcsolat- vagy átviteli hiba nem indokolja a mentésellenőrzés kihagyását.

A PASV sem zárja ki a hosszú köteg közbeni adatcsatorna-elakadást; a rendszeres újranyitás önmagában nem mindig elég.

**Why:** Kötegelt törlés ellenőrző olvasása PASV mellett is megakadt; külön, egyetlen átvitelt végző kapcsolatokkal, korlátozott párhuzamossággal sikerült befejezni.

**How to apply:** Az ellenőrzött mentést és a részleges törlési naplót őrizd meg. Folytatás előtt igazold a már telepített belépők és a privát visszaállítási leírás azonosságát. Párhuzamos olvasásoknál a naplóírás maradjon soros és atomikus; ne veszíts el egy már végrehajtott törlést.
