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

$raw  = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) $data = [];

$type = isset($_GET['type']) ? trim($_GET['type']) : '';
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

function savePending(string $type, array $data): void {
    $admDir = __DIR__ . '/../admin-data/';
    if (!is_dir($admDir)) mkdir($admDir, 0755, true);
    $file = $admDir . "pending-{$type}.json";
    $items = [];
    if (file_exists($file)) {
        $decoded = json_decode(file_get_contents($file), true);
        if (is_array($decoded)) $items = $decoded;
    }
    $ids = array_filter(array_column($items, 'id'), 'is_int');
    $nextId = empty($ids) ? 1 : max($ids) + 1;
    $items[] = array_merge($data, [
        'id'        => $nextId,
        'pendingType' => $type,
        'status'    => 'pending',
        'createdAt' => date('Y-m-d H:i:s'),
    ]);
    file_put_contents($file, json_encode($items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// Regisztrációs típusok (savePending() hívja, email küldési hiba nem blokkol)
$isRegistration = in_array($type, ['register-master', 'register-worker', 'register-megrendelo'], true);
$pendingSaved   = false;

switch ($type) {

    case 'job':
        $subject = '=?UTF-8?B?' . base64_encode('Új munkabörze hirdetés: ' . s($data, 'title')) . '?=';
        $body  = "ÚJ MUNKABÖRZE HIRDETÉS" . nl() . str_repeat('-', 40) . nl();
        $body .= "Cím: "       . s($data, 'title')       . nl();
        $body .= "Kategória: " . s($data, 'category')    . nl();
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
        $body .= "Kategória: "     . s($data, 'categorySlug') . nl();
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
        $body .= "Jelszó: szakmester2024" . nl();
        $body .= str_repeat('-', 50) . nl();
        savePending('mester', $data);
        $pendingSaved = true;
        break;

    case 'register-worker':
        $subject = '=?UTF-8?B?' . base64_encode('👷 Új munkakereső regisztráció: ' . s($data, 'name')) . '?=';
        $body  = "👷 ÚJ MUNKAKERESŐ REGISZTRÁCIÓ — szakmester.hu" . nl() . str_repeat('=', 50) . nl();
        $body .= "Név: "          . s($data, 'name')        . nl();
        $body .= "Email: "        . s($data, 'email')       . nl();
        $body .= "Telefon: "      . s($data, 'phone')       . nl();
        $body .= "Szakterület: "  . s($data, 'specialty')   . nl();
        $body .= "Megye: "        . s($data, 'county')      . nl();
        $body .= "Város: "        . s($data, 'city')        . nl();
        $body .= "Születési év: " . s($data, 'birthYear')   . nl();
        $body .= "Munkavégzés: "  . s($data, 'workType')    . nl();
        $body .= nl() . "Tapasztalat:" . nl() . s($data, 'workHistory') . nl();
        $body .= nl() . str_repeat('-', 50) . nl();
        $body .= "🔐 ADMIN HOZZÁFÉRÉS:" . nl();
        $body .= "Admin panel: https://www.szakmester.hu/admin/" . nl();
        $body .= "Jelszó: szakmester2024" . nl();
        $body .= str_repeat('-', 50) . nl();
        savePending('munkas', $data);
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
        $body .= "Jelszó: szakmester2024" . nl();
        $body .= str_repeat('-', 50) . nl();
        savePending('megrendelo', $data);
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
