<?php
declare(strict_types=1);
namespace Szakmester\Security;

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    http_response_code(404);
    exit;
}

function guardPublicDocument(): HoneypotMiddleware
{
    static $internationalSeoBuffer = false;
    if (!$internationalSeoBuffer) {
        require_once dirname(__DIR__) . '/international-seo/render.php';
        ob_start(static fn(string $html): string => \Szakmester\InternationalSeo\render($html));
        $internationalSeoBuffer = true;
    }
    static $middleware = null;
    if ($middleware !== null) return $middleware;
    $middleware = require __DIR__ . '/bootstrap.php';
    if ($middleware->handle($_SERVER)) exit;
    if (HoneypotMiddleware::isPublicDocument($_SERVER)) {
        // Document caching must not allow shared caches to bypass the IP check.
        header('Cache-Control: private, no-store, max-age=0');
    }
    return $middleware;
}

function protectHtml(string $html): string
{
    require_once dirname(__DIR__) . '/international-seo/render.php';
    $html = \Szakmester\InternationalSeo\render($html);
    $middleware = guardPublicDocument();
    if (str_contains($html, 'data-content-protection="true"')) return $html;
    return str_replace('</head>', $middleware->frontendTags('/php/content-protection/') . '</head>', $html);
}
