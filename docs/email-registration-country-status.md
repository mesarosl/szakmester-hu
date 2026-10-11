# E-mailes fiókregisztráció — éles nyitás és ellenőrzés

## Jóváhagyott cél és határ

A tulajdonos a hat működő domain minden országában e-mailes fiókregisztrációt kért a mestereknek, munkakeresőknek, munkát feladóknak és reklámozóknak. A fiók privát. Létrehozása nem jelent nyilvános profil-, hirdetés- vagy csomagaktiválást. Az olasz bemutató továbbra sem indul el.

## Éles állapot

| Domain | Országok | Állapot |
|---|---|---|
| szakmester.hu | Magyarország | Négy szerepkör e-mailes fiókregisztrációja nyitott |
| masterbun.ro | Románia | Négy szerepkör e-mailes fiókregisztrációja nyitott |
| fachmeister.eu | Ausztria, Németország | Mindkét országban nyitott |
| mojmajstor.eu | Horvátország, Szlovénia, Szerbia, Bosznia-Hercegovina, Montenegró, Észak-Macedónia | Mind a hat országban nyitott; szerb latin/cirill választás |
| dobrymistrz.pl | Lengyelország | Négy szerepkör e-mailes fiókregisztrációja nyitott |
| werkbijons.eu | Hollandia | Négy szerepkör e-mailes fiókregisztrációja nyitott |

A meglévő menük regisztrációs belépői az új felületre vezetnek. A novemberi nyilvános indulásra vonatkozó INFO-szöveg megmarad, de jelzi a már elérhető e-mailes fiókregisztrációt és a külön publikálási jóváhagyást. A részletes mesteradatlap/csomagfelület külön hivatkozással elérhető; meglévő szerveroldali jogosultságait nem változtattuk meg.

## Levélküldés és védelem

- A tulajdonos meglévő Loopia-postafiókja küld, hitelesített 587-es STARTTLS-kapcsolattal és helyi márkanévvel. Nem használ nem beállított országos feladócímet.
- A hozzáférés FTPS-en keresztül, kizárólag a dokumentumgyökéren kívüli, PHP-őrzött, korlátozott jogosultságú beállításfájlba kerül. Nem kerül munkaterületi fájlba vagy Gitbe.
- A korábbi fiókmodulok és privát adattárak nem lettek lecserélve.
- Hashelt, 48 óráig érvényes, egyszer használható e-mail-token; jelszóhash; hozzájárulás; CSRF és azonos eredet; sebességkorlát; írózár; ország- és szerepkörelkülönítés.
- A tesztelés idején a normál indulás zárt volt. A kontrollált tesztképesség a nyitáskor kikerült az éles beállításból.

## Ellenőrzési bizonyíték

- 15 ország/szerepkör tesztlevelének tényleges beérkezése ellenőrzött, nem pusztán a küldő szerver átvételi válasza.
- 11 országos próbában a valódi levél linkjével a fióklétrehozás, más szerepre történő tokenfelhasználás elutasítása, ismételt felhasználás elutasítása, belépés és kilépés sikeres.
- A négy magyar szerepkör teljes böngészős folyamata sikeres: megerősítés, privát fiók, újratöltés utáni munkamenet, kilépés, újbóli belépés. A mester mobilon is ellenőrzött.
- Nyitás után a 12 ország és 4 szerepkör összesen 48 anonim JSON-állapotválasza ténylegesen nyitott regisztrációt jelzett.
- A hat domain fő belépője és közös regisztrációs vezérlője HTTP-lekéréssel ellenőrzött.
- A hat domain főoldali regisztrációs menüjének navigációja böngészőben ellenőrzött. A német munkakeresői és szerb mesterbelépő külön javítás után is sikeres. A további szereplink- és feliratjavításokat célzott programozott ellenőrzés igazolja.
- A MojMajstor hat közvetlen országkezdőlapja HTTPS-en a megfelelő országos SPA-útvonalra vezet; a korábbi könyvtári 403 megszűnt.
- A végleges vezérlő és a főoldali verzióhivatkozás éles HTTP-visszaolvasása mind a hat domainen egyezik a kiadott forrással.
- Csak egyedi szintetikus fiókokat és saját ideiglenes postafiókot használtunk. Valódi felhasználói fiók nem szerepel a célzott teszttakarítás körében.
- A teszt végén 31 saját szintetikus fiókot és az ideiglenes postafiókot eltávolítottuk; az ideiglenes teszt-hozzáférések és helyi hitelesítési segédfájlok sem maradnak meg.

## Megmaradó határok

A regisztrációs fiók létrehozása nem helyettesíti a részletes szakmai adatlapot, csomagigénylést vagy admin-jóváhagyást. A régi folyamatok jogosultságai és az olasz bemutató korlátai megmaradnak.

Ez műszaki működési ellenőrzés, nem az országos jogi/adatvédelmi tájékoztatók megfelelőségének igazolása. Több meglévő országos tájékoztató még hiányzó üzemeltetői adatokat említ; ezeket a tulajdonosnak meg kell adnia, nem helyettesíthetők kitalált adatokkal.
