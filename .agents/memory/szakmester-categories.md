---
name: Szakmester categories shared source
description: Where category data lives, how many, and which components import from it
---

## Automatikus kategória- és alkategóriaszámlálók

A kategóriák és alkategóriák darabszámai automatikusan kövessék a tényleges
katalógust; ne maradjon kint egy korábbi, már nem megfelelő szám.

**Why:** A tulajdonos jelezte, hogy a számok nem frissülnek maguktól, és
olyan kategóriadarabszám jelenik meg, amely szerinte nem létezik.

**How to apply:** Előbb azonosítsd az érintett kijelzést és a hozzá tartozó
kategóriaszintet. A nyers export rekordszámát ne tekintsd automatikusan
a jóváhagyott, megjelenő kategóriák számának. A számláló javítása nem
engedély kategóriák hozzáadására, törlésére vagy átsorolására.

## Natív URL-ütközések a bővítésnél

Külön magyar kategóriarekordok azonos holland nevet és natív slugot kaphatnak. Ez nem engedély a rekordok összevonására: a meglévő helyi URL maradjon, ütközésnél csak az új rekord útvonala kapjon stabil ID-utótagot.

**Why:** A teljes holland katalógusba illesztés olyan ütközést talált, amelyet az új kiegészítő szótár önálló egyediségvizsgálata nem mutatott ki. A tulajdonos hozzáadó változtatást és a meglévő ID-k/URL-ek megőrzését kérte.

**How to apply:** A natív útvonalakat a régi és új rekordok együttesén ellenőrizd; névegyezésből ne következtess jóváhagyott kategóriaösszevonásra.

## A főadmin kategóriakezelőjének elkülönítése

A tulajdonos két külön főadminfület kér: „Mester Kategóriák” és „Munkás Kategóriák”. A meglévő alaplogika nem írható újra; a kezelő hozzáadott réteg legyen, kizárólag `admin` szerepkörnek. A kategóriák szerkesztése nem törölhet korábbi profiladatokat vagy azonosítási tokeneket.
Korábban a tulajdonos a „Meglévő JSON/PHP tárolás (ajánlott)” megoldást választotta. A globális kategóriacsomaghoz ezt azóta felülírta a kizárólag központi szakmester.hu SQL-tárolást előíró irány; lásd central-category-architecture.md. A főadmin-kezelő jogosultsága a korábban engedélyezett hagyományos kategóriafülek hozzáférését nem szűkíti.

**Why:** A tulajdonos ezt kifejezetten előírta az új kategóriakezelő követelményeiben, a szakmalisták összekeverése és az alapstruktúra felülírása ellen.
A korábbi adattárolási választást az új központi SQL-irányig kellett követni; az új irány nem engedélyez külön országos adatbázisokat.

**How to apply:** A két szakmalistát külön szerkeszd; név-, csoport-, sorrend-, szülő-, URL- és SEO-módosításkor az érintett nyilvános felületek és régi hivatkozások következményeit is kezeld. A „120-as lista” megnevezés önmagában nem ad jóváhagyott 120 szakmanevet.

## Európai munkakeresői szakmalista hatóköre

Az európai szakma-, szezonális és digitális munkakörlista bővítését a tulajdonos kizárólag a munkakeresők szakmalistájába kérte. A mesterek kategóriakatalógusa nem bővül ettől.

**Why:** A tulajdonos a külön rákérdezésre a „Csak a munkakeresők szakmalistájában” választ jelölte meg.

**How to apply:** A munkakeresői listát válaszd el a mesterkatalógustól, és őrizd meg a régi választások kompatibilitását. A tulajdonos a részletes 73-as jegyzéket is jóváhagyta: Ház 21, Autó 18, Egyéb 34; ez a céljegyzék, nem 73 kötelezően új rekord. A két jóváhagyott javítás „Targoncavezető” és „Gyári szalagmunkás”. Full-stack/Frontend/Backend programozói, hideg-/melegburkolás burkolói alirány. A perjeles párok együtt maradnak; autólakatos és karosszérialakatos nem vonható össze automatikusan. E jegyzék megvalósításához nem kell újabb listajóváhagyás; további szakmákhoz igen.

