<?php
declare(strict_types=1);

/** Only already-public projections enter this mapper. No account/private-field export. */
function huPublicMasterRows(array $masters, array $promotions): array {
    $result = [];
    foreach ([['master', $masters], ['platform', $promotions]] as [$kind, $rows]) {
        foreach ($rows as $row) {
            if (!is_array($row)) continue;
            if ($kind === 'platform' && (($row['country'] ?? '') !== 'hu' || ($row['publicStatus'] ?? '') !== 'published')) continue;
            $id = $row['id'] ?? null;
            if (!is_string($id) && !is_int($id)) continue;
            $id = $kind.':'.$id;
            $name = $kind === 'platform' ? ($row['brand'] ?? 'Szakmester.hu') : ($row['name'] ?? $row['title'] ?? '');
            if (!is_string($name) || trim($name) === '') continue;
            $text = static fn($value): string => is_string($value) ? trim(strip_tags($value)) : '';
            $safe = [
                'id' => $id, 'kind' => $kind, 'name' => $text($name),
                'title' => $text($row['title'] ?? ''),
                'imageType' => $kind === 'platform' || ($row['imageType'] ?? '') === 'logo' ? 'logo' : 'photo',
                'publicationCountry' => 'Magyarország',
                'domain' => $kind === 'platform' ? $text($row['domain'] ?? '') : '',
                'signupUrl' => $kind === 'platform' ? $text($row['signupUrl'] ?? '') : '',
                'category' => $text($row['categoryName'] ?? $row['category'] ?? ''),
                'categorySlug' => $text($row['categorySlug'] ?? $row['category'] ?? ''),
                'parentSlug' => $text($row['parentSlug'] ?? ''),
                'categoryId' => (string)($row['categoryId'] ?? $row['category_id'] ?? ''),
                'city' => $text($row['city'] ?? ''), 'county' => $text($row['county'] ?? ''),
                'zip' => $text($row['zip'] ?? $row['zipCode'] ?? $row['zip_code'] ?? ''),
                'description' => $text($row['body'] ?? $row['description'] ?? $row['shortDescription'] ?? ''),
                'imageUrl' => $text($row['imageUrl'] ?? $row['profileImage'] ?? $row['photo'] ?? ''),
                'phone' => $text($row['phone'] ?? ''), 'email' => $text($row['email'] ?? ''),
                'website' => $kind === 'platform' ? 'https://www.szakmester.hu/' : $text($row['website'] ?? ''),
                'approvedAt' => $text($row['approvedAt'] ?? $row['publishedAt'] ?? ''),
                'publicUrl' => 'https://www.szakmester.hu/?master='.rawurlencode($id),
                'aliases' => array_values(array_filter($row['aliases'] ?? [], 'is_string')),
                'subcategories' => $row['subcategories'] ?? $row['subcategoryIds'] ?? [],
            ];
            if ($safe['city'] === 'Budapest' && $safe['county'] === '') $safe['county'] = 'Budapest';
            $result[$id] = $safe;
        }
    }
    $result = array_values($result);
    usort($result, static fn($a, $b) => (strtotime($b['approvedAt']) ?: 0) <=> (strtotime($a['approvedAt']) ?: 0));
    return $result;
}

if (!defined('HU_PUBLIC_MASTERS_LIBRARY_ONLY')) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
        http_response_code(405); header('Allow: GET'); echo '{"ok":false,"error":"GET szükséges."}'; exit;
    }
    $host = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '', 2)[0]);
    if (!in_array($host, ['www.szakmester.hu', 'szakmester.hu'], true)) {
        http_response_code(404); echo '{"ok":false,"error":"COUNTRY_SCOPE"}'; exit;
    }
    try {
        // Reuse the current publication/privacy guards, including account snapshots and writer locks.
        $_GET['country'] = 'hu';
        ob_start();
        require __DIR__.'/map-master-search.php';
        $projection = json_decode((string)ob_get_clean(), true, 64, JSON_THROW_ON_ERROR);
        if (http_response_code() >= 400 || !is_array($projection['items'] ?? null)) {
            throw new RuntimeException('APPROVED_PROJECTION_UNAVAILABLE');
        }
        require_once __DIR__.'/platform-category-ads-core.php';
        $state = platformAdState(dirname(__DIR__), 'hu');
        $records = huPublicMasterRows($projection['items'], $state['records']);
        header('Cache-Control: no-store');
        $postcodesFile=dirname(__DIR__).'/data/hu-public-postcodes.json';
        $postcodes=is_file($postcodesFile) ? json_decode((string)file_get_contents($postcodesFile),true,16,JSON_THROW_ON_ERROR) : [];
        echo json_encode(['ok'=>true, 'country'=>'hu', 'records'=>$records, 'postcodes'=>$postcodes, 'total'=>count($records)],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    } catch (Throwable $error) {
        if (ob_get_level()) ob_clean();
        http_response_code(503);
        echo '{"ok":false,"error":"A nyilvános hirdetések most nem tölthetők be. Kérjük, próbálja újra."}';
        error_log('HU public master projection unavailable; no personal data logged.');
    }
}
