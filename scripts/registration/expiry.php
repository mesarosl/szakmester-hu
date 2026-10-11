<?php
declare(strict_types=1);
// Install outside public_html and run daily with the hosting scheduler.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$root = $argv[1] ?? '';
if (!is_string($root) || !is_file(rtrim($root,'/') . '/php/master-registration-core.php')) {
    fwrite(STDERR, "Usage: php expiry.php /absolute/path/to/public_html\n"); exit(1);
}
require rtrim($root,'/') . '/php/master-registration-core.php';
$_SERVER['DOCUMENT_ROOT'] = realpath($root);
$_SERVER['HTTP_HOST'] = basename(dirname(rtrim($root,'/')));
try {
    $queued = registrationScheduleExpiry();
    $result = registrationDeliverMail(100);
    echo json_encode(['queued'=>$queued] + $result, JSON_THROW_ON_ERROR) . "\n";
    exit($result['failed'] ? 1 : 0);
} catch (Throwable $error) { fwrite(STDERR,"Expiry processing failed; no success claimed.\n"); exit(1); }
