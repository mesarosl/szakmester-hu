<?php
/**
 * szakmester.hu — Loopia PHP form handler
 * Minden form beküldést emailben továbbít az adminnak.
 * Replit API szerver NÉLKÜL is működik.
 */

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// Listings and registrations remain closed; insurance enquiries are not public listings.
$type = isset($_GET['type']) ? trim((string)$_GET['type']) : '';
$publicSubmissionsPaused = true;
if ($publicSubmissionsPaused && $type !== 'insurance') {
    header('Cache-Control: no-store');
    http_response_code(503);
    echo json_encode(
        ['error' => 'A nyilvános beküldés átmenetileg szünetel.'],
        JSON_UNESCAPED_UNICODE
    );
    exit;
}

$raw  = file_get_contents('php://input');
$raw = is_string($raw) ? $raw : '';
if (strlen($raw) > 16384) {
    http_response_code(413);
    echo json_encode(['error' => 'A kérés túl nagy.'], JSON_UNESCAPED_UNICODE);
    exit;
}
$data = json_decode($raw, true);
if (!is_array($data)) $data = [];
$rawData = json_decode($raw);

function configuredMasterPlanSlugs(): ?array {
    $adminPricing = __DIR__ . '/../admin-data/pricing.json';
    $pricingFile = is_file($adminPricing)
        ? $adminPricing
        : __DIR__ . '/../data/pricing-default.json';
    $contents = @file_get_contents($pricingFile);
    if (!is_string($contents)) return null;
    $pricing = json_decode($contents, true);
    if (!is_array($pricing) || !isset($pricing['plans']) || !is_array($pricing['plans'])) return null;
    $slugs = [];
    foreach ($pricing['plans'] as $plan) {
        if (is_array($plan) && is_string($plan['slug'] ?? null)) $slugs[] = $plan['slug'];
    }
    return array_values(array_unique($slugs));
}

function validateRequestedMasterPlan(array &$data): ?string {
    $supportedPlans = ['minimalista', 'profi', 'maximalista'];
    $configuredPlans = configuredMasterPlanSlugs();
    if ($configuredPlans === null) return 'unavailable';

    $plan = $data['requestedPlan'] ?? null;
    $extras = $data['requestedExtras'] ?? null;
    $allowedExtras = ['kiemelt-megjelenes', 'mesterhirdetotabla', 'hataron-tuli-megjelenes'];
    if (!is_string($plan) || !in_array($plan, $supportedPlans, true)
        || !in_array($plan, $configuredPlans, true)
        || !is_array($extras) || count($extras) > 3
        || ($extras !== [] && array_keys($extras) !== range(0, count($extras) - 1))) {
        return 'invalid';
    }
    $seenExtras = [];
    foreach ($extras as $extra) {
        if (!is_string($extra) || !in_array($extra, $allowedExtras, true) || isset($seenExtras[$extra])) return 'invalid';
        $seenExtras[$extra] = true;
    }
    $data['requestedPlan'] = $plan;
    $data['requestedExtras'] = array_values($extras);
    return null;
}

