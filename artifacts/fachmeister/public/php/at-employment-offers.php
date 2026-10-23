<?php
declare(strict_types=1);
require_once __DIR__ . '/at-employment-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
try {
    atEmploymentHost();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($method, ['GET', 'POST'], true)) {
        http_response_code(405);
        header('Allow: GET, POST');
        throw new DomainException('Diese Aktion wird nicht unterstützt.');
    }
    if (!workerAccountStartSession()) throw new RuntimeException('Die sichere Sitzung konnte nicht gestartet werden.');
    $account = atEmploymentCurrentAccount();
    if ($method === 'GET') {
        $offers = $account ? atEmploymentStore(static function (array &$state) use ($account): array {
            $rows = array_values(array_filter($state['offers'], static fn($row) =>
                is_array($row) && ($row['country'] ?? null) === 'AT' && ($row['ownerId'] ?? null) === $account['id']));
            foreach ($rows as &$row) unset($row['ownerId'], $row['reviewedBy']);
            unset($row);
            return $rows;
        }) : [];
        echo json_encode(['ok' => true, 'country' => 'AT', 'authenticated' => $account !== null,
            'accountKey' => $account ? hash('sha256', 'at-employment:' . $account['id'] . ':' . ($_SESSION['worker_session_version'] ?? '')) : null,
            'csrf' => $account ? ($_SESSION['worker_csrf'] ?? '') : '', 'offers' => $offers,
            'loginUrl' => 'registration.php?country=at&role=megrendelo&mode=login'],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    } else {
        if (!$account) {
            http_response_code(401);
            throw new DomainException('Bitte melden Sie sich mit Ihrem österreichischen Auftraggeber- oder Handwerkerkonto an.');
        }
        if (!atEmploymentSameOrigin() || !workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
            http_response_code(403);
            throw new DomainException('Ihre Sitzung ist abgelaufen. Bitte öffnen Sie das Formular erneut.');
        }
        if (!str_starts_with(strtolower((string)($_SERVER['CONTENT_TYPE'] ?? '')), 'application/json')) {
            http_response_code(415);
            throw new DomainException('Bitte senden Sie die Angaben im JSON-Format.');
        }
        $raw = file_get_contents('php://input', false, null, 0, 24577);
        if (!is_string($raw) || strlen($raw) > 24576) throw new InvalidArgumentException('Die Angaben sind zu umfangreich.');
        try { $input = json_decode($raw, true, 32, JSON_THROW_ON_ERROR); }
        catch (JsonException $e) { throw new InvalidArgumentException('Die Anfrage ist ungültig.'); }
        if (!is_array($input) || array_is_list($input)) throw new InvalidArgumentException('Die Anfrage ist ungültig.');
        if (($input['action'] ?? '') === 'submit') {
            $draft = atEmploymentValidateOffer($input);
            $row = atEmploymentStore(static fn(&$state) => atEmploymentSubmit($state, $draft, $account['id'], time()), true);
            http_response_code(201);
        } elseif (($input['action'] ?? '') === 'withdraw') {
            $id = atEmploymentText($input, 'id', 34, 34);
            $row = atEmploymentStore(static fn(&$state) => atEmploymentWithdraw($state, $id, $account['id'], time()), true);
        } else throw new InvalidArgumentException('Unbekannte Aktion.');
        unset($row['ownerId'], $row['reviewedBy']);
        echo json_encode(['ok' => true, 'country' => 'AT', 'status' => $row['status'], 'offer' => $row],
            JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    }
} catch (InvalidArgumentException $e) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
} catch (DomainException $e) {
    if (http_response_code() < 400) http_response_code(403);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    error_log('AT employment account service unavailable: ' . get_class($e));
    http_response_code(503);
    echo '{"ok":false,"error":"Das Inserat konnte nicht verarbeitet werden. Bitte versuchen Sie es erneut."}';
}
