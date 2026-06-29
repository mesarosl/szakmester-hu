<?php
/**
 * szakmester.hu — Email emlékeztető (reminder)
 * Minden 6 órában küld emlékeztetőt a válaszolatlan kérésekről.
 *
 * Loopia cron beállítás (vezérlőpult → Cron jobs):
 *   */6 * * * *   curl -s "https://www.szakmester.hu/php/reminder.php?key=szak2024" > /dev/null
 *
 * Manuális teszt: https://www.szakmester.hu/php/reminder.php?key=szak2024
 */

header('Content-Type: text/plain; charset=utf-8');

// Egyszerű biztonsági kulcs
$SECRET_KEY = 'szak2024';
if (($_GET['key'] ?? '') !== $SECRET_KEY) {
    http_response_code(403);
    echo "Tiltott.";
    exit;
}

$admDir = __DIR__ . '/../admin-data/';
$stateFile = $admDir . 'reminder-state.json';
$to = 'mesarosl@gmail.com';
$from = 'noreply@szakmester.hu';

// Állapot betöltése (mikor volt az utolsó emlékeztető)
$state = [];
if (file_exists($stateFile)) {
    $decoded = json_decode(file_get_contents($stateFile), true);
    if (is_array($decoded)) $state = $decoded;
}

$now = time();
$sixHours = 6 * 3600;

// Összegyűjtjük a várakozó kéréseket
$pendingTypes = [
    'mester'     => 'Mester regisztráció',
    'munkas'     => 'Munkakereső regisztráció',
    'megrendelo' => 'Megrendelő regisztráció',
];

$waitingItems = [];

foreach ($pendingTypes as $type => $label) {
    $file = $admDir . "pending-{$type}.json";
    if (!file_exists($file)) continue;

    $items = json_decode(file_get_contents($file), true);
    if (!is_array($items)) continue;

    foreach ($items as $item) {
        if (($item['status'] ?? 'pending') !== 'pending') continue;

        $createdAt = strtotime($item['createdAt'] ?? '') ?: 0;
        $ageSeconds = $now - $createdAt;

        // Ha több mint 6 órája várakozik
        if ($ageSeconds >= $sixHours) {
            $name = trim(($item['firstName'] ?? '') . ' ' . ($item['lastName'] ?? '') . ($item['name'] ?? ''));
            $waitingItems[] = [
                'type'    => $label,
                'name'    => $name ?: 'Ismeretlen',
                'email'   => $item['email'] ?? '-',
                'phone'   => $item['phone'] ?? '-',
                'created' => $item['createdAt'] ?? '-',
                'age_h'   => round($ageSeconds / 3600, 1),
            ];
        }
    }
}

if (empty($waitingItems)) {
    echo "Nincs varakozó kerelem. Minden rendben!\n";
    exit;
}

// Van várakozó kérelem — emlékeztető küldése
$lastSent = $state['lastReminderSent'] ?? 0;
$timeSinceLast = $now - $lastSent;

if ($timeSinceLast < $sixHours && ($state['sentCount'] ?? 0) > 0) {
    echo "Utolso ertesito: " . round($timeSinceLast / 3600, 1) . " oraja. Korai meg. Kovetkezo: " . round(($sixHours - $timeSinceLast) / 60) . " perc mulva.\n";
    exit;
}

// Email összeállítása
$count = count($waitingItems);
$subject = "=?UTF-8?B?" . base64_encode("⏰ Szakmester.hu — {$count} válaszolatlan kérés!") . "?=";

$body  = "EMLEKEZTETÖ — VALASZOLATLAN KERESEK\n";
$body .= str_repeat("=", 50) . "\n";
$body .= "Idopont: " . date('Y-m-d H:i:s') . "\n";
$body .= "Varakozö keresek szama: {$count}\n";
$body .= str_repeat("-", 50) . "\n\n";

foreach ($waitingItems as $i => $item) {
    $body .= ($i + 1) . ". " . $item['type'] . "\n";
    $body .= "   Nev:     " . $item['name'] . "\n";
    $body .= "   Email:   " . $item['email'] . "\n";
    $body .= "   Telefon: " . $item['phone'] . "\n";
    $body .= "   Erkezett: " . $item['created'] . " (" . $item['age_h'] . " oraja var)\n\n";
}

$body .= str_repeat("-", 50) . "\n";
$body .= "Admin panel: https://www.szakmester.hu/admin/\n";
$body .= "Jelszo: szakmester2024\n";
$body .= str_repeat("-", 50) . "\n";
$body .= "\nEz az uzentet automatikusan kuldtuk, mert tobb mint 6 oraja nem tortent valasz.\n";
$body .= "A kovetkezö emlekeztetö 6 ora mulva jon, ha meg mindig nincs valasz.\n";

$msgId = '<reminder-' . time() . '@szakmester.hu>';
$headers = implode("\r\n", [
    "From: Szakmester.hu Ertesito <{$from}>",
    "Reply-To: {$from}",
    "Return-Path: {$from}",
    "Message-ID: {$msgId}",
    "Date: " . date('r'),
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
    "X-Mailer: PHP/" . PHP_VERSION,
]);

$sent = mail($to, $subject, $body, $headers, "-f{$from}");

// Állapot mentése
$state['lastReminderSent'] = $now;
$state['sentCount'] = ($state['sentCount'] ?? 0) + 1;
$state['lastItemCount'] = $count;
$state['lastSentAt'] = date('Y-m-d H:i:s');

if (!is_dir($admDir)) mkdir($admDir, 0755, true);
file_put_contents($stateFile, json_encode($state, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

if ($sent) {
    echo "OK — Emlekeztetö elküldve {$count} keresröl.\n";
    echo "Kovetkezö emlekeztetö: 6 ora mulva (ha nincs valasz).\n";
} else {
    http_response_code(500);
    echo "HIBA — Az email kuldese sikertelen.\n";
}
