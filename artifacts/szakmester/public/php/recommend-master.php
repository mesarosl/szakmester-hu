<?php

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}
function respond(int $status, string $message): void {
    http_response_code($status);
    echo json_encode([$status < 400 ? 'message' : 'error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}
$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 2048) respond(413, 'A kérés túl nagy.');
$input = json_decode($raw, true);
if (!is_array($input) || !empty($input['website'])) respond(422, 'Érvénytelen kérés.');
$email = trim((string)($input['email'] ?? ''));
if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL) || empty($input['consent'])) {
    respond(422, 'Érvényes e-mail cím és hozzájárulás szükséges.');
}
$settingsFile = __DIR__ . '/../admin-data/settings.json';
$settings = is_file($settingsFile) ? json_decode((string)file_get_contents($settingsFile), true) : null;
$adminEmail = is_array($settings) ? ($settings['contact_email'] ?? '') : '';
if (!filter_var($adminEmail, FILTER_VALIDATE_EMAIL)) respond(503, 'Az ajánlás jelenleg nem küldhető el.');

// Limit submissions without storing the recommended person's email address.
$rateDir = __DIR__ . '/../admin-data/recommend-rates/';
if (!is_dir($rateDir) && !@mkdir($rateDir, 0755, true)) respond(503, 'Az ajánlás jelenleg nem küldhető el.');
if (!is_file($rateDir . '.htaccess')) @file_put_contents($rateDir . '.htaccess', "Deny from all\n");
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = $rateDir . hash('sha256', $ip . ':recommend-master') . '.txt';
$lock = @fopen($rateFile, 'c+');
if (!$lock || !flock($lock, LOCK_EX)) respond(503, 'Az ajánlás jelenleg nem küldhető el.');
$last = (int)stream_get_contents($lock);
if ($last > time() - 300) {
    flock($lock, LOCK_UN);
    fclose($lock);
    respond(429, 'Kérjük, várjon 5 percet a következő ajánlás előtt.');
}
$from = 'noreply@szakmester.hu';
$headers = "From: Szakmester.hu <{$from}>\r\nContent-Type: text/plain; charset=UTF-8\r\n";
$subjectAdmin = '=?UTF-8?B?' . base64_encode('Új mesterajánlás') . '?=';
$subjectMaster = '=?UTF-8?B?' . base64_encode('Meghívás a Szakmester.hu-ra') . '?=';
$adminBody = "Egy látogató ezt a mestert ajánlotta: {$email}\nA nyilvános regisztráció jelenleg szünetel. Az ajánlás nem számít regisztrációnak.\n";
$masterBody = "Üdvözöljük!\n\nValaki jó szakmesterként ajánlotta Önt a Szakmester.hu számára. Ha kíváncsi a lehetőségekre, látogasson el ide: https://www.szakmester.hu/arjegyzek\n\nA nyilvános regisztráció jelenleg szünetel. Ha nem kíván több megkeresést, ezt az üzenetet figyelmen kívül hagyhatja.\n";
if (!mail($adminEmail, $subjectAdmin, $adminBody, $headers, "-f{$from}")) {
    flock($lock, LOCK_UN);
    fclose($lock);
    respond(503, 'A küldés nem sikerült. Kérjük, próbálja újra később.');
}
if (!mail($email, $subjectMaster, $masterBody, $headers, "-f{$from}")) {
    // The admin already received the recommendation. Prevent duplicate admin notices on retry.
    ftruncate($lock, 0);
    rewind($lock);
    fwrite($lock, (string)time());
    fflush($lock);
    flock($lock, LOCK_UN);
    fclose($lock);
    respond(503, 'Az ajánlást megkaptuk, de a mesternek nem tudtunk e-mailt küldeni.');
}
ftruncate($lock, 0);
rewind($lock);
fwrite($lock, (string)time());
fflush($lock);
flock($lock, LOCK_UN);
fclose($lock);
respond(200, 'Köszönjük! A mestert és a szerkesztőséget értesítettük.');