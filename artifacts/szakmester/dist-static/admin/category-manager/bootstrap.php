<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('isAdmin') || !isAdmin()) {
    http_response_code(403);
    if (isset($_GET['cm_api'])) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok'=>false,'error'=>'Csak a főadmin kezelheti a kategóriákat.']);
    } else echo 'Csak a főadmin kezelheti a kategóriákat.';
    exit;
}
require_once __DIR__ . '/CategoryUpdateController.php';
$cmRoot = dirname(rtrim(DATA_DIR, '/'));
$cmScope = defined('COUNTRY') ? (string)COUNTRY : '';
$cm = new CategoryUpdateController($cmRoot, (string)($_SERVER['HTTP_HOST'] ?? ''), $cmScope);
$cmCookie = (string)($_COOKIE[AUTH_COOKIE] ?? '');
$cmCsrf = hash_hmac('sha256', 'category-manager:v1:' . $cm->host . ':' . $cmScope, $cmCookie);
header('Cache-Control: private, no-store');
if (isset($_GET['cm_api'])) {
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    try {
        if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
            $response = $cm->snapshot((string)($_GET['catalogue'] ?? 'master'), (string)($_GET['locale'] ?? $cm->locales[0]));
        } elseif (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
            if (!str_starts_with(strtolower((string)($_SERVER['CONTENT_TYPE'] ?? '')), 'application/json')) throw new InvalidArgumentException('JSON kérés szükséges.');
            if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 300000) throw new InvalidArgumentException('Túl nagy kérés.');
            $raw = file_get_contents('php://input', false, null, 0, 300001);
            if ($raw === false || strlen($raw) > 300000) throw new InvalidArgumentException('Túl nagy kérés.');
            $request = json_decode($raw, true, 64, JSON_THROW_ON_ERROR);
            if (!is_array($request)) throw new InvalidArgumentException('Hibás kérés.');
            if (!is_string($request['csrf'] ?? null) || $cmCookie === '' || !hash_equals($cmCsrf, $request['csrf'])) {
                http_response_code(403);
                echo json_encode(['ok'=>false,'error'=>'Lejárt vagy hibás biztonsági azonosító. Töltse újra az oldalt.']); exit;
            }
            $response = $cm->mutate($request);
        } else {
            header('Allow: GET, POST'); http_response_code(405);
            echo json_encode(['ok'=>false,'error'=>'Nem támogatott kérés.']); exit;
        }
        echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    } catch (DomainException $error) {
        http_response_code(409); echo json_encode(['ok'=>false,'error'=>$error->getMessage()], JSON_UNESCAPED_UNICODE);
    } catch (InvalidArgumentException|JsonException $error) {
        http_response_code(400); echo json_encode(['ok'=>false,'error'=>$error->getMessage()], JSON_UNESCAPED_UNICODE);
    } catch (Throwable $error) {
        error_log('Category manager: ' . get_class($error));
        http_response_code(503); echo json_encode(['ok'=>false,'error'=>'A mentés nem sikerült. A korábbi adatok megmaradtak; frissítse a listát.'], JSON_UNESCAPED_UNICODE);
    }
    exit;
}
