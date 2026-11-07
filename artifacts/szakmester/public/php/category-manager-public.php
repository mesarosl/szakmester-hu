<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once dirname(__DIR__) . '/admin/category-manager/CategoryUpdateController.php';
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');
$host = (string)($_SERVER['HTTP_HOST'] ?? '');
$scope = is_string($_GET['country'] ?? null) ? $_GET['country'] : '';
$requestPath = (string)parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH);
if (preg_match('~^/(de|at|hr|si|ba|me|mk|rs)/~', $requestPath, $countryMatch)) $scope=$countryMatch[1];
try {
    $controller = new CategoryUpdateController(dirname(__DIR__), $host, $scope);
    $catalogue = (string)($_GET['catalogue'] ?? 'master');
    $locale = (string)($_GET['locale'] ?? $controller->locales[0]);
    $snapshot = $controller->snapshot($catalogue, $locale);
    $selectionOnly = $catalogue === 'worker' && $controller->host === 'szakmester.hu';
    if ($selectionOnly) {
        header('X-Robots-Tag: noindex, follow');
        if (($_GET['feed'] ?? '') !== '1') {
            // Occupations remain usable in public search, not as public category pages.
            header('Location: /#/allasborze-allashirdetesek-allas-kereses', true, 302);
            exit;
        }
    }
    if (($_GET['feed'] ?? '') === '1') {
        header('Content-Type: application/json; charset=utf-8');
        $public = array_values(array_filter($snapshot['nodes'], static fn($n) => $n['isActive']));
        foreach ($public as &$record) if (!$record['managed']) {
            foreach (['metaTitle','metaDescription','shortDescription','longDescription','servicesOffered','avgPrice'] as $field) $record[$field]='';
        }
        unset($record);
        if ($selectionOnly) {
            $fields = array_flip(['id','kind','slug','parentSlug','name','group','isActive','sortOrder']);
            $public = array_map(static fn($row) => array_intersect_key($row, $fields), $public);
        }
        echo json_encode(['ok'=>true,'locale'=>$locale,'nodes'=>$public], JSON_UNESCAPED_UNICODE); exit;
    }
    $path = rtrim((string)parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH), '/');
    $node = null;
    foreach ($snapshot['nodes'] as $candidate) if ($controller->url($catalogue, $candidate) === $path) { $node=$candidate; break; }
    if ($node === null) {
        $admin = $scope !== '' && is_dir(dirname(__DIR__).'/admin-data-'.$scope) ? 'admin-data-'.$scope : 'admin-data';
        $aliases = json_decode((string)@file_get_contents(dirname(__DIR__).'/'.$admin.'/category-manager-aliases.json'), true) ?: [];
        $slug = basename($path); $parent = basename(dirname($path));
        $visited = [];
        while (!isset($visited[$parent.'/'.$slug])) {
            $visited[$parent.'/'.$slug] = true; $next = null;
            foreach (array_reverse($aliases) as $alias) {
                if (($alias['catalogue'] ?? '') === $catalogue && ($alias['oldSlug'] ?? '') === $slug
                    && (($alias['oldParent'] ?? '') === '' || $alias['oldParent'] === $parent)) { $next=$alias; break; }
            }
            if (!$next) break;
            $slug = $next['newSlug']; $parent = $next['newParent'];
            foreach ($snapshot['nodes'] as $candidate) if ($candidate['slug'] === $slug && $candidate['parentSlug'] === $parent) { $node=$candidate; break; }
            if ($node) break;
        }
        if ($node && $node['isActive']) { header('Location: '.$controller->url($catalogue,$node), true, 301); exit; }
    }
    if (!$node || !$node['isActive']) {
        http_response_code($node ? 410 : 404);
        header('X-Robots-Tag: noindex');
        echo $node ? 'Ez a kategória már nem aktív.' : 'A kategória nem található.'; exit;
    }
    // Untouched existing category pages still use the original site and its full functionality.
    if (!$node['managed']) { require dirname(__DIR__) . '/index.php'; exit; }
    $title = $node['metaTitle'] ?: $node['name'];
    $description = $node['metaDescription'] ?: $node['shortDescription'];
    $canonical = 'https://www.' . $controller->host . $controller->url($catalogue, $node);
    $e = static fn($s) => htmlspecialchars((string)$s, ENT_QUOTES|ENT_SUBSTITUTE, 'UTF-8');
    $groups = ['haz'=>'Ház','auto'=>'Autó','egyeb'=>'Egyéb'];
    $lang = ['at'=>'de','rs-lat'=>'sr-Latn','rs-cyr'=>'sr-Cyrl','ba'=>'bs','si'=>'sl'][$locale] ?? $locale;
    header('Content-Type: text/html; charset=utf-8');
?>
<!doctype html><html lang="<?= $e($lang) ?>"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= $e($title) ?></title><meta name="description" content="<?= $e($description) ?>"><link rel="canonical" href="<?= $e($canonical) ?>">
<meta property="og:title" content="<?= $e($title) ?>"><meta property="og:description" content="<?= $e($description) ?>">
<meta property="og:url" content="<?= $e($canonical) ?>"><meta property="og:type" content="article">
<style>body{font:17px/1.7 system-ui;background:#f8fafc;color:#17243b;margin:0}header,main{max-width:980px;margin:auto;padding:24px}header{border-bottom:2px solid #f97316}a{color:#234d87}h1{line-height:1.2}article{white-space:pre-wrap;overflow-wrap:anywhere}nav{display:flex;flex-wrap:wrap;gap:20px}.cta{display:inline-block;background:#f97316;color:#fff;padding:10px 20px;text-decoration:none;margin-top:25px}</style>
<script defer data-master-new-advertisers src="/js/master-new-advertisers.js?v=master-stats-20261021"></script>
</head><body><header><a href="/"><?= $e($controller->host) ?></a><nav><a href="/">← <?= $e($controller->host) ?></a><a href="/#/">≡</a></nav></header>
<main><h1><?= $e($node['name']) ?></h1><p><?= $e($node['shortDescription']) ?></p><article><?= $e($node['longDescription']) ?></article>
<?php if ($node['servicesOffered'] !== ''): ?><article><?= $e($node['servicesOffered']) ?></article><?php endif; ?>
<?php if ($node['avgPrice'] !== ''): ?><p><?= $e($node['avgPrice']) ?></p><?php endif; ?>
<?php foreach ($snapshot['nodes'] as $child): if ($child['parentSlug'] !== $node['slug'] || !$child['isActive']) continue; ?>
<p><a href="<?= $e($controller->url($catalogue,$child)) ?>"><?= $e($child['name']) ?></a></p>
<?php endforeach; ?>
<a class="cta" href="/"><?= $e($controller->host) ?> →</a></main></body></html>
<?php
} catch (Throwable $error) {
    http_response_code(503); header('X-Robots-Tag: noindex'); echo 'A kategóriaadatok jelenleg nem érhetők el.';
}
