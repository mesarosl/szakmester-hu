<?php
declare(strict_types=1);
require_once __DIR__ . '/at-employment-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
header('X-Content-Type-Options: nosniff');
try {
    atEmploymentHost();
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
        http_response_code(405);
        header('Allow: GET');
        throw new DomainException('Dieser Dienst unterstützt nur Suchanfragen.');
    }
    $filters = atEmploymentFilters($_GET);
    $catalog = atEmploymentCatalog();
    $records = [];
    if ($filters['mode'] === 'seekers') {
        require_once __DIR__ . '/at-employment-public-workers.php';
        $records = atEmploymentPublicWorkers($catalog);
    } else {
        $rows = atEmploymentStore(static fn(&$state) => $state['offers']);
        foreach ($rows as $row) {
            if (is_array($row) && ($public = atEmploymentOfferPublic($row))) $records[] = $public;
        }
    }
    echo json_encode(atEmploymentSearch($records, $filters, $catalog),
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
} catch (InvalidArgumentException $e) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
} catch (DomainException $e) {
    if (http_response_code() < 400) http_response_code(403);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    if ($e->getMessage() === 'PROFILE_READ_BUSY') {
        http_response_code(429);
        header('Retry-After: 2');
        echo '{"ok":false,"error":"Die Suche ist gerade ausgelastet. Bitte versuchen Sie es in Kürze erneut."}';
        exit;
    }
    error_log('AT employment search unavailable: ' . get_class($e));
    http_response_code(503);
    echo '{"ok":false,"error":"Die Suche ist vorübergehend nicht erreichbar. Bitte versuchen Sie es erneut."}';
}
