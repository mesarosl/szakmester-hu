<?php
declare(strict_types=1);
namespace Szakmester\VerifiedPublicAudit;

/** Conservative public-document fixes; no account, catalogue or content writes. */
function applyHeaders(): void
{
    if (headers_sent()) return;
    $host = strtolower(explode(':', (string)($_SERVER['HTTP_HOST'] ?? ''))[0]);
    if (!in_array($host, ['szakmester.hu', 'www.szakmester.hu'], true)) return;
    header('Strict-Transport-Security: max-age=604800');
    // A narrow baseline, not an untested script/style/iframe allowlist.
    $existing = array_filter(headers_list(), static fn(string $h): bool => stripos($h, 'Content-Security-Policy:') === 0);
    if (!$existing) header("Content-Security-Policy: base-uri 'self'");
}

function notFoundDocument(): string
{
    $escape = static fn(string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $path = parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/';
    $canonical = 'https://www.szakmester.hu'.$path;
    $routes = [
        ['Főoldal', '/'],
        ['Szakmester kereső', '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester'],
        ['Munkabörze', '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok'],
        ['Állásbörze', '/allasborze-allashirdetesek-allas-kereses'],
        ['Tippek és trükkök', '/tippek-trukkok'],
        ['Rólunk', '/rolunk'], ['Kapcsolat', '/kontakt'],
        ['Szakember hirdetések', '/szakember-hirdetesek'],
        ['Online piac és bérlés', '/webshop'], ['SOS 0–24', '/sos-mentoszolgalat.php'],
    ];
    $navigation = '';
    foreach ($routes as [$label, $href]) $navigation .= '<a href="'.$escape($href).'">'.$escape($label).'</a>';
    return '<!doctype html><html lang="hu"><head><meta charset="utf-8">'
        .'<meta name="viewport" content="width=device-width, initial-scale=1">'
        .'<title>Az oldal nem található | szakmester.hu — Magyarország</title>'
        .'<meta name="robots" content="noindex, follow"><meta name="description" content="A keresett oldal nem található. Válasszon a Szakmester.hu működő oldalai közül.">'
        .'<link rel="canonical" href="'.$escape($canonical).'"><link rel="icon" type="image/svg+xml" href="/favicon.svg">'
        .'<style>body{margin:0;min-height:100vh;display:flex;flex-direction:column;background:#f8fafc;color:#0f1f4a;font:16px/1.6 system-ui,sans-serif}header,footer{padding:20px clamp(16px,4vw,56px);background:#0f1f4a;color:white}header>a{font-size:24px;font-weight:900;text-decoration:none;color:white}header em{color:#f97316;font-style:normal}nav{display:flex;flex-wrap:wrap;gap:12px 20px;margin-top:16px}nav a,footer a{color:inherit}main{flex:1;width:min(900px,calc(100% - 40px));margin:56px auto}h1{font-size:clamp(28px,6vw,44px);line-height:1.2}.code{color:#f97316;font-weight:900;letter-spacing:.15em}.actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}.actions a{padding:12px 18px;border:1px solid #0f1f4a;color:#0f1f4a;font-weight:700}.actions a:first-child{background:#f97316;border-color:#f97316}a:focus-visible{outline:3px solid #f97316;outline-offset:4px}</style>'
        .'</head><body data-hu-verified-not-found><header><a href="/" aria-label="Szakmester.hu főoldal">SZAK<em>MESTER</em><sup>®</sup>.HU</a>'
        .'<nav aria-label="Főmenü">'.$navigation.'</nav></header><main><p class="code">404</p>'
        .'<h1>Az oldal nem található</h1><p>A megadott címhez nem tartozik elérhető oldal. Ellenőrizze a címet, vagy válasszon a működő menüpontok közül.</p>'
        .'<div class="actions"><a href="/">Vissza a főoldalra</a><a href="/kontakt">Kapcsolat</a></div></main>'
        .'<footer><nav aria-label="Jogi tájékoztatók"><a href="/aszf">ÁSZF</a><a href="/adatvedelem">Adatvédelem</a>'
        .'<a href="/impresszum">Impresszum</a><a href="/cookie-kezeles">Sütikezelés</a></nav></footer></body></html>';
}

function augmentHead(string $html): string
{
    if (!preg_match('~hreflang\s*=\s*["\']x-default["\']~i', $html)) {
        $html = str_ireplace('</head>', '<link rel="alternate" hreflang="x-default" href="https://www.szakmester.hu/"></head>', $html);
    }
    // Declare the existing loader before the shell so it cannot start a cached duplicate.
    if (!str_contains($html, 'data-hu-audit-fixes')) {
        $version = substr(hash_file('sha256', dirname(__DIR__).'/js/hu-audit-fixes.js'), 0, 16);
        $html = str_ireplace('</head>', '<script defer data-hu-audit-fixes src="/js/hu-audit-fixes.js?v='.$version.'"></script></head>', $html);
    }
    return $html;
}
