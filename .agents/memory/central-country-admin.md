---
name: Központi országadmin és üzenetküldés
description: Tulajdonosi igény az országonként elkülönült oldalak egy központi kezelőfelületről történő kezelésére és célzott/tömeges kommunikációra.
---

Egy központi tulajdonosi főadminfelületen lehessen országot választani, majd az adott ország oldalát irányítani. A tulajdonos minden ország felhasználóit és tartalmát meg akarja nézni és módosítani, továbbá moderátorokat kijelölni és nekik konkrét jogosultságokat adni. Ugyanott lehessen egy-egy felhasználónak, egy ország felhasználóinak vagy minden ország felhasználóinak üzenni. Kért csatornák: alkalmazáson belüli közvetlen üzenet, e-mail, WhatsApp és Viber. A tulajdonos név szerint szeretné kezelni a jogosult munkatársakat és megválasztani a számukra kiadott kezdeti hozzáférést. A moderátorok a saját országuk adminfelületén lépjenek be, ne a központi országválasztón.

**Why:** A tulajdonos nem egymástól független adminbelépők között szeretne váltani, hanem egy áttekinthető országválasztó felületet és központi kommunikációt. Ez nem oldhatja fel az országonként elkülönített adatok és jóváhagyások biztonsági határát.

**How to apply:** A tulajdonosi fiók országok feletti jogosultságát és a moderátorok országonként, műveletenként korlátozott jogait minden olvasásnál/írásnál szerveren ellenőrizzük; az országválasztó önmagában nem ad hozzáférést. Felhasználói és tartalmi módosításoknál legyen visszakövethető, ki mit változtatott. A munkatársak jelszavai soha ne legyenek visszaolvashatók vagy üzenetben továbbítva; kezdeti jelszó vagy meghívás után biztonságos csere legyen. Tömeges külső üzenetküldés előtt tisztázni kell a címzettek hozzájárulását, a csatornák hivatalos integrációját és a célcsoportokat; ne ígérj működő WhatsApp/Viber-küldést puszta linkekből.

## Jóváhagyott ADRIAGROUP-architektúra

A tulajdonos kifejezetten jóváhagyta az admin- és moderátorfiókok
adatmegőrző átvezetését központi SQL-tárolásra, PDO-műveletekkel és a
meglévő adminbelépések hozzáigazításával.

**Why:** A tulajdonos az SQL-változatot választotta a meglévő fájlos
fióktárolás megtartása helyett. Ez nem engedély a mesterek/munkakeresők
fióktárolásának vagy a regisztrációs folyamatnak automatikus átalakítására.

**How to apply:** Az éles átállítás valódi Loopia-kompatibilis SQL-kapcsolatot,
ellenőrzött teljes importot és minden kapcsolódó belépési/jogosultsági
ellenőrzés átvezetését igényli. Aktiválás után nincs fájlos visszaesés
adatbázishibánál, és a törölt SQL-fiók nem hozható vissza a régi
hitelesítő fájlból.

A tulajdonos működési és marketingleveleket is engedélyezett. A
marketinghez kifejezett hozzájárulás szükséges; az igazolt regisztráció
önmagában nem hírlevél-hozzájárulás.

**Why:** A marketingválaszt jóváhagyta a hozzájárulás szerinti szűréssel.

**How to apply:** Országonként a tényleges, aktuális hozzájárulást
ellenőrizd, ne statikus hirdetőlistából következtesd ki.

A postaládák beállításait és a jogi nyilatkozat teljes szövegét a tulajdonos
a központi kezelőfelületen akarja megadni.

**Why:** A tulajdonos pontosítása: „ezt is tujam en beirni”.

**How to apply:** A hiányzó jogi szöveget ne helyettesítsd kitalált,
jóváhagyottnak látszó nyilatkozattal. A konfigurációra váró, felületen
jelzett „(0)” nem valós olvasatlanlevél-szám.