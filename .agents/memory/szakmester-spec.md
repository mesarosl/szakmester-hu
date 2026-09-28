---
name: Szakmester.hu fejlesztési specifikáció
description: Teljes fejlesztési feladatlista — főoldal + 5 modul, felhasználó által leírva. Ez a forrás az összes jövőbeli fejlesztési döntéshez.
---

# Szakmester.hu – Teljes Fejlesztési Spec

## FŐOLDAL (korábbi spec)

### Térkép Modul
- Méretarányos vektoros SVG (vagy Google Maps API), reszponzív
- Pontos megyehatárok
- Automatikus 60 km-es sugarú körzet-számítás a megadott bázisponttól

### Vizuális Szekció-Elválasztó & Kabalafigurák
- Mesterkereső és Munkabörze szekciót szigorúan külön sávba kell bontani
- Illusztrált karakterfejek: Építész/Gipszkartonozó → felfelé (Mesterkereső), Bággeros/Autószerelő → lefelé (Munkabörze), Központi karakter → információs táblát tart

### Marketing Zóna – fix szövegek
- „Van egy elvégzendő feladat a házon? Keressen egy jó szakembert!"
- „Nekiütközött a szomszéd kerítésének? Keressen azonnal kettőt!"

### 3-Szereplős Magyarázó Animáció (képregény-blokk, görgethető)
1. Megrendelő szomorúan nézi a kidőlt kerítést → „Gond van a ház körül?"
2. Telefonon anonim módon beküldi a munkát → „Adja meg a feladatot teljesen anonim módon!"
3. Helyi mester 60 km-es körzetben értesítést kap → „A helyi szakemberek azonnal értesülnek."

---

## 1. MUNKÁS KERESŐ MODUL (Munkavállalói felület)

### Regisztráció (1. lépés)
- Név, telefonszám, megye, cím, e-mail megadása
- Automatikus megerősítő e-mail (verifikációs link)
- Sikeres visszaigazolás után: felhasználónév + jelszó (2x)

### Profil kitöltése (Belépés után)
- Alapadatok: Név, telefon, e-mail, irányítószám, pontos cím
- Szakmai adatok: Meglévő kategóriákból kiválasztás (mivel foglalkozott, mit keres)
- Munkaidő típusa: Teljes / Részmunkaidő / Alkalmi

### Nyilvános profil (Adatvédelem)
- Megjelenítendő név: opcionális álnév/keresztnév
- Életkor: kötelező, a név mellett jelenik meg
- Profilkép: opcionális — ha üres, rendszer logója jelenik meg
- Kapcsolattartás: e-mail VAGY telefon választható
- Chat appok: WhatsApp / Viber megjelölése (igen/nem)
- Bemutatkozás: rövid szöveg (tapasztalatok, váltási szándék, elérhetőségi idősáv pl. 8:00-18:00)

---

## 2. MUNKA BÖRZE MODUL (Megbízói felület)

### Hirdetésfeladás
- Kategória kiválasztása
- Helyszín: tetszőleges név + megye + település + irányítószám (Budapest kerületek miatt kötelező)
- Időzítés: munka kezdési és befejezési dátuma
- Tartalom: cím + rövid leírás + max. 3 kép feltöltése
- Kapcsolat: telefon + e-mail + külön WhatsApp/Viber szám (eltérhet a normál hívószámtól)

### Automatikus értesítési rendszer (háttér)
- Hirdetés feladásakor e-mail megy a megfelelő regisztrált mestereknek
- Szűrés: azonos kategória + azonos megye + 60 km-es körzet (szomszédos megyékbe is átnyúl)
- E-mail sablon (céges logóval): "Szakmester - munkabörze: [Feladó neve], [Település], [Munka megnevezése], [Érvényességi időszak], [Link]"

### Megjelenítési logika (időzítés)
- **0-3. nap (Exkluzív):** Látható a főoldali listában, DE kontaktadatok csak regisztrált Szakmestereknek
- **4-30. nap (Nyilvános):** Hirdetés + minden kontaktadat mindenki számára látható
- **30. nap után:** Lejár → ügyfél automatikus e-mailt kap (újra feladhatja)

### Hirdetéskezelés (kliens)
- Levehető: "Megtaláltam a szakembert" vagy "Törlés"
- Adatmegőrzés: hirdetés 30 napig marad (statisztika), de kontaktadatok azonnal törlődnek

---

## 3. SZAKMESTER ADMIN PANEL (Mester regisztráció)

### 1. lépés — Kötelező céges adatok
- E-mail, pontos név, cím, adószám, bankszámlaszám (számlázáshoz), irányítószám, cégnév
- Nem enged tovább, amíg ezek nincsenek kitöltve

