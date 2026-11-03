<?php
// Loaded by master-ads.php, after its protected store and response helpers.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!defined('MASTER_ADS_FILE')) { http_response_code(404); exit; }
require_once __DIR__ . '/../services/MasterB2BCatalog.php';

try {
    $action = $_GET['action'] ?? '';
    if ($action === 'categories' && ($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        masterAdsRespond(200, ['ok' => true, 'categories' => MasterB2BCatalog::categories()]);
    }
    if (!is_file(__DIR__ . '/worker-account-core.php')) throw new RuntimeException('A mesteri fiókmodul ezen az országos oldalon még nem elérhető.');
    require_once __DIR__ . '/worker-account-core.php';
    if (!workerAccountStartSession()) throw new RuntimeException('A mesteri munkamenet nem elérhető.');
    $account = workerCurrentAccount('master');
    if ($action === 'context' && ($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        // Anonymous visitors have no private records; no ad-store lock needed.
        if (!$account) masterAdsRespond(200, ['ok' => true, 'csrf' => $_SESSION['worker_csrf'],
            'account' => null, 'tier' => 'none', 'limit' => 0, 'used' => 0, 'ads' => []]);
        $result = masterAdsWithLock(static function () use ($account): array {
            $email = $account['email'] ?? '';
            $ads = $account ? array_values(array_filter(masterAdsReadRecords(), static fn($ad) =>
                strcasecmp((string)($ad['ownerEmail'] ?? ''), $email) === 0
                && (!isset($ad['ownerAccountId']) || $ad['ownerAccountId'] === $account['id']))) : [];
            return ['ok' => true, 'csrf' => $_SESSION['worker_csrf'], 'account' => $account
                ? ['role' => 'master', 'email' => $email, 'name' => trim(($account['firstName'] ?? '').' '.($account['lastName'] ?? ''))] : null,
                'tier' => $account ? masterAdsTier($email) : 'none',
                'limit' => $account ? masterAdsLimit($email) : 0,
                'used' => $account ? count(masterAdsReservations(masterAdsReadRecords(), $email)) : 0, 'ads' => $ads];
        });
        masterAdsRespond(200, $result);
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') masterAdsRespond(405, ['error' => 'Nem támogatott kérés.']);
    if (!$account) masterAdsRespond(401, ['error' => 'A feladáshoz igazolt mesterfiókkal jelentkezzen be.']);
    if (!masterAdsSameOrigin()) masterAdsRespond(403, ['error' => 'A kérés eredete nem engedélyezett.']);
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
        masterAdsRespond(415, ['error' => 'JSON formátumú kérés szükséges.']);
    }
    $raw = file_get_contents('php://input', false, null, 0, 16385);
    if (!is_string($raw) || strlen($raw) > 16384) masterAdsRespond(413, ['error' => 'A kérés túl nagy.']);
    $input = json_decode($raw, true);
    if (!is_array($input) || masterAdsIsList($input)) masterAdsRespond(400, ['error' => 'Érvénytelen kérés.']);
    if (!is_string($input['csrf'] ?? null) || !workerValidCsrf($input['csrf'])) {
        masterAdsRespond(403, ['error' => 'A biztonsági ellenőrzés sikertelen. Töltse újra az oldalt.']);
    }
    $action = $input['action'] ?? '';
    if (!in_array($action, ['save', 'withdraw'], true)) masterAdsRespond(400, ['error' => 'Érvénytelen művelet.']);
    $id = $input['id'] ?? 0;
    if (!is_int($id) || $id < 0 || ($action === 'withdraw' && !$id)) throw new InvalidArgumentException('Érvénytelen hirdetésazonosító.');
    $fields = [];
    $category = null;
    if ($action === 'save') {
        if (masterAdsLimit($account['email']) === 0) masterAdsRespond(403, ['error' => 'AKCIÓ: FRISSÍTSEN PROFI VAGY MAXIMALISTA CSOMAGRA A HIRDETÉSHEZ!']);
        foreach (['title' => 120, 'description' => 3000, 'name' => 100, 'city' => 100, 'phone' => 35, 'email' => 254] as $field => $max) {
            if (!is_string($input[$field] ?? null)) throw new InvalidArgumentException('Hiányzó hirdetési adat.');
            $value = trim($input[$field]);
            if (!masterAdsPlainText($value) || masterAdsCharLength($value) < ($field === 'description' ? 10 : 2)
                || masterAdsCharLength($value) > $max) throw new InvalidArgumentException('Ellenőrizze a hirdetés szöveges mezőit.');
            $fields[$field] = $value;
        }
        if (!filter_var($fields['email'], FILTER_VALIDATE_EMAIL) || !preg_match('/^\+?[0-9 ()-]{6,35}$/D', $fields['phone'])
            || ($input['consent'] ?? false) !== true) throw new InvalidArgumentException('Érvényes elérhetőség és nyilvános kapcsolatfelvételi hozzájárulás szükséges.');
        if (!is_string($input['categoryKey'] ?? null)) throw new InvalidArgumentException('Válasszon B2B-kategóriát.');
        $category = MasterB2BCatalog::category($input['categoryKey']);
    }
    masterAdsWithLock(static function () use ($account, $action, $id, $fields, $category): void {
        // Recheck current verified role/session after waiting for the write lock.
        $fresh = workerCurrentAccount('master');
        if (!$fresh || $fresh['id'] !== $account['id']) throw new RuntimeException('A mesteri munkamenet már nem érvényes.');
        $items = masterAdsReadRecords();
        $index = null;
        foreach ($items as $key => $item) if ($item['id'] === $id) {
            if ($index !== null) throw new RuntimeException('A hirdetésazonosító nem egyedi.');
            $index = $key;
        }
        if ($id && ($index === null || strcasecmp($items[$index]['ownerEmail'] ?? '', $fresh['email']) !== 0
            || (isset($items[$index]['ownerAccountId']) && $items[$index]['ownerAccountId'] !== $fresh['id']))) {
            throw new DomainException('Ez a hirdetés nem a mesterfiókhoz tartozik.');
        }
        if ($action === 'withdraw') {
            $items[$index]['status'] = 'rejected';
            $items[$index]['withdrawnAt'] = gmdate('c');
        } else {
            masterAdsAssertQuota($items, $fresh['email'], $id);
            if (!$id && count($items) >= 5000) throw new RuntimeException('A hirdetési tárhely megtelt.');
            $old = $index === null ? [] : $items[$index];
            $ad = array_merge($old, $fields, [
                'id' => $id ?: max(array_column($items, 'id') ?: [0]) + 1,
                'ownerEmail' => $fresh['email'], 'ownerAccountId' => $fresh['id'],
                'type' => $category['ad_type'], 'categoryKey' => $category['seed_key'],
                'categoryName' => $category['name'], 'categoryGroup' => $category['main_block'],
                'consent' => true, 'ownerConfirmed' => true, 'status' => 'pending',
                'createdAt' => $old['createdAt'] ?? gmdate('c'), 'updatedAt' => gmdate('c'),
            ]);
            unset($ad['approvedAt'], $ad['rejectedAt'], $ad['withdrawnAt']);
            if ($index === null) $items[] = $ad; else $items[$index] = $ad;
        }
        if (!masterAdsAtomicWrite(MASTER_ADS_FILE, $items)) throw new RuntimeException('A hirdetés mentése sikertelen.');
    });
    masterAdsRespond(200, ['ok' => true, 'message' => $action === 'save' ? 'A hirdetés moderálásra vár.' : 'A hirdetés visszavonva.']);
} catch (InvalidArgumentException $error) {
    masterAdsRespond(422, ['error' => $error->getMessage()]);
} catch (DomainException $error) {
    masterAdsRespond(403, ['error' => 'Ez a hirdetés nem a mesterfiókhoz tartozik.']);
} catch (Throwable $error) {
    // No DSNs, SQL diagnostics or private account state in public errors.
    $known = [
        'AKCIÓ: FRISSÍTSEN PROFI VAGY MAXIMALISTA CSOMAGRA A HIRDETÉSHEZ!',
        'A csomag hirdetési kerete betelt. A moderálásra váró és nyilvános hirdetések együtt számítanak.',
        'A mesteri munkamenet már nem érvényes.', 'A hirdetési tárhely megtelt.',
    ];
    if (in_array($error->getMessage(), $known, true)) masterAdsRespond(409, ['error' => $error->getMessage()]);
    masterAdsRespond(503, ['error' => 'A központi B2B-kategóriatár vagy a hirdetési szolgáltatás nem érhető el. A megadott adatok nem vesztek el.']);
}
