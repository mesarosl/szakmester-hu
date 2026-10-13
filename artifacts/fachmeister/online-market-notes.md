# Online piac és bérlés — helyi jegyzet

### Németország / Ausztria — fachmeister.eu

- Név: Online-Marktplatz und Vermietung.
- Nyilvános referencialista: https://www.fachmeister.eu/premium-shop/catalogue-reference.php — HTTP 200, 635 tétel ellenőrizve.
- Admin: Menüpont és olvasási nézet bekötve; külön belépési teszt nem futott.
- Közvetlen adminnézet jogosultság nélkül: 403.
- Saját alkalmazás és meglévő menük megőrizve; helyi üzemi piactér- és eladói jogosultság nem aktiválva.

A 425 + 210 tételes magyar eredeti referencialista nem SQL-helyettesítő. A központi magyar SQL-kategórialekérdezés 503; országos üzemi feltöltést, 50/100/200-as eladói keretkezelést, külön bérleti keretet és továbbítási folyamatot ez a változtatás nem aktivált. Nem történt fiók-, csomag-, jóváhagyási vagy kategóriaadat-átírás. ADRIA-modul és alkalmazáscsere nincs.

Részletes országos jelentés: [online-market-country-status.md](../../docs/online-market-country-status.md).

## Nyelvtudás és választott nyilvános kapcsolatok
Anonimitási kiegészítés németül, osztrák és német országválasztással: opcionális nyilvános név, kötelező privát születési dátum, nyilvánosan csak életkor években. Külön kapcsolatok, HTTPS személyes közösségi címek, napi két elérhetőségi idősáv és időzóna; nyilvános számhoz használható idősáv kell. Loopia-feltöltés és bájtazonos/HTTP-ellenőrzés kész. Német mesteri tesztfiókkal elkülönített PHP-adattáron mentés, visszatöltés, életkor és linkek, dátum kizárása, valamint a jóváhagyott adatlap privát módosításoktól való elkülönítése tesztelve. A teljes osztrák/német aktiválás nem része ennek az ellenőrzésnek.
Német sajátfiók-szerkesztő mindkét szerepkörnek, elkülönített osztrák és német fiókadatokkal. Több nyelv/anyanyelv, külön beszéd és írás A1–C2, opcionális értés/olvasás, országonként választott e-mail/telefon/WhatsApp/Viber. Telefon nem kötelező és a megadott +36 nem változik +49-re. A kapcsolati ország nem módosít célterületet; privát piszkozat és jóváhagyott adat külön marad. Éles HTTP-ellenőrzés sikeres; ez nem aktivált hiányzó országos regisztrációs vagy jóváhagyási végpontot.
