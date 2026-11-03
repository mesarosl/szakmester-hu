---
name: Fejlécstílusok és betöltési állapot
description: A főfejléc stílusa ne formázza át a belső címblokkokat; a Munkabörze fölé nem kért külön link nem kerülhet vissza.
---

A Munkabörze fejlécéhez ne kerüljön külön „Munka feladása – beküldés adminisztrátori ellenőrzésre” sor.

**Why:** A tulajdonos kifejezetten jelezte, hogy ezt soha nem kérte; a késői beszúrás a fejlécet is lejjebb tolta.

**How to apply:** A meglévő munkafeladó gombokat és a háttérben szükséges jóváhagyást őrizd meg; ezek nem azonosak az elutasított külön szöveges sorral.

A főfejléc háttérszíne és előre lefoglalt magassága csak a tényleges oldalkeret fejlécére vonatkozzon, ne minden `header` elemre.

**Why:** A túl tág fejlécszabály a Tippek belső címblokkját is sötétre színezte és indokolatlanul magasra állította, mobilon különösen láthatóan.

**How to apply:** A fő navigációt és a tartalmi/cikk/párbeszédablak-címeket külön kezeld. A javítás ne távolítson el cikket, cetlit vagy meglévő oldalszakaszt.

Kiadás ellenőrzésekor az új dokumentum betöltését is igazold, ne csak a hash-es útvonalváltást.

**Why:** A hash-navigáció megtartotta a kiadás előtt már futó szkripteket; ezért a friss szerverfájlok mellett is visszatért a korábban betöltött kiegészítés. A hálózati gyorsítótár letiltása önmagában nem cseréli le a már futó dokumentumot.

**How to apply:** Először ellenőrizd a friss dokumentumot, utána külön az azon belüli navigációt. Nyitva maradt régi lapnál egy normál oldalfrissítés szükségességét jelezd, ne ismételt javításnak tekintsd a régi állapotot.
