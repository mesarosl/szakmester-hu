<?php
declare(strict_types=1);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
function contactReply(int $status, array $body): never {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
$host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
if (!in_array($host, ['szakmester.hu', 'www.szakmester.hu'], true)) contactReply(404, ['ok'=>false]);
$method = $_SERVER['REQUEST_METHOD'] ?? '';
if (!in_array($method, ['GET', 'POST'], true)) {
    header('Allow: GET, POST'); contactReply(405, ['ok'=>false, 'error'=>'Nem támogatott kérés.']);
}
session_name('szakmester_contact');
session_set_cookie_params(['lifetime'=>0, 'path'=>'/', 'secure'=>true, 'httponly'=>true, 'samesite'=>'Lax']);
if (!session_start()) contactReply(503, ['ok'=>false, 'error'=>'Az üzenetküldés átmenetileg nem érhető el.']);
if ($method === 'GET') {
    if (!isset($_SESSION['csrf'], $_SESSION['issued']) || time() - (int)$_SESSION['issued'] > 3600) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32)); $_SESSION['issued'] = time();
    }
    $token = $_SESSION['csrf']; session_write_close();
    contactReply(200, ['ok'=>true, 'csrf'=>$token]);
}
$origin = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
if ($origin !== 'https://'.$host) contactReply(403, ['ok'=>false, 'error'=>'Az üzenet csak a saját kapcsolati oldalról küldhető.']);
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 18000) contactReply(413, ['ok'=>false, 'error'=>'Az üzenet túl hosszú.']);
$token = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
if (!isset($_SESSION['csrf'], $_SESSION['issued']) || !hash_equals((string)$_SESSION['csrf'], $token) || time() - (int)$_SESSION['issued'] > 3600) {
    contactReply(403, ['ok'=>false, 'error'=>'Lejárt a küldési munkamenet. Töltse újra az oldalt.']);
}
session_write_close();
try {
    $input = json_decode((string)file_get_contents('php://input'), true, 16, JSON_THROW_ON_ERROR);
    if (!is_array($input)) throw new InvalidArgumentException();
    foreach (['name', 'email', 'message'] as $key) if (!is_string($input[$key] ?? null)) throw new InvalidArgumentException();
    $name = trim($input['name']); $email = trim($input['email']); $message = trim($input['message']);
    if (strlen($name) < 2 || strlen($name) > 160 || preg_match('/[\r\n\x00]/', $name)
        || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)
        || strlen($message) < 10 || strlen($message) > 12000 || str_contains($message, "\x00")) {
        throw new InvalidArgumentException();
    }
} catch (Throwable $error) {
    contactReply(422, ['ok'=>false, 'error'=>'Adjon meg érvényes nevet, e-mail-címet és 10–6000 karakteres üzenetet.']);
}
// Fixed recipient; never accept arbitrary recipients, headers or attachments from visitors.
try {
    $directory = dirname(__DIR__, 2).'/private-data/contact-rate';
    if (!is_dir($directory) && !mkdir($directory, 0700, true) && !is_dir($directory)) throw new RuntimeException();
    $file = $directory.'/'.hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown')).'.json';
    $handle = fopen($file, 'c+');
    if (!$handle || !flock($handle, LOCK_EX)) throw new RuntimeException();
    $prior = json_decode((string)stream_get_contents($handle), true);
    $times = array_values(array_filter(is_array($prior) ? $prior : [], static fn($time) => is_int($time) && $time > time() - 3600));
    if (count($times) >= 5) {
        flock($handle, LOCK_UN); fclose($handle); header('Retry-After: 3600');
        contactReply(429, ['ok'=>false, 'error'=>'Túl sok küldési kísérlet. Kérjük, próbálja meg később, vagy írjon közvetlenül az info@szakmester.hu címre.']);
    }
    $times[] = time(); rewind($handle); ftruncate($handle, 0);
    if (fwrite($handle, json_encode($times, JSON_THROW_ON_ERROR)) === false) throw new RuntimeException();
    fflush($handle); flock($handle, LOCK_UN); fclose($handle); chmod($file, 0600);
    require_once __DIR__.'/email-registration-mailer.php';
    $accepted = emailRegistrationSend(['brand'=>'Szakmester.hu'], 'info@szakmester.hu', 'Szakmester.hu – új kapcsolatfelvételi üzenet',
        "Új üzenet a szakmester.hu Kapcsolat oldaláról.\n\nNév: ".$name."\nVálasz e-mail-címe: ".$email."\n\nÜzenet:\n".$message."\n");
    if (!$accepted) throw new RuntimeException();
    contactReply(200, ['ok'=>true, 'message'=>'A levelezőszerver átvette az üzenetét. Köszönjük a megkeresést!']);
} catch (Throwable $error) {
    contactReply(503, ['ok'=>false, 'error'=>'Az üzenetet nem sikerült átadni a levelezőszervernek. A beírt szöveg megmaradt; kérjük, próbálja újra később, vagy írjon az info@szakmester.hu címre.']);
}
