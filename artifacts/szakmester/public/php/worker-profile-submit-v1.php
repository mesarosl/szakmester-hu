<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
require_once __DIR__ . '/worker-profile-text-core.php';
require_once __DIR__ . '/advertiser-details-core.php';

function workerProfileSubmitV1Respond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function workerProfileSubmitV1PublicTextSafe(string $value): bool
{
    return workerProfilePublicTextIsSafe($value);
}

function workerProfileSubmitV1Validate(array &$data, array $account): ?string
{
    $text = static function (string $key, int $max, bool $required = true) use (&$data): ?string {
        $value = $data[$key] ?? null;
        if ($value === null && !$required) {
            $data[$key] = '';
            return null;
        }
        if (!is_string($value)) {
            return $key;
        }
        $value = trim($value);
        if (($required && $value === '') || mb_strlen($value, 'UTF-8') > $max
            || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $value)) {
            return $key;
        }
        $data[$key] = $value;
        return null;
    };

    foreach ([
        'firstName' => 80,
        'lastName' => 80,
        'phone' => 40,
        'county' => 100,
        'city' => 100,
        'bio' => 800,
    ] as $key => $max) {
        if ($text($key, $max, $key!=='phone') !== null) {
            return 'Adja meg helyesen az összes kötelező személyes és bemutatkozó adatot.';
        }
    }

    $accountId = $account['id'] ?? null;
    $accountEmail = $account['email'] ?? null;
    $accountFirstName = $account['firstName'] ?? null;
    $accountLastName = $account['lastName'] ?? null;
    if ((!is_string($accountId) && !is_int($accountId))
        || (string)$accountId === '' || !is_string($accountEmail)
        || !filter_var($accountEmail, FILTER_VALIDATE_EMAIL)
        || !is_string($accountFirstName) || trim($accountFirstName) === ''
        || !is_string($accountLastName) || trim($accountLastName) === '') {
        return 'A belépési fiók adatai nem érhetők el. Lépjen ki, majd jelentkezzen be újra.';
    }
    $accountEmail = strtolower(trim($accountEmail));
    if (isset($data['email']) && (!is_string($data['email'])
        || strtolower(trim($data['email'])) !== $accountEmail)) {
        return 'A profilhoz a belépési fiók igazolt e-mail-címe tartozik.';
    }
    if (($data['onBehalf']??false)!==true && (trim($data['firstName']) !== trim($accountFirstName)
        || trim($data['lastName']) !== trim($accountLastName))) {
        return 'A valódi név a belépési fiókból származik; lépjen ki, majd jelentkezzen be újra.';
    }
    if(($data['onBehalf']??false)!==true){
        $data['firstName'] = trim($accountFirstName);
        $data['lastName'] = trim($accountLastName);
    }

    if (($data['phone']!=='' && strlen(preg_replace('/\D/', '', $data['phone'])) < 6)
        || mb_strlen($data['bio'], 'UTF-8') < 200) {
        return 'A megadott telefonszám legyen érvényes, a bemutatkozás pedig legalább 200 karakteres.';
    }
    if (!workerProfileSubmitV1PublicTextSafe($data['bio'])) {
        return 'Ne írjon telefonszámot, e-mail-címet, webcímet, közösségi profilt vagy pontos címet a nyilvános bemutatkozásba.';
    }
    if (!is_int($data['age'] ?? null) || $data['age'] < 16 || $data['age'] > 99) {
        return 'Adja meg az életkorát 16 és 99 év között.';
    }
    if (!in_array($data['visibilityMode'] ?? null, ['anonymous', 'named'], true)) {
        return 'Válassza ki, névvel vagy név nélkül jelenjen-e meg a profil.';
    }
    $displayName = $data['displayName'] ?? '';
    if (!is_string($displayName)) {
        return 'Adjon meg egy megjelenő nevet, vagy válassza az anonim megjelenést.';
    }
    $displayName = trim($displayName);
    if (mb_strlen($displayName, 'UTF-8') > 100) {
        return 'A választott nyilvános név legfeljebb 100 karakteres lehet; üresen is hagyható.';
    }
    if ($data['visibilityMode'] === 'named') {
        if (!workerProfileSubmitV1PublicTextSafe($displayName)) {
            return 'A nyilvános név nem tartalmazhat telefonszámot, e-mail-címet, webcímet vagy pontos címet.';
        }
        $data['displayName'] = $displayName ?: 'Munkakereső';
    } else {
        $data['displayName'] = 'Munkakereső';
    }

    $counties = [
        'Budapest', 'Baranya', 'Bács-Kiskun', 'Békés', 'Borsod-Abaúj-Zemplén',
        'Csongrád-Csanád', 'Fejér', 'Győr-Moson-Sopron', 'Hajdú-Bihar', 'Heves',
        'Jász-Nagykun-Szolnok', 'Komárom-Esztergom', 'Nógrád', 'Pest', 'Somogy',
        'Szabolcs-Szatmár-Bereg', 'Tolna', 'Vas', 'Veszprém', 'Zala',
    ];
    if (!in_array($data['county'], $counties, true)) {
        return 'Válasszon érvényes magyarországi megyét.';
    }

    $list = static function (string $key, int $max, bool $required = true) use (&$data): bool {
        $value = $data[$key] ?? ($required ? null : []);
        if (!is_array($value) || ($value !== [] && array_keys($value) !== range(0, count($value) - 1))
            || count($value) > $max || ($required && count($value) === 0)) {
            return false;
        }
        $data[$key] = array_values($value);
        return true;
    };
    if (!$list('categorySlugs', 20)
        || !$list('experienceCategorySlugs', 20, false)
        || !$list('subcategories', 60, false)
        || !$list('workTypes', 4)
        || !$list('workCountries', 3)
        || !$list('workCounties', 20, false)) {
        return 'Válasszon érvényes szakmákat, munkavégzési formákat és célországokat.';
    }
    foreach (['categorySlugs', 'experienceCategorySlugs', 'workTypes', 'workCountries', 'workCounties'] as $key) {
        foreach ($data[$key] as $value) {
            if (!is_string($value)) {
                return 'Válasszon érvényes szakmákat, munkavégzési formákat és célországokat.';
            }
        }
    }
    if (count(array_unique($data['categorySlugs'])) !== count($data['categorySlugs'])
        || count(array_unique($data['experienceCategorySlugs'])) !== count($data['experienceCategorySlugs'])
        || count(array_unique($data['workTypes'])) !== count($data['workTypes'])
        || count(array_unique($data['workCountries'])) !== count($data['workCountries'])
        || count(array_unique($data['workCounties'])) !== count($data['workCounties'])) {
        return 'Ugyanazt a szakmát vagy munkavégzési helyet csak egyszer adja meg.';
    }
    foreach (array_merge($data['categorySlugs'], $data['experienceCategorySlugs']) as $slug) {
        if (!preg_match('/^[a-z0-9][a-z0-9-]{0,99}$/', $slug)) {
            return 'Érvénytelen szakmakategória.';
        }
    }
    foreach ($data['subcategories'] as $child) {
        if (!is_array($child) || !is_string($child['parentSlug'] ?? null)
            || !is_string($child['slug'] ?? null)) {
            return 'Érvénytelen alkategória.';
        }
    }
    foreach ($data['workTypes'] as $workType) {
        if (!in_array($workType, ['full', 'part', 'occasional', 'side'], true)) {
            return 'Válasszon érvényes munkavégzési formát.';
        }
    }
    if (!in_array($data['workerStatus'] ?? null, ['other', 'student', 'retired'], true)) {
        return 'Válassza ki, hogy tanuló, nyugdíjas vagy egyéb munkakereső.';
    }

    $countriesPath = __DIR__ . '/../data/work-countries.json';
    $countriesData = json_decode((string)@file_get_contents($countriesPath), true);
    if (!is_array($countriesData) || !$countriesData) {
        return 'A célországlista jelenleg nem érhető el.';
    }
    $validCountries = ['HU' => true, 'AT' => true, 'DE' => true];
    foreach ($data['workCountries'] as $country) {
        if (!isset($validCountries[$country])) {
            return 'Válasszon egy elérhető munkavégzési célországot.';
        }
    }
    foreach ($data['workCounties'] as $county) {
        if (!in_array($county, $counties, true)) {
            return 'Válasszon érvényes munkavégzési megyét.';
        }
    }
    if ($data['workCounties'] && !in_array('HU', $data['workCountries'], true)) {
        return 'Magyarországi megye választásához jelölje meg Magyarországot célországként.';
    }

    $localizedBios = $data['localizedBios'] ?? [];
    if (!is_array($localizedBios)) {
        return 'Adja meg külön az osztrák és német megjelenéshez szükséges bemutatkozó szöveget.';
    }
    foreach ($localizedBios as $market => $localizedBio) {
        if (!in_array($market, ['AT', 'DE'], true) || !is_string($localizedBio)) {
            return 'Csak külön osztrák és német nyelvű bemutatkozás adható meg.';
        }
        $localizedBio = trim($localizedBio);
        if (mb_strlen($localizedBio, 'UTF-8') < 200 || mb_strlen($localizedBio, 'UTF-8') > 800
            || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $localizedBio)
            || preg_match('/(?:[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}|https?:\/\/|www\.)/iu', $localizedBio)
            || preg_match('/(?<!\d)(?:\+?\d[\s().\/-]*){8,15}(?!\d)/u', $localizedBio)
            || preg_match('/\b(?:utca|u\.|út|ut|tér|köz|sor|hrsz)\s+\d/iu', $localizedBio)) {
            return 'A külföldi bemutatkozás 200–800 karakteres legyen, és ne tartalmazzon elérhetőséget vagy pontos címet.';
        }
        $localizedBios[$market] = $localizedBio;
    }
    foreach (['AT', 'DE'] as $market) {
        if (in_array($market, $data['workCountries'], true)
            && (!isset($localizedBios[$market]) || !is_string($localizedBios[$market]))) {
            return 'Ausztriai vagy németországi munkavállaláshoz a célország nyelvén is adjon meg 200–800 karakteres bemutatkozást.';
        }
        if (!in_array($market, $data['workCountries'], true) && isset($localizedBios[$market])) {
            return 'Csak a kiválasztott külföldi munkavégzési helyekhez adjon meg fordítást.';
        }
    }
    if (!is_bool($data['careerChange'] ?? null)) {
        return 'Adja meg, hogy új munkaterületet keres-e.';
    }

    $hasPhotoId = array_key_exists('photoId', $data);
    $hasIconId = array_key_exists('iconId', $data);
    if ($hasPhotoId === $hasIconId) {
        return 'Válasszon pontosan egy fényképet vagy profilikont.';
    }
    if ($hasPhotoId) {
        $photoId = $data['photoId'];
        if (!is_string($photoId) || !function_exists('workerPhotoOpaqueIdValid')
            || !workerPhotoOpaqueIdValid($photoId)
            || !function_exists('workerPhotoOwnedByAccount')
            || !workerPhotoOwnedByAccount($photoId, (string)$accountId)) {
            return 'A kiválasztott fénykép nem érvényes vagy nem ehhez a fiókhoz tartozik. Töltsön fel új képet, vagy válasszon ikont.';
        }
    } elseif (!is_string($data['iconId'] ?? null)
        || !preg_match('/^worker-(?:0[1-9]|1[0-9]|20)$/', $data['iconId'])) {
        return 'Válasszon egyet a 20 biztonságos profilképes ikon közül.';
    }
    if (($data['publicSearchConsent'] ?? null) !== true) {
        return 'A nyilvános munkakereső-profil jóváhagyásához járuljon hozzá.';
    }

    $data['email'] = $accountEmail;
    $data['workerAccountId'] = (string)$accountId;
    $data['originCountry'] = 'HU';
    $data['localizedBios'] = $localizedBios;
    $data['publicProfileVersion'] = 3;
    try {
        $data['advertiserDetails']=advertiserDetailsValidate($data['advertiserDetails'] ?? advertiserDetailsEmpty());
        advertiserDetailsReady($data['advertiserDetails']);
        $data['age']=advertiserDetailsAge($data['advertiserDetails']['birthDate']);
        $data['displayName']=$data['advertiserDetails']['publicName'] ?: 'Munkakereső';
        $data['visibilityMode']=$data['advertiserDetails']['publicName']==='' ? 'anonymous' : 'named';
    } catch (InvalidArgumentException) {
        return 'Adja meg a privát születési dátumot, a helyes nyilvános elérhetőségeket és telefonszám esetén az elérhetőségi idősávokat.';
    }
    return null;
}

