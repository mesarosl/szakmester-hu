<?php
/**
 * fagyi.com — kapcsolatfelvételi form kezelő
 * Elhelyezés: a build dist/ mappájába kerül másolva automatikusan.
 *
 * Konfigurálás: az alábbi $config tömb értékeit módosítsd igény szerint.
 * PHP mail() funkciót használ — minden standard tárhelyszolgáltatón elérhető.
 */

$config = [
    'to'         => 'info@fagyi.com',         // Ide érkeznek az üzenetek
    'from_name'  => 'fagyi.com kapcsolat',
    'from_email' => 'noreply@fagyi.com',      // A szervered által engedélyezett feladó
    'subject_prefix' => '[fagyi.com] ',
    'max_name_len'    => 100,
    'max_subject_len' => 200,
    'max_message_len' => 5000,
];

// ── Fejlécek ────────────────────────────────────────────────────────────────
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// CORS: csak a saját domain-ről fogad kéréseket (élesítés előtt módosítsd)
$allowed_origins = ['https://fagyi.com', 'https://www.fagyi.com'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
} else {
    // Fejlesztési módban engedélyezd az összes origint (töröld élesítés előtt)
    header('Access-Control-Allow-Origin: *');
}
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// OPTIONS preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ── Csak POST ────────────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed.']);
    exit;
}

// ── JSON beolvasás ───────────────────────────────────────────────────────────
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['error' => 'Érvénytelen kérés.']);
    exit;
}

// ── Validálás ────────────────────────────────────────────────────────────────
function validate_field(mixed $val, int $min, int $max): bool {
    return is_string($val) && mb_strlen(trim($val)) >= $min && mb_strlen($val) <= $max;
}

function is_valid_email(string $email): bool {
    return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

$name    = $data['name']    ?? '';
$email   = $data['email']   ?? '';
$subject = $data['subject'] ?? '';
$message = $data['message'] ?? '';

$errors = [];
if (!validate_field($name, 1, $config['max_name_len']))        $errors[] = 'Kérjük add meg a neved.';
if (!is_string($email) || !is_valid_email($email))             $errors[] = 'Érvénytelen e-mail cím.';
if (!validate_field($subject, 1, $config['max_subject_len']))  $errors[] = 'Kérjük add meg a tárgyat.';
if (!validate_field($message, 1, $config['max_message_len']))  $errors[] = 'Kérjük írd meg az üzenetet.';

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['error' => implode(' ', $errors)]);
    exit;
}

// ── Szanitálás ───────────────────────────────────────────────────────────────
$name    = trim(strip_tags($name));
$email   = trim($email);
$subject = trim(strip_tags($subject));
$message = trim($message);

// Header injection megelőzése
foreach ([$name, $subject] as $field) {
    if (preg_match('/[\r\n]/', $field)) {
        http_response_code(400);
        echo json_encode(['error' => 'Érvénytelen adat.']);
        exit;
    }
}

// ── Email küldés ─────────────────────────────────────────────────────────────
$to = $config['to'];

$mail_subject = $config['subject_prefix'] . $subject;

$mail_body = "Feladó: {$name}\r\n";
$mail_body .= "E-mail: {$email}\r\n";
$mail_body .= "Tárgy: {$subject}\r\n";
$mail_body .= "\r\n";
$mail_body .= "Üzenet:\r\n";
$mail_body .= "--------\r\n";
$mail_body .= $message . "\r\n";

$headers  = "From: {$config['from_name']} <{$config['from_email']}>\r\n";
$headers .= "Reply-To: {$name} <{$email}>\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=utf-8\r\n";
$headers .= "X-Mailer: fagyi.com/PHP\r\n";

$sent = mail($to, $mail_subject, $mail_body, $headers);

if ($sent) {
    http_response_code(200);
    echo json_encode(['ok' => true, 'message' => 'Üzenet elküldve!']);
} else {
    // Fallback: naplózza a beküldést (ha a mail() nem elérhető)
    $log_entry = date('Y-m-d H:i:s') . " | {$name} | {$email} | {$subject}\n";
    @file_put_contents(__DIR__ . '/contact_log.txt', $log_entry, FILE_APPEND | LOCK_EX);

    http_response_code(500);
    echo json_encode(['error' => 'Az email küldés sikertelen. Írj közvetlenül az info@fagyi.com-ra.']);
}
