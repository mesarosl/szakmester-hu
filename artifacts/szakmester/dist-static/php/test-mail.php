<?php
/**
 * Email diagnosztikai fájl — https://www.szakmester.hu/php/test-mail.php
 * Hívd meg: GET https://www.szakmester.hu/php/test-mail.php?to=mesarosl@gmail.com
 */
header('Content-Type: text/plain; charset=utf-8');

$to   = isset($_GET['to']) ? trim($_GET['to']) : 'mesarosl@gmail.com';
$from = 'noreply@szakmester.hu';
$msgId = '<test-' . time() . '@szakmester.hu>';
$date = date('r');

$headers = implode("\r\n", [
    "From: szakmester.hu <$from>",
    "Reply-To: $from",
    "Return-Path: $from",
    "Message-ID: $msgId",
    "Date: $date",
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
    "X-Mailer: PHP/" . PHP_VERSION,
]);

$subject = 'szakmester.hu email teszt ' . date('Y-m-d H:i:s');
$body = "Ez egy teszt email a szakmester.hu oldalrol.\n\n";
$body .= "Ido: " . date('Y-m-d H:i:s') . "\n";
$body .= "Szerver: " . ($_SERVER['SERVER_NAME'] ?? 'n/a') . "\n";
$body .= "PHP mail() teszt\n";

$extraParams = "-f{$from}";
$sent = mail($to, $subject, $body, $headers, $extraParams);

echo "=== EMAIL DIAGNOSZTIKA ===\n";
echo "Cel: $to\n";
echo "Felado: $from\n";
echo "Targy: $subject\n";
echo "mail() eredmeny: " . ($sent ? "TRUE (elfogadva)" : "FALSE (hiba)") . "\n";
echo "\nSzerver info:\n";
echo "PHP verzio: " . PHP_VERSION . "\n";
echo "Szerver: " . ($_SERVER['SERVER_NAME'] ?? 'n/a') . "\n";
echo "SMTP (php.ini): " . ini_get('SMTP') . "\n";
echo "sendmail_path: " . ini_get('sendmail_path') . "\n";
echo "\n=> Ha TRUE, az email ment, keress a SPAM mappaban!\n";
echo "=> Ha FALSE, a Loopia szerver nem tudja kuldeni\n";