## Rule

When the owner's category-count label differs from their literal list, use the entire literal list, without padding, substituting professions or silently correcting uncertain wording.

**Why:** The owner explicitly insisted on their exact list, not a suggested replacement list. Their count label was approximate.

**How to apply:** Category expansions must remain additive, and existing parent names/IDs/edited URLs must be resolved from the active authoritative catalogue, not assumed seed slugs.

Do not assume the shared frontend category list, exported live categories, SEO category pages and PHP-admin edits agree. The previous one-source assumption became stale; inspect each surface before a category change and reconcile them only after approval.

**Why:** The live export and frontend list have materially different category sets; the admin writes an export file that may be overwritten on deploy. Treating any one as authoritative without reconciliation risks silently losing or duplicating categories.

**How to apply:** For category work, compare the current lists, agree on names/groups/icons/slugs with the owner first, then design one durable source that feeds registration, search, SEO and admin publishing. Do not run a seed/export or overwrite Loopia categories as a shortcut.

## Approved grouping and catalogue
Keep exactly three top-level groups: house/home, car/vehicle, and other services. The live admin-edited catalogue supersedes the earlier approved baseline snapshot; display order must follow the admin's numeric "Sorrend" within each group, ascending (older category first on a tie). Tourism, hairdressing, animal hotels and grave care belong to Other. Approval of an earlier snapshot does not automatically cover future additions, renames or regrouping.

**Why:** The owner expressly chose the three groups and approved the specific list, then reported that changing order numbers failed to move categories and explicitly asked for numeric reordering. They require discussion before further editorial category changes.

**How to apply:** Preserve the current live admin-edited list unless the owner asks to change it. Treat admin-provided numbers—not the original ABC list—as the current display-order control in both the admin and public site. Discuss new additions and deduplications within the three buckets first and seek explicit approval of subsequent editorial changes before publishing them.

## Admin-hozzáférés a kategóriákhoz
A kategória- és alkategória-szerkesztő menüpont minden belépett adminfelhasználónak elérhető legyen, nem csak a Főadminnak. Ez nem jelenti a nyilvános látogatók hozzáférését vagy a kategórialeírások külön jogosultságának automatikus kiterjesztését.

**Why:** A tulajdonos jelezte, hogy a kategóriák javításához ezekre a menüpontokra minden adminbeli felhasználónak szüksége van; a korábbi, csak Főadminnak látható menü akadályozta a munkát.

**How to apply:** Új adminnézet vagy jogosultsági refaktor esetén a kategória- és alkategória-fül láthatóságát, megnyitását és tényleges szerkesztését együtt kezeld. Az éles adatokat ne írd felül fejlesztői exporttal.

## Alkategóriák azonnali megjelenése
Az adminok által mentett alkategóriákhoz nem kell külön piszkozat- vagy jóváhagyási lépés: aktív szülőkategória esetén azonnal jelenjenek meg a nyilvános katalógusban és a hozzá tartozó választókban. Ez az alkategóriákra vonatkozó kifejezett döntés, nem a főkategóriák szerkesztési jóváhagyásának és nem a szünetelő profilok/hirdetések feloldása.

**Why:** A tulajdonos jelezte, hogy az alkategóriákat maguk az adminok töltik fel, ezért a külön publikálási kapcsoló miatt eltűnő, már mentett alkategóriák nem elfogadhatók.

**How to apply:** Az adminhitelesítést, az érvényes szülő, slug és név ellenőrzését és az adatmentési hibák jelzését tartsd meg; csak a második publikálási döntést mellőzd. A főkategóriák és az éles adminadatok védelmére vonatkozó többi szabály továbbra is érvényes.

