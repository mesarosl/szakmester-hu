---
name: Fizetős mester-adatlapok számlázási jelentése
description: Tulajdonosi pontosítás a számlázás tárgyáról és a zöld jelzés jelentéséről.
---

A számlázás tárgya a **fizetős mester-adatlap**, nem a mester Profi 3 / Maximalista 15 keretében feladott saját B2B-hirdetése. Ingyenes munkakeresői profilokra ez nem vonatkozik.

**Why:** A tulajdonos a két eltérő hirdetési tartalom közül kifejezetten a „Fizetős mester-adatlapokat” választotta.

**How to apply:** Számlázási jogosultságot és szerződéses időszakot az adatlap fizetős megjelenéséhez rendelj, ne a saját hirdetések darabkeretéhez.

A tulajdonos a zöld „KISZÁMLÁZVA” jelzést a számlázási adatok sikeres **SMTP-átvételéhez** kötötte, nem tényleges számlakiállítási visszaigazoláshoz.

**Why:** A pontosítás során az adatküldés utáni zöld állapotot választotta, miután tisztáztuk, hogy ez nem bizonyít számlakiállítást.

**How to apply:** A kezelőfelületen ezt a jelentést világosan jelezd. A zöld státuszból ne állíts ki jogi számlaigazolást, és ne következtess fizetésre vagy címzetti kézbesítésre.

## Csomagválasztás előtti számlázási tájékoztatás

A tulajdonos azt kéri, hogy a jelentkező a csomagválasztás előtt
fogadja el a számlázási tájékoztatást is: a vállalkozás elindításakor
majd számlát kap. Az üzemeltető vállalkozás elindítását
„600 hirdetés után” írta le.
Az indulási küszöb országonként értendő: az adott országban
600 hirdetés, nem a teljes hálózatban összesen 600.

**Why:** A tulajdonos kifejezetten az előzetesen elfogadandó feltételek
közé kérte ezt a tájékoztatást.
Az indulási küszöb pontosításakor az „Az adott országban 600 hirdetés”
lehetőséget választotta.

**How to apply:** A vállalkozás elindításának 600-as küszöbe és az
országonkénti 600 ajándék Profi keret nem automatikusan azonos szabály.
Az indulási küszöböt országonként kezeld; még pontosítandó,
mely megjelenések számítanak bele. Ne állítsd, hogy a
hat hónapos ajándék automatikusan fizetőssé vagy visszamenőleg
kiszámlázhatóvá válik. A végleges számlázási szöveg a tisztázott
díjakhoz és tényleges számlakiállítási feltételekhez igazodjon.

## Központi tulajdonosi helyettesítés

Az új jelentkezési folyamat egyeztetésében a tulajdonos kézi „Nincs kifizetve” / „Kifizetve” állapotot, saját számlázási címére történő adatküldést és külön módosítható dokumentumsablont kér. A még nem egyeztetett kiállítói címet, országot és jogi adatokat egyelőre kitöltetlenül kívánja hagyni, amíg ügyvéddel és könyvelővel egyeztet.

**Why:** A tulajdonos kifejezetten a további jogi és könyvelői megbeszéléshez kötötte ezek kitöltését.

**How to apply:** Ne töltsd ki találgatással a kiállító adatait, és ne keverd össze a belső adatküldést, díjbekérőt, jogi számlát és fizetési visszaigazolást. Az új dokumentumküldés pontos jelentése még egyeztetés alatt van; hiányos mintát ne küldj ki jogi számlaként.

A szakmester.hu tulajdonosa megerősítette, hogy az összes országos oldal számlázási értesítései és számlamásolatai a közös, jóváhagyott számlázási postafiókba érkezzenek, a korábban megbeszélt megnevezésekkel.

**Why:** A címzettet külön kérdésben jóváhagyta, majd kifejezetten az összes oldalra kérte; nem feltételezett személyes postafiók.

**How to apply:** A közös címzettet külön másolati beállítás se hagyhassa ki. Az eredeti ügyfélcímzetteket és az egyeztetett fejléceket őrizd meg. Ez a jóváhagyás nem igazolja egy levél tényleges kézbesítését, és nem engedély éles tesztlevél küldésére.

A számlázási részek maradjanak az országos oldalakon is. Az ADRIA felületén a számlázás külön új kategóriában jelenjen meg, hogy a tulajdonos átvehesse az irányítást, ha a főadmin kiesik. Ez minden jelenlegi és elkövetkező oldalra vonatkozik.

**Why:** A tulajdonos kifejezetten kérte az országos számlázás megtartását és a központi helyettesítési lehetőséget.

**How to apply:** A tulajdonos saját, hitelesített hozzáférésével intézkedjen; ne igényeljen beteg főadminjelszót vagy automatikus fiók-/szerepkörcserét. A későbbi oldalak regisztrálása nem bizonyít bekötött számlázási adatforrást; hiányzó kapcsolatnál ne állíts sikeres számlázást.

## Külön nyilvántartás, nem fiókmigráció

A tulajdonos a hiányzó számlázási nyilvántartás létrehozását választotta a már működő központi adatbázisban, a meglévő fiókok, csomagok és kategóriák megtartásával.

**Why:** A számlalisták hibájának feltárása után kifejezetten a „Hozd létre a hiányzó számlázási nyilvántartást” választ adta. Ez nem engedély a meglévő fióktárolók lecserélésére vagy a korábbi fiókok automatikus fizetőssé minősítésére.

**How to apply:** A számlázási nyilvántartás létezése és a ténylegesen díjköteles szerződések bekötése két külön állítás. Utóbbit külön igazold; az új üres nyilvántartásból ne következtess a fiókok hiányára, és az ajándék Profi csomagból ne következtess számlázási jogosultságra.

## Központi és országos olvasás külön igazolandó

A sikeres tulajdonosi számlalista mellett távoli ország PHP-környezetéből indított, ténylegesen aláírt listaolvasást is ellenőrizz.

**Why:** A központi lista már sikeres volt, miközben a román admin még hibát adott. A szolgáltatásközi útvonal eltérő konfigurációbetöltési környezetet használ; egy védett PHP-konfiguráció `exit` utasítása kivétel nélkül, üres 404-válasszal is leállíthatja a hívást.

**How to apply:** Az országos adatút ellenőrzéséhez olvasási kérés elegendő; valós számlaküldés nem szükséges. Különítsd el a központi listát, az aláírt szerveroldali kapcsolatot és a tényleges natív adminfelület ellenőrzését.
