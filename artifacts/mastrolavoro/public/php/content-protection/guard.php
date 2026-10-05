<?php
declare(strict_types=1);
namespace Szakmester\Security;
if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    http_response_code(404);
    exit;
}

function guardPublicDocument(): HoneypotMiddleware
{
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
    $middleware = guardPublicDocument();
    if (str_contains($html, 'data-content-protection="true"')) return $html;
    return str_replace('</head>', $middleware->frontendTags('/php/content-protection/') . '</head>', $html);
}
