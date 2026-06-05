<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$raw  = json_decode(file_get_contents('php://input'), true);
$email = isset($raw['email']) ? trim($raw['email']) : '';
$name  = isset($raw['name'])  ? trim($raw['name'])  : '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 200) {
    http_response_code(400);
    echo json_encode(['error' => 'Érvénytelen e-mail cím.'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Mentés CSV-be
$csvFile = __DIR__ . '/../data/newsletter.csv';
$alreadyExists = false;
if (file_exists($csvFile)) {
    $lines = file($csvFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $parts = str_getcsv($line);
        if (isset($parts[0]) && strtolower($parts[0]) === strtolower($email)) {
            $alreadyExists = true;
            break;
        }
    }
}
if (!$alreadyExists) {
    $fp = fopen($csvFile, 'a');
    if ($fp) {
        fputcsv($fp, [$email, $name, date('Y-m-d H:i:s')]);
        fclose($fp);
    }
    // E-mail értesítő a webmesternek (opcionális)
    $adminEmail = 'kontakt@fagyi.com';
    $subject    = 'Új hírlevél feliratkozó: ' . $email;
    $body       = "E-mail: $email\nNév: $name\nDátum: " . date('Y-m-d H:i:s');
    @mail($adminEmail, $subject, $body, 'From: no-reply@fagyi.com');
}

echo json_encode(['ok' => true, 'message' => 'Sikeresen feliratkozott!'], JSON_UNESCAPED_UNICODE);
