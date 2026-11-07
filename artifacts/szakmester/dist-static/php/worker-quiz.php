<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/worker-quiz-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
function workerQuizRespond(int $status, array $payload): never {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
if (!workerAccountIsHttps() || !workerAccountStartSession()) workerQuizRespond(503, ['error' => 'A biztonságos fiókszolgáltatás nem érhető el.']);
$account = workerCurrentAccount('worker');
$action = $_GET['action'] ?? '';
if ($action === 'status' && ($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    workerQuizRespond(200, ['authenticated' => $account !== null,
        'csrfToken' => (string)($_SESSION['worker_csrf'] ?? ''),
        'firstName' => $account['firstName'] ?? null]);
}
if ($account === null) workerQuizRespond(401, ['error' => 'Lépj be a megerősített munkakeresői fiókodba.']);
if ($action === 'list' && ($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
    $out = workerQuizStore($account['id'], static function(array &$state): array {
        $results = [];
        foreach ($state['attempts'] as $a) {
            $r = workerQuizResult($a);
            if ($r !== null) $results[] = $r;
        }
        usort($results, fn($a,$b) => strcmp($b['completedAt'], $a['completedAt']));
        return [$results, false];
    });
    if ($out === null) workerQuizRespond(503, ['error' => 'Az eredményeket nem sikerült betölteni.']);
    workerQuizRespond(200, ['results' => $out[0], 'csrfToken' => (string)($_SESSION['worker_csrf'] ?? '')]);
}
if (!in_array($action, ['start','answer','next','finish','invalidate','visibility'], true)) workerQuizRespond(404, ['error' => 'Ismeretlen művelet.']);
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') workerQuizRespond(405, ['error' => 'POST kérés szükséges.']);
if (!workerAccountSameOriginRequest()
    || strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
    workerQuizRespond(403, ['error' => 'Csak saját webhelyről indított kérés engedélyezett.']);
}
$raw = file_get_contents('php://input', false, null, 0, 4097);
$request = is_string($raw) && strlen($raw) <= 4096 ? json_decode($raw, true) : null;
if (!is_array($request) || !is_string($request['csrfToken'] ?? null) || !workerValidCsrf($request['csrfToken'])) {
    workerQuizRespond(403, ['error' => 'A biztonsági munkamenet lejárt. Frissítsd az oldalt.']);
}
$allowed = ['csrfToken','category','attemptId','questionId','optionIndex','visible'];
if (array_diff(array_keys($request), $allowed) !== []) workerQuizRespond(400, ['error' => 'Nem fogadunk el kézzel megadott pontszámot vagy fiókazonosítót.']);
$out = workerQuizStore($account['id'], static function(array &$state) use ($action,$request): array {
    return [workerQuizTransition($state, $action, $request, microtime(true)), true];
});
if ($out === null) workerQuizRespond(503, ['error' => 'A tesztművelet nem menthető biztonságosan. Pontszámot nem fogadunk el.']);
workerQuizRespond($out[0][0], $out[0][1]);
