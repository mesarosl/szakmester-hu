<?php
declare(strict_types=1);
require_once __DIR__ . '/LogoFactory.php';
function getAuthUser(): array { return ['role' => 'moderator']; }
function fabricAssert(bool $condition, string $message): void {
    if (!$condition) throw new RuntimeException($message);
}
fabricAssert(array_keys(LogoFactory::FABRICS) === ['WHITE','GREEN','BLUE','GREY','BLACK','YELLOW','ORANGE'], 'Exactly seven official colors');
foreach ([
    ['szakmester','szakmester.hu','../',60],
    ['fachmeister','fachmeister.eu','../../',5],
    ['mojmajstor','mojmajstor.eu','../../',5],
    ['masterbun','masterbun.ro','../',5],
    ['dobrymistrz','dobrymistrz.pl','../',5],
    ['werkbijons','werkbijons.eu','../',5],
    ['mastrolavoro','mastrolavoro.it','../',5],
] as [$dir,$host,$relative,$count]) {
    $_SERVER['HTTP_HOST'] = $host;
    $factory = new LogoFactory(__DIR__.'/../../artifacts/'.$dir.'/public/assets/logos', null, $host);
    $logoAssetBaseUrl = $relative.'assets/logos/';
    $logoPublicRelative = $relative;
    $logoAssets = $factory->assets($logoAssetBaseUrl);
    fabricAssert(count($logoAssets) === $count, 'Native catalog size: '.$host);
    fabricAssert(count(array_filter($logoAssets, fn($row) => $row['exists'])) === $count, 'Every asset verified: '.$host);
    ob_start();
    require __DIR__.'/../../artifacts/'.$dir.'/public/admin/logo-media-panel.php';
    $html = ob_get_clean();
    fabricAssert(substr_count($html, 'data-fabric-color=') === 7, 'Exactly seven selectors: '.$host);
    foreach (LogoFactory::FABRICS as $key => $fabric) {
        preg_match('/<article[^>]+data-fabric-color="'.preg_quote($key,'/').'"[^>]*>(.*?)<\/article>/s', $html, $card);
        fabricAssert(!empty($card), 'Guide present: '.$host.'/'.$key);
        $asset = array_values(array_filter($logoAssets, fn($row) => $row['host'] === $host
            && $row['slogan'] && $row['variant'] === $fabric['variant']))[0] ?? null;
        fabricAssert($asset && str_contains($card[1], 'download="'.$asset['file'].'"'), 'Exact color download: '.$host.'/'.$key);
        $visibleCardText = html_entity_decode($card[1], ENT_QUOTES | ENT_HTML5, 'UTF-8');
        fabricAssert(str_contains($visibleCardText, $asset['sloganText']), 'Native handwritten slogan: '.$host.'/'.$key);
    }
}
$orange = array_values(array_filter(LogoFactory::catalog('szakmester.hu'), fn($row) => $row['variant'] === 'orange'))[0];
fabricAssert($orange['file'] === 'szakmester_on_orange_fabric.png', 'Requested exact filename');
fabricAssert($orange['colors'] === ['#000000','#FFFFFF'] && $orange['sloganText'] === 'Dolgozzunk együtt!', 'Requested logo artwork text');
echo "PASS: seven exact color selectors, correct native pack downloads in all seven templates, moderator access and exact orange artwork metadata.\n";
