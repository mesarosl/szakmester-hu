# Fizetős mester-adatlapok számlázása

2026-10-11: közös, SQL-hez kötött számlázási modul a főadmin Mesterek felületén és az ADRIAGROUP-ban. A jóváhagyási idő és a piros/zöld állapot a fizetős adatlaphoz tartozik, nem a saját B2B-hirdetéshez.

A zöld jelzés sikeres SMTP-átvételt jelent, nem tényleges számlakiállítást. A PHPMailer a szamla@szakmester.hu címre, a mester tárolt mellék e-mail-címét CC-be téve készíti elő az adatküldést.

Az éles SQL-kapcsolat és a valós országos mestertáblák mezőtérképe még nincs igazoltan bekötve. Migráció és valódi levélküldés nem történt. Hiány esetén a vezérlő hibával megáll, nem mutat hamis zöld jelzést.

A közös javítás a meglévő román, német és szerb adminhéjban is szerepel; a lengyel/holland oldalon és az olasz bemutatón csak a közös könyvtár került fel. Új ország nem indult.

Nyilvános oldalak, ingyenes munkakeresői profilok, regisztrációs modulok és meglévő profil/csomagadatok nem módosultak. Részletek: `docs/master-profile-billing.md`.
