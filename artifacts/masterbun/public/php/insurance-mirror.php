<?php
declare(strict_types=1);
// Romanian counterpart of the primary public insurance form only.
// Never enables paused registration, job or profile submission handlers.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function insuranceReply(int $status, array $body): never {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    insuranceReply(405, ['error' => 'Metodă nepermisă.']);
}
$host = strtolower(explode(':', (string)($_SERVER['HTTP_HOST'] ?? ''))[0]);
$origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
$originHost = strtolower((string)parse_url($origin, PHP_URL_HOST));
if (!in_array($host, ['masterbun.ro', 'www.masterbun.ro'], true) || $originHost !== $host) {
    insuranceReply(403, ['error' => 'Cererea poate fi trimisă numai de pe acest site.']);
}
if (!str_starts_with(strtolower((string)($_SERVER['CONTENT_TYPE'] ?? '')), 'application/json')) {
    insuranceReply(415, ['error' => 'Formatul cererii nu este acceptat.']);
}
$raw = file_get_contents('php://input', false, null, 0, 12001);
if (!is_string($raw) || strlen($raw) > 12000) {
    insuranceReply(413, ['error' => 'Cererea este prea mare.']);
}
$data = json_decode($raw, true);
if (!is_array($data)) {
    insuranceReply(422, ['error' => 'Datele cererii sunt incorecte.']);
}
if (trim((string)($data['website'] ?? '')) !== '') {
    insuranceReply(422, ['error' => 'Cererea nu poate fi acceptată.']);
}
$name = trim((string)($data['name'] ?? ''));
$phone = trim((string)($data['phone'] ?? ''));
$email = trim((string)($data['email'] ?? ''));
$kind = trim((string)($data['insuranceType'] ?? ''));
if ($name === '' || strlen($name) > 160 || $phone === '' || strlen($phone) > 50 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254 ||
    $kind === '' || strlen($kind) > 160 || ($data['consent'] ?? null) !== true) {
    insuranceReply(422, ['error' => 'Completați numele, telefonul, adresa de e-mail și tipul asigurării și acceptați prelucrarea datelor.']);
}
foreach ([$name, $phone, $email, $kind] as $value) {
    if (preg_match('/[\r\n]/', $value)) {
        insuranceReply(422, ['error' => 'Datele cererii conțin caractere nepermise.']);
    }
}
$config = json_decode((string)@file_get_contents(__DIR__ . '/../mirror/insurance-public-config.json'), true);
$recipient = is_array($config) ? ($config['insurance_email'] ?? '') : '';
// Existing Romanian admin-managed routing has priority over the public reference.
foreach ([__DIR__ . '/../admin-data/settings.json', __DIR__ . '/../data/site-settings.json'] as $file) {
    if (!is_file($file)) continue;
    $settings = json_decode((string)file_get_contents($file), true);
    if (is_array($settings) && !empty($settings['insurance_email'])) {
        $recipient = $settings['insurance_email'];
    }
}
if (!is_string($recipient) || !filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
    insuranceReply(503, ['error' => 'Destinatarul cererilor de asigurare nu este configurat.']);
}
$body = "Cerere de informații despre asigurare — MasterBun.ro\n\n";
$body .= "Nume: {$name}\nTelefon: {$phone}\nE-mail: {$email}\nTip de asigurare: {$kind}\n";
$body .= "Consimțământ pentru prelucrarea datelor: acceptat\nȚara portalului: România\n";
$headers = "From: MasterBun.ro <noreply@masterbun.ro>\r\n";
$headers .= "Reply-To: {$email}\r\nContent-Type: text/plain; charset=UTF-8\r\n";
$subject = '=?UTF-8?B?' . base64_encode('Cerere de asigurare — MasterBun.ro') . '?=';
if (!mail($recipient, $subject, $body, $headers, '-fnoreply@masterbun.ro')) {
    insuranceReply(502, ['error' => 'Cererea nu a putut fi transmisă. Încercați din nou mai târziu.']);
}
insuranceReply(200, ['ok' => true]);
