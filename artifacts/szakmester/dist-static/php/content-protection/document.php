<?php
declare(strict_types=1);
// Only serves the same public HTML file selected by the reviewed Apache rules.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
$publicRoot = realpath(dirname(__DIR__, 2));
$rawUri = parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
$uri = is_string($rawUri) ? rawurldecode($rawUri) : '';
if ($publicRoot === false || $uri === '' || str_contains($uri, "\0")
    || str_contains($uri, '\\') || preg_match('~(?:^|/)\.{1,2}(?:/|$)~', $uri)) {
    http_response_code(404);
    exit;
}
$candidate = $publicRoot . '/' . ltrim($uri, '/');
$isDirectory = is_dir($candidate);
if ($isDirectory) $candidate = rtrim($candidate, '/') . '/index.html';
$target = realpath($candidate);
if ($target === false || !str_starts_with($target, $publicRoot . '/')
    || !is_file($target) || strtolower(pathinfo($target, PATHINFO_EXTENSION)) !== 'html') {
    http_response_code(404);
    exit;
}
$relative = substr($target, strlen($publicRoot) + 1);
if (preg_match('~(?:^|/)(?:\.[^/]*|admin[^/]*|moderator[^/]*|php|api|data[^/]*)(?:/|$)~i', $relative)) {
    http_response_code(403);
    exit;
}
// Do not bypass access restrictions on a protected descendant directory or symlink target.
for ($parent = dirname($target); $parent !== $publicRoot; $parent = dirname($parent)) {
    $access = $parent . '/.htaccess';
    if (is_file($access) && preg_match('~AuthType|Require\s+(?:all\s+denied|valid-user|user)|Deny\s+from|RewriteRule[^\r\n]+\[[^\]]*\bF\b~i',
        (string)file_get_contents($access))) {
        http_response_code(403);
        exit;
    }
}
require_once __DIR__ . '/guard.php';
\Szakmester\Security\guardPublicDocument();
if ($isDirectory && !str_ends_with($uri, '/')) {
    $query = parse_url((string)$_SERVER['REQUEST_URI'], PHP_URL_QUERY);
    $location = '/' . ltrim((string)$rawUri, '/') . '/';
    if (is_string($query) && $query !== '') $location .= '?' . str_replace(["\r", "\n"], '', $query);
    header('Location: ' . $location, true, 301);
    exit;
}
$html = file_get_contents($target);
if ($html === false) { http_response_code(503); exit; }
header('Content-Type: text/html; charset=UTF-8');
echo \Szakmester\Security\protectHtml($html);
