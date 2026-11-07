<?php
/**
 * Owner-only review view for tradesperson registration applications.
 * The parent admin controller supplies $masterRegistrationRows, $masterRegistrationNotice
 * and $mrCsrf after authenticating the owner and validating any POST action.
 */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('isAdmin') || !isAdmin()) {
    http_response_code(403);
    echo '<section class="alert alert-danger" role="alert">Ehhez a tulajdonosi felülethez nincs hozzáférése.</section>';
    return;
}

if (function_exists('huOwnerRulesEnabled') && huOwnerRulesEnabled()) {
    require __DIR__.'/owner-invitations-panel.php';
}
if (!function_exists('registrationReasons')) {
    function registrationReasons(): array
    {
        return [
            'registration' => [
                'missing' => 'Hiányzó kötelező adatok',
                'format' => 'Helytelen kitöltés',
                'mismatch' => 'Nem egyező vállalkozási adatok',
                'foreign' => 'Hiányos külföldi vállalkozási adatok',
                'unverifiable' => 'Nem ellenőrizhető vállalkozási adatok',
            ],
            'conduct' => [
                'incomplete' => 'Vállalt munka el nem végzése vagy félbehagyása',
                'unsafe' => 'Súlyosan hibás vagy veszélyes munkavégzés',
                'payment' => 'Előleggel vagy fizetéssel kapcsolatos visszaélés',
                'misleading' => 'Hamis adatok vagy megtévesztő hirdetés',
                'harassment' => 'Fenyegetés, zaklatás vagy sértő viselkedés',
                'custom' => 'Egyéb, egyedileg indokolt kódexsértés',
            ],
        ];
    }
}

