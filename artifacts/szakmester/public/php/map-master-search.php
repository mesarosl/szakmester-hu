<?php
declare(strict_types=1);
require_once __DIR__.'/profile-read-guard.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Access-Control-Allow-Origin: *');
function nmf_run_master_search():void {
/* Read-only public master projection. No authentication, approval or owner data is modified. */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
// This endpoint exposes only approved public projections, never cookies or admin data.
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Accept');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}
$allowed = ['hu'];
$country = $_GET['country'] ?? '';
if (!is_string($country) || !in_array($country, $allowed, true) || ($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(400);
    echo json_encode(['error'=>'Invalid country or method']);
    exit;
}
if (count($allowed) > 1) {
    // Reuse the existing country's stronger consent, moderation and privacy guards.
    if (!is_file(__DIR__.'/country-public-listings.php')) {
        http_response_code(503);
        echo json_encode(['error'=>'Country publication service unavailable']);
        exit;
    }
    require_once __DIR__.'/country-public-listings.php';
    $_GET['type'] = 'masters';
    cpl_run_country_public_listings(strtoupper($country));
    exit;
}
$file = __DIR__.'/../admin-data/approved-masters.json';
$rows = [];
if (is_file($file)) {
    $decoded = ProfileReadGuard::json($file,16*1024*1024);
    if (!is_array($decoded) || !array_is_list($decoded)) {
        http_response_code(503);
        echo json_encode(['error'=>'Invalid approved master store']);
        exit;
    }
    $rows = $decoded;
}
function nmf_text($value, int $limit=160): string {
    return is_string($value) ? mb_substr(trim(strip_tags($value)), 0, $limit, 'UTF-8') : '';
}
function nmf_false($value): bool {
    return $value === false || $value === 0 || (is_string($value) && in_array(strtolower(trim($value)), ['false','0','no','inactive'], true));
}
function nmf_true($value): bool {
    return $value === true || $value === 1 || (is_string($value) && in_array(strtolower(trim($value)), ['true','1','yes'], true));
}
$items = [];
foreach ($rows as $row) {
    if (!is_array($row)) continue;
    $status = strtolower(nmf_text($row['status'] ?? $row['moderationStatus'] ?? 'approved'));
    if (!in_array($status, ['approved', 'active'], true) || nmf_true($row['rejected'] ?? false) ||
        nmf_false($row['approved'] ?? true) || nmf_false($row['isActive'] ?? true) ||
        nmf_false($row['active'] ?? true)) continue;
    $origin = strtolower(nmf_text($row['countryCode'] ?? $row['country'] ?? $country));
    if ($origin !== $country) continue;
    $title = nmf_text($row['title'] ?? $row['name'] ?? $row['fullName'] ?? '');
    $id = $row['id'] ?? null;
    if ($title === '' || (!is_int($id) && !is_string($id))) continue;
    $safe = ['id'=>(string)$id, 'title'=>$title, 'country'=>$country, 'approved'=>true];
    foreach (['approvedAt','publishedAt'] as $dateKey) {
        $value=$row[$dateKey]??null;
        if (is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}[T ]/',$value)
            && ($stamp=strtotime($value))!==false && $stamp>0) $safe[$dateKey]=gmdate('c',$stamp);
    }
    foreach (['category','categoryId','category_id','county','countyId','region','regionId','city','shortDescription','subcategory','subcategoryId','subcategory_id'] as $key) {
        $value = $row[$key] ?? null;
        if (is_int($value)) $safe[$key] = (string)$value;
        elseif (is_string($value)) $safe[$key] = nmf_text($value, $key === 'shortDescription' ? 500 : 160);
    }
    /* BEGIN_SUBCATEGORY_PUBLIC_PROJECTION */
    foreach (['subcategories','subcategoryIds'] as $key) {
        if (!isset($row[$key]) || !is_array($row[$key])) continue;
        $safe[$key] = [];
        foreach (array_slice($row[$key], 0, 60) as $value) {
            if (is_int($value) || is_string($value)) {
                $safe[$key][] = nmf_text((string)$value);
            } elseif (is_array($value)) {
                $child = [];
                foreach (['id','slug','name','parentSlug'] as $field) {
                    if (isset($value[$field]) && (is_int($value[$field]) || is_string($value[$field])))
                        $child[$field] = nmf_text((string)$value[$field]);
                }
                if ($child) $safe[$key][] = $child;
            }
        }
    }
    /* END_SUBCATEGORY_PUBLIC_PROJECTION */
    $items[] = $safe;
}
require_once __DIR__.'/public-member-registrations.php';
$items=array_merge(pmp_registered_masters(strtoupper($country)),$items);
require_once __DIR__.'/hu-master-trial-listings.php';
$items=array_merge($items,huMasterTrialRows(dirname(__DIR__)));
echo json_encode(['country'=>$country, 'type'=>'masters', 'items'=>$items, 'total'=>count($items), 'submissionsPaused'=>true], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

$slot=null;
ob_start();
try {
    $directory=__DIR__.'/../admin-data';
    if (($_SERVER['REQUEST_METHOD']??'GET')!=='OPTIONS' && is_dir($directory)) $slot=ProfileReadGuard::admit($directory);
    nmf_run_master_search();
} catch (Throwable $e) {
    ob_clean(); http_response_code(429); header('Retry-After: 2');
    $country=is_string($_GET['country']??null)?strtoupper($_GET['country']):'HU';
    echo json_encode(ProfileReadGuard::busy($country),JSON_UNESCAPED_UNICODE);
    error_log('Public master read temporarily unavailable.');
} finally {
    if (is_resource($slot)) { flock($slot,LOCK_UN); fclose($slot); }
    ob_end_flush();
}
