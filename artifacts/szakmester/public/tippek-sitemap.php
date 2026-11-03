<?php
declare(strict_types=1);
header_remove('X-Powered-By');
header('Content-Type: application/xml; charset=UTF-8');
header('Cache-Control: no-store');
require_once __DIR__.'/php/hu-tips-public.php';
try {
    $items = huTipsPublished();
    $xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    $xml .= '<url><loc>https://www.szakmester.hu/tippek-trukkok</loc></url>';
    foreach ($items as $a) {
        $xml .= '<url><loc>'.huTipsEscape($a['url']).'</loc>';
        $stamp = strtotime($a['updatedAt'] ?? '');
        if ($stamp) $xml .= '<lastmod>'.gmdate('c', $stamp).'</lastmod>';
        $xml .= '</url>';
    }
    echo $xml.'</urlset>';
} catch (Throwable $e) {
    http_response_code(503);
    echo '<?xml version="1.0" encoding="UTF-8"?><error>A tippek oldaltérképe átmenetileg nem érhető el.</error>';
}
