<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$raw     = json_decode(file_get_contents('php://input'), true);
$name    = isset($raw['name'])    ? trim($raw['name'])    : '';
$email   = isset($raw['email'])   ? trim($raw['email'])   : '';
$subject = isset($raw['subject']) ? trim($raw['subject']) : 'Kapcsolatfelvétel';
$message = isset($raw['message']) ? trim($raw['message']) : '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || empty($name) || empty($message)) {
    http_response_code(400);
    echo json_encode(['error' => 'Hiányos adatok. Töltsd ki az összes kötelező mezőt.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$to      = 'kontakt@fagyi.com';
$headers = implode("\r\n", [
    "From: {$name} <{$email}>",
    "Reply-To: {$email}",
    "Content-Type: text/plain; charset=UTF-8",
    "MIME-Version: 1.0",
]);
$body = "Feladó: $name\nE-mail: $email\nTárgy: $subject\n\n$message";
$sent = mail($to, "fagyi.com: $subject", $body, $headers);

if (!$sent) {
    http_response_code(500);
    echo json_encode(['error' => 'Az üzenet küldése sikertelen. Írj közvetlenül: kontakt@fagyi.com'], JSON_UNESCAPED_UNICODE);
    exit;
}
echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