## Retired category content versus taxonomy
Old articles, demo ads and category descriptions were removed from public display because they were tied to the wrong category grouping. Their removal is not approval to delete or rename active categories or their URLs. Archived article drafts may be restored for editing, but that does not make their old copy fit for publication.

**Why:** Many older SEO descriptions did not belong to any current active slug. Older article copy also makes claims about publicly available master profiles and ratings that are no longer true while listings are paused. Leaving a local seed or database export behind would restore retired content after a later deploy, while deleting category slugs would break links needed for the replacements.

**How to apply:** Check every category-bound content source and potential seed/export before publishing new material. Review historical articles for factual and category accuracy before changing a draft to published; do not treat a blanket request to recover old titles as approval of outdated claims. Use existing active slugs and ask for editorial approval of category changes; keep category detail routes functional when their descriptions are empty.

## Nyilvános tartalom szüneteltetése
Az új kategóriákhoz illő hirdetések és profilok elfogadásáig ne jelenjen meg nyilvánosan sem mester, sem munka, sem munkakereső, és a nyilvános beküldés se fogadjon újakat. A főoldal meglévő, hirdetésmentes szerkezete — különösen az interaktív Magyarország-térkép, kategóriaválasztó, működésbemutató és tájékoztató szekciók — a kapcsolat- és jogi oldalak, a kategóriakatalógus és az URL-ek, valamint az admin szerkesztési lehetősége maradjon meg.

**Why:** Az üres Loopia JSON-ok mellett a régi oldal még megtévesztő mintakártyákat és ajánlókat mutatott. A tulajdonos az összes hirdetés/profil eltávolítását kérte, majd kétszer is jelezte, hogy a főoldal többi tartalmának eltüntetése túl széles megoldás volt; külön kiemelte a hiányzó térképet.

**How to apply:** Csak a lista-, részletező- és beküldő útvonalak maradjanak lezárva; az egész site-ot ne váltsd globális üres képernyőre. A szünetet csak kifejezett jóváhagyás és az új tartalom ellenőrzése után oldd fel. Mindig nézd meg böngészőben a Loopia éles főoldalát, tájékoztatóit, keresőit, részletezőit és kategóriaútvonalait; pusztán a JSON-listák száma nem elegendő.

## Live URL identifier compatibility
Accept existing path-safe category identifiers even when they end in a hyphen; do not silently rewrite published identifiers while fixing admin validation.

**Why:** Historical admin edits generated trailing-hyphen identifiers from accented Hungarian input. Rejecting those otherwise safe identifiers made the entire public category catalogue disappear, not just the affected categories.

**How to apply:** Check validation changes against the current Loopia catalogue before deployment. Clean new identifiers at save time, but preserve old identifiers and their links until an approved redirect or migration exists.

## Egyedi szakmaikonok
A tulajdonos az összes élő, aktív szakmakategóriához különböző, komoly, egyszínű vonalas szakmaikont kér, fehér keretben. A színes emojikat kifejezetten elutasította; a korábbi emoji-kiosztás jóváhagyottnak nevezése tévedés volt. A teljes, 149 elemes Lucide-kiosztást képes áttekintés alapján kifejezetten jóváhagyta és élesíteni kérte.

**Why:** A régi katalógusban sok ismétlődő jel szerepelt, de a helyére tévesen bevezetett színes emoji-készletet a tulajdonos gyerekesnek és visszalépésnek tartja. Az egyediség mellett az egységes, visszafogott megjelenés is kötelező.

**How to apply:** A jóváhagyott monokróm készletet őrizd meg, ne cseréld vissza emojikra vagy ismétlődő ikonokra. Új kategória vagy ikoncserék előtt mutasd meg a kategóriánkénti tervet és kérj kifejezett jóváhagyást. A csoportot, nevet, URL-t és sorrendet őrizd meg; az éles adminadatot tekintsd hitelesnek, ne a régi helyi statikus másolatot.
