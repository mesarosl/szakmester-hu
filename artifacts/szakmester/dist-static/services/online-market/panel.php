<?php
declare(strict_types=1);
// Included only inside an authenticated native admin branch; never a second login.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
$marketPublic = defined('ONLINE_MARKET_REFERENCE_PUBLIC') && ONLINE_MARKET_REFERENCE_PUBLIC === true;
if (!$marketPublic && (!function_exists('isAdmin') || !isAdmin())) { http_response_code(403); return; }
$marketNames = ['hu'=>'Online piac és bérlés','pl'=>'Rynek online i wynajem','ro'=>'Piață online și închirieri','de'=>'Online-Marktplatz und Vermietung','at'=>'Online-Marktplatz und Vermietung','nl'=>'Online marktplaats en verhuur','rs'=>'Online pijaca i iznajmljivanje','sr'=>'Online pijaca i iznajmljivanje','hr'=>'Online tržište i najam'];
$marketCountry = defined('COUNTRY') ? strtolower((string)COUNTRY) : ($onlineMarketCountry ?? 'hu');
$marketTitle = $marketNames[$marketCountry] ?? $marketNames['hu'];
$copy = [
 'hu'=>['Jóváhagyott központi katalógus (magyar eredeti). Ez referencialista, nem igazol működő SQL-kapcsolatot, termékeket vagy eladókat.','425 eredeti termékcsoport, 49 köztes csoport és 5 főcsoport; külön hozzáadó csomag: 110 SALE és 100 RENTAL kategória. A listák nem írják felül egymást.','Jóváhagyott kategóriák (magyar eredeti)','Kategória keresése'],
 'pl'=>['Zatwierdzony katalog centralny (oryginał węgierski). To lista referencyjna, nie potwierdzenie działającego połączenia SQL, produktów ani sprzedawców.','425 pierwotnych kategorii, 49 grup pośrednich i 5 grup głównych; osobny pakiet: 110 SALE i 100 RENTAL. Listy nie zastępują się wzajemnie.','Zatwierdzone kategorie (oryginał węgierski)','Szukaj kategorii'],
 'ro'=>['Catalog central aprobat (originalul în limba maghiară). Aceasta este o listă de referință, nu confirmarea unei conexiuni SQL funcționale, a produselor sau a vânzătorilor.','425 de categorii originale, 49 de grupe intermediare și 5 grupe principale; pachet suplimentar: 110 SALE și 100 RENTAL. Listele nu se înlocuiesc.','Categorii aprobate (originalul maghiar)','Caută o categorie'],
 'de'=>['Genehmigter zentraler Katalog (ungarisches Original). Dies ist eine Referenzliste, kein Nachweis einer funktionierenden SQL-Verbindung, von Produkten oder Anbietern.','425 ursprüngliche Kategorien, 49 Zwischengruppen und 5 Hauptgruppen; zusätzlich 110 SALE- und 100 RENTAL-Kategorien. Die Listen ersetzen einander nicht.','Genehmigte Kategorien (ungarisches Original)','Kategorie suchen'],
 'nl'=>['Goedgekeurde centrale catalogus (Hongaars origineel). Dit is een referentielijst, geen bevestiging van een werkende SQL-verbinding, producten of verkopers.','425 oorspronkelijke categorieën, 49 tussengroepen en 5 hoofdgroepen; aanvullend 110 SALE- en 100 RENTAL-categorieën. De lijsten vervangen elkaar niet.','Goedgekeurde categorieën (Hongaars origineel)','Categorie zoeken'],
 'sr'=>['Odobreni centralni katalog (mađarski original). Ovo je referentna lista, a ne potvrda funkcionalne SQL veze, proizvoda ili prodavaca.','425 originalnih kategorija, 49 podgrupa i 5 glavnih grupa; dodatno 110 SALE i 100 RENTAL kategorija. Liste ne zamenjuju jedna drugu.','Odobrene kategorije (mađarski original)','Pretraga kategorija'],
 'hr'=>['Odobreni središnji katalog (mađarski izvornik). Ovo je referentni popis, a ne potvrda funkcionalne SQL veze, proizvoda ili prodavatelja.','425 izvornih kategorija, 49 podgrupa i 5 glavnih grupa; dodatno 110 SALE i 100 RENTAL kategorija. Popisi ne zamjenjuju jedan drugi.','Odobrene kategorije (mađarski izvornik)','Pretraži kategoriju'],
];
$marketCopy = $copy[$marketCountry === 'at' ? 'de' : ($marketCountry === 'rs' ? 'sr' : $marketCountry)] ?? $copy['hu'];
$marketEsc = static fn($v) => htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$marketCatalog = json_decode((string)file_get_contents(__DIR__.'/approved-reference.json'), true, 512, JSON_THROW_ON_ERROR);
$marketSqlStatus = null;
if ($marketCountry === 'hu' && in_array($_SERVER['HTTP_HOST'] ?? '', ['szakmester.hu','www.szakmester.hu'], true)) {
    try {
        require_once dirname(__DIR__).'/PremiumShopCatalog.php';
        require_once dirname(__DIR__).'/MasterB2BCatalog.php';
        $marketPdo = PremiumShopCatalog::connection();
        $marketSqlStatus = ['ok'=>true, 'sale'=>count(PremiumShopCatalog::categories($marketPdo, 'SALE')),
            'rental'=>count(PremiumShopCatalog::categories($marketPdo, 'RENTAL')),
            'b2b'=>count(MasterB2BCatalog::categories($marketPdo))];
    } catch (Throwable $error) { $marketSqlStatus = ['ok'=>false]; }
}
?>
<section class="form-card" id="online-market-admin">
  <h2><?= $marketEsc($marketTitle) ?></h2>
  <?php if ($marketSqlStatus !== null): ?>
  <p role="status" data-market-sql-status="<?= $marketSqlStatus['ok'] ? 'connected' : 'unavailable' ?>">
    <?php if ($marketSqlStatus['ok']): ?>
    Éles központi SQL-kapcsolat: működik. <?= (int)$marketSqlStatus['sale'] ?> eladási, <?= (int)$marketSqlStatus['rental'] ?> bérlési és <?= (int)$marketSqlStatus['b2b'] ?> B2B-kategória olvasható.
    <?php else: ?>Az éles SQL-kapcsolat ellenőrzése nem sikerült. Az alábbi referencialista önmagában nem igazolja a kapcsolatot.<?php endif; ?>
  </p>
  <?php endif; ?>
  <p><?= $marketEsc($marketCopy[0]) ?></p>
  <p><?= $marketEsc($marketCopy[1]) ?></p>
  <?php if (!$marketPublic && $marketCountry === 'hu'): ?>
  <div class="d-flex flex-wrap gap-2 my-3">
    <a class="btn btn-primary" href="../premium-shop/index.php?type=sale">Értékesítés és keresés</a>
    <a class="btn btn-primary" href="../premium-shop/index.php?type=rental">Bérlés és keresés</a>
    <a class="btn btn-outline-primary" href="../master/dashboard.php">Eladói feltöltés és saját ajánlatok — mesterbelépés</a>
    <a class="btn btn-outline-primary" href="?tab=masters">Mesterek és csomagok kezelése</a>
  </div>
  <?php elseif (!$marketPublic): ?>
  <p role="status">A helyi piactér-kezelés bekötése nincs igazolva. A magyar mesterfiókokra nem irányítunk át és nem kapcsolunk más ország adataihoz.</p>
  <?php endif; ?>
  <?php if (!$marketPublic): ?>
  <details><summary>Műveletek és működési szabályok / Operations (HU original)</summary>
    <ul>
      <li>Eladói műveletek: mentés, szerkesztés, közzététel/elrejtés és saját ajánlat törlése a mesterfiókban. Az adminbelépés nem helyettesíti a mesterbelépést.</li>
      <li>Értékesítés: tulajdonos által beállítandó 50/100/200 termékkeret; több eladó rendelési lapjai elkülönítve továbbítandók.</li>
      <li>Bérlés: külön beállítandó keret, óra-/napidíj, szállítás, képek és opcionális videó. A kérelem nem visszaigazolt foglalás.</li>
      <li>Az SQL-katalógus, a csomagkeretek és a rendelés-/kérelemtovábbítás működését külön kell igazolni. Ez a lap ezeket nem aktiválja.</li>
    </ul>
  </details>
  <?php endif; ?>
  <?php if (!$marketPublic && $marketCountry === 'hu') require __DIR__.'/seller-grants.php'; ?>
  <h3><?= $marketEsc($marketCopy[2]) ?></h3>
  <label><?= $marketEsc($marketCopy[3]) ?> <input type="search" id="market-reference-search" class="form-control" autocomplete="off"></label>
  <p id="market-reference-count" role="status"></p>
  <?php foreach ($marketCatalog['groups'] as $group): ?>
  <details data-market-reference-group><summary><?= $marketEsc($group['name']) ?> · <?= count($group['categories']) ?></summary>
    <ul><?php foreach ($group['categories'] as $name): ?><li data-market-reference-item><?= $marketEsc($name) ?></li><?php endforeach; ?></ul>
  </details>
  <?php endforeach; ?>
</section>
<script src="../services/online-market/admin-reference.js?v=20261011" defer></script>
