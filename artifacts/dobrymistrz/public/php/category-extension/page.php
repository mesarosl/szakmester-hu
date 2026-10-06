<?php
declare(strict_types=1);
require_once __DIR__ . '/route.php';
$host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
$host = preg_replace('/:\d+$/', '', $host);
$domains = ['www.werkbijons.eu','werkbijons.eu','www.dobrymistrz.pl','dobrymistrz.pl',
    'www.masterbun.ro','masterbun.ro','www.mastrolavoro.it','mastrolavoro.it'];
if (!in_array($host, $domains, true)) { http_response_code(400); exit; }
$path = rtrim((string)(parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH) ?? ''), '/');
$route = category_extension_routes()[$path] ?? null;
if (!is_array($route)) { http_response_code(404); exit; }
$page = $route['variants'][$route['defaultLocale']] ?? null;
if (!is_array($page)) { http_response_code(503); exit; }
$canonical = 'https://www.' . preg_replace('/^www\./','',$host) . $path;
if ($host !== parse_url($canonical, PHP_URL_HOST)) { header('Location: ' . $canonical, true, 301); exit; }
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
$e = static fn($s) => htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?>
<!doctype html><html lang="<?= $e($page['lang']) ?>"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= $e($page['title']) ?></title><meta name="description" content="<?= $e($page['description']) ?>">
<link rel="canonical" href="<?= $e($canonical) ?>">
<style>body{font:17px/1.7 system-ui;margin:0;background:#f8fafc;color:#17243b}header,main{max-width:850px;margin:auto;padding:24px}a{color:#164ec2}h1{line-height:1.2}article{white-space:pre-line}</style>
</head><body><header><a href="/"><?= $e(preg_replace('/^www\./','',$host)) ?></a> / <?= $e($page['groupLabel']) ?></header>
<main><h1><?= $e($page['name']) ?></h1><p><?= $e($page['shortDescription']) ?></p><article><?= $e($page['longDescription']) ?></article></main></body></html>
