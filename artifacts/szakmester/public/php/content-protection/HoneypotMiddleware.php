<?php
declare(strict_types=1);
namespace Szakmester\Security;

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/RateLimiter.php';

/** Explicit public-document hook, NOT a replacement router or authorization layer. */
final class HoneypotMiddleware
{
    public function __construct(
        private readonly RateLimiter $limiter,
        private readonly bool $enabled = false,
        private readonly bool $frontendEnabled = false
    ) {}

    public static function isPublicDocument(array $server): bool
    {
        if (($server['REQUEST_METHOD'] ?? '') !== 'GET') return false;
        $path = parse_url((string)($server['REQUEST_URI'] ?? '/'), PHP_URL_PATH);
        if (!is_string($path)) return false;
        $path = strtolower(rawurldecode($path));
        $path = preg_replace('~/+~', '/', str_replace('\\', '/', $path));
        // These paths never receive fake HTML, irrespective of claimed browser headers.
        if (preg_match('~/(?:admin[^/]*|moderator[^/]*|php|api|auth|login|logout|belepes|belépés|regisztracio|regisztráció|register|registration|account|fiok|fiók|preview|anmelden|registrieren|registrierung|konto|inloggen|registratie|autentificare|inregistrare|înregistrare|cont|logowanie|rejestracja|prijava|registracija|nalog|racun|račun|најава|регистрација)(?:[/._-]|$)~u', $path)) {
            return false;
        }
        $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        if ($extension !== '' && !in_array($extension, ['html', 'htm', 'php'], true)) return false;
        return true;
    }

    /** true means response was handled; caller MUST stop before rendering real data. */
    public function handle(array $server): bool
    {
        if (!$this->enabled || !self::isPublicDocument($server)) return false;
        try {
            // Never trust X-Forwarded-For / client-supplied headers without verified proxy configuration.
            $result = $this->limiter->check((string)($server['REMOTE_ADDR'] ?? ''));
        } catch (\Throwable $error) {
            error_log('Content protection: rate store unavailable (' . get_class($error) . ')');
            $this->headers(503, 5);
            echo '<!doctype html><html lang="hu"><meta charset="utf-8"><title>503</title><p>Átmenetileg nem elérhető. Próbálja újra később.</p></html>';
            return true;
        }
        if (!$result['suspected']) return false;
        $this->headers(429, $result['retryAfter']);
        // Local variable, not a request parameter: direct fake_response.php calls cannot render it.
        $contentProtectionDecoyAllowed = true;
        require __DIR__ . '/fake_response.php';
        return true;
    }

    private function headers(int $status, int $retry): void
    {
        http_response_code($status);
        header('Content-Type: text/html; charset=UTF-8');
        header('Retry-After: ' . $retry);
        header('Cache-Control: private, no-store, max-age=0');
        header('Expires: 0');
        header('X-Robots-Tag: noindex, nofollow, nosnippet');
        header('X-Content-Type-Options: nosniff');
        header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
    }

    /** Base must include the artifact prefix in preview, or the site root on Loopia. */
    public function frontendTags(string $assetBase): string
    {
        if (!$this->frontendEnabled) return '';
        if (!preg_match('~^/[a-zA-Z0-9/_-]*/$~D', $assetBase)) {
            throw new \InvalidArgumentException('INVALID_PROTECTION_ASSET_BASE');
        }
        return '<link rel="stylesheet" href="' . $assetBase . 'content-protection.css?v='
            . substr(hash_file('sha256', __DIR__ . '/content-protection.css'), 0, 12) . '">'
            . '<script defer data-content-protection="true" data-enabled="true" src="' . $assetBase . 'content-protection.js?v='
            . substr(hash_file('sha256', __DIR__ . '/content-protection.js'), 0, 12) . '"></script>';
    }
}