### 2. lépés — Profil és Portfólió
- Cégnév, pontos cím, irányítószám, megye
- Céges logó feltöltése (ez lesz a mester adatlapjának főképe)
- Kategória kiválasztása (autós, házas, Egyéb)
- Telefon, e-mail, WhatsApp, Viber szám
- Közösségi média (KÖTELEZŐ): TikTok, Instagram, Facebook, YouTube — mentés nem aktív amíg nincsenek kitöltve
- Weboldal URL
- Bemutatkozó leírás + max. 5 referencia kép (ha 3-at tölt fel, 3 jelenik meg)
- Munkaidő beállítása (hétköznap és hétvége)

### Funkciók
- **Google Referenciák:** Automatikus értékelés-beágyazás API-n. Ha nincs Google profil → szekció rejtett
- **Értékelési rendszer:** IP-cím alapú "szív" (kedvelés) gomb a profilok alá
- **Megosztás:** "iPhone-szerű" natív megosztás — mester adatlap, tippek, videók küldhetők
- **Belső üzenetküldő:** Csak bejelentkezett tagok küldhetnek üzenetet; nem regisztráltaknak csak hagyományos kontaktok látszanak

### Előfizetési csomagok
- Ingyenes próbaidőszak is elérhető
- A tulajdonos 2026-09-28-i pontosítása szerint a három állandó fizetős csomag egyenként 12 hónapos; a korábbi 6, 8 és 14 hónapos javaslatok ezekre nem irányadók. A különálló Szerencse csomag időtartama továbbra is egyeztetendő; a fizetés utáni adategyeztetéses aktiválás és a nyitott kérdések a `docs/szakmester-csomagok-arjegyzek-jegyzet.md` fájlban szerepelnek.

---

## 4. FŐ ADMINISZTRÁCIÓ ÉS MODERÁTORI FELÜLET

### A) Moderátori szint
- **Hirdetés jóváhagyás:** banki számlakivonat alapján szűri + ellenőrzi a befizetést + engedélyezi
- **Előnézeti státusz:** jóváhagyás előtt csak hirdető neve, megyéje, kategóriája látható
- **Szövegszűrés:** manuális ellenőrzés + automatikus tiltott szó blokkolás
- **Automatikus törlés:** be nem fizetett hirdetések 30 nap után törlődnek
- **Banner/Slider kezelés:** főoldali slider képei, szövegei, linkjei módosíthatók
- **Reklámfelületek:** minden aloldalhoz külön beállítható fizetett hirdetési felület
- **Tippek és Trükkök:** cikkek, tanácsok, saját videók feltöltése, szerkesztése

### B) Fő Admin szint
- Felhasználók és moderátorok kezelése
- Pénzügyi statisztikák
- Globális beállítások, teljes felügyelet

---

## 5. GLOBÁLIS KATEGÓRIAKEZELÉS

- Minden létező szolgáltatói kategória benne legyen
- **"Egyéb" kiterjesztése:** fodrász, kis üzlet, kutyaszalon, körmös, műszempillás stb.
- **Dinamikus kategória-kezelő az admin felületen:** admin bármikor hozzáadhat új szakmát

---

## Fejlesztési prioritások (javasolt sorrend)

### Jóváhagyott kiadási irány (2026. szeptember 26.)

A tulajdonos fokozatos indulást választott, de a teljes végcél mindhárom fő használatot tartalmazza: ötletek és trükkök keresése, munkalehetőségek megtalálása, valamint mindennapi feladatok feladása és vállalása (például fűnyírás vagy olajcsere). A szakaszok éles, valódi működést jelentsenek, ne látszatfunkciókat. A részletes felmérés és kiadási feltételek a `docs/szakmester-release-audit.md` fájlban vannak.

**Why:** A csak tájékoztató oldal nem a kívánt végtermék; ugyanakkor a piactér félkész aktiválása nem elfogadható. A korábbi alábbi prioritáslista megvalósítási javaslat, nem egyszerre élesítendő modulok listája.

**How to apply:** Először a biztonságos tájékoztató/tipp szakaszt, utána a valós, moderált munkákat és jelentkezéseket, végül a jóváhagyott profilokat és szolgáltatásra jelentkezést ellenőrizd Loopián. A kategóriákhoz továbbra is külön egyeztetés és jóváhagyás kell.

1. DB séma bővítés (user auth, subscriptions, job visibility logika)
2. Regisztráció + email verifikáció (munkás + mester)
3. Mester admin panel (profil, portfólió, social linkek)
4. Munka börze időzítési logika (0-3 nap exkluzív, 4-30 nyilvános)
5. Automatikus e-mail értesítő (60 km-es körzetszűrő)
6. Moderátor panel (jóváhagyás, szövegszűrés, banner kezelés)
7. Értékelési rendszer (IP alapú szív gomb)
8. Előfizetési csomagok + fizetési integráció
9. Belső üzenetküldő
10. Google Referencia beágyazás
11. Dinamikus kategóriakezelő admin