if ($type === 'insurance') {
    if (!empty($data['website'])) {
        http_response_code(422);
        echo json_encode(['error' => 'Érvénytelen kérés.'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    $name = trim((string)($data['name'] ?? ''));
    $phone = trim((string)($data['phone'] ?? ''));
    $email = trim((string)($data['email'] ?? ''));
    if (mb_strlen($name) < 2 || mb_strlen($name) > 100
        || strlen($phone) > 35 || strlen(preg_replace('/\D/', '', $phone)) < 6
        || ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL))
        || empty($data['consent'])) {
        http_response_code(422);
        echo json_encode(['error' => 'Adjon meg nevet, érvényes telefonszámot és fogadja el az adatkezelést.'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    $data['name'] = $name;
    $data['phone'] = $phone;
    $data['email'] = $email;
}
if ($type === 'register-master') {
    $requestError = is_object($rawData) && property_exists($rawData, 'requestedExtras')
        && is_array($rawData->requestedExtras)
        ? validateRequestedMasterPlan($data)
        : 'invalid';
    if ($requestError !== null) {
        if ($requestError === 'unavailable') {
            http_response_code(503);
            echo json_encode(['error' => 'A csomagbeállítások jelenleg nem érhetők el.'], JSON_UNESCAPED_UNICODE);
        } else {
            http_response_code(422);
            echo json_encode(['error' => 'Érvénytelen csomag- vagy extra-választás.'], JSON_UNESCAPED_UNICODE);
        }
        exit;
    }
}
// Pending registration records are review data, not credential storage.
if (in_array($type, ['register-master', 'register-worker', 'register-megrendelo'], true)) {
    unset($data['password'], $data['password2']);
}
$from = 'noreply@szakmester.hu';

// Beállítások betöltése — biztosítási email dinamikus
$admSettings = [];
$admSettingsFile = __DIR__ . '/../admin-data/settings.json';
if (file_exists($admSettingsFile)) {
    $decoded = json_decode(file_get_contents($admSettingsFile), true);
    if (is_array($decoded)) $admSettings = $decoded;
}
$to              = $admSettings['contact_email'] ?? 'mesarosl@gmail.com';
$insuranceEmail  = $admSettings['insurance_email'] ?? 'hajnal.luca@generalimail.hu';
$siteConfigFile = __DIR__ . '/../admin-data/site-config.json';
if (file_exists($siteConfigFile)) {
    $siteConfig = json_decode((string)file_get_contents($siteConfigFile), true);
    if (is_array($siteConfig) && !empty($siteConfig['insurance_email'])) {
        $insuranceEmail = $siteConfig['insurance_email'];
    }
}
if ($type === 'insurance' && !filter_var($insuranceEmail, FILTER_VALIDATE_EMAIL)) {
    http_response_code(503);
    echo json_encode(['error' => 'A biztosítási ajánlatkérés jelenleg nem érhető el.'], JSON_UNESCAPED_UNICODE);
    exit;
}
$msgId = '<' . time() . '.' . rand(1000,9999) . '@szakmester.hu>';
$headers = implode("\r\n", [
    "From: Szakmester.hu Ertesito <$from>",
    "Reply-To: $from",
    "Return-Path: $from",
    "Message-ID: $msgId",
    "Date: " . date('r'),
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
    "X-Mailer: PHP/" . PHP_VERSION,
    "X-Priority: 1",
]);
$extraParams = "-f{$from}";

function s($data, $key) {
    return isset($data[$key]) ? trim((string)$data[$key]) : '-';
}

function nl() { return "\n"; }

// The same Loopia catalogue used by the public selectors and the PHP admin.
if (in_array($type, ['job', 'register-master', 'register-worker'], true)) {
    $catalogue = json_decode((string)@file_get_contents(__DIR__ . '/../data/categories.json'), true);
    if (!is_array($catalogue) || !$catalogue) {
        http_response_code(503);
        echo json_encode(['error' => 'A kategóriák jelenleg nem érhetők el. Próbálja újra később.'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    $activeSlugs = [];
    foreach ($catalogue as $cat) {
        if (!empty($cat['isActive']) && is_string($cat['slug'] ?? null)) $activeSlugs[$cat['slug']] = true;
    }
    $selected = $type === 'register-worker' ? ($data['categorySlugs'] ?? null) : ($data['category'] ?? null);
    $valid = $type === 'register-worker'
        ? (is_array($selected) && count($selected) > 0
            && count($selected) <= 20
            && count(array_filter($selected, fn($slug) => !is_string($slug) || !isset($activeSlugs[$slug]))) === 0
            && count($selected) === count(array_unique($selected)))
        : ($type === 'register-master' || (is_string($selected) && isset($activeSlugs[$selected])));
    if (!$valid) {
        http_response_code(422);
        echo json_encode(['error' => 'Válasszon egy jelenleg aktív kategóriát.'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if (in_array($type, ['job', 'register-master', 'register-worker'], true)) {
        require_once __DIR__ . '/master-specialties.php';
        try {
            if ($type === 'job') {
                $specialties = validatedMasterSpecialties([
                    'categorySlug' => $data['category'],
                    'categorySlugs' => [$data['category']],
                    'subcategories' => $data['subcategories'] ?? [],
                ]);
                $data['subcategories'] = $specialties['subcategories'];
            } elseif ($type === 'register-worker') {
                $specialties = validatedMasterSpecialties([
                    'categorySlugs' => $data['categorySlugs'],
                    'subcategories' => $data['subcategories'] ?? [],
                ]);
                $data['categorySlugs'] = $specialties['categorySlugs'];
                $data['subcategories'] = $specialties['subcategories'];
            } else {
                $specialties = validatedMasterSpecialties($data);
                // Keep only validated identifiers in the pending registration. Names are refreshed at approval.
                $data['categorySlug'] = $specialties['categorySlug'];
                $data['categorySlugs'] = $specialties['categorySlugs'];
                $data['subcategories'] = array_map(static fn($child) =>
                    ['parentSlug' => $child['parentSlug'], 'slug' => $child['slug']], $specialties['subcategories']);
            }
        } catch (DomainException $e) {
            http_response_code(422);
            echo json_encode(['error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
            exit;
        } catch (RuntimeException $e) {
            http_response_code(503);
            echo json_encode(['error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
            exit;
        }
    }
}

function savePending(string $type, array $data): bool {
    $admDir = __DIR__ . '/../admin-data/';
    if (!is_dir($admDir) && !mkdir($admDir, 0755, true) && !is_dir($admDir)) return false;
    $htFile = $admDir . '.htaccess';
    if (!file_exists($htFile)) file_put_contents($htFile, "Deny from all\n", LOCK_EX);
    $file = $admDir . "pending-{$type}.json";
    $handle = @fopen($file, 'c+');
    if (!$handle || !flock($handle, LOCK_EX)) {
        if ($handle) fclose($handle);
        return false;
    }
    rewind($handle);
    $contents = stream_get_contents($handle);
    $items = json_decode($contents ?: '[]', true);
    if (!is_array($items)) $items = [];

    $ids = array_filter(array_column($items, 'id'), 'is_int');
    $nextId = empty($ids) ? 1 : max($ids) + 1;
    if ($type === 'job') {
        foreach ([__DIR__ . '/../data/jobs-munkaborze.json', $admDir . 'approved-jobs.json'] as $otherFile) {
            $other = is_file($otherFile) ? json_decode((string)file_get_contents($otherFile), true) : [];
            if (!is_array($other)) continue;
            $otherIds = array_filter(array_column($other, 'id'), 'is_int');
            if ($otherIds) $nextId = max($nextId, max($otherIds) + 1);
        }
        // Reserve a high numeric range for PHP-admin listings to avoid clashes
        // with IDs allocated by the application database.
        $nextId = max($nextId, 1000000000);
    }
    $record = array_merge($data, [
        'id'          => $nextId,
        'pendingType' => $type,
        'status'      => 'pending',
        'createdAt'   => date('Y-m-d H:i:s'),
    ]);
    if ($type === 'job') $record['submissionPending'] = true;
    $items[] = $record;
    $json = json_encode($items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    if ($json === false) {
        flock($handle, LOCK_UN);
        fclose($handle);
        return false;
    }
    rewind($handle);
    ftruncate($handle, 0);
    $saved = fwrite($handle, $json) === strlen($json) && fflush($handle);
    flock($handle, LOCK_UN);
    fclose($handle);
    return $saved;
}

// Regisztrációs típusok (savePending() hívja, email küldési hiba nem blokkol)
$isRegistration = in_array($type, ['register-master', 'register-worker', 'register-megrendelo'], true);
$pendingSaved   = false;

switch ($type) {

    case 'job':
        $required = ['title', 'description', 'category', 'city', 'county', 'startDate', 'deadline', 'posterName', 'phone'];
        foreach ($required as $field) {
            if (!isset($data[$field]) || !is_string($data[$field]) || trim($data[$field]) === '') {
                http_response_code(422);
                echo json_encode(['error' => 'Kérjük, töltse ki a munkahirdetés minden kötelező mezőjét.'], JSON_UNESCAPED_UNICODE);
                exit;
            }
            $data[$field] = trim($data[$field]);
        }
        if (mb_strlen($data['title']) < 5 || mb_strlen($data['description']) < 10
            || mb_strlen($data['category']) > 120 || mb_strlen($data['city']) > 120
            || mb_strlen($data['county']) > 120 || mb_strlen($data['posterName']) < 2
            || mb_strlen($data['phone']) < 6) {
            http_response_code(422);
            echo json_encode(['error' => 'Ellenőrizze a címet, leírást és elérhetőségi adatokat.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
        $data['email'] = isset($data['email']) && is_string($data['email']) ? trim($data['email']) : '';
        if ($data['email'] !== '' && !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            http_response_code(422);
            echo json_encode(['error' => 'Adjon meg érvényes email-címet.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
        $data['images'] = [];
        $data['workConstraints'] = isset($data['workConstraints']) && is_string($data['workConstraints'])
            ? trim($data['workConstraints']) : '';
        if (mb_strlen($data['workConstraints']) > 1000) {
            http_response_code(422);
            echo json_encode(['error' => 'A munkavégzési feltételek legfeljebb 1000 karakteresek lehetnek.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
        if (!savePending('job', $data)) {
            http_response_code(500);
            echo json_encode(['error' => 'A hirdetést nem sikerült tartósan elmenteni. Kérjük, próbálja újra később.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
        $pendingSaved = true;
        $subject = '=?UTF-8?B?' . base64_encode('Új munkabörze hirdetés: ' . s($data, 'title')) . '?=';
        $body  = "ÚJ MUNKABÖRZE HIRDETÉS" . nl() . str_repeat('-', 40) . nl();
        $body .= "Cím: "       . s($data, 'title')       . nl();
        $body .= "Kategória: " . s($data, 'category')    . nl();
        $body .= "Alkategóriák: " . implode(', ', array_map(static fn($child) => (string)($child['name'] ?? $child['slug'] ?? ''), $data['subcategories'] ?? [])) . nl();
        $body .= "Munkavégzési feltételek: " . s($data, 'workConstraints') . nl();
        $body .= "Város: "     . s($data, 'city')        . nl();
        $body .= "Megye: "     . s($data, 'county')      . nl();
        $body .= "Kezdés: "    . s($data, 'startDate')   . nl();
        $body .= "Határidő: "  . s($data, 'deadline')    . nl();
        $body .= nl() . "Leírás:" . nl() . s($data, 'description') . nl();
        $body .= nl() . "KAPCSOLAT:" . nl();
        $body .= "Feladó neve: " . s($data, 'posterName')  . nl();
        $body .= "Telefon: "     . s($data, 'phone')       . nl();
        $body .= "Email: "       . s($data, 'email')       . nl();
        $body .= "WhatsApp: "    . s($data, 'whatsapp')    . nl();
        $body .= "Viber: "       . s($data, 'viber')       . nl();
        break;

    case 'seeker':
        $subject = '=?UTF-8?B?' . base64_encode('Új munkakereső: ' . s($data, 'name')) . '?=';
        $body  = "ÚJ MUNKAKERESŐ REGISZTRÁCIÓ" . nl() . str_repeat('-', 40) . nl();
        $body .= "Név: "           . s($data, 'name')        . nl();
        $body .= "Szakterület: "   . s($data, 'specialty')   . nl();
        $body .= "Megye: "         . s($data, 'county')      . nl();
        $body .= "Város: "         . s($data, 'city')        . nl();
        $body .= "Születési év: "  . s($data, 'birthYear')   . nl();
        $body .= "Munkavégzés: "   . s($data, 'workType')    . nl();
        $body .= nl() . "Tapasztalat:" . nl() . s($data, 'workHistory') . nl();
        $body .= nl() . "ELÉRHETŐSÉG:" . nl();
        $body .= "Telefon: " . s($data, 'phone') . nl();
        $body .= "Email: "   . s($data, 'email') . nl();
        break;

    case 'insurance':
        $to      = $insuranceEmail; // Biztosítási email külön partnernek megy
        $subject = '=?UTF-8?B?' . base64_encode('Szakmester.hu — újabb biztosítási kérelem érkezett!') . '?=';
        $body  = "SZAKMESTER.HU — ÚJABB BIZTOSÍTÁSI KÉRELEM ÉRKEZETT" . nl();
        $body .= str_repeat('=', 55) . nl();
        $body .= nl();
        $body .= "Kérelmező adatai:" . nl();
        $body .= str_repeat('-', 40) . nl();
        $body .= "Név: "               . s($data, 'name')          . nl();
        $body .= "Telefon: "           . s($data, 'phone')         . nl();
        $body .= "Email: "             . s($data, 'email')         . nl();
        $body .= "Biztosítás típusa: " . s($data, 'insuranceType') . nl();
        if (s($data, 'message') !== '-') {
            $body .= nl() . "Üzenet:" . nl() . s($data, 'message') . nl();
        }
        $body .= nl() . str_repeat('-', 55) . nl();
        $body .= '"Ha egy jó szakembert keres — Egy szakmester kell!"' . nl();
        $body .= nl() . "Üdvözlettel," . nl();
        $body .= "Szakmester.hu csapata" . nl();
        $body .= "https://www.szakmester.hu" . nl();
        break;

    case 'register-master':
        $subject = '=?UTF-8?B?' . base64_encode('🔨 Új mester regisztráció: ' . s($data, 'firstName') . ' ' . s($data, 'lastName')) . '?=';
        $body  = "🔨 ÚJ MESTER REGISZTRÁCIÓ — szakmester.hu" . nl() . str_repeat('=', 50) . nl();
        $body .= "Név: "       . s($data, 'firstName') . ' ' . s($data, 'lastName') . nl();
        $body .= "Email: "     . s($data, 'email')       . nl();
        $body .= "Cég neve: "  . s($data, 'companyName') . nl();
        $body .= "Adószám: "   . s($data, 'taxNumber')   . nl();
        $body .= "Bankszámla: ". s($data, 'bankAccount') . nl();
        $body .= "Telefon: "   . s($data, 'phone')       . nl();
        $body .= "Cím: "       . s($data, 'zipCode') . ' ' . s($data, 'city') . ', ' . s($data, 'county') . nl();
        $body .= nl() . "PROFIL ADATOK:" . nl();
        $body .= "Megjelenő név: " . s($data, 'displayName') . nl();
        $body .= "Kategóriák: " . implode(', ', $data['categorySlugs'] ?? [$data['categorySlug'] ?? '']) . nl();
        $body .= "Kért csomag (nem aktivál): " . s($data, 'requestedPlan') . nl();
        $body .= "Kért extrák (nem aktivál): " . implode(', ', $data['requestedExtras'] ?? []) . nl();
        $body .= "Alkategóriák: " . implode(', ', array_map(static fn($child) =>
            ($child['parentSlug'] ?? '') . ' / ' . ($child['slug'] ?? ''), $data['subcategories'] ?? [])) . nl();
        $body .= "Leírás: "        . s($data, 'description')  . nl();
        $body .= "WhatsApp: "      . s($data, 'whatsapp')     . nl();
        $body .= "Viber: "         . s($data, 'viber')        . nl();
        $body .= "Weboldal: "      . s($data, 'website')      . nl();
        $body .= "Facebook: "      . s($data, 'facebook')     . nl();
        $body .= "Instagram: "     . s($data, 'instagram')    . nl();
        $body .= "TikTok: "        . s($data, 'tiktok')       . nl();
        $body .= "YouTube: "       . s($data, 'youtube')      . nl();
        if (s($data, 'suggestedCategory') !== '-') {
            $body .= nl() . "💡 JAVASOLT KATEGÓRIA: " . s($data, 'suggestedCategory') . nl();
        }
        $body .= nl() . str_repeat('-', 50) . nl();
        $body .= "🔐 ADMIN HOZZÁFÉRÉS:" . nl();
        $body .= "Admin panel: https://www.szakmester.hu/admin/" . nl();
        $body .= str_repeat('-', 50) . nl();
        if (!savePending('mester', $data)) {
            http_response_code(500);
            echo json_encode(['error' => 'A regisztráció mentése sikertelen. Próbálja újra később.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
        $pendingSaved = true;
        break;

    case 'register-worker':
        $data['experienceDescription'] = isset($data['experienceDescription']) && is_string($data['experienceDescription'])
            ? trim($data['experienceDescription']) : '';
        if (mb_strlen($data['experienceDescription']) > 3000) {
            http_response_code(422);
            echo json_encode(['error' => 'A tapasztalatleírás legfeljebb 3000 karakteres lehet.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
        $subject = '=?UTF-8?B?' . base64_encode('👷 Új munkakereső regisztráció: ' . s($data, 'name')) . '?=';
        $body  = "👷 ÚJ MUNKAKERESŐ REGISZTRÁCIÓ — szakmester.hu" . nl() . str_repeat('=', 50) . nl();
        $body .= "Név: "          . s($data, 'name')        . nl();
        $body .= "Email: "        . s($data, 'email')       . nl();
        $body .= "Telefon: "      . s($data, 'phone')       . nl();
        $body .= "Szakterület: "  . s($data, 'specialty')   . nl();
        $body .= "Kategóriák: " . implode(', ', $data['categorySlugs'] ?? []) . nl();
        $body .= "Alkategóriák: " . implode(', ', array_map(static fn($child) => (string)($child['name'] ?? $child['slug'] ?? ''), $data['subcategories'] ?? [])) . nl();
        $body .= "Tapasztalat leírása: " . s($data, 'experienceDescription') . nl();
        $body .= "Megye: "        . s($data, 'county')      . nl();
        $body .= "Város: "        . s($data, 'city')        . nl();
        $body .= "Születési év: " . s($data, 'birthYear')   . nl();
        $body .= "Munkavégzés: "  . s($data, 'workType')    . nl();
        $body .= nl() . "Tapasztalat:" . nl() . s($data, 'workHistory') . nl();
        $body .= nl() . str_repeat('-', 50) . nl();
        $body .= "🔐 ADMIN HOZZÁFÉRÉS:" . nl();
        $body .= "Admin panel: https://www.szakmester.hu/admin/" . nl();
        $body .= str_repeat('-', 50) . nl();
        if (!savePending('munkas', $data)) {
            http_response_code(500);
            echo json_encode(['error' => 'A regisztráció mentése sikertelen. Próbálja újra később.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
        $pendingSaved = true;
        break;

    case 'register-megrendelo':
        $subject = '=?UTF-8?B?' . base64_encode('🏠 Új megrendelő: ' . s($data, 'firstName') . ' ' . s($data, 'lastName')) . '?=';
        $body  = "🏠 ÚJ MEGRENDELŐ REGISZTRÁCIÓ — szakmester.hu" . nl() . str_repeat('=', 50) . nl();
        $body .= "Név: "    . s($data, 'firstName') . ' ' . s($data, 'lastName') . nl();
        $body .= "Email: "  . s($data, 'email')  . nl();
        $body .= "Telefon: ". s($data, 'phone')  . nl();
        $body .= "Cím: "    . s($data, 'city') . ', ' . s($data, 'county') . nl();
        $body .= nl() . str_repeat('-', 50) . nl();
        $body .= "🔐 ADMIN HOZZÁFÉRÉS:" . nl();
        $body .= "Admin panel: https://www.szakmester.hu/admin/" . nl();
        $body .= str_repeat('-', 50) . nl();
        if (!savePending('megrendelo', $data)) {
            http_response_code(500);
            echo json_encode(['error' => 'A regisztráció mentése sikertelen. Próbálja újra később.'], JSON_UNESCAPED_UNICODE);
            exit;
        }
        $pendingSaved = true;
        break;

    default:
        http_response_code(400);
        echo json_encode(['error' => 'Ismeretlen form tipus']);
        exit;
}

// Email küldés — regisztrációknál nem kötelező sikerülnie (adatok már el vannak mentve)
$sent = mail($to, $subject, $body, $headers, $extraParams);

if ($sent || $pendingSaved) {
    // Regisztrációknál: email hiba esetén is siker, az adat le van mentve
    echo json_encode(['ok' => true]);
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Elküldés sikertelen. Kérjük próbálja újra, vagy hívjon minket!']);
}
