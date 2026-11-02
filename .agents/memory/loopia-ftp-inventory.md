---
name: Loopia FTP configuration inventory
description: How to check whether Loopia upload access exists without exposing credentials
---

Nagyobb nyilvános kiadásnál az FTPS adatcsatornája TLS-hibával vagy időtúllépéssel megszakadhat; a sikeres bejelentkezés nem bizonyítja a későbbi adatátvitel működését.

**Why:** Fájlok sikeres visszaellenőrzése után ugyanazon hosszú kiadás későbbi adatcsatornája külön TLS-dekódolási hibával és időtúllépéssel állt meg.

**How to apply:** Rövid kötegenként friss kapcsolat, hálózati hibára korlátozott újrapróbálás, változatlan staging- és konkurensváltozás-ellenőrzés. Hash-eltérés vagy másik író módosítása nem újrapróbálandó hálózati hiba.

Do not conclude that Loopia FTP access is unavailable solely because the Replit Secrets inventory shows no FTP keys. Check the existence of shared environment variables as well, without displaying their values or recording them in memory. In particular, `viewEnvVars` can return the actual value of an ordinary environment variable even if its name looks like a password: reduce the response to booleans inside CodeExecution before logging anything, including nested `envVars.shared` / `envVars.development` / `envVars.production` fields.

**Why:** A secret-only check incorrectly blocked a Fachmeister live update even though the deployment process could use existing environment variables. An insufficiently redacted inventory response exposed an ordinary environment variable's credential value; never log the raw response, even for an existence check.

**How to apply:** Before requesting credentials for a Loopia deployment, use the environment-secrets skill to inspect the presence of both secrets and ordinary environment variable names. If access exists, assess the upload scope before deploying so PHP, admin, and mutable production files are not unintentionally overwritten.

## Directory existence checks

Az FTP-n látható gyökér nem azonos bizonyíték a webszerver operációsrendszer-szintű DocumentRootjára. A HTTP/FTP SHA256-egyezés a kiszolgált fájlverziót köti a vizsgált könyvtárhoz, nem igazolja minden virtuális hoszt, URL vagy adatbázis futási útját.

**Why:** A csak olvasó forrásleltár során a hozzáférhető FTP-névtérből lehetett fájlokat azonosítani, de a szolgáltatói virtuális hoszt konfigurációja nem állt rendelkezésre. A könyvtár elnevezéséből vagy egyező buildfájlból nem szabad teljes szerverazonosítást állítani.

**How to apply:** Külön nevezd meg az ellenőrzött FTP-útvonalat, a HTTP-vel igazolt fájlokat és a még nem igazolt fizikai DocumentRootot. Csak olvasó feladathoz ne tölts fel diagnosztikai PHP-t.

An empty Loopia FTP directory listing does not prove that the directory exists. Use CWD to verify existence before writing into an apparently empty folder.

**Why:** The live server returned an empty LIST for a nonexistent directory, but CWD correctly returned 550. Treating it as an existing empty folder caused repeated failed writes.

**How to apply:** Read-only FTP inventory and background processing must distinguish missing directories from empty ones; do not infer registration state or write health files from LIST alone.

## Egy közös tárhely

A tulajdonos pontosítása: „egy tárhely van ami közös”.

**Why:** A külön domainmappák hiányára feltett forrás-/tárhelykérdés
félreérthetően másik tárhely szükségességét sugallta.

**How to apply:** Az országos oldalaknál a meglévő közös Loopia-hozzáférésből
indulj ki. Egy hiányzó domainmappa nem bizonyít másik tárhelyet: előbb az
aliasokat, a domainbekötést és a tényleges HTTP/HTTPS-kiszolgálást ellenőrizd.
Az országindítási korlátokat ez nem írja felül.