/**
 * Persist the existing PHP-admin pending-munkas record shape. A same-account
 * pending application is replaced under the file lock, retaining its id and
 * createdAt so the existing approval/rejection workflow remains unchanged.
 */
function workerProfileSubmitV1SavePending(array $data, ?string $adminDirectory = null): bool
{
    $adminDirectory = $adminDirectory ?? __DIR__ . '/../admin-data';
    if (!is_dir($adminDirectory) && !mkdir($adminDirectory, 0755, true) && !is_dir($adminDirectory)) {
        return false;
    }
    if (is_link($adminDirectory)) {
        return false;
    }
    $denyFile = $adminDirectory . DIRECTORY_SEPARATOR . '.htaccess';
    if (!is_file($denyFile) && @file_put_contents($denyFile, "Deny from all\n", LOCK_EX) === false) {
        return false;
    }
    $pendingFile = $adminDirectory . DIRECTORY_SEPARATOR . 'pending-munkas.json';
    if (is_link($pendingFile)) {
        return false;
    }
    $handle = @fopen($pendingFile, 'c+');
    if (!is_resource($handle) || !flock($handle, LOCK_EX)) {
        if (is_resource($handle)) {
            fclose($handle);
        }
        return false;
    }

    rewind($handle);
    $contents = stream_get_contents($handle, 8 * 1024 * 1024 + 1);
    if (!is_string($contents) || strlen($contents) > 8 * 1024 * 1024) {
        flock($handle, LOCK_UN);
        fclose($handle);
        return false;
    }
    $rawItems = $contents === '' ? [] : json_decode($contents);
    $items = $contents === '' ? [] : json_decode($contents, true);
    if (!is_array($rawItems) || !is_array($items)
        || ($items !== [] && array_keys($items) !== range(0, count($items) - 1))) {
        flock($handle, LOCK_UN);
        fclose($handle);
        return false;
    }

    $accountId = $data['workerAccountId'] ?? null;
    if (!is_string($accountId) || $accountId === '') {
        flock($handle, LOCK_UN);
        fclose($handle);
        return false;
    }
    $pendingIndex = null;
    $nextId = 1;
    foreach ($items as $index => $existing) {
        if (!is_array($existing)) {
            continue;
        }
        if (is_int($existing['id'] ?? null)) {
            $nextId = max($nextId, $existing['id'] + 1);
        }
        if ($pendingIndex === null && ($existing['status'] ?? '') === 'pending'
            && ($existing['workerAccountId'] ?? null) === $accountId
            && (($data['onBehalf']??false)===true
                ? ($existing['clientListingId']??null)===($data['clientListingId']??'')
                : ($existing['onBehalf']??false)!==true)) {
            $pendingIndex = $index;
        }
    }

    $record = array_merge($data, [
        'id' => $pendingIndex !== null ? (int)($items[$pendingIndex]['id'] ?? $nextId) : $nextId,
        'pendingType' => 'munkas',
        'status' => 'pending',
        'createdAt' => $pendingIndex !== null
            ? ($items[$pendingIndex]['createdAt'] ?? date('Y-m-d H:i:s'))
            : date('Y-m-d H:i:s'),
    ]);
    if ($pendingIndex !== null) {
        $items[$pendingIndex] = $record;
    } else {
        $items[] = $record;
    }

    $json = json_encode($items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    if (!is_string($json)) {
        flock($handle, LOCK_UN);
        fclose($handle);
        return false;
    }
    rewind($handle);
    $truncated = ftruncate($handle, 0);
    $written = $truncated && fwrite($handle, $json) === strlen($json) && fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
    return $written;
}

/** Rate-limit worker profile submissions without retaining raw IP addresses. */
function workerProfileSubmitV1AllowSubmission(?string $ip = null, ?string $adminDirectory = null): bool
{
    $ip = trim($ip ?? (string)($_SERVER['REMOTE_ADDR'] ?? ''));
    if ($ip === '' || !filter_var($ip, FILTER_VALIDATE_IP)) {
        return false;
    }
    $adminDirectory = $adminDirectory ?? __DIR__ . '/../admin-data';
    if (!is_dir($adminDirectory) && !mkdir($adminDirectory, 0755, true) && !is_dir($adminDirectory)) {
        return false;
    }
    if (is_link($adminDirectory)) {
        return false;
    }
    $denyFile = $adminDirectory . DIRECTORY_SEPARATOR . '.htaccess';
    if (!is_file($denyFile) && @file_put_contents($denyFile, "Deny from all\n", LOCK_EX) === false) {
        return false;
    }
    $rateFile = $adminDirectory . DIRECTORY_SEPARATOR . 'worker-submit-rate.json';
    if (is_link($rateFile)) {
        return false;
    }
    $handle = @fopen($rateFile, 'c+');
    if (!is_resource($handle) || !flock($handle, LOCK_EX)) {
        if (is_resource($handle)) {
            fclose($handle);
        }
        return false;
    }
    rewind($handle);
    $decoded = json_decode((string)stream_get_contents($handle), true);
    if (!is_array($decoded)) {
        $decoded = [];
    }
    $now = time();
    $cutoff = $now - 3600;
    foreach ($decoded as $key => $times) {
        if (!is_string($key) || !is_array($times)) {
            unset($decoded[$key]);
            continue;
        }
        $times = array_values(array_filter($times, static fn($time) =>
            is_int($time) && $time > $cutoff && $time <= $now
        ));
        if ($times) {
            $decoded[$key] = $times;
        } else {
            unset($decoded[$key]);
        }
    }
    $key = hash('sha256', $ip);
    if (count($decoded[$key] ?? []) >= 3 || (!isset($decoded[$key]) && count($decoded) >= 2000)) {
        flock($handle, LOCK_UN);
        fclose($handle);
        return false;
    }
    $decoded[$key][] = $now;
    $json = json_encode($decoded);
    if (!is_string($json)) {
        flock($handle, LOCK_UN);
        fclose($handle);
        return false;
    }
    rewind($handle);
    $truncated = ftruncate($handle, 0);
    $written = $truncated && fwrite($handle, $json) === strlen($json) && fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
    return $written;
}

function workerProfileSubmitV1CategoryData(array &$data): array
{
    $cataloguePath = __DIR__ . '/../data/worker-professions.json';
    $catalogue = json_decode((string)@file_get_contents($cataloguePath), true);
    if (!is_array($catalogue) || !$catalogue) {
        throw new RuntimeException('A kategóriák jelenleg nem érhetők el. Próbálja újra később.');
    }
    $activeSlugs = [];
    $activeNames = [];
    foreach ($catalogue as $category) {
        if (is_array($category) && !empty($category['isActive'])
            && is_string($category['slug'] ?? null)) {
            $activeSlugs[$category['slug']] = true;
            if (is_string($category['name'] ?? null)) {
                $activeNames[$category['slug']] = trim($category['name']);
            }
        }
    }
    foreach (['categorySlugs', 'experienceCategorySlugs'] as $key) {
        foreach ($data[$key] as $slug) {
            if (!isset($activeSlugs[$slug])) {
                throw new DomainException('Válasszon egy jelenleg aktív kategóriát.');
            }
        }
    }
    require_once __DIR__ . '/worker-professions-core.php';
    $specialties = validatedWorkerSpecialties([
        'categorySlugs' => $data['categorySlugs'],
        'subcategories' => $data['subcategories'],
    ]);
    $data['categorySlugs'] = $specialties['categorySlugs'];
    $data['subcategories'] = $specialties['subcategories'];
    return $activeNames;
}

function workerProfileSubmitV1Run(): void
{
    $method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? ''));
    if ($method === 'OPTIONS') {
        http_response_code(204);
        return;
    }
    if ($method !== 'POST') {
        header('Allow: POST, OPTIONS');
        workerProfileSubmitV1Respond(405, ['error' => 'Method not allowed']);
    }

    $raw = file_get_contents('php://input');
    $raw = is_string($raw) ? $raw : '';
    if (strlen($raw) > 16384) {
        workerProfileSubmitV1Respond(413, ['error' => 'A kérés túl nagy.']);
    }
    $decodedObject = json_decode($raw);
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        $data = [];
    }
    $contentType = strtolower(trim(explode(';', (string)($_SERVER['CONTENT_TYPE'] ?? ''))[0]));
    if ($contentType !== 'application/json') {
        workerProfileSubmitV1Respond(415, ['error' => 'A profil JSON formátumban küldhető el.']);
    }

    $accountCore = __DIR__ . '/worker-account-core.php';
    if (!is_file($accountCore)) {
        workerProfileSubmitV1Respond(503, ['error' => 'A munkakeresői fiókrendszer jelenleg nem érhető el.']);
    }
    require_once $accountCore;
    if (!function_exists('workerAccountSameOriginRequest')) {
        workerProfileSubmitV1Respond(503, ['error' => 'A munkakeresői fiókrendszer jelenleg nem érhető el.']);
    }
    if (!workerAccountSameOriginRequest()) {
        workerProfileSubmitV1Respond(403, ['error' => 'A jelentkezés csak erről az oldalról küldhető el.']);
    }

    if (isset($data['website']) && (!is_string($data['website']) || trim($data['website']) !== '')) {
        workerProfileSubmitV1Respond(200, ['ok' => true]);
    }
    if (!is_object($decodedObject) || $data === []) {
        workerProfileSubmitV1Respond(422, ['error' => 'Érvénytelen jelentkezési adatok.']);
    }

    if (!function_exists('workerAccountStartSession')
        || !function_exists('workerCurrentAccount')
        || !function_exists('workerValidCsrf')) {
        workerProfileSubmitV1Respond(503, ['error' => 'A munkakeresői fiókrendszer jelenleg nem érhető el.']);
    }
    if (!workerAccountStartSession()) {
        workerProfileSubmitV1Respond(503, ['error' => 'A biztonságos munkakeresői munkamenet nem érhető el.']);
    }
    require_once __DIR__.'/hu-live-launch.php';
    $account = huLiveLaunchEnabled() ? huLiveLaunchAccount(['master','worker','megrendelo']) : workerCurrentAccount();
    if (!is_array($account) || ($account['verified'] ?? null) !== true) {
        workerProfileSubmitV1Respond(401, ['error' => 'Jelentkezéshez igazolt munkakeresői fiókba kell belépni.']);
    }
    $csrfToken = (string)($_SERVER['HTTP_X_CSRF_TOKEN']
        ?? $_SERVER['HTTP_X_WORKER_CSRF']
        ?? $data['csrfToken']
        ?? '');
    if (!workerValidCsrf($csrfToken)) {
        workerProfileSubmitV1Respond(403, ['error' => 'A munkamenet lejárt vagy érvénytelen. Frissítse az oldalt, majd próbálja újra.']);
    }

    if (array_key_exists('photoId', $data)) {
        $photoCore = __DIR__ . '/worker-photo-core.php';
        if (!is_file(__DIR__ . '/worker-photo.php') || !is_file($photoCore)) {
            workerProfileSubmitV1Respond(503, ['error' => 'A biztonságos képfeltöltés jelenleg nem érhető el. Válassz egyet a 20 profilikon közül.']);
        }
        require_once $photoCore;
        if (!function_exists('workerPhotoOpaqueIdValid') || !function_exists('workerPhotoOwnedByAccount')) {
            workerProfileSubmitV1Respond(503, ['error' => 'A biztonságos képfeltöltés jelenleg nem érhető el. Válassz egyet a 20 profilikon közül.']);
        }
    }

    $allowedFields = [
        'firstName', 'lastName', 'displayName', 'visibilityMode', 'email', 'phone',
        'county', 'city', 'age', 'categorySlugs', 'experienceCategorySlugs',
        'subcategories', 'workTypes', 'workerStatus', 'workCountries', 'workCounties',
        'bio', 'localizedBios', 'careerChange', 'iconId', 'photoId',
        'publicSearchConsent', 'website', 'csrfToken', 'advertiserDetails',
        'onBehalf', 'subjectConsent', 'clientListingId', 'experienceDescription',
    ];
    foreach (array_keys($data) as $field) {
        if (!in_array($field, $allowedFields, true)) {
            workerProfileSubmitV1Respond(422, ['error' => 'A nyilvános profilban csak a megadott bemutatkozó adatok adhatók meg. Önéletrajzot vagy más fájlt ne küldjön.']);
        }
    }
    if(isset($data['onBehalf'])&&!is_bool($data['onBehalf']))workerProfileSubmitV1Respond(422,['error'=>'Érvénytelen feladási mód.']);
    if(isset($data['experienceDescription'])&&(!is_string($data['experienceDescription'])||mb_strlen($data['experienceDescription'])>3000||!workerProfileSubmitV1PublicTextSafe($data['experienceDescription'])))
        workerProfileSubmitV1Respond(422,['error'=>'A tapasztalat leírása legfeljebb 3000 karakteres lehet, elérhetőségek nélkül.']);
    if(($data['onBehalf']??false)===true && (($data['subjectConsent']??false)!==true
        ||!is_string($data['clientListingId']??null)||!preg_match('/^[a-f0-9]{32}$/D',$data['clientListingId'])))
        workerProfileSubmitV1Respond(422,['error'=>'Másnak csak a hozzájárulásával adhat fel hirdetést.']);
    $data['email']=$account['email'];$data['phone']=$account['phone'];
    if (!array_key_exists('advertiserDetails',$data)) $data['advertiserDetails']=advertiserDetailsForOwner($account['id']);
    if(is_array($data['advertiserDetails']['contacts']??null)){
        foreach($data['advertiserDetails']['contacts'] as &$contact){
            if(!is_array($contact))continue;
            foreach(['email','phone','whatsapp','viber'] as $key)if(($contact[$key]??'')!=='')$contact[$key]=$key==='email'?$account['email']:$account['phone'];
            // Do not publish a third party's social account as a contact.
            $contact['social']=[];
        }unset($contact);
    }
    if (array_key_exists('photoId', $data) && array_key_exists('iconId', $data)) {
        workerProfileSubmitV1Respond(422, ['error' => 'Válassz pontosan egy fényképet vagy profilikont.']);
    }
    unset($data['website'], $data['csrfToken']);

    if (!workerProfileSubmitV1AllowSubmission()) {
        header('Retry-After: 3600');
        workerProfileSubmitV1Respond(429, ['error' => 'Túl sok jelentkezés érkezett erről a hálózatról. Próbálja újra később.']);
    }
    $validationError = workerProfileSubmitV1Validate($data, $account);
    if ($validationError !== null) {
        workerProfileSubmitV1Respond(422, ['error' => $validationError]);
    }

    try {
        $activeCategoryNames = workerProfileSubmitV1CategoryData($data);
    } catch (DomainException $error) {
        workerProfileSubmitV1Respond(422, ['error' => $error->getMessage()]);
    } catch (RuntimeException $error) {
        workerProfileSubmitV1Respond(503, ['error' => $error->getMessage()]);
    }

    $workerRecord = [
        'name' => trim($data['firstName'] . ' ' . $data['lastName']),
        'firstName' => $data['firstName'],
        'lastName' => $data['lastName'],
        'displayName' => $data['displayName'],
        'visibilityMode' => $data['visibilityMode'],
        'age' => $data['age'],
        'email' => $data['email'],
        'phone' => $data['phone'],
        'county' => $data['county'],
        'city' => $data['city'],
        'categorySlugs' => $data['categorySlugs'],
        'experienceCategorySlugs' => $data['experienceCategorySlugs'],
        'subcategories' => $data['subcategories'],
        'specialty' => implode(', ', array_map(
            static fn(string $slug): string => $activeCategoryNames[$slug] ?? $slug,
            $data['categorySlugs']
        )),
        'workTypes' => $data['workTypes'],
        'workType' => implode(',', $data['workTypes']),
        'workerStatus' => $data['workerStatus'],
        'careerChange' => $data['careerChange'],
        'workCountries' => $data['workCountries'],
        'workCounties' => $data['workCounties'],
        'bio' => $data['bio'],
        'experienceDescription' => $data['experienceDescription']??'',
        'localizedBios' => $data['localizedBios'],
        'originCountry' => 'HU',
        'workerAccountId' => $data['workerAccountId'],
        'onBehalf' => ($data['onBehalf']??false)===true,
        'clientListingId' => ($data['onBehalf']??false)===true?$data['clientListingId']:'',
        'subjectConsentAt' => ($data['onBehalf']??false)===true?gmdate('c'):null,
        'contactOwner' => 'account_owner',
        'publicProfileVersion' => 3,
        'advertiserDetails' => $data['advertiserDetails'],
        'publicSearchConsent' => true,
    ];
    if (isset($data['photoId'])) {
        $workerRecord['photoId'] = $data['photoId'];
    } else {
        $workerRecord['iconId'] = $data['iconId'];
    }
    if (!workerProfileSubmitV1SavePending($workerRecord)) {
        workerProfileSubmitV1Respond(500, ['error' => 'A regisztráció mentése sikertelen. Próbálja újra később.']);
    }

    // Naming is non-destructive and must never undo a successfully saved profile.
    try {
        require_once __DIR__.'/worker-photo-core.php';
        workerPhotoNameOwned((string)$workerRecord['workerAccountId'], $workerRecord);
    }
    catch (Throwable) { error_log('Private image naming remains pending.'); }
    workerProfileSubmitV1Respond(200, ['ok' => true]);
}

if (!defined('WORKER_PROFILE_SUBMIT_V1_TEST_MODE')) {
    workerProfileSubmitV1Run();
}