if (!function_exists('masterRegistrationEscape')) {
    function masterRegistrationEscape($value): string
    {
        if (is_array($value) || is_object($value)) {
            $parts = [];
            $flatten = static function ($item, string $prefix = '') use (&$flatten, &$parts): void {
                if (is_object($item)) $item = (array)$item;
                if (is_array($item)) {
                    foreach ($item as $key => $child) {
                        $label = is_string($key) ? $key : '';
                        $flatten($child, $prefix !== '' ? $prefix . ' / ' . $label : $label);
                    }
                } elseif ($item !== null && $item !== '') {
                    $parts[] = ($prefix !== '' ? $prefix . ': ' : '') . (is_bool($item) ? ($item ? 'Igen' : 'Nem') : (string)$item);
                }
            };
            $flatten($value);
            $value = implode(' · ', $parts);
        }
        return htmlspecialchars((string)($value ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}
if (!function_exists('mrSearchFold')) {
    function mrSearchFold(string $value): string
    {
        return function_exists('mb_strtolower') ? mb_strtolower($value, 'UTF-8') : strtolower($value);
    }
}

$mrRows = isset($masterRegistrationRows) && is_array($masterRegistrationRows) ? $masterRegistrationRows : [];
$mrNotice = isset($masterRegistrationNotice) && is_string($masterRegistrationNotice) ? $masterRegistrationNotice : '';
$mrToken = isset($mrCsrf) && is_string($mrCsrf) ? $mrCsrf : '';
$mrReasons = registrationReasons();
$mrStatuses = ['pending' => 'Ellenőrzésre vár', 'rejected' => 'Elutasítva', 'approved' => 'Jóváhagyva', 'suspended' => 'Felfüggesztve', 'excluded' => 'Kizárva'];
$mrTiers = ['minimalista' => 'Minimalista', 'profi' => 'Profi', 'maximalista' => 'Maximalista'];
$mrCountryFilter = isset($_GET['mr-country']) && is_string($_GET['mr-country']) ? $_GET['mr-country'] : '';
$mrStatusFilter = isset($_GET['mr-status']) && is_string($_GET['mr-status']) ? $_GET['mr-status'] : '';
$mrTierFilter = isset($_GET['mr-tier']) && is_string($_GET['mr-tier']) ? $_GET['mr-tier'] : '';
$mrNameFilter = isset($_GET['mr-name']) && is_string($_GET['mr-name']) ? trim($_GET['mr-name']) : '';
$mrFromFilter = isset($_GET['mr-from']) && is_string($_GET['mr-from']) ? $_GET['mr-from'] : '';
$mrToFilter = isset($_GET['mr-to']) && is_string($_GET['mr-to']) ? $_GET['mr-to'] : '';
$mrSort = isset($_GET['mr-sort']) && is_string($_GET['mr-sort']) ? $_GET['mr-sort'] : 'newest';
$mrDetailId = isset($_GET['mr-id']) && is_string($_GET['mr-id']) ? $_GET['mr-id'] : '';
$mrCountries = [];
foreach ($mrRows as $mrRow) {
    if (!is_array($mrRow)) continue;
    $mrCountry = $mrRow['country'] ?? ($mrRow['campaign']['country'] ?? '');
    if (is_string($mrCountry) && $mrCountry !== '') $mrCountries[$mrCountry] = $mrCountry;
}
ksort($mrCountries);
$mrFilteredRows = array_values(array_filter($mrRows, static function ($row) use ($mrCountryFilter, $mrStatusFilter, $mrTierFilter, $mrNameFilter, $mrFromFilter, $mrToFilter) {
    if (!is_array($row)) return false;
    $application = is_array($row['application'] ?? null) ? $row['application'] : [];
    $draft = is_array($row['draft'] ?? null) ? $row['draft'] : [];
    $business = is_array($draft['business'] ?? null) ? $draft['business'] : [];
    $package = is_array($application['package'] ?? null) ? $application['package'] : [];
    $country = $row['country'] ?? ($row['campaign']['country'] ?? '');
    $status = $application['status'] ?? ($row['status'] ?? '');
    $tier = $package['tier'] ?? ($row['tier'] ?? ($row['draft']['plan'] ?? ''));
    $submitted = (string)($application['submittedAt'] ?? $application['createdAt'] ?? $row['submittedAt'] ?? $row['createdAt'] ?? '');
    $haystack = mrSearchFold(implode(' ', array_filter([
        (string)($row['name'] ?? ''), (string)($row['email'] ?? ($row['account']['email'] ?? '')),
        (string)($business['companyName'] ?? ''),
        implode(' ', array_column($draft['listings'] ?? [], 'displayName')),
        (string)($business['contactName'] ?? $business['representativeName'] ?? ''),
    ])));
    $needle = mrSearchFold($mrNameFilter);
    return ($mrCountryFilter === '' || $country === $mrCountryFilter)
        && ($mrStatusFilter === '' || $status === $mrStatusFilter)
        && ($mrTierFilter === '' || $tier === $mrTierFilter)
        && ($needle === '' || strpos($haystack, $needle) !== false)
        && ($mrFromFilter === '' || substr($submitted, 0, 10) >= $mrFromFilter)
        && ($mrToFilter === '' || substr($submitted, 0, 10) <= $mrToFilter);
}));
usort($mrFilteredRows, static function ($a, $b) use ($mrSort) {
    $date = static function ($row) {
        $app = is_array($row['application'] ?? null) ? $row['application'] : [];
        return (string)($app['submittedAt'] ?? $app['createdAt'] ?? $row['submittedAt'] ?? $row['createdAt'] ?? '');
    };
    $name = static function ($row) {
        $draft = is_array($row['draft'] ?? null) ? $row['draft'] : [];
        $business = is_array($draft['business'] ?? null) ? $draft['business'] : [];
        return mrSearchFold((string)($business['companyName'] ?? $row['name'] ?? ''));
    };
    return match ($mrSort) {
        'oldest' => strcmp($date($a), $date($b)),
        'name-asc' => strcmp($name($a), $name($b)),
        'name-desc' => strcmp($name($b), $name($a)),
        default => strcmp($date($b), $date($a)),
    };
});
if ($mrDetailId !== '') {
    $selected = array_values(array_filter($mrRows, static function ($row) use ($mrDetailId) {
        $application = is_array($row['application'] ?? null) ? $row['application'] : [];
        return (string)($row['id'] ?? $application['id'] ?? '') === $mrDetailId;
    }));
    $mrFilteredRows = $selected ? $selected : array_values(array_filter($mrFilteredRows, static function ($row) use ($mrDetailId) {
        $application = is_array($row['application'] ?? null) ? $row['application'] : [];
        return (string)($row['id'] ?? $application['id'] ?? '') === $mrDetailId;
    }));
}
?>
<form method="post" style="margin-bottom:16px">
  <input type="hidden" name="csrf_token" value="<?= masterRegistrationEscape($mrCsrf ?? '') ?>">
  <input type="hidden" name="mr-action" value="send-reminders">
  <button type="submit" class="btn">Lejárati és függő értesítések küldése</button>
  <p style="font-size:13px">A lejárat előtt 14 nappal esedékes értesítéseket és a korábban sikertelen leveleket küldi.
  A napi, látogatástól független automatikus küldéshez a tárhely időzítőjében az <code>expiry.php</code> futtatását kell beállítani.</p>
</form>
<style>
  .mr-panel { --mr-ink:#183052; --mr-navy:#102b50; --mr-orange:#d66a20; --mr-paper:#f5f1e8; color:var(--mr-ink); }
  .mr-panel .mr-heading { display:flex; align-items:flex-end; justify-content:space-between; gap:18px; margin:0 0 18px; padding:0 0 14px; border-bottom:2px solid var(--mr-navy); }
  .mr-panel .mr-heading h2 { margin:0; color:var(--mr-navy); font:800 25px/1.15 Manrope, sans-serif; }
  .mr-panel .mr-kicker { display:block; margin-bottom:5px; color:var(--mr-orange); font-size:11px; font-weight:800; letter-spacing:.14em; text-transform:uppercase; }
  .mr-panel .mr-filter,.mr-panel .mr-card { border:1px solid #d7d3c9; border-radius:3px; background:var(--mr-paper); }
  .mr-panel .mr-filter { margin-bottom:18px; padding:15px; }
  .mr-panel .mr-card { margin-bottom:18px; overflow:hidden; box-shadow:0 8px 22px #18305212; }
  .mr-panel .mr-card-head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; padding:16px 18px; border-bottom:1px solid #d7d3c9; background:#fffdf8; }
  .mr-panel .mr-card-head h3 { margin:0; color:var(--mr-navy); font:800 18px/1.25 Manrope,sans-serif; }
  .mr-panel .mr-card-body { padding:18px; }
  .mr-panel .mr-columns { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; }
  .mr-panel .mr-detail { min-width:0; padding:12px; border-left:3px solid #b7c3d1; background:#fffdf9; overflow-wrap:anywhere; }
  .mr-panel .mr-detail h4 { margin:0 0 9px; font-size:13px; font-weight:800; }
  .mr-panel .mr-detail p { margin:4px 0; font-size:13px; }
  .mr-panel .mr-private { color:#55647b; font-size:11px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; }
  .mr-panel .mr-forms { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; margin-top:18px; }
  .mr-panel .mr-action-form { padding:14px; border:1px solid #d6dbe2; background:#fffdf9; }
  .mr-panel .mr-action-form h4 { margin:0 0 10px; color:var(--mr-navy); font-size:14px; font-weight:800; }
  .mr-panel .mr-action-form label { display:block; margin:9px 0 4px; font-size:12px; font-weight:700; }
  .mr-panel .mr-action-form textarea { min-height:74px; }
  .mr-panel .mr-action-form .btn { margin-top:10px; }
  .mr-panel .mr-status { display:inline-block; padding:4px 9px; border:1px solid #d7d3c9; background:#f1ede3; font-size:12px; font-weight:800; }
  .mr-panel .mr-listing { margin-top:9px; padding:10px; border-top:1px solid #d7d3c9; background:#f4f6f8; font-size:12px; }
  .mr-panel .mr-open-detail { color:inherit; text-decoration:none; }
  .mr-panel .mr-open-detail:hover,.mr-panel .mr-open-detail:focus { color:var(--mr-orange); text-decoration:underline; }
  .mr-panel .mr-thumb-link { display:inline-block; margin-top:8px; }
  .mr-panel .mr-row-thumb { width:76px; height:62px; object-fit:cover; border:1px solid #b7c3d1; }
  @media(max-width:800px) { .mr-panel .mr-columns,.mr-panel .mr-forms { grid-template-columns:1fr; } .mr-panel .mr-heading { align-items:flex-start; flex-direction:column; } }
</style>

<section class="mr-panel" aria-labelledby="mr-panel-title">
  <header class="mr-heading">
    <div><span class="mr-kicker">SZAKMESTER ® · tulajdonosi munkafelület</span><h2 id="mr-panel-title">Mesterregisztrációk</h2></div>
    <span class="badge bg-dark"><?= count($mrFilteredRows) ?> jelentkezés</span>
  </header>
  <?php if ($mrNotice !== ''): ?><div class="alert alert-info" role="status"><?= masterRegistrationEscape($mrNotice) ?></div><?php endif; ?>
  <div class="alert alert-warning">A jóváhagyás hoz létre aktiválási jogosultságot és regisztrációs számot. A piszkozat, a csomagválasztás és a várakozó kérelem nem csökkenti az ajándékkeretet. A külföldi vállalkozás adatait mindig az adott vállalkozás saját adataihoz mérje; egy külföldi adateltérés önmagában nem elutasítási ok.</div>

  <form method="get" class="mr-filter row g-3" aria-label="Regisztrációk szűrése">
    <input type="hidden" name="tab" value="master-registration">
    <div class="col-md-3"><label class="form-label fw-bold" for="mr-filter-name">Név, e-mail vagy cég</label>
      <input id="mr-filter-name" name="mr-name" class="form-control" type="search" value="<?= masterRegistrationEscape($mrNameFilter) ?>" placeholder="Keresés…">
    </div>
    <div class="col-md-2"><label class="form-label fw-bold" for="mr-filter-country">Ország</label>
      <select id="mr-filter-country" name="mr-country" class="form-select"><option value="">Minden ország</option>
        <?php foreach ($mrCountries as $code): ?><option value="<?= masterRegistrationEscape($code) ?>" <?= $mrCountryFilter === $code ? 'selected' : '' ?>><?= masterRegistrationEscape($code) ?></option><?php endforeach; ?>
      </select>
    </div>
    <div class="col-md-2"><label class="form-label fw-bold" for="mr-filter-status">Állapot</label>
      <select id="mr-filter-status" name="mr-status" class="form-select"><option value="">Minden állapot</option>
        <?php foreach ($mrStatuses as $key => $label): ?><option value="<?= masterRegistrationEscape($key) ?>" <?= $mrStatusFilter === $key ? 'selected' : '' ?>><?= masterRegistrationEscape($label) ?></option><?php endforeach; ?>
      </select>
    </div>
    <div class="col-md-2"><label class="form-label fw-bold" for="mr-filter-tier">Csomag</label>
      <select id="mr-filter-tier" name="mr-tier" class="form-select"><option value="">Minden csomag</option>
        <?php foreach ($mrTiers as $key => $label): ?><option value="<?= masterRegistrationEscape($key) ?>" <?= $mrTierFilter === $key ? 'selected' : '' ?>><?= masterRegistrationEscape($label) ?></option><?php endforeach; ?>
      </select>
    </div>
    <div class="col-md-2"><label class="form-label fw-bold" for="mr-filter-from">Beküldve ettől</label><input id="mr-filter-from" class="form-control" type="date" name="mr-from" value="<?= masterRegistrationEscape($mrFromFilter) ?>"></div>
    <div class="col-md-2"><label class="form-label fw-bold" for="mr-filter-to">Beküldve eddig</label><input id="mr-filter-to" class="form-control" type="date" name="mr-to" value="<?= masterRegistrationEscape($mrToFilter) ?>"></div>
    <div class="col-md-2"><label class="form-label fw-bold" for="mr-filter-sort">Rendezés</label>
      <select id="mr-filter-sort" name="mr-sort" class="form-select">
        <?php foreach (['newest' => 'Legújabb elöl', 'oldest' => 'Legrégebbi elöl', 'name-asc' => 'Név A–Z', 'name-desc' => 'Név Z–A'] as $key => $label): ?><option value="<?= $key ?>" <?= $mrSort === $key ? 'selected' : '' ?>><?= $label ?></option><?php endforeach; ?>
      </select>
    </div>
    <div class="col-md-2 d-flex align-items-end"><button class="btn btn-primary w-100" type="submit">Szűrés</button></div>
  </form>

  <?php if ($mrDetailId !== '' && is_array($mrDetail ?? null)): require __DIR__ . '/master-registration-detail.php'; endif; ?>

  <?php if (!$mrFilteredRows): ?>
    <div class="alert alert-light border">Nincs a szűrésnek megfelelő mesterregisztráció.</div>
  <?php else: foreach ($mrFilteredRows as $row):
      $application = is_array($row['application'] ?? null) ? $row['application'] : [];
      $draft = is_array($row['draft'] ?? null) ? $row['draft'] : [];
      $business = is_array($draft['business'] ?? null) ? $draft['business'] : [];
      $package = is_array($application['package'] ?? null) ? $application['package'] : [];
      $listings = is_array($draft['listings'] ?? null) ? $draft['listings'] : [];
      $status = is_string($application['status'] ?? null) ? $application['status'] : (is_string($row['status'] ?? null) ? $row['status'] : 'pending');
      $country = is_string($row['country'] ?? null) ? $row['country'] : (is_string($row['campaign']['country'] ?? null) ? $row['campaign']['country'] : '—');
      $id = $row['id'] ?? ($application['id'] ?? '');
      $registrationReason = is_string($application['reason'] ?? null) ? $application['reason'] : '';
      $statusLabel = $mrStatuses[$status] ?? $status;
  ?>
    <article class="mr-card">
      <header class="mr-card-head">
        <div><span class="mr-kicker"><?= masterRegistrationEscape($country) ?> · #<?= masterRegistrationEscape($id) ?></span>
          <?php
            $detailQuery = $_GET;
            $detailQuery['tab'] = 'master-registration';
            $detailQuery['mr-id'] = (string)$id;
            $detailUrl = '?' . http_build_query($detailQuery, '', '&', PHP_QUERY_RFC3986);
            $rowMedia = $row['media'] ?? ($draft['media'] ?? ($business['media'] ?? []));
            $firstMedia = is_array($rowMedia) ? ($rowMedia[0] ?? null) : null;
          ?>
          <h3><a class="mr-open-detail" href="<?= masterRegistrationEscape($detailUrl) ?>"><?= masterRegistrationEscape($business['companyName'] ?? $row['name'] ?? 'Névtelen vállalkozás') ?></a></h3>
          <?php if (is_array($firstMedia) && !empty($firstMedia['url'])): ?>
            <a class="mr-thumb-link" href="<?= masterRegistrationEscape($detailUrl) ?>" aria-label="Jelentkezés részleteinek megnyitása">
              <img class="mr-row-thumb" src="<?= masterRegistrationEscape($firstMedia['url']) ?>" alt="<?= masterRegistrationEscape($firstMedia['filename'] ?? 'Jelentkezési kép') ?>">
            </a>
          <?php endif; ?>
          <span><?= masterRegistrationEscape($row['email'] ?? $row['account']['email'] ?? '') ?></span>
        </div>
        <span class="mr-status"><?= masterRegistrationEscape($statusLabel) ?> · <?= masterRegistrationEscape($package['tier'] ?? $draft['plan'] ?? 'Nincs csomag') ?></span>
      </header>
      <div class="mr-card-body">
        <div class="mr-columns">
          <section class="mr-detail"><span class="mr-private">Privát vállalkozási adatok</span>
            <h4>Vállalkozás / ellenőrzés</h4>
            <?php foreach (['Cégnév' => 'companyName', 'Cím' => 'address', 'Irányítószám' => 'zip', 'Település' => 'city', 'Adószám' => 'taxNumber', 'Bejegyzett cím' => 'registeredAddress', 'Hivatalos telefon' => 'officialPhone'] as $label => $key): ?>
              <p><strong><?= masterRegistrationEscape($label) ?>:</strong> <?= masterRegistrationEscape($business[$key] ?? '—') ?></p>
            <?php endforeach; ?>
            <p><strong>Jelentkezési indok:</strong> <?= masterRegistrationEscape($registrationReason ?: '—') ?></p>
            <?php if (!empty($application['fields'])): ?><p><strong>Érintett mezők:</strong> <?= masterRegistrationEscape($application['fields']) ?></p><?php endif; ?>
            <?php if (!empty($application['note'])): ?><p><strong>Admin megjegyzés:</strong> <?= masterRegistrationEscape($application['note']) ?></p><?php endif; ?>
          </section>
          <section class="mr-detail"><span class="mr-private">Különálló nyilvános adatlapok</span>
            <?php require_once __DIR__.'/../php/advertiser-details-review.php'; advertiserDetailsReview($draft['advertiserDetails'] ?? null); ?>
            <h4>Országonkénti hirdetésadatok · piszkozat</h4>
            <?php if (!$listings): ?><p>Nincs adatlap rögzítve.</p><?php else: foreach ($listings as $listing): if (!is_array($listing)) continue; ?>
              <div class="mr-listing">
                <p><strong><?= masterRegistrationEscape($listing['country'] ?? '—') ?> · <?= masterRegistrationEscape($listing['displayName'] ?? 'Névtelen adatlap') ?></strong></p>
                <p><?= masterRegistrationEscape(implode(', ', array_filter([$listing['street'] ?? '', $listing['houseNumber'] ?? '', $listing['zip'] ?? '', $listing['city'] ?? '']))) ?></p>
                <p>Kapcsolat: <?= masterRegistrationEscape($listing['businessRelationship'] ?? 'domestic') ?>
                  <?php if (!empty($listing['foreignCompany']) && is_array($listing['foreignCompany'])): ?> · külön cég: <?= masterRegistrationEscape($listing['foreignCompany']) ?><?php endif; ?>
                </p>
                <p>Kategóriák: <?= masterRegistrationEscape($listing['categorySlugs'] ?? []) ?></p>
              </div>
            <?php endforeach; endif; ?>
            <p class="mt-2"><a class="btn btn-sm btn-outline-primary" href="<?= masterRegistrationEscape($detailUrl) ?>">Részletes adatlap és piszkozat szerkesztése</a></p>
          </section>
        </div>

        <div class="mr-forms">
          <form method="post" class="mr-action-form">
            <input type="hidden" name="csrf_token" value="<?= masterRegistrationEscape($mrToken) ?>">
            <input type="hidden" name="mr-action" value="approve-gift"><input type="hidden" name="id" value="<?= masterRegistrationEscape($id) ?>">
            <h4>Ajándék Profi jóváhagyása</h4>
            <p class="small text-muted">6 hónap az aktiválás napjától; a keret fogyása kizárólag a jóváhagyáskor történik.</p>
            <input type="hidden" name="tier" value="profi">
            <label for="mr-gift-end-<?= masterRegistrationEscape($id) ?>">Lejárat (ha a háttérrendszer kéri)</label>
            <input id="mr-gift-end-<?= masterRegistrationEscape($id) ?>" name="endsAt" type="date" class="form-control">
            <button type="submit" class="btn btn-success" <?= $status === 'approved' ? 'disabled' : '' ?>>Ajándék Profi jóváhagyása</button>
          </form>
          <form method="post" class="mr-action-form">
            <input type="hidden" name="csrf_token" value="<?= masterRegistrationEscape($mrToken) ?>">
            <input type="hidden" name="mr-action" value="reject"><input type="hidden" name="id" value="<?= masterRegistrationEscape($id) ?>">
            <h4>Elutasítás · javítható adat</h4>
            <label for="mr-reason-<?= masterRegistrationEscape($id) ?>">Ellenőrzési indok</label>
            <select id="mr-reason-<?= masterRegistrationEscape($id) ?>" name="reason" class="form-select" required>
              <?php foreach ($mrReasons['registration'] as $key => $label): ?><option value="<?= masterRegistrationEscape($key) ?>"><?= masterRegistrationEscape($label) ?></option><?php endforeach; ?>
            </select>
            <label for="mr-fields-<?= masterRegistrationEscape($id) ?>">Konkrét mezők és javítandó hiba</label>
            <textarea id="mr-fields-<?= masterRegistrationEscape($id) ?>" name="fields" class="form-control" required placeholder="Például: DE adatlap / helyi cím – hiányzik a házszám."></textarea>
            <label for="mr-reject-note-<?= masterRegistrationEscape($id) ?>">További megjegyzés</label>
            <textarea id="mr-reject-note-<?= masterRegistrationEscape($id) ?>" name="note" class="form-control"></textarea>
            <button type="submit" class="btn btn-warning">Elutasítás és javítás kérése</button>
          </form>
          <form method="post" class="mr-action-form">
            <input type="hidden" name="csrf_token" value="<?= masterRegistrationEscape($mrToken) ?>">
            <input type="hidden" name="mr-action" value="grant"><input type="hidden" name="id" value="<?= masterRegistrationEscape($id) ?>">
            <h4>Csomag adása vagy hosszabbítása</h4>
            <label for="mr-tier-<?= masterRegistrationEscape($id) ?>">Csomag</label>
            <select id="mr-tier-<?= masterRegistrationEscape($id) ?>" name="tier" class="form-select" required>
              <?php foreach ($mrTiers as $key => $label): ?><option value="<?= masterRegistrationEscape($key) ?>" <?= ($package['tier'] ?? '') === $key ? 'selected' : '' ?>><?= masterRegistrationEscape($label) ?></option><?php endforeach; ?>
            </select>
            <label for="mr-grant-end-<?= masterRegistrationEscape($id) ?>">Új lejárati nap</label>
            <input id="mr-grant-end-<?= masterRegistrationEscape($id) ?>" name="endsAt" type="date" class="form-control" value="<?= masterRegistrationEscape($package['endsAt'] ?? '') ?>" required>
            <button type="submit" class="btn btn-primary">Csomag mentése</button>
          </form>
          <?php foreach (['suspend' => 'Felfüggesztés', 'exclude' => 'Kizárás'] as $action => $actionLabel): ?>
            <form method="post" class="mr-action-form">
              <input type="hidden" name="csrf_token" value="<?= masterRegistrationEscape($mrToken) ?>">
              <input type="hidden" name="mr-action" value="<?= masterRegistrationEscape($action) ?>"><input type="hidden" name="id" value="<?= masterRegistrationEscape($id) ?>">
              <h4><?= masterRegistrationEscape($actionLabel) ?> · magatartási kódex</h4>
              <label for="mr-conduct-<?= masterRegistrationEscape($action) ?>-<?= masterRegistrationEscape($id) ?>">Indok</label>
              <select id="mr-conduct-<?= masterRegistrationEscape($action) ?>-<?= masterRegistrationEscape($id) ?>" name="reason" class="form-select" required>
                <?php foreach ($mrReasons['conduct'] as $key => $label): ?><option value="<?= masterRegistrationEscape($key) ?>"><?= masterRegistrationEscape($label) ?></option><?php endforeach; ?>
              </select>
              <label for="mr-fields-<?= masterRegistrationEscape($action) ?>-<?= masterRegistrationEscape($id) ?>">Érintett mezők / bizonyítékok</label>
              <textarea id="mr-fields-<?= masterRegistrationEscape($action) ?>-<?= masterRegistrationEscape($id) ?>" name="fields" class="form-control" placeholder="Érintett adatlap, dátum vagy bizonyíték"></textarea>
              <label for="mr-note-<?= masterRegistrationEscape($action) ?>-<?= masterRegistrationEscape($id) ?>">Részletes, konkrét adminisztrátori indoklás</label>
              <textarea id="mr-note-<?= masterRegistrationEscape($action) ?>-<?= masterRegistrationEscape($id) ?>" name="note" class="form-control" required></textarea>
              <button type="submit" class="btn <?= $action === 'suspend' ? 'btn-outline-warning' : 'btn-danger' ?>"><?= masterRegistrationEscape($actionLabel) ?></button>
            </form>
          <?php endforeach; ?>
        </div>
      </div>
    </article>
  <?php endforeach; endif; ?>
</section>
