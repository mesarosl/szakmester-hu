<?php
// ══════════════════════════════════════════════════════════════════════════════
//  FACHMEISTER.EU — Teljes Admin Panel v4.0
//  Moderátorok • Hirdetés jóváhagyás • Tippek & Trükkök • Bannerek • Beállítások
// ══════════════════════════════════════════════════════════════════════════════

// ── Konfiguráció ──────────────────────────────────────────────────────────────
define('DE_ADMIN_PASSWORD', 'fachmeister-de2024');
define('AT_ADMIN_PASSWORD', 'fachmeister-at2024');
define('ADMIN_SALT',        'fach_v4_2024');
define('SITE_URL',          'https://www.fachmeister.eu');

// ── Ország meghatározása: kizárólag a megadott URL belépési pontja ──────────────
if (!defined('PINNED_ADMIN_COUNTRY')) {
    header('Location: /admin/de/' . (($_GET['tab'] ?? '') === 'brand-logos' ? '?tab=brand-logos' : ''), true, 302);
    exit;
}
define('COUNTRY', PINNED_ADMIN_COUNTRY);
define('COUNTRY_LABEL', COUNTRY === 'at' ? '🇦🇹 Österreich' : '🇩🇪 Deutschland');
define('AUTH_COOKIE', 'fach_adm4_' . COUNTRY);
define('ADMIN_URL', SITE_URL . '/admin/' . COUNTRY . '/');

// A régi, közös cookie-kat érvénytelenítjük; azok többé nem adnak hozzáférést.
$secureCookie = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? '; Secure' : '';
header('Set-Cookie: fach_adm4=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; Path=/; HttpOnly; SameSite=Lax' . $secureCookie, false);
header('Set-Cookie: fach_country=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; Path=/; HttpOnly; SameSite=Lax' . $secureCookie, false);

// ── Elérési utak (ország-specifikus) ──────────────────────────────────────────
define('DATA_DIR',    __DIR__ . '/../data-' . COUNTRY . '/');
define('ADM_DIR',     __DIR__ . '/../admin-data-' . COUNTRY . '/');

define('MASTERS_FILE',    DATA_DIR . 'masters.json');
define('WORKERS_FILE',    DATA_DIR . 'jobs.json');
define('JOBS_FILE',       DATA_DIR . 'jobs-munkaborze.json');
define('ARTICLES_FILE',   ADM_DIR  . 'articles.json');
define('BANNERS_FILE',    ADM_DIR  . 'banners.json');
define('MODS_FILE',       ADM_DIR  . 'moderators.json');
define('SETTINGS_FILE',   ADM_DIR  . 'settings.json');
define('SITECONFIG_FILE', ADM_DIR  . 'site-config.json');
define('INFO_STRIP_FILE', DATA_DIR . 'info-strip.json');
define('PENDING_MESTER_FILE',    ADM_DIR . 'pending-mester.json');
define('PENDING_MUNKAS_FILE',    ADM_DIR . 'pending-munkas.json');
define('PENDING_JOBS_FILE',      ADM_DIR . 'pending-jobs.json');
define('SUBCATEGORIES_FILE',     ADM_DIR . 'subcategories.json');
define('PENDING_MEGRENDELO_FILE', ADM_DIR . 'pending-megrendelo.json');
define('EXTRA_CATEGORIES_FILE',  ADM_DIR . 'extra-categories.json');
define('CATEGORY_PAGES_FILE',    DATA_DIR . 'category-pages.json');
define('CATEGORIES_DATA_FILE',   DATA_DIR . 'categories.json');

// ── Adatmappák létrehozása + alapfájlok ───────────────────────────────────────
if (!is_dir(DATA_DIR) && !@mkdir(DATA_DIR, 0755, true) && !is_dir(DATA_DIR)) {
    http_response_code(503);
    exit('Country data directory is unavailable.');
}
if (!is_dir(ADM_DIR) && !@mkdir(ADM_DIR, 0750, true) && !is_dir(ADM_DIR)) {
    http_response_code(503);
    exit('Protected admin data directory is unavailable.');
}

require_once __DIR__ . '/../php/country-job-publication.php';

$htFile = ADM_DIR . '.htaccess';
$htContents = is_file($htFile) ? @file_get_contents($htFile) : '';
if (!is_string($htContents)) {
    http_response_code(503);
    exit('Protected admin data access rules cannot be checked.');
}
if (!cpl_has_unscoped_deny_rule($htContents)) {
    if (file_exists($htFile)) {
        http_response_code(503);
        exit('Existing protected admin data access rules require reviewed provisioning.');
    }
    $protectedContents = "RewriteEngine On\nRewriteRule ^ - [F,L]\n";
    $protectedBytes = @file_put_contents($htFile, $protectedContents, LOCK_EX);
    if ($protectedBytes !== strlen($protectedContents)) {
        http_response_code(503);
        exit('Protected admin data access rules could not be written.');
    }
}
$htVerify = @file_get_contents($htFile);
if (!is_string($htVerify) || !cpl_has_unscoped_deny_rule($htVerify)) {
    http_response_code(503);
    exit('Protected admin data directory is not secured.');
}

$infoStripDefaults = [
    'enabled' => true,
    'label' => 'INFO',
    'intervalMs' => 5000,
    'messages' => COUNTRY === 'at'
        ? [
            ['id'=>'at-1', 'text'=>'🇦🇹 Finden Sie geprüfte Handwerker in ganz Österreich – schnell und zuverlässig.', 'active'=>true],
            ['id'=>'at-2', 'text'=>'📋 Stellen Sie Ihren Auftrag kostenlos ein und erhalten Sie passende Angebote.', 'active'=>true],
            ['id'=>'at-3', 'text'=>'🎁 Die ersten 600 Inserate erhalten 6 Monate kostenlose Sichtbarkeit.', 'active'=>true],
        ]
        : [
            ['id'=>'de-1', 'text'=>'🇩🇪 Finden Sie geprüfte Handwerker in ganz Deutschland – schnell und zuverlässig.', 'active'=>true],
            ['id'=>'de-2', 'text'=>'📋 Stellen Sie Ihren Auftrag kostenlos ein und erhalten Sie passende Angebote.', 'active'=>true],
            ['id'=>'de-3', 'text'=>'🎁 Die ersten 600 Inserate erhalten 6 Monate kostenlose Sichtbarkeit.', 'active'=>true],
        ],
];

$defaults = [
    ARTICLES_FILE          => [],
    BANNERS_FILE           => [],
    MODS_FILE              => [],
    PENDING_MESTER_FILE    => [],
    PENDING_MUNKAS_FILE    => [],
    PENDING_JOBS_FILE      => [],
    SUBCATEGORIES_FILE     => [],
    PENDING_MEGRENDELO_FILE => [],
    INFO_STRIP_FILE        => $infoStripDefaults,
    SITECONFIG_FILE => [
        'phone'           => '+36 30 654 7123',
        'phone_href'      => 'tel:+36306547123',
        'email'           => 'mesarosl@gmail.com',
        'insurance_email' => 'mesarosl@gmail.com',
        'address'         => '1111 Budapest, Fachmeister utca 1.',
        'sliders' => [
            ['image'=>'hero-1.png','title'=>'Magyarország szakember keresője','subtitle'=>'Villanyszerelőtől a kőművestig – minden szakma egy helyen!','badge'=>'74+ szakma kategória','cta'=>'Szakembert keresek','ctaLink'=>'/fachmeisterek','ctaSecondary'=>'Hirdetést feladok','ctaSecondaryLink'=>'/hirdetes-feladasa'],
            ['image'=>'hero-2.png','title'=>'Adj fel munkát – kapj ajánlatokat!','subtitle'=>'A Munkabörze segítségével a szakemberek megtalálják az Ön projektjét.','badge'=>'Ingyenes regisztráció','cta'=>'Munkát adok fel','ctaLink'=>'/munkaborze','ctaSecondary'=>'Megnézem a hirdetéseket','ctaSecondaryLink'=>'/munkaborze'],
            ['image'=>'hero-3.png','title'=>'Legyen Ön is látható fachmeisterként!','subtitle'=>'Regisztráljon mesternek és érje el a potenciális megbízókat.','badge'=>'Prémium megjelenés','cta'=>'Regisztrálok mesternek','ctaLink'=>'/hirdetes-feladasa','ctaSecondary'=>'Tudj meg többet','ctaSecondaryLink'=>'/kontakt'],
        ],
    ],
    SETTINGS_FILE => [
        'site_name' => 'FACHMEISTER.EU',
        'tagline'       => 'Magyarország szakember keresője',
        'contact_email' => 'mesarosl@gmail.com',
        'contact_phone' => '',
        'facebook'      => '',
        'instagram'     => '',
        'tiktok'        => '',
        'youtube'       => '',
        'footer_note'   => '',
    ],
];
foreach ($defaults as $f => $d) {
    if (!file_exists($f)) file_put_contents($f, json_encode($d, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// ═══════════════════════════════════════════════════════════════════════════════
// AUTH RENDSZER
// ═══════════════════════════════════════════════════════════════════════════════
function adminToken(string $c = ''): string {
    $c = $c ?: COUNTRY;
    $pw = $c === 'at' ? AT_ADMIN_PASSWORD : DE_ADMIN_PASSWORD;
    return hash('sha256', $pw . ':admin:' . ADMIN_SALT . ':' . $c);
}
function modToken(string $pw, string $uname, string $country = COUNTRY): string {
    return hash('sha256', $pw . ':mod:' . $uname . ':' . ADMIN_SALT . ':' . $country);
}

/* ADR_NEXUS_GUARD_V1: owner revocation also invalidates existing cookies. */
function getAuthUser(): ?array {
    $user = adr_legacy_getAuthUser();
    if ($user === null) return null;
    $root = dirname(__DIR__);
    if (!is_file($root . '/admin-data/adriagroup-bridge/config.php')) return $user;
    $guard = $root . '/services/adriagroup/module/native-guard.php';
    if (!is_file($guard)) return null;
    require_once $guard;
    return adr_nexus_filter_auth($user);
}
function adr_legacy_getAuthUser(): ?array {
    if (!isset($_COOKIE[AUTH_COOKIE])) return null;
    $tok = $_COOKIE[AUTH_COOKIE];
    if ($tok === adminToken(COUNTRY)) {
        return ['role' => 'admin', 'name' => COUNTRY === 'at' ? 'Főadmin 🇦🇹' : 'Főadmin 🇩🇪', 'perms' => ['all'], 'country' => COUNTRY];
    }
    $mods = readJson(MODS_FILE);
    foreach ($mods as $m) {
        if (!empty($m['active']) && ($m['token_country'] ?? null) === COUNTRY && isset($m['token']) && hash_equals((string)$m['token'], $tok)) {
            return ['role' => 'moderator', 'name' => $m['name'], 'uname' => $m['username'], 'perms' => $m['permissions'] ?? [], 'country' => COUNTRY];
        }
    }
    return null;
}

function isAdmin(): bool   { $u = getAuthUser(); return $u && $u['role'] === 'admin'; }
require_once dirname(rtrim(DATA_DIR, '/')) . '/admin/category-manager/reference.php';
if (($_GET['tab'] ?? '') === 'category-manager' && isset($_GET['cm_api']) && !isAdmin()) {
    http_response_code(403); header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store'); echo json_encode(['ok'=>false,'error'=>'Csak a főadmin kezelheti a kategóriákat.']); exit;
}

function loggedIn(): bool  { return getAuthUser() !== null; }
function canDo(string $p): bool {
    // LOGO_FACTORY_ADMIN_V1: both existing authenticated management roles.
    if ($p === 'brand-logos') { $logoRole = getAuthUser(); return $logoRole && in_array($logoRole['role'], ['admin','moderator'], true); }
    $u = getAuthUser();
    if ($p === 'field-sales' && ($u = getAuthUser()) && in_array($u['role'], ['admin','moderator'], true)) return true;
    if (!$u) return false;
    if ($u['role'] === 'admin') return true;
    return in_array($p, $u['perms'], true) || in_array('all', $u['perms'], true);
}

function setCookieHeader(string $value, int $maxAge = 2592000): void {
    $exp = gmdate('D, d-M-Y H:i:s T', time() + $maxAge);
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? '; Secure' : '';
    header("Set-Cookie: " . AUTH_COOKIE . "={$value}; Expires={$exp}; Max-Age={$maxAge}; Path=/admin/" . COUNTRY . "/; HttpOnly; SameSite=Lax" . $secure);
}

// ── Kilépés ───────────────────────────────────────────────────────────────────
if (isset($_POST['logout'])) {
    setCookieHeader('', -86400);
    header('Location: ' . ADMIN_URL);
    exit;
}

// ── Belépés ───────────────────────────────────────────────────────────────────
if (isset($_POST['login_pw'])) {
    $pw      = $_POST['login_pw'] ?? '';
    $uname   = trim($_POST['login_user'] ?? '');
    $role    = $_POST['login_role'] ?? 'admin';

    if ($role === 'admin') {
        $validPw = COUNTRY === 'at' ? AT_ADMIN_PASSWORD : DE_ADMIN_PASSWORD;
        if ($pw === $validPw) {
            setCookieHeader(adminToken(COUNTRY));
            header('Location: ' . ADMIN_URL);
            exit;
        }
    }

    if ($role === 'moderator' && $uname) {
        $mods = readJson(MODS_FILE);
        foreach ($mods as $index => $m) {
            if ($m['username'] === $uname && !empty($m['active']) && isset($m['pw_hash']) && password_verify($pw, $m['pw_hash'])) {
                $mods[$index]['token'] = modToken($pw, $uname, COUNTRY);
                $mods[$index]['token_country'] = COUNTRY;
                writeJson(MODS_FILE, $mods);
                setCookieHeader($mods[$index]['token']);
                header('Location: ' . ADMIN_URL);
                exit;
            }
        }
    }
    $loginError = 'Hibás felhasználónév vagy jelszó.';
}

// ── Login oldal ha nincs bejelentkezve ─────────────────────────────────────────
if (!loggedIn()) {
    showLogin(isset($loginError) ? $loginError : null);
    exit;
}

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/admin/' . COUNTRY . '/',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    if (!session_start()) {
        http_response_code(503);
        exit('Admin security session is unavailable.');
    }
}
if (!isset($_SESSION['fachmeister_csrf']) || !is_string($_SESSION['fachmeister_csrf'])) {
    session_regenerate_id(true);
    $_SESSION['fachmeister_csrf'] = bin2hex(random_bytes(32));
}
$adminCsrfToken = $_SESSION['fachmeister_csrf'];

// ═══════════════════════════════════════════════════════════════════════════════
// JSON HELPERS
// ═══════════════════════════════════════════════════════════════════════════════
function validAdminCsrf(): bool {
    global $adminCsrfToken;
    $submitted = $_POST['csrf_token'] ?? '';
    return is_string($submitted) && hash_equals($adminCsrfToken, $submitted);
}

function readJson(string $f): array {
    if (!file_exists($f)) return [];
    $d = json_decode(file_get_contents($f), true);
    return is_array($d) ? $d : [];
}
function writeJson(string $f, array $d): void {
    $json = json_encode($d, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    $dir = dirname($f);
    if (!is_string($json) || !is_dir($dir)) {
        throw new RuntimeException('JSON-Datei kann nicht sicher serialisiert werden.');
    }
    $temp = tempnam($dir, '.json-');
    if ($temp === false) {
        throw new RuntimeException('Temporäre JSON-Datei konnte nicht angelegt werden.');
    }
    $written = file_put_contents($temp, $json, LOCK_EX);
    if ($written !== strlen($json) || !rename($temp, $f)) {
        @unlink($temp);
        throw new RuntimeException('JSON-Datei konnte nicht atomar gespeichert werden.');
    }
    if ($f === PENDING_MUNKAS_FILE || $f === PENDING_JOBS_FILE || $f === SUBCATEGORIES_FILE) {
        @chmod($f, 0600);
    }
}
function writeModeratedJobs(array $jobs, ?array $pendingJobs = null): bool {
    try {
        country_job_write_publication_with_pending(COUNTRY, ADM_DIR, DATA_DIR, $jobs, $pendingJobs);
        unset($GLOBALS['country_job_request_snapshots'][rtrim(ADM_DIR, DIRECTORY_SEPARATOR)]);
        return true;
    } catch (RuntimeException $e) {
        if ($e->getCode() !== 409) throw $e;
        global $msg, $msgType, $action;
        $GLOBALS['jobWriteConflict'] = true;
        http_response_code(409);
        $msg = $e->getMessage();
        $msgType = 'warning';
        $action = '';
        return false;
    }
}
function readAdminProfiles(string $type): array {
    return cpl_read_admin_profiles(COUNTRY, ADM_DIR, DATA_DIR, $type);
}
function nextAdminProfileId(string $type): int {
    return cpl_next_public_profile_id(COUNTRY, ADM_DIR, DATA_DIR, $type);
}
function writeAdminProfiles(string $type, array $rows): array {
    try {
        return cpl_save_admin_profiles(COUNTRY, ADM_DIR, DATA_DIR, $type, $rows);
    } catch (RuntimeException $e) {
        if ($e->getCode() !== 409) throw $e;
        global $msg, $msgType, $action;
        $GLOBALS['profileWriteConflict'] = true;
        http_response_code(409);
        $msg = $e->getMessage();
        $msgType = 'warning';
        $action = '';
        try {
            return cpl_read_admin_profiles(COUNTRY, ADM_DIR, DATA_DIR, $type);
        } catch (Throwable $readError) {
            return $rows;
        }
    }
}
function findAdminProfileIndex(array $rows, string $submissionId, array $candidate): ?int {
    foreach ($rows as $index => $row) {
        if (($row['submissionId'] ?? null) === $submissionId) return $index;
    }
    $email = strtolower(trim((string)($candidate['email'] ?? '')));
    $phone = preg_replace('/\D+/', '', (string)($candidate['phone'] ?? ''));
    $name = strtolower(trim((string)($candidate['name'] ?? '')));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($phone) < 6 || $name === '') return null;
    foreach ($rows as $index => $row) {
        if (($row['source'] ?? '') !== 'php-admin'
            || strtolower(trim((string)($row['email'] ?? ''))) !== $email
            || preg_replace('/\D+/', '', (string)($row['phone'] ?? '')) !== $phone
            || strtolower(trim((string)($row['name'] ?? ''))) !== $name) {
            continue;
        }
        foreach (['category', 'specialty', 'city'] as $field) {
            $candidateValue = strtolower(trim((string)($candidate[$field] ?? '')));
            if ($candidateValue !== '' && strtolower(trim((string)($row[$field] ?? ''))) !== $candidateValue) {
                continue 2;
            }
        }
        return $index;
    }
    return null;
}
function nextId(array $items): int {
    if (empty($items)) return 1;
    $ids = array_filter(array_column($items, 'id'), 'is_int');
    return empty($ids) ? 1 : max($ids) + 1;
}
function readSubcategoryCatalog(): array {
    if (!is_file(SUBCATEGORIES_FILE)) return [];
    $raw = @file_get_contents(SUBCATEGORIES_FILE);
    $items = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($items) || ($items !== [] && !array_is_list($items))) {
        throw new RuntimeException('The country subcategory catalog is invalid.');
    }
    $seenIds = [];
    foreach ($items as $item) {
        if (!is_array($item)) {
            throw new RuntimeException('The country subcategory catalog is invalid.');
        }
        $id = filter_var($item['id'] ?? null, FILTER_VALIDATE_INT);
        if ($id === false || $id < 1 || isset($seenIds[$id]) ||
            strtoupper((string)($item['countryCode'] ?? '')) !== strtoupper(COUNTRY) ||
            !in_array($item['status'] ?? '', ['draft', 'published'], true) ||
            trim((string)($item['name'] ?? '')) === '' ||
            trim((string)($item['categoryGroupSlug'] ?? '')) === '' ||
            trim((string)($item['specialtySlug'] ?? '')) === '') {
            throw new RuntimeException('The country subcategory catalog is invalid.');
        }
        $seenIds[$id] = true;
    }
    return $items;
}
function currentPublishedSubcategory(array $submission): ?array {
    $id = filter_var($submission['subcategoryId'] ?? null, FILTER_VALIDATE_INT);
    if ($id === false || $id < 1 || strtoupper((string)($submission['countryCode'] ?? '')) !== strtoupper(COUNTRY)) {
        return null;
    }
    $groupSlug = (string)($submission['categoryGroupSlug'] ?? '');
    $specialtySlug = (string)($submission['specialtySlug'] ?? '');
    foreach (readSubcategoryCatalog() as $item) {
        if ((int)($item['id'] ?? 0) === $id &&
            ($item['status'] ?? '') === 'published' &&
            strtoupper((string)($item['countryCode'] ?? '')) === strtoupper(COUNTRY) &&
            ($item['categoryGroupSlug'] ?? '') === $groupSlug &&
            ($item['specialtySlug'] ?? '') === $specialtySlug &&
            trim((string)($item['name'] ?? '')) !== '') {
            return $item;
        }
    }
    return null;
}
function h(mixed $s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
function nowStr(): string { return date('Y-m-d H:i:s'); }
function addDays(int $n): string { return date('Y-m-d', strtotime("+{$n} days")); }
function isExpired(?string $d): bool { return $d && strtotime($d) < time(); }

/**
 * Aktivációs értesítő email küldése az ügyfélnek
 * @param string $toEmail  Ügyfél email címe
 * @param string $name     Ügyfél neve
 * @param string $type     'mester' | 'munkas'
 */
function sendActivationEmail(string $toEmail, string $name, string $type): void {
    if (!filter_var($toEmail, FILTER_VALIDATE_EMAIL)) return;

    $typeLabel = $type === 'mester' ? 'szakember' : 'munkakereső';
    $typeLabelBig = $type === 'mester' ? 'Szakember' : 'Munkakereső';
    $profileUrl = 'https://www.fachmeister.eu/fachmeisterek';

    $subject = "=?UTF-8?B?" . base64_encode("✅ Profilod aktiválva! – Fachmeister.eu") . "?=";

    $html = '<!DOCTYPE html>
<html lang="hu">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4ff;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4ff;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">

        <!-- Fejléc -->
        <tr>
          <td style="background:#0f1f4a;padding:32px 40px;text-align:center;">
            <div style="font-size:28px;font-weight:900;letter-spacing:1px;color:#ffffff;">
              <span style="color:#f97316;">FACH</span>MEISTER
            </div>
            <div style="color:#94a3b8;font-size:13px;margin-top:6px;">fachmeister.eu — Magyarország szakember portálja</div>
          </td>
        </tr>

        <!-- Fő tartalom -->
        <tr>
          <td style="padding:40px 40px 20px;">
            <div style="text-align:center;margin-bottom:28px;">
              <div style="font-size:52px;margin-bottom:12px;">🎉</div>
              <h1 style="margin:0;font-size:24px;color:#0f1f4a;font-weight:800;">Gratulálunk, ' . htmlspecialchars($name, ENT_QUOTES, 'UTF-8') . '!</h1>
              <p style="color:#475569;font-size:15px;margin:10px 0 0;">' . $typeLabelBig . ' profilod <strong style="color:#16a34a;">sikeresen aktiválva</strong> lett a Fachmeister.eu oldalon!</p>
            </div>

            <!-- Zöld doboz -->
            <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:20px 24px;margin-bottom:24px;">
              <p style="margin:0;color:#166534;font-size:14px;line-height:1.7;">
                ✅ &nbsp;Profilod <strong>élő és kereshető</strong> az oldalon<br>
                ✅ &nbsp;Megrendelők már megtalálhatnak téged<br>
                ✅ &nbsp;Ügyfelek felvehetik veled a kapcsolatot
              </p>
            </div>

            <!-- Köszönet -->
            <div style="background:#fff7ed;border-left:4px solid #f97316;border-radius:4px;padding:18px 20px;margin-bottom:24px;">
              <p style="margin:0;color:#92400e;font-size:14px;line-height:1.8;">
                <strong>🙏 Köszönjük a bizalmat!</strong><br><br>
                Azzal, hogy csatlakoztál a Fachmeister.eu közösségéhez, hozzájárulsz egy megbízható, 
                erős szakember-bázis kiépítéséhez Magyarországon. <strong>Ezzel a mi munkánkat is elismered</strong> — 
                és ez nekünk nagyon sokat jelent!<br><br>
                Együtt olyan platformot építünk, ahol a jó szakemberek megtalálják az ügyfeleiket, 
                az ügyfelek pedig megbízható segítséget kapnak. <strong>— Team Fachmeister</strong>
              </p>
            </div>

            <!-- CTA gomb -->
            <div style="text-align:center;margin:28px 0;">
              <a href="' . $profileUrl . '" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-weight:700;font-size:15px;letter-spacing:0.5px;">
                🔍 Megnézem a profilom az oldalon
              </a>
            </div>

            <!-- Tippek -->
            <div style="background:#f8fafc;border-radius:8px;padding:18px 20px;margin-bottom:16px;">
              <p style="margin:0 0 10px;color:#0f1f4a;font-weight:700;font-size:14px;">💡 Tippek a sikerhez:</p>
              <ul style="margin:0;padding-left:20px;color:#475569;font-size:13px;line-height:2;">
                <li>Tölts fel minőségi profilképet</li>
                <li>Adj hozzá referencia fotókat</li>
                <li>Kérd meg elégedett ügyfeleidet, hogy értékeljenek</li>
                <li>Ossz meg minket a közösségi médiában</li>
              </ul>
            </div>
          </td>
        </tr>

        <!-- Lábléc -->
        <tr>
          <td style="background:#0f1f4a;padding:24px 40px;text-align:center;">
            <p style="margin:0;color:#94a3b8;font-size:12px;line-height:1.7;">
              <strong style="color:#f97316;">FACH</strong><strong style="color:#ffffff;">MEISTER</strong> &nbsp;|&nbsp; 
              <a href="https://www.fachmeister.eu" style="color:#94a3b8;text-decoration:none;">www.fachmeister.eu</a><br>
              Ez az üzenet automatikusan lett elküldve az aktiváció során.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>';

    $from = 'noreply@fachmeister.eu';
    $msgId = '<activation-' . time() . '-' . rand(1000,9999) . '@fachmeister.eu>';
    $headers = implode("\r\n", [
        "From: Fachmeister.eu <{$from}>",
        "Reply-To: info@fachmeister.eu",
        "Return-Path: {$from}",
        "Message-ID: {$msgId}",
        "Date: " . date('r'),
        "MIME-Version: 1.0",
        "Content-Type: text/html; charset=UTF-8",
        "Content-Transfer-Encoding: 8bit",
        "X-Mailer: PHP/" . PHP_VERSION,
    ]);

    mail($toEmail, $subject, $html, $headers, "-f{$from}");
}

// ─── Elutasítási értesítő email ────────────────────────────────────────────────
function sendRejectionEmail(string $toEmail, string $posterName, string $jobTitle, string $reason): void {
    if (!filter_var($toEmail, FILTER_VALIDATE_EMAIL)) return;

    $subject = "=?UTF-8?B?" . base64_encode("❌ Hirdetésed nem kerülhetett fel – Fachmeister.eu") . "?=";
    $safeTitle  = htmlspecialchars($jobTitle,  ENT_QUOTES, 'UTF-8');
    $safeName   = htmlspecialchars($posterName, ENT_QUOTES, 'UTF-8');
    $safeReason = $reason ? '<div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:14px 18px;margin-top:16px;"><p style="margin:0;color:#991b1b;font-size:13px;"><strong>Adminisztrátor megjegyzése:</strong><br>' . htmlspecialchars($reason, ENT_QUOTES, 'UTF-8') . '</p></div>' : '';

    $html = '<!DOCTYPE html>
<html lang="hu">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4ff;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4ff;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">

        <tr>
          <td style="background:#0f1f4a;padding:32px 40px;text-align:center;">
            <div style="font-size:28px;font-weight:900;letter-spacing:1px;color:#ffffff;">
              <span style="color:#f97316;">FACH</span>MEISTER
            </div>
            <div style="color:#94a3b8;font-size:13px;margin-top:6px;">fachmeister.eu — Magyarország szakember portálja</div>
          </td>
        </tr>

        <tr>
          <td style="padding:40px 40px 28px;">
            <div style="text-align:center;margin-bottom:28px;">
              <div style="font-size:48px;margin-bottom:12px;">⚠️</div>
              <h1 style="margin:0;font-size:22px;color:#0f1f4a;font-weight:800;">Kedves ' . $safeName . '!</h1>
              <p style="color:#475569;font-size:15px;margin:12px 0 0;">Sajnáljuk, de a következő hirdetést sajnos <strong style="color:#dc2626;">nem tudtuk feltenni</strong> az oldalra:</p>
              <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 20px;margin-top:14px;">
                <p style="margin:0;color:#0f1f4a;font-weight:700;font-size:15px;">&ldquo;' . $safeTitle . '&rdquo;</p>
              </div>
            </div>

            <div style="background:#fff7ed;border-left:4px solid #f97316;border-radius:4px;padding:20px 22px;margin-bottom:20px;">
              <p style="margin:0;color:#92400e;font-size:14px;line-height:1.9;">
                <strong>Miért nem kerülhetett fel a hirdetése?</strong><br><br>
                A <strong>Fachmeister.eu</strong> nem tudja a hirdetést feltenni, mivel az adatok hiányosak, vagy hibákat észleltünk a beküldött tartalomban.<br><br>
                Kérjük, keressenek meg minket — közösen átnézzük, miért is utasítottuk el a hirdetést, és segítünk kijavítani!
              </p>
              ' . $safeReason . '
            </div>

            <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:20px 24px;margin-bottom:24px;">
              <p style="margin:0 0 12px;color:#166534;font-weight:700;font-size:14px;">📞 Lépjen velünk kapcsolatba:</p>
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:6px 0;">
                    <a href="mailto:info@fachmeister.eu" style="color:#0f1f4a;font-size:14px;font-weight:600;text-decoration:none;">
                      ✉️ &nbsp;info@fachmeister.eu
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:6px 0;">
                    <a href="tel:+36306547123" style="color:#0f1f4a;font-size:14px;font-weight:600;text-decoration:none;">
                      📞 &nbsp;+36 30 654 7123
                    </a>
                  </td>
                </tr>
              </table>
            </div>

            <div style="text-align:center;margin:28px 0;">
              <a href="https://www.fachmeister.eu/munkaborze" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-weight:700;font-size:15px;letter-spacing:0.5px;">
                🔄 Új hirdetés feladása
              </a>
            </div>

            <p style="color:#94a3b8;font-size:12px;text-align:center;margin:0;">
              Bízunk benne, hogy hamarosan sikeresen felmegyhet a hirdetése!<br>
              Köszönjük türelmét és megértését.
            </p>
          </td>
        </tr>

        <tr>
          <td style="background:#0f1f4a;padding:24px 40px;text-align:center;">
            <p style="margin:0;color:#94a3b8;font-size:12px;line-height:1.7;">
              <strong style="color:#f97316;">FACH</strong><strong style="color:#ffffff;">MEISTER</strong> &nbsp;|&nbsp;
              <a href="https://www.fachmeister.eu" style="color:#94a3b8;text-decoration:none;">www.fachmeister.eu</a><br>
              Ez az üzenet automatikusan lett elküldve az elutasítás során.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>';

    $from = 'noreply@fachmeister.eu';
    $msgId = '<reject-' . time() . '-' . rand(1000,9999) . '@fachmeister.eu>';
    $headers = implode("\r\n", [
        "From: Fachmeister.eu <{$from}>",
        "Reply-To: info@fachmeister.eu",
        "Return-Path: {$from}",
        "Message-ID: {$msgId}",
        "Date: " . date('r'),
        "MIME-Version: 1.0",
        "Content-Type: text/html; charset=UTF-8",
        "Content-Transfer-Encoding: 8bit",
        "X-Mailer: PHP/" . PHP_VERSION,
    ]);
    mail($toEmail, $subject, $html, $headers, "-f{$from}");
}

// ─── Elutasítási okok összerakása ────────────────────────────────────────────
function buildRejectReasons(array $checks, string $freeText): string {
    $labels = [
        'kepek'      => '📷 Képek nem megfelelők vagy hiányoznak',
        'szoveg'     => '📝 Szöveg nem megfelelő, hiányos vagy félrevezető',
        'telefon'    => '📞 Telefonszám hibás vagy hiányzik',
        'helyszin'   => '📍 Helyadatok hiányosak vagy helytelenek',
        'szabalyzat' => '🚫 Szabályzatba ütköző tartalom',
        'duplikat'   => '🔄 Duplikált regisztráció vagy hirdetés',
    ];
    $lines = [];
    foreach ($checks as $k) { if (isset($labels[$k])) $lines[] = $labels[$k]; }
    if ($freeText !== '') $lines[] = '✍️ Egyéb: ' . $freeText;
    return implode("\n", $lines);
}

// ── INFO SÁV ──────────────────────────────────────────────────────────────────
function normalizeInfoStripConfig(array $config, array $fallback): array {
    $rawMessages = array_key_exists('messages', $config) && is_array($config['messages'])
        ? $config['messages']
        : ($fallback['messages'] ?? []);
    $messages = [];
    foreach ($rawMessages as $index => $message) {
        if (!is_array($message)) continue;
        $text = trim((string)($message['text'] ?? ''));
        if ($text === '') continue;
        $messages[] = [
            'id' => preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($message['id'] ?? 'info-' . ($index + 1))) ?: 'info-' . ($index + 1),
            'text' => $text,
            'active' => !isset($message['active']) || (bool)$message['active'],
        ];
    }
    $interval = (int)($config['intervalMs'] ?? $fallback['intervalMs'] ?? 5000);
    return [
        'enabled' => array_key_exists('enabled', $config) ? (bool)$config['enabled'] : (bool)($fallback['enabled'] ?? true),
        'label' => trim((string)($config['label'] ?? $fallback['label'] ?? 'INFO')) ?: 'INFO',
        'intervalMs' => max(2000, min(30000, $interval)),
        'messages' => $messages,
    ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROUTING
// ═══════════════════════════════════════════════════════════════════════════════
$tab    = $_GET['tab']    ?? 'dashboard';
$action = $_GET['action'] ?? '';
$id     = isset($_GET['id']) ? (int)$_GET['id'] : null;
$pendingId = isset($_GET['pending_id']) && ctype_digit((string)$_GET['pending_id']) ? (int)$_GET['pending_id'] : null;
$msg    = '';
$msgType = 'success';
$GLOBALS['profileWriteConflict'] = false;
$GLOBALS['jobWriteConflict'] = false;

// Jogosultság-ellenőrzés

if ($tab === 'category-manager') {
    require dirname(rtrim(DATA_DIR, '/')) . '/admin/category-manager/bootstrap.php';
}
$tabPerms = [
    'online-market' => 'admin_only',
    'brand-logos' => 'brand-logos',
    'category-manager' => 'admin_only',
    'masters'      => 'masters',
    'workers'      => 'workers',
    'jobs'         => 'jobs',
    'pending'      => 'masters',
    'articles'     => 'articles',
    'banners'      => 'banners',
    'mods'         => 'admin_only',
    'settings'     => 'admin_only',
    'content'      => 'admin_only',
    'info-strip'   => 'admin_only',
    'analytics'    => 'admin_only',
    'categories'   => 'admin_only',
    'category-seo' => 'admin_only',
    'subcategories' => 'admin_only',
];
if (isset($tabPerms[$tab])) {
    $req = $tabPerms[$tab];
    if ($req === 'admin_only' && !isAdmin()) { $tab = 'dashboard'; }
    elseif ($req !== 'admin_only' && !canDo($req)) { $tab = 'dashboard'; }
}

$csrfProtectedActions = [
    'pending' => ['approve-munkas', 'reject-munkas', 'save-munkas-edit'],
    'jobs' => ['approve-private', 'reject-private'],
];
if (in_array($action, $csrfProtectedActions[$tab] ?? [], true) &&
    (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST' || !validAdminCsrf())) {
    http_response_code(($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST' ? 403 : 405);
    $action = '';
    $msg = 'Die Moderationsaktion wurde wegen fehlender oder ungültiger CSRF-Prüfung nicht ausgeführt.';
    $msgType = 'danger';
}

$queueFileToLock = null;
if ($tab === 'pending' && in_array($action, ['approve-munkas', 'reject-munkas', 'save-munkas-edit'], true)) {
    $queueFileToLock = PENDING_MUNKAS_FILE;
} elseif ($tab === 'subcategories' && in_array($action, ['save', 'delete'], true)) {
    $queueFileToLock = SUBCATEGORIES_FILE;
}
$queueLockHandle = null;
if ($queueFileToLock !== null) {
    $queueLockHandle = fopen($queueFileToLock . '.lock', 'c');
    if ($queueLockHandle === false || !flock($queueLockHandle, LOCK_EX)) {
        if (is_resource($queueLockHandle)) fclose($queueLockHandle);
        $queueLockHandle = null;
        $action = '';
        $msg = 'Die Warteschlange ist vorübergehend gesperrt. Bitte erneut versuchen.';
        $msgType = 'danger';
    } else {
        register_shutdown_function(static function () use ($queueLockHandle): void {
            if (is_resource($queueLockHandle)) {
                flock($queueLockHandle, LOCK_UN);
                fclose($queueLockHandle);
            }
        });
    }
}

if ($tab === 'subcategories' && isAdmin()) {
    try {
        $subcategories = readSubcategoryCatalog();
        if ($action === 'save') {
            if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
                throw new RuntimeException('Use the catalog form to save changes.');
            }
            $taxonomyRaw = @file_get_contents(__DIR__ . '/../php/submission-config.json');
            $taxonomy = is_string($taxonomyRaw) ? json_decode($taxonomyRaw, true) : null;
            if (!is_array($taxonomy) || !is_array($taxonomy['groups'] ?? null)) {
                throw new RuntimeException('The existing category catalog is unavailable.');
            }
            $categoryPair = trim((string)($_POST['category'] ?? ''));
            $pair = explode('|', $categoryPair, 2);
            $groupSlug = $pair[0] ?? '';
            $specialtySlug = $pair[1] ?? '';
            $group = $taxonomy['groups'][$groupSlug] ?? null;
            $name = trim((string)($_POST['name'] ?? ''));
            $nameLength = function_exists('mb_strlen') ? mb_strlen($name, 'UTF-8') : strlen($name);
            if (!is_array($group) || !is_array($group['children'] ?? null) ||
                !is_string($group['children'][$specialtySlug] ?? null) ||
                $name === '' || $nameLength > 120 ||
                preg_match('/[\x00-\x1F\x7F]/u', $name)) {
                throw new InvalidArgumentException('Choose an existing Fachmeister category and enter a child name of at most 120 characters.');
            }
            $existing = $id
                ? (current(array_filter($subcategories, fn($item) => (int)($item['id'] ?? 0) === $id)) ?: null)
                : null;
            if ($id && !$existing) {
                throw new InvalidArgumentException('The child category to edit was not found.');
            }
            $nameKey = function_exists('mb_strtolower') ? mb_strtolower($name, 'UTF-8') : strtolower($name);
            foreach ($subcategories as $item) {
                if ((int)($item['id'] ?? 0) === (int)($id ?? 0)) continue;
                $otherName = (string)($item['name'] ?? '');
                $otherKey = function_exists('mb_strtolower') ? mb_strtolower($otherName, 'UTF-8') : strtolower($otherName);
                if (($item['categoryGroupSlug'] ?? '') === $groupSlug &&
                    ($item['specialtySlug'] ?? '') === $specialtySlug &&
                    $otherKey === $nameKey) {
                    throw new InvalidArgumentException('That child name already exists under this Fachmeister category.');
                }
            }
            $status = ($_POST['status'] ?? 'draft') === 'published' ? 'published' : 'draft';
            $record = [
                'id' => $id ?: nextId($subcategories),
                'countryCode' => strtoupper(COUNTRY),
                'categoryGroupSlug' => $groupSlug,
                'specialtySlug' => $specialtySlug,
                'name' => $name,
                'status' => $status,
                'createdAt' => $existing['createdAt'] ?? nowStr(),
                'updatedAt' => nowStr(),
            ];
            if ($id) {
                foreach ($subcategories as &$item) {
                    if ((int)($item['id'] ?? 0) === $id) { $item = $record; break; }
                }
                unset($item);
            } else {
                $subcategories[] = $record;
            }
            writeJson(SUBCATEGORIES_FILE, $subcategories);
            $msg = 'Child catalog entry saved.';
            $action = '';
        } elseif ($action === 'delete') {
            if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !$id) {
                throw new InvalidArgumentException('Delete the catalog entry using its form.');
            }
            $before = count($subcategories);
            $subcategories = array_values(array_filter($subcategories, fn($item) => (int)($item['id'] ?? 0) !== $id));
            if (count($subcategories) === $before) {
                throw new InvalidArgumentException('The child category to delete was not found.');
            }
            writeJson(SUBCATEGORIES_FILE, $subcategories);
            $msg = 'Child catalog entry deleted.';
            $action = '';
        }
    } catch (Throwable $e) {
        $msg = $e->getMessage();
        $msgType = 'danger';
        if ($action === 'save' || $action === 'delete') $action = 'edit';
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// CRUD LOGIKA
// ═══════════════════════════════════════════════════════════════════════════════

// ── MESTEREK ──────────────────────────────────────────────────────────────────
if ($tab === 'masters') {
    $masters = readAdminProfiles('masters');
    if ($action === 'delete' && $id && canDo('masters')) {
        $masters = array_values(array_filter($masters, fn($m) => $m['id'] !== $id));
        $masters = writeAdminProfiles('masters', $masters);
        if (!$GLOBALS['profileWriteConflict']) { $msg = 'Mester törölve.'; $action = ''; }
    }
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('masters')) {
        $ex = $id ? (current(array_filter($masters, fn($m) => $m['id'] === $id)) ?: []) : [];
        $item = array_merge($ex, [
            'id'          => $id ?? nextAdminProfileId('masters'),
            'name'        => trim($_POST['name'] ?? ''),
            'category'    => trim($_POST['category'] ?? ''),
            'city'        => trim($_POST['city'] ?? ''),
            'county'      => trim($_POST['county'] ?? ''),
            'zip_code'    => trim($_POST['zip_code'] ?? '') ?: null,
            'phone'       => trim($_POST['phone'] ?? ''),
            'email'       => trim($_POST['email'] ?? ''),
            'description' => trim($_POST['description'] ?? ''),
            'rating'      => (float)($_POST['rating'] ?? 5.0),
            'views'       => (int)($_POST['views'] ?? 0),
            'approved'    => $ex['approved'] ?? true,
            'isApproved'  => $ex['isApproved'] ?? true,
            'status'      => $ex['status'] ?? 'approved',
            'countryCode' => strtoupper(COUNTRY),
            'facebook'    => trim($_POST['facebook'] ?? '') ?: null,
            'instagram'   => trim($_POST['instagram'] ?? '') ?: null,
            'tiktok'      => trim($_POST['tiktok'] ?? '') ?: null,
            'youtube'     => trim($_POST['youtube'] ?? '') ?: null,
            'whatsapp'    => trim($_POST['whatsapp'] ?? '') ?: null,
            'viber'       => trim($_POST['viber'] ?? '') ?: null,
            'website'     => trim($_POST['website'] ?? '') ?: null,
        ]);
        if ($id) { foreach ($masters as &$m) { if ($m['id'] === $id) { $m = $item; break; } } }
        else { $masters[] = $item; }
        $masters = writeAdminProfiles('masters', $masters);

        if (!$GLOBALS['profileWriteConflict']) {
            // ── Overrides mentése admin-data/-ba (deploy nem írja felül) ──
            $overridesFile = ADM_DIR . 'masters-overrides.json';
            $overrides = readJson($overridesFile);
            if (!is_array($overrides)) $overrides = [];
            $overrides[(string)$item['id']] = array_filter([
                'facebook'  => $item['facebook']  ?? null,
                'instagram' => $item['instagram'] ?? null,
                'tiktok'    => $item['tiktok']    ?? null,
                'youtube'   => $item['youtube']   ?? null,
                'whatsapp'  => $item['whatsapp']  ?? null,
                'viber'     => $item['viber']     ?? null,
                'website'   => $item['website']   ?? null,
                'phone'     => $item['phone']     ?? null,
                'email'     => $item['email']     ?? null,
            ], fn($v) => $v !== null && $v !== '');
            writeJson($overridesFile, $overrides);
            $msg = $id ? 'Mester módosítva — social linkek elmentve.' : 'Új mester hozzáadva.';
        }
        $id = null; $action = '';
    }
}

// ── MUNKÁSOK ──────────────────────────────────────────────────────────────────
if ($tab === 'workers') {
    $workers = readAdminProfiles('workers');
    if ($action === 'delete' && $id && canDo('workers')) {
        $workers = array_values(array_filter($workers, fn($w) => $w['id'] !== $id));
        $workers = writeAdminProfiles('workers', $workers);
        if (!$GLOBALS['profileWriteConflict']) { $msg = 'Munkás törölve.'; $action = ''; }
    }
    if ($action === 'approve' && $id && canDo('workers')) {
        foreach ($workers as &$w) {
            if ($w['id'] === $id) {
                $w['isApproved'] = true;
                $w['approved'] = true;
                $w['status'] = 'approved';
                $w['rejected'] = false;
                $w['approvedAt'] = nowStr();
                unset($w['rejectedAt']);
                break;
            }
        }
        unset($w);
        $workers = writeAdminProfiles('workers', $workers);
        if (!$GLOBALS['profileWriteConflict']) { $msg = 'Munkás jóváhagyva.'; $action = ''; }
    }
    if ($action === 'reject' && $id && canDo('workers')) {
        foreach ($workers as &$w) {
            if ($w['id'] === $id) {
                $w['isApproved'] = false;
                $w['approved'] = false;
                $w['status'] = 'rejected';
                $w['rejected'] = true;
                $w['rejectedAt'] = nowStr();
                break;
            }
        }
        unset($w);
        $workers = writeAdminProfiles('workers', $workers);
        if (!$GLOBALS['profileWriteConflict']) { $msg = 'Munkás elutasítva.'; $action = ''; }
    }
    if ($action === 'save' && $id && canDo('workers')) {
        foreach ($workers as &$w) {
            if ($w['id'] === $id) {
                $w['name']        = trim($_POST['name']        ?? $w['name'] ?? '');
                $w['specialty']   = trim($_POST['specialty']   ?? $w['specialty'] ?? '');
                $w['city']        = trim($_POST['city']        ?? $w['city'] ?? '');
                $w['county']      = trim($_POST['county']      ?? $w['county'] ?? '');
                $w['phone']       = trim($_POST['phone']       ?? $w['phone'] ?? '');
                $w['email']       = trim($_POST['email']       ?? $w['email'] ?? '');
                $w['workType']    = trim($_POST['workType']    ?? $w['workType'] ?? 'full');
                $w['description'] = trim($_POST['description'] ?? $w['description'] ?? '');
                $w['updatedAt']   = nowStr();
                break;
            }
        }
        unset($w);
        $workers = writeAdminProfiles('workers', $workers);
        if (!$GLOBALS['profileWriteConflict']) { $msg = 'Munkás adatai mentve.'; $action = ''; }
    }
}

// ── HIRDETÉSEK (munkabörze) ───────────────────────────────────────────────────
if ($tab === 'jobs') {
    $jobs = country_job_read_admin_jobs(COUNTRY, ADM_DIR);

    if ($action === 'approve-private' && $pendingId && canDo('jobs')) {
        $privateJobs = country_job_read_pending_jobs(COUNTRY, ADM_DIR);
        $pendingJob = null;
        foreach ($privateJobs as $index => $candidate) {
            if ((int)($candidate['id'] ?? 0) === $pendingId && ($candidate['status'] ?? '') === 'pending') {
                $pendingJob = $candidate;
                break;
            }
        }
        if ($pendingJob) {
            $hasSubcategorySelection = isset($pendingJob['subcategoryId']) && $pendingJob['subcategoryId'] !== '';
            $hasPublicContactConsent = ($pendingJob['publicContactConsent'] ?? false) === true;
            $parsedSubcategoryId = filter_var($pendingJob['subcategoryId'] ?? null, FILTER_VALIDATE_INT);
            $invalidSubcategorySelection = $hasSubcategorySelection && ($parsedSubcategoryId === false || $parsedSubcategoryId < 1);
            $selectedSubcategoryId = $invalidSubcategorySelection ? 0 : (int)($parsedSubcategoryId ?: 0);
            $subcategoryCatalogError = false;
            try {
                $currentSubcategory = currentPublishedSubcategory($pendingJob);
            } catch (Throwable $e) {
                $currentSubcategory = null;
                $subcategoryCatalogError = true;
            }
            if (!$hasPublicContactConsent) {
                $msg = 'Die Zustimmung zur öffentlichen Anzeige der Kontaktdaten fehlt. Der Auftrag bleibt ausstehend und wird nicht veröffentlicht.';
                $msgType = 'warning';
            } elseif ($subcategoryCatalogError) {
                $msg = 'The country subcategory catalog is unavailable or invalid. Approval was blocked and the submission remains pending.';
                $msgType = 'danger';
            } elseif ($hasSubcategorySelection && ($invalidSubcategorySelection || $currentSubcategory === null)) {
                $msg = 'This submission selected a child category that is no longer published for its country and category. It remains pending.';
                $msgType = 'warning';
            } else {
            $existingPublished = current(array_filter($jobs, fn($job) => (int)($job['submissionId'] ?? 0) === $pendingId));
            $publicId = is_array($existingPublished) ? (int)($existingPublished['id'] ?? 0) : 0;
            if (!$existingPublished) {
                $days = 30;
                $publishedJob = $pendingJob;
                if ($selectedSubcategoryId > 0) {
                    $publishedJob['subcategory'] = (string)$currentSubcategory['name'];
                }
                $publishedJob['id'] = country_job_allocate_public_id(COUNTRY, ADM_DIR);
                $publishedJob['submissionId'] = $pendingId;
                $publishedJob['approved'] = true;
                $publishedJob['rejected'] = false;
                $publishedJob['status'] = 'approved';
                $publishedJob['approvedAt'] = nowStr();
                $publishedJob['durationDays'] = $days;
                $publishedJob['expiresAt'] = addDays($days);
                $jobs[] = $publishedJob;
                $publicId = (int)$publishedJob['id'];
            }
            foreach ($privateJobs as &$privateJob) {
                if ((int)($privateJob['id'] ?? 0) === $pendingId) {
                    $privateJob['status'] = 'approved';
                    $privateJob['approvedAt'] = nowStr();
                    $privateJob['publicId'] = $publicId;
                    break;
                }
            }
            unset($privateJob);
            if (writeModeratedJobs($jobs, $privateJobs)) {
                $msg = 'Auftrag geprüft und in der öffentlichen JSON-Datei freigegeben.';
            }
            }
        } else {
            $msg = 'Dieser Auftrag ist nicht mehr zur Freigabe verfügbar.';
            $msgType = 'warning';
        }
        $action = '';
    }

    if ($action === 'reject-private' && $pendingId && canDo('jobs')) {
        $privateJobs = country_job_read_pending_jobs(COUNTRY, ADM_DIR);
        $found = false;
        foreach ($privateJobs as &$privateJob) {
            if ((int)($privateJob['id'] ?? 0) === $pendingId && ($privateJob['status'] ?? '') === 'pending') {
                $privateJob['status'] = 'rejected';
                $privateJob['rejectedAt'] = nowStr();
                $privateJob['rejectReason'] = 'Von der Moderation abgelehnt';
                $found = true;
                break;
            }
        }
        unset($privateJob);
        if ($found) {
            if (writeModeratedJobs($jobs, $privateJobs)) {
                $msg = 'Auftrag abgelehnt; er bleibt ausschließlich in der privaten Warteschlange.';
            }
        } else {
            $msg = 'Dieser Auftrag ist nicht mehr zur Ablehnung verfügbar.';
            $msgType = 'warning';
        }
        $action = '';
    }

    if ($action === 'approve' && $id && canDo('jobs')) {
        $days = isset($_POST['duration']) ? (int)$_POST['duration'] : 30;
        if ($days < 1) $days = 30;
        foreach ($jobs as &$j) {
            if ($j['id'] === $id) {
                $j['approved']     = true;
                $j['approvedAt']   = nowStr();
                $j['durationDays'] = $days;
                $j['expiresAt']    = addDays($days);
                $j['rejected']     = false;
                $j['rejectReason'] = null;
                break;
            }
        }
        if (writeModeratedJobs($jobs)) { $msg = "Hirdetés jóváhagyva — {$days} napra."; $action = ''; }
    }

    if ($action === 'reject' && $id && canDo('jobs')) {
        $checks = (array)($_POST['reject_reasons'] ?? []);
        $free   = trim($_POST['reason'] ?? '');
        $reason = buildRejectReasons($checks, $free) ?: 'Nem megfelelő tartalom';
        $rejectionEmail = null;
        foreach ($jobs as &$j) {
            if ($j['id'] === $id) {
                $j['approved']        = false;
                $j['rejected']        = true;
                $j['rejectReason']    = $reason;
                $j['rejectReasons']   = $checks;
                $j['rejectedAt']      = nowStr();
                if (!empty($j['email'])) {
                    $rejectionEmail = [$j['email'], $j['posterName'] ?? 'Feladó', $j['title'] ?? 'Hirdetés'];
                }
                break;
            }
        }
        if (writeModeratedJobs($jobs)) {
            if (is_array($rejectionEmail)) {
                sendRejectionEmail($rejectionEmail[0], $rejectionEmail[1], $rejectionEmail[2], $reason);
            }
            $msg = 'Hirdetés elutasítva — értesítő email elküldve.'; $action = '';
        }
    }

    if ($action === 'delete' && $id && canDo('jobs')) {
        $jobs = array_values(array_filter($jobs, fn($j) => $j['id'] !== $id));
        if (writeModeratedJobs($jobs)) { $msg = 'Hirdetés törölve.'; $action = ''; }
    }

    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('jobs')) {
        $ex = $id ? (current(array_filter($jobs, fn($j) => $j['id'] === $id)) ?: []) : [];
        $item = array_merge($ex, [
            'id'          => $id ?? country_job_allocate_public_id(COUNTRY, ADM_DIR),
            'title'       => trim($_POST['title'] ?? ''),
            'description' => trim($_POST['description'] ?? ''),
            'category'    => trim($_POST['category'] ?? ''),
            'city'        => trim($_POST['city'] ?? ''),
            'county'      => trim($_POST['county'] ?? ''),
            'posterName'  => trim($_POST['posterName'] ?? ''),
            'phone'       => trim($_POST['phone'] ?? ''),
            'email'       => trim($_POST['email'] ?? '') ?: null,
            'startDate'   => trim($_POST['startDate'] ?? ''),
            'deadline'    => trim($_POST['deadline'] ?? ''),
            'images'      => $ex['images'] ?? [],
        ]);
        if ($id) { foreach ($jobs as &$j) { if ($j['id'] === $id) { $j = $item; break; } } }
        else { $jobs[] = $item; }
        if (writeModeratedJobs($jobs)) {
            $msg = $id ? 'Hirdetés módosítva.' : 'Új hirdetés hozzáadva.';
            $id = null; $action = '';
        }
    }
}

// ── KATEGÓRIÁK ───────────────────────────────────────────────────────────────
if ($tab === 'categories') {
    $cats = readJson(CATEGORIES_DATA_FILE);
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && isAdmin()) {
        $id2 = isset($_GET['id']) ? (int)$_GET['id'] : null;
        $slug = trim(strtolower(preg_replace('/[^a-z0-9]+/i', '-', trim($_POST['slug'] ?? ''))));
        $item = [
            'id'        => $id2 ?? nextId($cats),
            'name'      => trim($_POST['name'] ?? ''),
            'slug'      => $slug,
            'icon'      => trim($_POST['icon'] ?? '🛠️'),
            'group'     => trim($_POST['group'] ?? 'haz'),
            'sortOrder' => (int)($_POST['sortOrder'] ?? 0),
            'isActive'  => isset($_POST['isActive']),
        ];
        if ($id2) { foreach ($cats as &$c) { if ($c['id'] === $id2) { $c = $item; break; } } }
        else { $cats[] = $item; }
        writeJson(CATEGORIES_DATA_FILE, $cats);
        $msg = $id2 ? 'Kategória mentve.' : 'Új kategória hozzáadva.'; $action = '';
    }
    if ($action === 'delete' && isset($_GET['id']) && isAdmin()) {
        $did = (int)$_GET['id'];
        $cats = array_values(array_filter($cats, fn($c) => $c['id'] !== $did));
        writeJson(CATEGORIES_DATA_FILE, $cats); $msg = 'Kategória törölve.'; $action = '';
    }
    if ($action === 'toggle' && isset($_GET['id']) && isAdmin()) {
        $tid = (int)$_GET['id'];
        foreach ($cats as &$c) { if ($c['id'] === $tid) { $c['isActive'] = !($c['isActive'] ?? true); break; } }
        writeJson(CATEGORIES_DATA_FILE, $cats); $msg = 'Állapot módosítva.'; $action = '';
    }
}

// ── KATEGÓRIA LEÍRÁSOK (SEO) ──────────────────────────────────────────────────
if ($tab === 'category-seo') {
    $catPages = readJson(CATEGORY_PAGES_FILE);
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && isAdmin()) {
        $id2 = isset($_GET['id']) ? (int)$_GET['id'] : null;
        $slug = trim(strtolower(preg_replace('/[^a-z0-9-]+/', '-', trim($_POST['slug'] ?? ''))));
        $item = [
            'id'               => $id2 ?? nextId($catPages),
            'slug'             => $slug,
            'name'             => trim($_POST['name'] ?? ''),
            'groupLabel'       => trim($_POST['groupLabel'] ?? ''),
            'shortDescription' => trim($_POST['shortDescription'] ?? ''),
            'description'      => trim($_POST['description'] ?? ''),
            'servicesOffered'  => trim($_POST['servicesOffered'] ?? ''),
            'avgPrice'         => trim($_POST['avgPrice'] ?? ''),
            'metaTitle'        => trim($_POST['metaTitle'] ?? ''),
            'metaDescription'  => trim($_POST['metaDescription'] ?? ''),
            'keywords'         => trim($_POST['keywords'] ?? ''),
            'updatedAt'        => nowStr(),
        ];
        if ($id2) { foreach ($catPages as &$p) { if ($p['id'] === $id2) { $p = $item; break; } } }
        else { $catPages[] = $item; }
        writeJson(CATEGORY_PAGES_FILE, $catPages);
        $msg = $id2 ? 'Leírás mentve.' : 'Új leírás hozzáadva.'; $action = '';
    }
    if ($action === 'delete' && isset($_GET['id']) && isAdmin()) {
        $did = (int)$_GET['id'];
        $catPages = array_values(array_filter($catPages, fn($p) => $p['id'] !== $did));
        writeJson(CATEGORY_PAGES_FILE, $catPages); $msg = 'Leírás törölve.'; $action = '';
    }
}

// ── TIPPEK & TRÜKKÖK ──────────────────────────────────────────────────────────
if ($tab === 'articles') {
    $articles = readJson(ARTICLES_FILE);
    if ($action === 'delete' && $id && canDo('articles')) {
        $articles = array_values(array_filter($articles, fn($a) => $a['id'] !== $id));
        writeJson(ARTICLES_FILE, $articles); $msg = 'Cikk törölve.'; $action = '';
    }
    if ($action === 'toggle' && $id && canDo('articles')) {
        foreach ($articles as &$a) { if ($a['id'] === $id) { $a['published'] = !($a['published'] ?? false); break; } }
        writeJson(ARTICLES_FILE, $articles); $msg = 'Megjelenés állapota módosítva.'; $action = '';
    }
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('articles')) {
        $ex = $id ? (current(array_filter($articles, fn($a) => $a['id'] === $id)) ?: []) : [];
        $title = trim($_POST['title'] ?? '');
        $slug  = strtolower(preg_replace('/[^a-z0-9]+/i', '-', $title));
        $item  = array_merge($ex, [
            'id'        => $id ?? nextId($articles),
            'title'     => $title,
            'slug'      => $slug,
            'category'  => trim($_POST['category'] ?? ''),
            'excerpt'   => trim($_POST['excerpt'] ?? ''),
            'content'   => trim($_POST['content'] ?? ''),
            'image'     => trim($_POST['image'] ?? '') ?: null,
            'readMins'  => (int)($_POST['readMins'] ?? 3),
            'published' => isset($_POST['published']),
            'createdAt' => $ex['createdAt'] ?? nowStr(),
            'updatedAt' => nowStr(),
        ]);
        if ($id) { foreach ($articles as &$a) { if ($a['id'] === $id) { $a = $item; break; } } }
        else { $articles[] = $item; }
        writeJson(ARTICLES_FILE, $articles);
        $msg = $id ? 'Cikk módosítva.' : 'Új cikk hozzáadva.';
        $id = null; $action = '';
    }
}

// ── BANNEREK ──────────────────────────────────────────────────────────────────
if ($tab === 'banners') {
    $banners = readJson(BANNERS_FILE);
    if ($action === 'delete' && $id && canDo('banners')) {
        $banners = array_values(array_filter($banners, fn($b) => $b['id'] !== $id));
        writeJson(BANNERS_FILE, $banners); $msg = 'Banner törölve.'; $action = '';
    }
    if ($action === 'toggle' && $id && canDo('banners')) {
        foreach ($banners as &$b) { if ($b['id'] === $id) { $b['active'] = !($b['active'] ?? true); break; } }
        writeJson(BANNERS_FILE, $banners); $msg = 'Banner állapota módosítva.'; $action = '';
    }
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('banners')) {
        $ex = $id ? (current(array_filter($banners, fn($b) => $b['id'] === $id)) ?: []) : [];
        $item = array_merge($ex, [
            'id'        => $id ?? nextId($banners),
            'name'      => trim($_POST['name'] ?? ''),
            'page'      => trim($_POST['page'] ?? 'all'),
            'placement' => trim($_POST['placement'] ?? 'leaderboard'),
            'imageUrl'  => trim($_POST['imageUrl'] ?? ''),
            'linkUrl'   => trim($_POST['linkUrl'] ?? '') ?: null,
            'altText'   => trim($_POST['altText'] ?? ''),
            'active'    => isset($_POST['active']),
            'expiresAt' => trim($_POST['expiresAt'] ?? '') ?: null,
            'createdAt' => $ex['createdAt'] ?? nowStr(),
        ]);
        if ($id) { foreach ($banners as &$b) { if ($b['id'] === $id) { $b = $item; break; } } }
        else { $banners[] = $item; }
        writeJson(BANNERS_FILE, $banners);
        $msg = $id ? 'Banner módosítva.' : 'Új banner hozzáadva.';
        $id = null; $action = '';
    }
}

// ── MODERÁTOROK ───────────────────────────────────────────────────────────────
if ($tab === 'mods' && isAdmin()) {
    $mods = readJson(MODS_FILE);
    if ($action === 'delete' && $id) {
        $mods = array_values(array_filter($mods, fn($m) => $m['id'] !== $id));
        writeJson(MODS_FILE, $mods); $msg = 'Moderátor törölve.'; $action = '';
    }
    if ($action === 'toggle' && $id) {
        foreach ($mods as &$m) { if ($m['id'] === $id) { $m['active'] = !($m['active'] ?? true); break; } }
        writeJson(MODS_FILE, $mods); $msg = 'Moderátor állapota módosítva.'; $action = '';
    }
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $uname = trim($_POST['username'] ?? '');
        $pw    = trim($_POST['password'] ?? '');
        $perms = $_POST['perms'] ?? [];
        if (!is_array($perms)) $perms = [];

        if (!$uname) { $msg = 'A felhasználónév megadása kötelező!'; $msgType = 'danger'; }
        elseif (!$id && empty($pw)) { $msg = 'Új moderátornál jelszó megadása kötelező!'; $msgType = 'danger'; }
        else {
            $ex = $id ? (current(array_filter($mods, fn($m) => $m['id'] === $id)) ?: []) : [];
            $item = array_merge($ex, [
                'id'          => $id ?? nextId($mods),
                'name'        => trim($_POST['modname'] ?? $uname),
                'username'    => $uname,
                'permissions' => $perms,
                'active'      => true,
                'createdAt'   => $ex['createdAt'] ?? nowStr(),
            ]);
            if ($pw) {
                $item['pw_hash'] = password_hash($pw, PASSWORD_DEFAULT);
                $item['token']   = modToken($pw, $uname, COUNTRY);
                $item['token_country'] = COUNTRY;
            }
            if ($id) { foreach ($mods as &$m) { if ($m['id'] === $id) { $m = $item; break; } } }
            else { $mods[] = $item; }
            writeJson(MODS_FILE, $mods);
            $msg = $id ? 'Moderátor módosítva.' : 'Új moderátor hozzáadva.';
            $id = null; $action = '';
        }
    }
}

// ── INFO SÁV ──────────────────────────────────────────────────────────────────
if ($tab === 'info-strip' && isAdmin()) {
    $infoStripConfig = normalizeInfoStripConfig(readJson(INFO_STRIP_FILE), $infoStripDefaults);
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $texts = is_array($_POST['info_text'] ?? null) ? $_POST['info_text'] : [];
        $ids = is_array($_POST['info_id'] ?? null) ? $_POST['info_id'] : [];
        $activeIndexes = array_flip(array_map('strval', is_array($_POST['info_active'] ?? null) ? $_POST['info_active'] : []));
        $messages = [];
        foreach ($texts as $index => $text) {
            $text = trim((string)$text);
            if ($text === '') continue;
            $safeId = preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($ids[$index] ?? ''));
            $messages[] = [
                'id' => $safeId ?: 'info-' . time() . '-' . $index,
                'text' => $text,
                'active' => isset($activeIndexes[(string)$index]),
            ];
        }
        $infoStripConfig = [
            'enabled' => isset($_POST['info_enabled']),
            'label' => substr(trim((string)($_POST['info_label'] ?? 'INFO')), 0, 24) ?: 'INFO',
            'intervalMs' => max(2000, min(30000, (int)($_POST['info_interval'] ?? 5) * 1000)),
            'messages' => $messages,
        ];
        $infoAction = (string)($_POST['info_action'] ?? 'save');
        if ($infoAction === 'add') {
            $infoStripConfig['messages'][] = ['id'=>'info-' . time(), 'text'=>'Új információs üzenet', 'active'=>true];
        } elseif (preg_match('/^(delete|up|down):(\d+)$/', $infoAction, $match)) {
            $index = (int)$match[2];
            if ($match[1] === 'delete' && isset($infoStripConfig['messages'][$index])) {
                array_splice($infoStripConfig['messages'], $index, 1);
            } elseif ($match[1] === 'up' && $index > 0 && isset($infoStripConfig['messages'][$index])) {
                [$infoStripConfig['messages'][$index - 1], $infoStripConfig['messages'][$index]] = [$infoStripConfig['messages'][$index], $infoStripConfig['messages'][$index - 1]];
            } elseif ($match[1] === 'down' && $index < count($infoStripConfig['messages']) - 1) {
                [$infoStripConfig['messages'][$index + 1], $infoStripConfig['messages'][$index]] = [$infoStripConfig['messages'][$index], $infoStripConfig['messages'][$index + 1]];
            }
        }
        writeJson(INFO_STRIP_FILE, $infoStripConfig);
        $msg = $infoAction === 'save' ? 'Info sáv beállításai mentve és azonnal érvényesek a weboldalon.' : 'Info sáv módosítva.';
    }
}

// ── OLDALTARTALOM (slider, kapcsolati adatok) ─────────────────────────────────
if ($tab === 'content' && isAdmin()) {
    $siteConfig = readJson(SITECONFIG_FILE);
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (isset($_POST['save_contact'])) {
            $phone = trim($_POST['phone'] ?? '');
            $phoneRaw = preg_replace('/\D/', '', $phone);
            $phoneHref = 'tel:+36' . ltrim($phoneRaw, '36');
            $siteConfig['phone']           = $phone;
            $siteConfig['phone_href']      = $phoneHref;
            $siteConfig['email']           = trim($_POST['email'] ?? '');
            $siteConfig['insurance_email'] = trim($_POST['insurance_email'] ?? '');
            $siteConfig['address']         = trim($_POST['address'] ?? '');
            writeJson(SITECONFIG_FILE, $siteConfig);
            // Azonnali hatás: frissítjük a publikus site-settings.json-t is
            $curSettings = readJson(SETTINGS_FILE);
            writeJson(DATA_DIR . 'site-settings.json', array_merge($siteConfig, [
                'facebook' => $curSettings['facebook'] ?? '',
                'instagram'=> $curSettings['instagram']?? '',
                'tiktok'   => $curSettings['tiktok']   ?? '',
                'youtube'  => $curSettings['youtube']  ?? '',
            ]));
            $msg = 'Kapcsolati adatok mentve és azonnal érvényes a weboldalon!';
        }
        if (isset($_POST['save_sliders'])) {
            $slides = [];
            $titles    = $_POST['slide_title'] ?? [];
            $subtitles = $_POST['slide_subtitle'] ?? [];
            $badges    = $_POST['slide_badge'] ?? [];
            $ctas      = $_POST['slide_cta'] ?? [];
            $ctaLinks  = $_POST['slide_ctaLink'] ?? [];
            $cta2s     = $_POST['slide_cta2'] ?? [];
            $cta2Links = $_POST['slide_cta2Link'] ?? [];
            $images    = $_POST['slide_image'] ?? [];
            for ($i = 0; $i < count($titles); $i++) {
                if (trim($titles[$i] ?? '') === '') continue;
                $slides[] = [
                    'image'          => trim($images[$i] ?? 'hero-1.png'),
                    'title'          => trim($titles[$i]),
                    'subtitle'       => trim($subtitles[$i] ?? ''),
                    'badge'          => trim($badges[$i] ?? ''),
                    'cta'            => trim($ctas[$i] ?? ''),
                    'ctaLink'        => trim($ctaLinks[$i] ?? '/fachmeisterek'),
                    'ctaSecondary'   => trim($cta2s[$i] ?? ''),
                    'ctaSecondaryLink' => trim($cta2Links[$i] ?? '/munkaborze'),
                ];
            }
            if (!empty($slides)) {
                $siteConfig['sliders'] = $slides;
                writeJson(SITECONFIG_FILE, $siteConfig);
                $curSettings2 = readJson(SETTINGS_FILE);
                writeJson(DATA_DIR . 'site-settings.json', array_merge($siteConfig, [
                    'facebook' => $curSettings2['facebook'] ?? '',
                    'instagram'=> $curSettings2['instagram']?? '',
                    'tiktok'   => $curSettings2['tiktok']   ?? '',
                    'youtube'  => $curSettings2['youtube']  ?? '',
                ]));
                $msg = 'Sliderek mentve és azonnal érvényes!';
            }
        }
        if (isset($_POST['add_slide'])) {
            $siteConfig['sliders'][] = [
                'image' => 'hero-1.png', 'title' => 'Új slide', 'subtitle' => '',
                'badge' => '', 'cta' => '', 'ctaLink' => '/', 'ctaSecondary' => '', 'ctaSecondaryLink' => '/',
            ];
            writeJson(SITECONFIG_FILE, $siteConfig);
            $msg = 'Új slide hozzáadva.';
        }
        if (isset($_POST['del_slide'])) {
            $di = (int)$_POST['del_slide'];
            array_splice($siteConfig['sliders'], $di, 1);
            writeJson(SITECONFIG_FILE, $siteConfig);
            $msg = 'Slide törölve.';
        }
        // ── Képfeltöltés ──────────────────────────────────────────────────────
        if (!empty($_FILES['upload_img']['name'])) {
            $allowedExts = ['jpg','jpeg','png','webp','gif'];
            $origName = $_FILES['upload_img']['name'];
            $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
            $maxSize = 5 * 1024 * 1024;
            if (!in_array($ext, $allowedExts)) {
                $err = 'Csak jpg, jpeg, png, webp, gif fájl engedélyezett.';
            } elseif ($_FILES['upload_img']['size'] > $maxSize) {
                $err = 'Maximális fájlméret: 5 MB.';
            } else {
                $imgDir = __DIR__ . '/../images/';
                if (!is_dir($imgDir)) mkdir($imgDir, 0755, true);
                $safe  = preg_replace('/[^a-zA-Z0-9._-]/', '-', pathinfo($origName, PATHINFO_FILENAME));
                $fname = $safe . '-' . time() . '.' . $ext;
                if (move_uploaded_file($_FILES['upload_img']['tmp_name'], $imgDir . $fname)) {
                    $msg = "✅ Kép feltöltve: $fname";
                } else {
                    $err = 'Feltöltés sikertelen (írási jog?).';
                }
            }
        }
        // ── Képtörlés ─────────────────────────────────────────────────────────
        if (isset($_POST['del_image'])) {
            $fname = basename(trim($_POST['del_image'] ?? ''));
            $allowedExts = ['jpg','jpeg','png','webp','gif'];
            $ext = strtolower(pathinfo($fname, PATHINFO_EXTENSION));
            if ($fname && in_array($ext, $allowedExts)) {
                $imgPath = __DIR__ . '/../images/' . $fname;
                if (file_exists($imgPath)) {
                    unlink($imgPath);
                    $msg = "🗑️ Kép törölve: $fname";
                }
            }
        }
    }
}

// ── PENDING REGISZTRÁCIÓK ─────────────────────────────────────────────────────
if ($tab === 'pending' && canDo('masters')) {
    if ($action === 'approve-mester' && $id) {
        $pendings = readJson(PENDING_MESTER_FILE);
        $found = null;
        foreach ($pendings as &$p) {
            if ($p['id'] === $id) {
                $p['status'] = 'approved';
                $p['approvedAt'] = nowStr();
                $found = $p;
                break;
            }
        }
        unset($p);
        if ($found) {
            $newMaster = [
                'id'          => 0, // ideiglenes, merge-nél felülíródik
                'name'        => trim(($found['firstName'] ?? '') . ' ' . ($found['lastName'] ?? '')),
                'category'    => $found['categorySlug'] ?? '',
                'city'        => $found['city'] ?? '',
                'county'      => $found['county'] ?? '',
                'zipCode'     => $found['zipCode'] ?? null,
                'phone'       => $found['phone'] ?? '',
                'email'       => $found['email'] ?? '',
                'description' => $found['description'] ?? '',
                'whatsapp'    => $found['whatsapp'] ?? null,
                'viber'       => $found['viber'] ?? null,
                'facebook'    => $found['facebook'] ?? null,
                'instagram'   => $found['instagram'] ?? null,
                'tiktok'      => $found['tiktok'] ?? null,
                'youtube'     => $found['youtube'] ?? null,
                'website'     => $found['website'] ?? null,
                'image'       => null,
                'views'       => 0,
                'likes'       => 0,
                'rating'      => '5.0',
                'isApproved'  => true,
                'approved'    => true,
                'status'      => 'approved',
                'rejected'    => false,
                'countryCode' => strtoupper(COUNTRY),
                'highlightColor' => null,
                'approvedAt'  => nowStr(),
                'createdAt'   => $found['createdAt'] ?? nowStr(),
                'source'      => 'php-admin',
                'submissionId' => strtoupper(COUNTRY) . ':master:' . (string)($found['id'] ?? ''),
            ];
            $masters = readAdminProfiles('masters');
            $existingIndex = findAdminProfileIndex($masters, $newMaster['submissionId'], $newMaster);
            if ($existingIndex !== null) {
                $newMaster['id'] = $masters[$existingIndex]['id'];
                $newMaster['createdAt'] = $masters[$existingIndex]['createdAt'] ?? $newMaster['createdAt'];
                $masters[$existingIndex] = array_merge($masters[$existingIndex], $newMaster);
            } else {
                $newMaster['id'] = nextAdminProfileId('masters');
                $masters[] = $newMaster;
            }
            $masters = writeAdminProfiles('masters', $masters);
            if (!$GLOBALS['profileWriteConflict']) {
                writeJson(PENDING_MESTER_FILE, $pendings);
                // Aktivációs email küldése az ügyfélnek
                $mesterName = trim(($found['firstName'] ?? '') . ' ' . ($found['lastName'] ?? ''));
                sendActivationEmail($found['email'] ?? '', $mesterName ?: 'Kedves Mester', 'mester');
                $msg = 'Mester jóváhagyva! Email értesítő elküldve az ügyfélnek. Megjelenik az oldalon.';
            }
        }
        $action = '';
    }
    if ($action === 'save-munkas-edit' && $_SERVER['REQUEST_METHOD'] === 'POST' && isAdmin()) {
        $pendings = readJson(PENDING_MUNKAS_FILE);
        foreach ($pendings as &$p) {
            if ((int)($p['id'] ?? 0) === $id) {
                $p['name']        = trim($_POST['name']        ?? $p['name']        ?? '');
                $p['phone']       = trim($_POST['phone']       ?? $p['phone']       ?? '');
                $p['email']       = trim($_POST['email']       ?? $p['email']       ?? '');
                $p['city']        = trim($_POST['city']        ?? $p['city']        ?? '');
                $p['county']      = trim($_POST['county']      ?? $p['county']      ?? '');
                $p['specialty']   = trim($_POST['specialty']   ?? $p['specialty']   ?? '');
                $p['workHistory'] = trim($_POST['workHistory'] ?? $p['workHistory'] ?? '');
                $p['bio']         = trim($_POST['bio']         ?? '') ?: null;
                $p['whatsapp']    = trim($_POST['whatsapp']    ?? '') ?: null;
                break;
            }
        }
        unset($p);
        writeJson(PENDING_MUNKAS_FILE, $pendings);
        $msg = 'Munkakereső adatai módosítva.'; $action = '';
    }
    if ($action === 'reject-mester' && $id) {
        $checks = (array)($_POST['reject_reasons'] ?? []);
        $free   = trim($_POST['reason'] ?? '');
        $reason = buildRejectReasons($checks, $free);
        $pendings = readJson(PENDING_MESTER_FILE);
        $found = null;
        foreach ($pendings as &$p) {
            if ($p['id'] === $id) {
                $p['status']       = 'rejected';
                $p['rejectedAt']   = nowStr();
                $p['rejectReason'] = $reason;
                $p['rejectReasons']= $checks;
                $found = $p; break;
            }
        }
        unset($p);
        writeJson(PENDING_MESTER_FILE, $pendings);
        if ($found && !empty($found['email']) && $reason) {
            $name = trim(($found['firstName']??'').' '.($found['lastName']??'')) ?: 'Kedves Mester';
            sendRejectionEmail($found['email'], $name, 'Mester regisztráció — ' . h($found['categorySlug']??''), $reason);
        }
        $msg = 'Mester regisztráció elutasítva.'; $action = '';
    }
    if ($action === 'save-mester-edit' && $_SERVER['REQUEST_METHOD'] === 'POST' && isAdmin()) {
        $pendings = readJson(PENDING_MESTER_FILE);
        foreach ($pendings as &$p) {
            if ((int)($p['id'] ?? 0) === $id) {
                $p['firstName']    = trim($_POST['firstName']   ?? $p['firstName']   ?? '');
                $p['lastName']     = trim($_POST['lastName']    ?? $p['lastName']    ?? '');
                $p['displayName']  = trim($_POST['displayName'] ?? $p['displayName'] ?? '') ?: null;
                $p['phone']        = trim($_POST['phone']        ?? $p['phone']       ?? '');
                $p['email']        = trim($_POST['email']        ?? $p['email']       ?? '');
                $p['city']         = trim($_POST['city']         ?? $p['city']        ?? '');
                $p['county']       = trim($_POST['county']       ?? $p['county']      ?? '');
                $p['description']  = trim($_POST['description']  ?? $p['description'] ?? '');
                $p['categorySlug'] = trim($_POST['categorySlug'] ?? $p['categorySlug'] ?? '');
                $p['whatsapp']     = trim($_POST['whatsapp']     ?? '') ?: null;
                $p['facebook']     = trim($_POST['facebook']     ?? '') ?: null;
                $p['instagram']    = trim($_POST['instagram']    ?? '') ?: null;
                $p['tiktok']       = trim($_POST['tiktok']       ?? '') ?: null;
                $p['youtube']      = trim($_POST['youtube']      ?? '') ?: null;
                $p['website']      = trim($_POST['website']      ?? '') ?: null;
                break;
            }
        }
        unset($p);
        writeJson(PENDING_MESTER_FILE, $pendings);
        $msg = 'Mester adatai módosítva.'; $action = '';
    }
    if ($action === 'approve-munkas' && $id) {
        $pendings = readJson(PENDING_MUNKAS_FILE);
        $found = null;
        foreach ($pendings as &$p) {
            if ((int)($p['id'] ?? 0) === $id && ($p['status'] ?? 'pending') === 'pending') {
                if (array_key_exists('name', $_POST)) {
                    $p['name'] = trim($_POST['name'] ?? $p['name'] ?? '');
                    $p['phone'] = trim($_POST['phone'] ?? $p['phone'] ?? '');
                    $p['whatsapp'] = trim($_POST['whatsapp'] ?? '') ?: null;
                    $p['email'] = trim($_POST['email'] ?? $p['email'] ?? '');
                    $p['city'] = trim($_POST['city'] ?? $p['city'] ?? '');
                    $p['county'] = trim($_POST['county'] ?? $p['county'] ?? '');
                    $p['specialty'] = trim($_POST['specialty'] ?? $p['specialty'] ?? '');
                    $p['workHistory'] = trim($_POST['workHistory'] ?? $p['workHistory'] ?? '');
                    $p['bio'] = trim($_POST['bio'] ?? $p['bio'] ?? '');
                }
                $found = $p;
                break;
            }
        }
        unset($p);
        if ($found) {
            $hasSubcategorySelection = isset($found['subcategoryId']) && $found['subcategoryId'] !== '';
            $parsedSubcategoryId = filter_var($found['subcategoryId'] ?? null, FILTER_VALIDATE_INT);
            $invalidSubcategorySelection = $hasSubcategorySelection && ($parsedSubcategoryId === false || $parsedSubcategoryId < 1);
            $selectedSubcategoryId = $invalidSubcategorySelection ? 0 : (int)($parsedSubcategoryId ?: 0);
            $subcategoryCatalogError = false;
            try {
                $currentSubcategory = currentPublishedSubcategory($found);
            } catch (Throwable $e) {
                $currentSubcategory = null;
                $subcategoryCatalogError = true;
            }
            if ($subcategoryCatalogError) {
                $msg = 'The country subcategory catalog is unavailable or invalid. Approval was blocked and the submission remains pending.';
                $msgType = 'danger';
                $action = '';
            } elseif ($hasSubcategorySelection && ($invalidSubcategorySelection || $currentSubcategory === null)) {
                $msg = 'This submission selected a child category that is no longer published for its country and category. It remains pending.';
                $msgType = 'warning';
                $action = '';
            } else {
            foreach ($pendings as &$pendingWorker) {
                if ((int)($pendingWorker['id'] ?? 0) === $id) {
                    $pendingWorker['status'] = 'approved';
                    $pendingWorker['approvedAt'] = nowStr();
                    break;
                }
            }
            unset($pendingWorker);
            $newWorker = [
                'id'          => 0,
                'submissionId' => COUNTRY . ':' . (int)$found['id'],
                'name'        => $found['name'] ?? '',
                'email'       => $found['email'] ?? '',
                'phone'       => $found['phone'] ?? '',
                'specialty'   => $found['specialty'] ?? '',
                'specificSpecialty' => $found['specificSpecialty'] ?? $found['specialty'] ?? '',
                'specificSpecialtySlug' => $found['specialtySlug'] ?? '',
                'subcategoryId' => $selectedSubcategoryId > 0 ? $selectedSubcategoryId : null,
                'subcategory' => $selectedSubcategoryId > 0 ? (string)$currentSubcategory['name'] : '',
                'category'    => $found['category'] ?? '',
                'categorySlug' => $found['categoryGroupSlug'] ?? '',
                'country'     => $found['country'] ?? (COUNTRY === 'at' ? 'Österreich' : 'Deutschland'),
                'countryCode' => strtoupper(COUNTRY),
                'county'      => $found['county'] ?? '',
                'city'        => $found['city'] ?? '',
                'birthYear'   => $found['birthYear'] ?? null,
                'workType'    => $found['workType'] ?? 'full',
                'workHistory' => $found['workHistory'] ?? '',
                'workConstraints' => $found['workConstraints'] ?? '',
                'bio'         => $found['bio'] ?? '',
                'whatsapp'    => $found['whatsapp'] ?? null,
                'viber'       => $found['viber'] ?? null,
                'isApproved'  => true,
                'status'      => 'approved',
                'approvedAt'  => nowStr(),
                'createdAt'   => nowStr(),
                'source'      => 'php-admin',
            ];
            if (array_key_exists('publicSearchConsent', $found) && is_bool($found['publicSearchConsent'])) {
                $newWorker['publicSearchConsent'] = $found['publicSearchConsent'];
            }
            $workers = readAdminProfiles('workers');
            $existingWorkerIndex = findAdminProfileIndex($workers, $newWorker['submissionId'], $newWorker);
            if ($existingWorkerIndex === null) {
                $newWorker['id'] = nextAdminProfileId('workers');
                $workers[] = $newWorker;
            } else {
                $newWorker['id'] = $workers[$existingWorkerIndex]['id'];
                $newWorker['createdAt'] = $workers[$existingWorkerIndex]['createdAt'] ?? $newWorker['createdAt'];
                $workers[$existingWorkerIndex] = array_merge($workers[$existingWorkerIndex], $newWorker);
            }
            $workers = writeAdminProfiles('workers', $workers);
            if (!$GLOBALS['profileWriteConflict']) {
                writeJson(PENDING_MUNKAS_FILE, $pendings);
                // Aktivációs email küldése a munkakeresőnek
                sendActivationEmail($found['email'] ?? '', $found['name'] ?? 'Kedves Munkakereső', 'munkas');
                $msg = 'Munkakereső jóváhagyva! Email értesítő elküldve. Megjelenik az oldalon.';
            }
            }
        }
        $action = '';
    }
    if ($action === 'reject-munkas' && $id) {
        $checks = (array)($_POST['reject_reasons'] ?? []);
        $free   = trim($_POST['reason'] ?? '');
        $reason = buildRejectReasons($checks, $free);
        $pendings = readJson(PENDING_MUNKAS_FILE);
        $found = null;
        foreach ($pendings as &$p) {
            if ($p['id'] === $id) {
                $p['status']        = 'rejected';
                $p['rejectedAt']    = nowStr();
                $p['rejectReason']  = $reason;
                $p['rejectReasons'] = $checks;
                $found = $p; break;
            }
        }
        unset($p);
        writeJson(PENDING_MUNKAS_FILE, $pendings);
        if ($found && !empty($found['email']) && $reason) {
            sendRejectionEmail($found['email'], $found['name'] ?? 'Kedves Munkakereső', 'Munkakereső regisztráció — ' . h($found['specialty']??''), $reason);
        }
        $msg = 'Munkakereső elutasítva.'; $action = '';
    }
    if ($action === 'reject-megrendelo' && $id) {
        $checks = (array)($_POST['reject_reasons'] ?? []);
        $free   = trim($_POST['reason'] ?? '');
        $reason = buildRejectReasons($checks, $free);
        $pendings = readJson(PENDING_MEGRENDELO_FILE);
        foreach ($pendings as &$p) {
            if ($p['id'] === $id) {
                $p['status']        = 'rejected';
                $p['rejectedAt']    = nowStr();
                $p['rejectReason']  = $reason;
                $p['rejectReasons'] = $checks;
                break;
            }
        }
        unset($p);
        writeJson(PENDING_MEGRENDELO_FILE, $pendings);
        $msg = 'Megrendelő elutasítva.'; $action = '';
    }
    if ($action === 'add-suggested-category') {
        $catName = trim(urldecode($_GET['cat'] ?? ''));
        if ($catName) {
            $extraCats = readJson(EXTRA_CATEGORIES_FILE);
            $exists = false;
            foreach ($extraCats as $ec) {
                if (mb_strtolower($ec['name'] ?? '') === mb_strtolower($catName)) { $exists = true; break; }
            }
            if (!$exists) {
                $extraCats[] = ['name' => $catName, 'group' => 'egyeb', 'addedAt' => nowStr()];
                writeJson(EXTRA_CATEGORIES_FILE, $extraCats);
                $msg = "✅ \"$catName\" kategória hozzáadva a listához!";
            } else {
                $msg = "⚠️ Ez a kategória már szerepel a listában.";
            }
        }
        $action = '';
    }
}

// ── BEÁLLÍTÁSOK ───────────────────────────────────────────────────────────────
if ($tab === 'settings' && isAdmin()) {
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['save_settings'])) {
        $settings = [
            'site_name'       => trim($_POST['site_name'] ?? ''),
            'tagline'         => trim($_POST['tagline'] ?? ''),
            'contact_email'   => trim($_POST['contact_email'] ?? ''),
            'contact_phone'   => trim($_POST['contact_phone'] ?? ''),
            'insurance_email' => trim($_POST['insurance_email'] ?? 'hajnal.luca@generalimail.hu'),
            'facebook'        => trim($_POST['facebook'] ?? ''),
            'instagram'       => trim($_POST['instagram'] ?? ''),
            'tiktok'          => trim($_POST['tiktok'] ?? ''),
            'youtube'         => trim($_POST['youtube'] ?? ''),
            'footer_note'     => trim($_POST['footer_note'] ?? ''),
        ];
        writeJson(SETTINGS_FILE, $settings);
        // Azonnali hatás a weboldalon: data/site-settings.json-ba is írunk
        $publicSettingsFile = DATA_DIR . 'site-settings.json';
        // Betöltjük az aktuális site-config.json-t (phone, email, sliders stb.) és merge-eljük
        $currentSiteConfig = readJson(SITECONFIG_FILE);
        $publicSettings = [
            'phone'           => $currentSiteConfig['phone']           ?? '+36 30 654 7123',
            'email'           => $currentSiteConfig['email']           ?? 'info@fachmeister.eu',
            'insurance_email' => $currentSiteConfig['insurance_email'] ?? 'info@fachmeister.eu',
            'address'         => $currentSiteConfig['address']         ?? '',
            'facebook'        => $settings['facebook'],
            'instagram'       => $settings['instagram'],
            'tiktok'          => $settings['tiktok'],
            'youtube'         => $settings['youtube'],
            'sliders'         => $currentSiteConfig['sliders']         ?? [],
        ];
        writeJson($publicSettingsFile, $publicSettings);
        $msg = 'Beállítások mentve — a social linkek azonnal megjelennek a weboldalon!';
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// ADATOK BETÖLTÉSE RENDERINGHEZ
// ═══════════════════════════════════════════════════════════════════════════════
$masters      = readAdminProfiles('masters');
$workers      = readAdminProfiles('workers');
$jobs         = country_job_read_admin_jobs(COUNTRY, ADM_DIR);
$articles     = readJson(ARTICLES_FILE);
$banners      = readJson(BANNERS_FILE);
$mods         = readJson(MODS_FILE);
$settings     = readJson(SETTINGS_FILE);
$authUser     = getAuthUser();
$catsData     = readJson(CATEGORIES_DATA_FILE);
$catPages     = readJson(CATEGORY_PAGES_FILE);
try {
    $subcategoriesData = readSubcategoryCatalog();
} catch (Throwable $e) {
    $subcategoriesData = [];
    if ($tab === 'subcategories') {
        $msg = 'The subcategory catalog cannot be read safely; no catalog changes were made.';
        $msgType = 'danger';
    }
}

$pendingMesterek    = array_values(array_filter(readJson(PENDING_MESTER_FILE),    fn($p) => ($p['status'] ?? 'pending') === 'pending'));
$pendingMunkasok    = array_values(array_filter(readJson(PENDING_MUNKAS_FILE),    fn($p) => ($p['status'] ?? 'pending') === 'pending'));
$pendingMegrendelok = array_values(array_filter(readJson(PENDING_MEGRENDELO_FILE),fn($p) => ($p['status'] ?? 'pending') === 'pending'));
$totalPending = count($pendingMesterek) + count($pendingMunkasok) + count($pendingMegrendelok);

// Kategória javaslatok összegyűjtése (összes mester regisztrációból)
$allMesterPendings   = readJson(PENDING_MESTER_FILE);
$approvedExtraCatLow = array_map(fn($ec) => mb_strtolower($ec['name'] ?? ''), readJson(EXTRA_CATEGORIES_FILE));
$catSuggestions = []; $seenSugLow = [];
foreach ($allMesterPendings as $pm) {
    $sug = trim($pm['suggestedCategory'] ?? '');
    $sugLow = mb_strtolower($sug);
    if ($sug && !in_array($sugLow, $approvedExtraCatLow) && !in_array($sugLow, $seenSugLow)) {
        $catSuggestions[] = [
            'name'        => $sug,
            'suggestedBy' => trim(($pm['firstName']??'').' '.($pm['lastName']??'')),
            'email'       => $pm['email'] ?? '',
            'createdAt'   => $pm['createdAt'] ?? '',
        ];
        $seenSugLow[] = $sugLow;
    }
}

// Hirdetés szűrők
$protectedPendingJobs = array_values(array_filter(
    country_job_read_pending_jobs(COUNTRY, ADM_DIR),
    fn($job) => ($job['status'] ?? '') === 'pending'
));
$protectedPendingRows = array_map(function ($job) {
    $job['protectedPending'] = true;
    $job['protectedPendingId'] = (int)($job['id'] ?? 0);
    return $job;
}, $protectedPendingJobs);
$pendingJobs  = array_merge(
    array_values(array_filter($jobs, fn($j) => empty($j['approved']) && empty($j['rejected']))),
    $protectedPendingRows
);
$approvedJobs = array_filter($jobs, fn($j) => !empty($j['approved']));
$rejectedJobs = array_filter($jobs, fn($j) => !empty($j['rejected']));
$expiredJobs  = array_filter($jobs, fn($j) => !empty($j['approved']) && !empty($j['expiresAt']) && isExpired($j['expiresAt']));

$CATEGORIES = [
    'Villanyszerelő','Vízvezetékszerelő','Gázszerelő-fűtésszerelő','Kőműves','Vakoló',
    'Gipszkartonozó','Festő-mázoló','Burkoló-csempéző','Ács-tetőfedő','Asztalos',
    'Lakatos','Klíma-hőszivattyú','Kertész-tájrendező','Takarítás','Lomtalanítás',
    'Napelem telepítő','Napelem Kivitelezés és karbantartás',
    'Ház & Lakás Szolgáltatás','Egyéb Ház & Lakás',
    'Autószerelő','Autófényező','Gumiszerelő','Autószalonok',
    'Autó Szolgáltatás','Egyéb Autó & Jármű',
    'Fodrász','Körmös-manikűr','Kutyaszalon','Informatikus','Könyvelő','Fotós-videós',
    'Általános Szolgáltatás','Egyéb szolgáltatás',
];
// Admin által jóváhagyott extra kategóriák
foreach (readJson(EXTRA_CATEGORIES_FILE) as $ec) {
    if (!empty($ec['name']) && !in_array($ec['name'], $CATEGORIES)) $CATEGORIES[] = $ec['name'];
}
$COUNTIES = [
    'Budapest','Pest','Fejér','Komárom-Esztergom','Veszprém',
    'Győr-Moson-Sopron','Vas','Zala','Somogy','Tolna','Baranya',
    'Bács-Kiskun','Csongrád-Csanád','Békés','Jász-Nagykun-Szolnok',
    'Hajdú-Bihar','Szabolcs-Szatmár-Bereg','Borsod-Abaúj-Zemplén','Heves','Nógrád'
];
$ARTICLE_CATS = ['Villanyszerelés','Vízszerelés','Festés','Kőműves','Általános','Jogi tanácsok','Pénzügy','Őszi-téli','Tavaszi-nyári'];
$BANNER_PAGES = [
    'home_hero'         => '🏠 Főoldal – Hero alatti sáv',
    'home_billboard'    => '🏠 Főoldal – Billboard (középső)',
    'home_sidebar'      => '🏠 Főoldal – Jobb oldalsáv',
    'home_floating'     => '🏠 Főoldal – Lebegő hirdetés',
    'masters_top'       => '👷 Fachmeisterek – Fejléc sáv',
    'masters_left'      => '👷 Fachmeisterek – Bal oldalsáv',
    'masters_right'     => '👷 Fachmeisterek – Jobb oldalsáv',
    'munkaborze_top'    => '📋 Munkabörze – Fejléc sáv',
    'munkaborze_side'   => '📋 Munkabörze – Oldalsáv',
    'tips_top'          => '📚 Tippek & Trükkök – Fejléc',
    'all_leaderboard'   => '🌐 Minden oldal – Fejléc sáv',
    'all_floating'      => '🌐 Minden oldal – Lebegő',
];
$BANNER_TYPES = [
    'leaderboard' => '📏 Leaderboard (970×90)',
    'billboard'   => '📺 Billboard (970×250)',
    'sidebar'     => '📌 Sidebar (300×250)',
    'mobile'      => '📱 Mobil (320×100)',
    'interstitial'=> '🖼️ Közepes (468×60)',
];
$PERMS_LIST = [
    'masters'  => '👷 Mesterek kezelése',
    'workers'  => '🔧 Munkások kezelése',
    'jobs'     => '📋 Hirdetések moderálása',
    'articles' => '📚 Tippek & Trükkök',
    'banners'  => '🖼️ Bannerek kezelése',
];

function selField(array $opts, string $name, string $sel, string $lbl, bool $req = false): void {
    $r = $req ? ' required' : '';
    echo "<label class='form-label fw-bold'>{$lbl}</label><select name='{$name}' class='form-select mb-2'{$r}><option value=''>Válasszon…</option>";
    foreach ($opts as $k => $v) {
        $val = is_int($k) ? $v : $k;
        $label = is_int($k) ? $v : $v;
        $s = ($val === $sel) ? ' selected' : '';
        echo "<option value='" . h($val) . "'{$s}>" . h($label) . "</option>";
    }
    echo "</select>";
}
?>
<!DOCTYPE html>
<html lang="hu">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>FACHMEISTER Admin v4</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<style>
  :root{--navy:#0f1f4a;--orange:#f97316;--gold:#fbbf24}
  body{background:#f1f5f9;font-family:'Segoe UI',sans-serif;font-size:.91rem}
  .sidebar{width:230px;min-height:100vh;background:var(--navy);position:fixed;top:0;left:0;z-index:100;display:flex;flex-direction:column;overflow-y:auto}
  .sidebar .brand{padding:1.3rem 1.1rem;border-bottom:1px solid rgba(255,255,255,.1)}
  .szak{color:var(--orange);font-weight:900;font-size:1.3rem}.mester{color:#fff;font-weight:900;font-size:1.05rem}
  .sidebar nav a{display:flex;align-items:center;gap:.6rem;padding:.65rem 1.1rem;color:rgba(255,255,255,.65);text-decoration:none;border-left:3px solid transparent;transition:.15s;font-weight:600;font-size:.85rem}
  .sidebar nav a:hover,.sidebar nav a.active{color:#fff;background:rgba(255,255,255,.1);border-left-color:var(--orange)}
  .badge-cnt{margin-left:auto;font-size:.7rem;background:rgba(255,255,255,.15);padding:.2em .5em;border-radius:.4rem}
  .nav-sep{padding:.5rem 1.1rem;font-size:.67rem;font-weight:700;color:rgba(255,255,255,.28);text-transform:uppercase;letter-spacing:.08em;margin-top:.4rem}
  .sidebar-footer{margin-top:auto;padding:.9rem 1.1rem;border-top:1px solid rgba(255,255,255,.1)}
  .main{margin-left:230px;padding:1.6rem}
  .topbar{background:#fff;border-radius:.9rem;padding:.8rem 1.2rem;margin-bottom:1.3rem;box-shadow:0 1px 6px rgba(0,0,0,.06);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.5rem}
  .stat-card{background:#fff;border-radius:.9rem;padding:1.1rem 1.3rem;box-shadow:0 1px 7px rgba(0,0,0,.07);display:flex;justify-content:space-between;align-items:center}
  .stat-card .num{font-size:2rem;font-weight:900;color:var(--navy)}.stat-card .lbl{font-size:.72rem;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:.05em}
  .stat-card .ic{font-size:1.9rem;opacity:.13}
  .tbl-card{background:#fff;border-radius:.9rem;padding:1.1rem;box-shadow:0 1px 7px rgba(0,0,0,.07)}
  .form-card{background:#fff;border-radius:.9rem;padding:1.5rem;box-shadow:0 1px 7px rgba(0,0,0,.07);max-width:760px}
  .btn-orange{background:var(--orange)!important;border:none!important;color:#fff!important;font-weight:700}
  .btn-orange:hover{background:#ea6c0a!important}
  .bc{font-size:.7rem;font-weight:700;padding:.25em .6em;border-radius:.4rem}
  .bc-cat{background:#eff6ff;color:#1e3a8a}
  .bc-ok{background:#dcfce7;color:#166534}
  .bc-pend{background:#fef9c3;color:#7c4d00}
  .bc-rej{background:#fee2e2;color:#991b1b}
  .bc-exp{background:#f3e8ff;color:#6b21a8}
  .bc-off{background:#f1f5f9;color:#64748b}
  .search-box{max-width:290px}
  textarea.form-control{resize:vertical;min-height:120px}
  .perm-check{display:flex;flex-wrap:wrap;gap:.5rem}
  .perm-check label{display:flex;align-items:center;gap:.4rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:.5rem;padding:.35rem .7rem;font-size:.82rem;font-weight:600;cursor:pointer}
  .perm-check input:checked + span{color:var(--orange)}
  .duration-btns{display:flex;flex-wrap:wrap;gap:.5rem;margin-bottom:.5rem}
  .duration-btns label{cursor:pointer}
  .duration-btns input[type=radio]{display:none}
  .duration-btns .db-btn{padding:.4rem .9rem;border:2px solid #e2e8f0;border-radius:.5rem;font-weight:700;font-size:.83rem;transition:.15s}
  .duration-btns input[type=radio]:checked ~ .db-btn{border-color:var(--orange);background:var(--orange);color:#fff}
  .approve-modal{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:999;display:none;align-items:center;justify-content:center}
  .approve-modal.show{display:flex}
  .approve-box{background:#fff;border-radius:1rem;padding:1.8rem;max-width:440px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.3)}
</style>
<link rel="stylesheet" href="/css/admin-network.css?v=1"><link rel="stylesheet" href="/css/tips-paper-theme-2d24e0921843.css" data-country-tips-style="true">
<script defer src="/js/tips-paper-theme-9a3cd51f5b03.js" data-country-tips-script="true"></script>
</head>
<body <?= $tab === 'brand-logos' ? 'data-logo-media-page="true"' : '' ?>>

<!-- ── SIDEBAR ── -->
<div class="sidebar">
  <div class="brand">
    <span class="szak">FACH</span><span class="mester">MEISTER</span>
    <div style="font-size:.72rem;color:rgba(255,255,255,.55);margin-top:.2rem;font-weight:700"><?= COUNTRY_LABEL ?></div>
    <div style="font-size:.62rem;color:rgba(255,255,255,.28);margin-top:.1rem">Admin Panel v4</div>
    <a href="<?= SITE_URL ?>/admin/<?= COUNTRY === 'at' ? 'de' : 'at' ?>/" style="display:block;font-size:.68rem;color:#f97316;margin-top:.3rem">
      Wechseln zu <?= COUNTRY === 'at' ? '🇩🇪 Deutschland' : '🇦🇹 Österreich' ?>
    </a>
  </div>
  <nav class="mt-1">
    <?php if (isAdmin()): ?><a href="?tab=online-market" class="<?= $tab==='online-market'?'active':'' ?>">Online-Marktplatz und Vermietung</a><?php endif; ?>
    <a href="?tab=dashboard" class="<?= $tab==='dashboard'?'active':'' ?>">📊 Dashboard</a>
    <a data-logo-media-nav="true" href="?tab=brand-logos" class="<?= $tab==='brand-logos'?'active':'' ?>">Arculati logók és nyomdai fájlok</a>
    <div class="nav-sep">Tartalom</div>
    <?php if (canDo('masters')): ?>
    <a href="?tab=masters" class="<?= $tab==='masters'?'active':'' ?>">👷 Mesterek <span class="badge-cnt"><?= count($masters) ?></span></a>
    <?php endif; ?>
    <?php if (canDo('workers')): ?>
    <a href="?tab=workers" class="<?= $tab==='workers'?'active':'' ?>">🔧 Munkások <span class="badge-cnt"><?= count($workers) ?></span></a>
    <?php endif; ?>
    <?php if (canDo('jobs')): ?>
    <a href="?tab=jobs" class="<?= $tab==='jobs'?'active':'' ?>">📋 Hirdetések
      <?php $p = count($pendingJobs); if($p>0): ?><span class="badge-cnt" style="background:#f97316"><?= $p ?></span><?php endif; ?>
    </a>
    <?php endif; ?>
    <?php if (canDo('masters')): ?>
    <a href="?tab=pending" class="<?= $tab==='pending'?'active':'' ?>">🔔 Regisztrációk
      <?php if($totalPending>0): ?><span class="badge-cnt" style="background:#f97316"><?= $totalPending ?></span><?php endif; ?>
    </a>
    <?php endif; ?>
    <?php if (canDo('articles')): ?>
    <a href="?tab=articles" class="<?= $tab==='articles'?'active':'' ?>">📚 Tippek & Trükkök <span class="badge-cnt"><?= count($articles) ?></span></a>
    <?php endif; ?>
    <?php if (canDo('banners')): ?>
    <a href="?tab=banners" class="<?= $tab==='banners'?'active':'' ?>">🖼️ Bannerek <span class="badge-cnt"><?= count($banners) ?></span></a>
    <?php endif; ?>
    <?php if (isAdmin()): ?>
    <a href="?tab=analytics" class="<?= $tab==='analytics'?'active':'' ?>">📈 Analitika</a>
    <div class="nav-sep">Kategóriák</div>
    <?php if (isAdmin()): ?><a href="?tab=category-manager">Kategóriakezelő – mesterek és munkások</a><?php endif; ?>
<a href="?tab=categories" class="<?= $tab==='categories'?'active':'' ?>">📂 Kategóriák <span class="badge-cnt"><?= count($catsData) ?></span></a>
    <?php if (canDo('field-sales')): ?><a href="?tab=field-sales" class="<?= $tab==='field-sales'?'active':'' ?>">Üzenetsablonok / Field-Sales</a><?php endif; ?>
    <a href="?tab=subcategories" class="<?= $tab==='subcategories'?'active':'' ?>">↳ Unterkategorien</a>
    <a href="?tab=category-seo" class="<?= $tab==='category-seo'?'active':'' ?>">📄 Kategória leírások <span class="badge-cnt"><?= count($catPages) ?></span></a>
    <div class="nav-sep">Adminisztráció</div>
    <a href="?tab=mods" class="<?= $tab==='mods'?'active':'' ?>">👤 Moderátorok <span class="badge-cnt"><?= count($mods) ?></span></a>
    <a href="?tab=content" class="<?= $tab==='content'?'active':'' ?>">✏️ Oldaltartalom</a>
    <a href="?tab=info-strip" class="<?= $tab==='info-strip'?'active':'' ?>">📣 Info sáv</a>
    <a href="?tab=settings" class="<?= $tab==='settings'?'active':'' ?>">⚙️ Beállítások</a>
    <?php endif; ?>
    <div class="nav-sep">Oldal</div>
    <a href="<?= SITE_URL ?>" target="_blank">🌐 Oldal megnyitása</a>
  </nav>
  <div class="sidebar-footer">
    <div style="color:rgba(255,255,255,.5);font-size:.75rem;margin-bottom:.5rem">👤 <?= h($authUser['name']) ?><?= $authUser['role']==='moderator' ? ' (moderátor)' : '' ?></div>
    <form method="post"><button name="logout" class="btn btn-sm btn-outline-light w-100">🚪 Kilépés</button></form>
  </div>
</div>

<!-- ── MAIN ── -->
<div class="main">

<?php if ($msg): ?>
<div class="alert alert-<?= $msgType === 'danger' ? 'danger' : 'success' ?> alert-dismissible fade show rounded-3 shadow-sm">
  <?= $msgType === 'success' ? '✅ ' : '❌ ' ?><?= h($msg) ?> <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
</div>
<?php endif; ?>

<?php
// ══════════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════════════════════════
if ($tab === 'brand-logos' && canDo('brand-logos')) { require __DIR__ . '/logo-media-admin.php'; }
if ($tab === 'field-sales' && canDo('field-sales')) { require __DIR__ . '/field-sales.php'; }
if ($tab === 'dashboard'): ?>
<div class="topbar"><h5 class="mb-0 fw-black" style="color:var(--navy)">📊 Dashboard</h5><span class="text-muted small"><?= date('Y. F j. l') ?></span></div>
<div class="row g-3 mb-4">
  <div class="col-6 col-md-3"><div class="stat-card"><div><div class="num"><?= count($masters) ?></div><div class="lbl">Mesterek</div></div><div class="ic">👷</div></div></div>
  <div class="col-6 col-md-3"><div class="stat-card"><div><div class="num"><?= count($workers) ?></div><div class="lbl">Munkások</div></div><div class="ic">🔧</div></div></div>
  <div class="col-6 col-md-3"><div class="stat-card"><div><div class="num" style="color:<?= count($pendingJobs)>0?'var(--orange)':'var(--navy)' ?>"><?= count($pendingJobs) ?></div><div class="lbl">Jóváhagyásra vár</div></div><div class="ic">⏳</div></div></div>
  <div class="col-6 col-md-3"><div class="stat-card"><div><div class="num"><?= count($approvedJobs) ?></div><div class="lbl">Aktív hirdetés</div></div><div class="ic">📋</div></div></div>
</div>
<div class="row g-3 mb-3">
  <div class="col-6 col-md-3"><div class="stat-card"><div><div class="num"><?= count(array_filter($articles, fn($a) => !empty($a['published']))) ?></div><div class="lbl">Publikált cikk</div></div><div class="ic">📚</div></div></div>
  <div class="col-6 col-md-3"><div class="stat-card"><div><div class="num"><?= count(array_filter($banners, fn($b) => !empty($b['active']))) ?></div><div class="lbl">Aktív banner</div></div><div class="ic">🖼️</div></div></div>
  <div class="col-6 col-md-3"><div class="stat-card"><div><div class="num"><?= count(array_unique(array_column($masters,'city'))) ?></div><div class="lbl">Városok</div></div><div class="ic">📍</div></div></div>
  <div class="col-6 col-md-3"><div class="stat-card"><div><div class="num"><?= count($mods) ?></div><div class="lbl">Moderátorok</div></div><div class="ic">👤</div></div></div>
</div>
<?php if (count($pendingJobs) > 0): ?>
<div class="alert alert-warning rounded-3 shadow-sm">
  <strong>⚠️ <?= count($pendingJobs) ?> hirdetés vár jóváhagyásra!</strong>
  <a href="?tab=jobs&filter=pending" class="ms-2 btn btn-sm btn-warning fw-bold">Moderálás →</a>
</div>
<?php endif; ?>
<?php if ($totalPending > 0): ?>
<div class="alert alert-info rounded-3 shadow-sm">
  <strong>🔔 <?= $totalPending ?> új regisztráció vár jóváhagyásra!</strong>
  <?php if(count($pendingMesterek)>0): ?> <span class="badge bg-warning text-dark"><?= count($pendingMesterek) ?> mester</span><?php endif; ?>
  <?php if(count($pendingMunkasok)>0): ?> <span class="badge bg-info"><?= count($pendingMunkasok) ?> munkakereső</span><?php endif; ?>
  <?php if(count($pendingMegrendelok)>0): ?> <span class="badge bg-secondary"><?= count($pendingMegrendelok) ?> megrendelő</span><?php endif; ?>
  <a href="?tab=pending" class="ms-2 btn btn-sm btn-primary fw-bold">Jóváhagyás →</a>
</div>
<?php endif; ?>
<div class="row g-3">
  <div class="col-md-6"><div class="tbl-card">
    <h6 class="fw-black mb-3" style="color:var(--navy)">⏳ Jóváhagyásra váró hirdetések</h6>
    <?php if (empty($pendingJobs)): ?><p class="text-muted small mb-0">Nincs függő hirdetés ✅</p>
    <?php else: ?>
    <table class="table table-sm table-hover mb-2"><thead><tr><th>Cím</th><th>Kategória</th><th>Hirdető</th></tr></thead><tbody>
      <?php foreach (array_slice(array_values($pendingJobs),0,6) as $j): ?>
      <tr><td><a href="?tab=jobs&filter=pending" class="fw-bold text-decoration-none"><?= h($j['title']) ?></a></td><td><span class="bc bc-cat"><?= h($j['category']) ?></span><?php if (!empty($j['subcategory'])): ?><br><small><?= h($j['subcategory']) ?></small><?php endif; ?></td><td><?= h($j['posterName'] ?? '') ?></td></tr>
      <?php endforeach; ?>
    </tbody></table>
    <a href="?tab=jobs&filter=pending" class="btn btn-orange btn-sm">Összes moderálása →</a>
    <?php endif; ?>
  </div></div>
  <div class="col-md-6"><div class="tbl-card">
    <h6 class="fw-black mb-3" style="color:var(--navy)">👷 Utolsó 5 mester</h6>
    <table class="table table-sm table-hover mb-2"><thead><tr><th>Név</th><th>Kategória</th><th>Város</th></tr></thead><tbody>
      <?php foreach (array_slice(array_reverse($masters),0,5) as $m): ?>
      <tr><td class="fw-bold"><?= h($m['name']) ?></td><td><span class="bc bc-cat"><?= h($m['category']) ?></span></td><td><?= h($m['city']) ?></td></tr>
      <?php endforeach; ?>
    </tbody></table>
    <a href="?tab=masters&action=add" class="btn btn-orange btn-sm">+ Új mester</a>
  </div></div>
</div>

<?php
// ══════════════════════════════════════════════════════════════════════════════
// PENDING REGISZTRÁCIÓK
// ══════════════════════════════════════════════════════════════════════════════
elseif ($tab === 'pending'):
// ── Edit form — mester
$allPendingM  = readJson(PENDING_MESTER_FILE);
$editPM = ($action === 'edit-mester' && $id) ? (current(array_filter($allPendingM, fn($p) => (int)($p['id']??0) === $id)) ?: null) : null;
// ── Edit form — munkás
$allPendingW  = readJson(PENDING_MUNKAS_FILE);
$editPW = ($action === 'edit-munkas' && $id) ? (current(array_filter($allPendingW, fn($p) => (int)($p['id']??0) === $id)) ?: null) : null;
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">🔔 Beérkezett regisztrációk (<?= $totalPending ?>)</h5>
</div>

<?php if ($editPM): ?>
<div class="form-card mb-4">
  <div class="d-flex align-items-center gap-2 mb-3">
    <div class="fw-black fs-5" style="color:var(--navy)">✏️ Mester regisztráció szerkesztése</div>
    <span class="bc bc-pend ms-2">⏳ Jóváhagyásra vár</span>
  </div>
  <form method="post" action="?tab=pending&action=save-mester-edit&id=<?= $editPM['id'] ?>">
    <div class="row g-2">
      <div class="col-md-3"><label class="form-label fw-bold">Keresztnév *</label><input name="firstName" class="form-control" value="<?= h($editPM['firstName']??'') ?>" required></div>
      <div class="col-md-3"><label class="form-label fw-bold">Vezetéknév *</label><input name="lastName"  class="form-control" value="<?= h($editPM['lastName'] ??'') ?>" required></div>
      <div class="col-md-6"><label class="form-label fw-bold">Megjelenő név (opcionális)</label><input name="displayName" class="form-control" value="<?= h($editPM['displayName']??'') ?>" placeholder="Ha üres: Keresztnév Vezetéknév"></div>
      <div class="col-md-4"><label class="form-label fw-bold">Telefon *</label><input name="phone" class="form-control" value="<?= h($editPM['phone']??'') ?>" required></div>
      <div class="col-md-4"><label class="form-label fw-bold">WhatsApp</label><input name="whatsapp" class="form-control" value="<?= h($editPM['whatsapp']??'') ?>"></div>
      <div class="col-md-4"><label class="form-label fw-bold">Email *</label><input type="email" name="email" class="form-control" value="<?= h($editPM['email']??'') ?>" required></div>
      <div class="col-md-4"><label class="form-label fw-bold">Város *</label><input name="city" class="form-control" value="<?= h($editPM['city']??'') ?>" required></div>
      <div class="col-md-4"><?php selField($COUNTIES,'county',$editPM['county']??'','Megye *',true); ?></div>
      <div class="col-md-4"><?php selField($CATEGORIES,'categorySlug',$editPM['categorySlug']??'','Kategória *',true); ?></div>
      <div class="col-12"><label class="form-label fw-bold">Bemutatkozás</label><textarea name="description" class="form-control" rows="3"><?= h($editPM['description']??'') ?></textarea></div>
      <div class="col-md-6"><label class="form-label fw-bold">Facebook URL</label><input name="facebook"  class="form-control" value="<?= h($editPM['facebook'] ??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Instagram URL</label><input name="instagram" class="form-control" value="<?= h($editPM['instagram']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">TikTok URL</label><input name="tiktok"    class="form-control" value="<?= h($editPM['tiktok']   ??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">YouTube URL</label><input name="youtube"   class="form-control" value="<?= h($editPM['youtube']  ??'') ?>"></div>
      <div class="col-12"><label class="form-label fw-bold">Weboldal</label><input name="website" class="form-control" value="<?= h($editPM['website']??'') ?>"></div>
    </div>
    <div class="d-flex gap-2 mt-3">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=pending&action=approve-mester&id=<?= $editPM['id'] ?>" class="btn btn-success px-4" onclick="return confirm('Jóváhagyod a módosított adatokkal?')">✅ Mentés + Jóváhagyás</a>
      <a href="?tab=pending" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>

<?php elseif ($editPW): ?>
<div class="form-card mb-4">
  <div class="d-flex align-items-center gap-2 mb-3">
    <div class="fw-black fs-5" style="color:var(--navy)">✏️ Munkakereső regisztráció szerkesztése</div>
    <span class="bc bc-pend ms-2">⏳ Jóváhagyásra vár</span>
  </div>
  <form method="post" action="?tab=pending&action=save-munkas-edit&id=<?= $editPW['id'] ?>">
    <input type="hidden" name="csrf_token" value="<?= h($adminCsrfToken) ?>">
    <div class="row g-2">
      <div class="col-md-6"><label class="form-label fw-bold">Teljes név *</label><input name="name" class="form-control" value="<?= h($editPW['name']??'') ?>" required></div>
      <div class="col-md-3"><label class="form-label fw-bold">Telefon *</label><input name="phone" class="form-control" value="<?= h($editPW['phone']??'') ?>" required></div>
      <div class="col-md-3"><label class="form-label fw-bold">WhatsApp</label><input name="whatsapp" class="form-control" value="<?= h($editPW['whatsapp']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Email</label><input type="email" name="email" class="form-control" value="<?= h($editPW['email']??'') ?>"></div>
      <div class="col-md-3"><label class="form-label fw-bold">Város *</label><input name="city" class="form-control" value="<?= h($editPW['city']??'') ?>" required></div>
      <div class="col-md-3"><?php selField($COUNTIES,'county',$editPW['county']??'','Megye *',true); ?></div>
      <div class="col-md-6"><label class="form-label fw-bold">Szakterület *</label><input name="specialty" class="form-control" value="<?= h($editPW['specialty']??'') ?>" required></div>
      <div class="col-md-6"><label class="form-label fw-bold">Munkatapasztalat</label><input name="workHistory" class="form-control" value="<?= h($editPW['workHistory']??'') ?>"></div>
      <div class="col-12"><label class="form-label fw-bold">Rövid bemutatkozás</label><textarea name="bio" class="form-control" rows="3"><?= h($editPW['bio']??'') ?></textarea></div>
    </div>
    <div class="d-flex gap-2 mt-3">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <button type="submit" formaction="?tab=pending&action=approve-munkas&id=<?= $editPW['id'] ?>" class="btn btn-success px-4" onclick="return confirm('Jóváhagyod a módosított adatokkal?')">✅ Mentés + Jóváhagyás</button>
      <a href="?tab=pending" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>

<?php elseif ($totalPending === 0): ?>
<div class="tbl-card text-center py-5">
  <div style="font-size:3rem">✅</div>
  <h5 class="mt-3 text-muted">Nincs jóváhagyásra váró regisztráció</h5>
</div>
<?php else: ?>

<?php if (!empty($pendingMesterek)): ?>
<div class="tbl-card mb-4">
  <h6 class="fw-black mb-3" style="color:var(--navy)">👷 Mester regisztrációk (<?= count($pendingMesterek) ?>)</h6>
  <div class="table-responsive">
  <table class="table table-hover align-middle mb-0">
    <thead class="table-light"><tr>
      <th>Név / Cég</th><th>Email</th><th>Telefon</th><th>Kategória</th><th>Helyszín</th><th>Beérkezett</th><th>Műveletek</th>
    </tr></thead>
    <tbody>
    <?php foreach ($pendingMesterek as $pm): ?>
    <tr>
      <td>
        <div class="fw-bold"><?= h(trim(($pm['firstName']??'').' '.($pm['lastName']??''))) ?></div>
        <?php if(!empty($pm['companyName'])): ?><small class="text-muted"><?= h($pm['companyName']) ?></small><?php endif; ?>
        <?php if(!empty($pm['displayName'])): ?><div><small class="text-muted">Megjelenő: <?= h($pm['displayName']) ?></small></div><?php endif; ?>
      </td>
      <td><a href="mailto:<?= h($pm['email']??'') ?>"><?= h($pm['email']??'-') ?></a></td>
      <td><?= h($pm['phone']??'-') ?><?php if(!empty($pm['whatsapp'])): ?><br><small class="text-success">WA: <?= h($pm['whatsapp']) ?></small><?php endif; ?></td>
      <td>
        <span class="bc bc-cat"><?= h($pm['categorySlug']??'-') ?></span>
        <?php if(!empty($pm['suggestedCategory'])): ?>
        <br><span class="badge bg-warning text-dark mt-1" title="Javasolt kategória">💡 <?= h($pm['suggestedCategory']) ?></span>
        <?php endif; ?>
      </td>
      <td><?= h($pm['city']??'-') ?>, <?= h($pm['county']??'-') ?></td>
      <td><small class="text-muted"><?= h(substr($pm['createdAt']??'',0,16)) ?></small></td>
      <td>
        <div class="d-flex gap-1 flex-wrap">
          <a href="?tab=pending&action=approve-mester&id=<?= (int)$pm['id'] ?>" class="btn btn-success btn-sm fw-bold" onclick="return confirm('Jóváhagyod ezt a mestert?')">✅ Jóváhagyás</a>
          <button type="button" class="btn btn-outline-danger btn-sm" onclick="openPendingReject('reject-mester', <?= (int)$pm['id'] ?>, <?= h(json_encode(trim(($pm['firstName']??'').' '.($pm['lastName']??'')))) ?>)">❌ Elutasít</button>
          <a href="?tab=pending&action=edit-mester&id=<?= (int)$pm['id'] ?>" class="btn btn-outline-primary btn-sm">✏️ Szerkeszt</a>
          <button type="button" class="btn btn-outline-success btn-sm" title="Weboldali előnézet" onclick="openMasterPreview(<?= h(json_encode([
            'id'=> $pm['id'], 'name'=> trim(($pm['firstName']??'').' '.($pm['lastName']??'')),
            'category'=> $pm['categorySlug']??'', 'city'=> $pm['city']??'', 'county'=> $pm['county']??'',
            'phone'=> $pm['phone']??'', 'email'=> $pm['email']??'', 'description'=> $pm['description']??'',
            'imageUrl'=> $pm['imageUrl']??'', 'photos'=> $pm['photos']??[],
            'facebook'=> $pm['facebook']??'', 'instagram'=> $pm['instagram']??'',
            'tiktok'=> $pm['tiktok']??'', 'youtube'=> $pm['youtube']??'',
            'website'=> $pm['website']??'', 'whatsapp'=> $pm['whatsapp']??'',
            'views'=> 0, 'rating'=> 5, '_pending'=> true
          ], JSON_UNESCAPED_UNICODE)) ?>)">👁️ Előnézet</button>
        </div>
      </td>
    </tr>
    <?php if(!empty($pm['description'])): ?>
    <tr class="d-none table-light">
      <td colspan="7">
        <div class="px-3 py-2">
          <strong>Bemutatkozás:</strong> <?= h($pm['description']) ?><br>
          <?php if(!empty($pm['taxNumber'])): ?><strong>Adószám:</strong> <?= h($pm['taxNumber']) ?> &nbsp; <?php endif; ?>
          <?php if(!empty($pm['bankAccount'])): ?><strong>Bankszámla:</strong> <?= h($pm['bankAccount']) ?><br><?php endif; ?>
          <?php if(!empty($pm['facebook'])): ?><a href="<?= h($pm['facebook']) ?>" target="_blank" class="me-2">FB</a><?php endif; ?>
          <?php if(!empty($pm['instagram'])): ?><a href="<?= h($pm['instagram']) ?>" target="_blank" class="me-2">IG</a><?php endif; ?>
          <?php if(!empty($pm['tiktok'])): ?><a href="<?= h($pm['tiktok']) ?>" target="_blank" class="me-2">TT</a><?php endif; ?>
          <?php if(!empty($pm['youtube'])): ?><a href="<?= h($pm['youtube']) ?>" target="_blank">YT</a><?php endif; ?>
        </div>
      </td>
    </tr>
    <?php endif; ?>
    <?php endforeach; ?>
    </tbody>
  </table>
  </div>
</div>
<?php endif; ?>

<?php if (!empty($pendingMunkasok)): ?>
<div class="tbl-card mb-4">
  <h6 class="fw-black mb-3" style="color:var(--navy)">🔧 Munkakereső regisztrációk (<?= count($pendingMunkasok) ?>)</h6>
  <div class="table-responsive">
  <table class="table table-hover align-middle mb-0">
    <thead class="table-light"><tr>
      <th>Név</th><th>Email</th><th>Telefon</th><th>Szakterület</th><th>Helyszín</th><th>Beérkezett</th><th>Műveletek</th>
    </tr></thead>
    <tbody>
    <?php foreach ($pendingMunkasok as $pm): ?>
    <tr>
      <td class="fw-bold"><?= h($pm['name']??'-') ?></td>
      <td><a href="mailto:<?= h($pm['email']??'') ?>"><?= h($pm['email']??'-') ?></a></td>
      <td><?= h($pm['phone']??'-') ?></td>
      <td>
        <span class="bc bc-cat"><?= h($pm['category']??'-') ?></span><br>
        <small><?= h($pm['specificSpecialty']??$pm['specialty']??'-') ?></small>
        <?php if (!empty($pm['subcategory'])): ?><br><small class="text-orange"><?= h($pm['subcategory']) ?></small><?php endif; ?>
      </td>
      <td><?= COUNTRY === 'at' ? '🇦🇹' : '🇩🇪' ?> <?= h($pm['city']??'-') ?>, <?= h($pm['county']??'-') ?></td>
      <td><small class="text-muted"><?= h(substr($pm['createdAt']??'',0,16)) ?></small></td>
      <td>
        <div class="d-flex gap-1 flex-wrap">
          <form method="post" action="?tab=pending&action=approve-munkas&id=<?= (int)$pm['id'] ?>" class="d-inline" onsubmit="return confirm('Jóváhagyod?')">
            <input type="hidden" name="csrf_token" value="<?= h($adminCsrfToken) ?>">
            <button type="submit" class="btn btn-success btn-sm fw-bold">✅ Jóváhagyás</button>
          </form>
          <button type="button" class="btn btn-outline-danger btn-sm" onclick="openPendingReject('reject-munkas', <?= (int)$pm['id'] ?>, <?= h(json_encode($pm['name']??'')) ?>)">❌</button>
          <a href="?tab=pending&action=edit-munkas&id=<?= (int)$pm['id'] ?>" class="btn btn-outline-primary btn-sm">✏️</a>
        </div>
      </td>
    </tr>
    <?php if (!empty($pm['workHistory']) || !empty($pm['workConstraints'])): ?>
    <tr class="table-light">
      <td colspan="7" class="small">
        <strong>Berufserfahrung:</strong> <?= nl2br(h($pm['workHistory']??'')) ?>
        <?php if (!empty($pm['workConstraints'])): ?><br><strong>Arbeitsbedingungen:</strong> <?= nl2br(h($pm['workConstraints'])) ?><?php endif; ?>
      </td>
    </tr>
    <?php endif; ?>
    <?php endforeach; ?>
    </tbody>
  </table>
  </div>
</div>
<?php endif; ?>

<?php if (!empty($pendingMegrendelok)): ?>
<div class="tbl-card mb-4">
  <h6 class="fw-black mb-3" style="color:var(--navy)">📋 Megrendelő regisztrációk (<?= count($pendingMegrendelok) ?>)</h6>
  <div class="table-responsive">
  <table class="table table-hover align-middle mb-0">
    <thead class="table-light"><tr>
      <th>Név</th><th>Email</th><th>Telefon</th><th>Helyszín</th><th>Beérkezett</th><th>Műveletek</th>
    </tr></thead>
    <tbody>
    <?php foreach ($pendingMegrendelok as $pm): ?>
    <tr>
      <td class="fw-bold"><?= h(trim(($pm['firstName']??'').' '.($pm['lastName']??''))) ?></td>
      <td><a href="mailto:<?= h($pm['email']??'') ?>"><?= h($pm['email']??'-') ?></a></td>
      <td><?= h($pm['phone']??'-') ?></td>
      <td><?= h($pm['city']??'-') ?>, <?= h($pm['county']??'-') ?></td>
      <td><small class="text-muted"><?= h(substr($pm['createdAt']??'',0,16)) ?></small></td>
      <td>
        <button type="button" class="btn btn-outline-danger btn-sm" onclick="openPendingReject('reject-megrendelo', <?= (int)$pm['id'] ?>, <?= h(json_encode(trim(($pm['firstName']??'').' '.($pm['lastName']??'')))) ?>)">❌ Töröl</button>
      </td>
    </tr>
    <?php endforeach; ?>
    </tbody>
  </table>
  </div>
</div>
<?php endif; ?>

<?php endif; /* $totalPending === 0 */ ?>

<?php require __DIR__ . '/community-admin.php'; ?>

<?php if (!empty($catSuggestions)): ?>
<div class="tbl-card mb-4">
  <h6 class="fw-black mb-1" style="color:var(--navy)">💡 Kategória javaslatok (<?= count($catSuggestions) ?>)</h6>
  <p class="text-muted small mb-3">Regisztrálók által javasolt, még nem szereplő szakmák. Jóváhagyás után felkerülnek a kategória listára.</p>
  <div class="table-responsive">
  <table class="table table-hover align-middle mb-0">
    <thead class="table-light"><tr>
      <th>Javasolt kategória</th><th>Ki javasolta</th><th>Beérkezett</th><th>Művelet</th>
    </tr></thead>
    <tbody>
    <?php foreach ($catSuggestions as $cs): ?>
    <tr>
      <td><strong class="text-warning">💡 <?= h($cs['name']) ?></strong></td>
      <td>
        <?= h($cs['suggestedBy']) ?: '—' ?>
        <?php if($cs['email']): ?><br><a href="mailto:<?= h($cs['email']) ?>" class="small text-muted"><?= h($cs['email']) ?></a><?php endif; ?>
      </td>
      <td><small class="text-muted"><?= h(substr($cs['createdAt'],0,16)) ?></small></td>
      <td>
        <a href="?tab=pending&action=add-suggested-category&cat=<?= urlencode($cs['name']) ?>"
           class="btn btn-success btn-sm fw-bold"
           onclick="return confirm('Hozzáadod a kategóriák listájához: &quot;<?= h(addslashes($cs['name'])) ?>&quot;?')">
          ✅ Hozzáad kategóriaként
        </a>
      </td>
    </tr>
    <?php endforeach; ?>
    </tbody>
  </table>
  </div>
</div>
<?php endif; ?>

<?php
// ══════════════════════════════════════════════════════════════════════════════
// MESTEREK
// ══════════════════════════════════════════════════════════════════════════════
elseif ($tab === 'online-market'): ?>
<?php // ONLINE_MARKET_REFERENCE_V1
$onlineMarketCountry='de'; require dirname(__DIR__).'/services/online-market/panel.php'; ?>
<?php elseif ($tab === 'masters'): ?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">👷 Mesterek (<?= count($masters) ?>)</h5>
  <a href="?tab=masters&action=add" class="btn btn-orange btn-sm">+ Új mester</a>
</div>
<?php
$editM = null;
if (($action==='edit'||$action==='add') && $id) $editM = current(array_filter($masters, fn($m) => $m['id']===$id)) ?: null;
if ($action==='edit'||$action==='add'): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editM ? '✏️ Mester szerkesztése' : '➕ Új mester' ?></h5>
  <form method="post" action="?tab=masters&action=save<?= $id?"&id=$id":'' ?>">
    <div class="row g-2">
      <div class="col-md-6"><label class="form-label fw-bold">Név *</label><input type="text" name="name" class="form-control mb-2" required value="<?= h($editM['name']??'') ?>"></div>
      <div class="col-md-6"><?php selField($CATEGORIES,'category',$editM['category']??'','Kategória *',true); ?></div>
      <div class="col-md-6"><label class="form-label fw-bold">Város *</label><input type="text" name="city" class="form-control mb-2" required value="<?= h($editM['city']??'') ?>"></div>
      <div class="col-md-6"><?php selField($COUNTIES,'county',$editM['county']??'','Megye *',true); ?></div>
      <div class="col-md-4"><label class="form-label fw-bold">Irányítószám</label><input type="text" name="zip_code" class="form-control mb-2" value="<?= h($editM['zip_code']??'') ?>"></div>
      <div class="col-md-4"><label class="form-label fw-bold">Telefon *</label><input type="text" name="phone" class="form-control mb-2" required value="<?= h($editM['phone']??'') ?>"></div>
      <div class="col-md-4"><label class="form-label fw-bold">Email</label><input type="email" name="email" class="form-control mb-2" value="<?= h($editM['email']??'') ?>"></div>
      <div class="col-12"><label class="form-label fw-bold">Bemutatkozás *</label><textarea name="description" class="form-control mb-2" required><?= h($editM['description']??'') ?></textarea></div>
      <div class="col-md-3"><label class="form-label fw-bold">Értékelés (1–5)</label><input type="number" name="rating" step="0.1" min="1" max="5" class="form-control mb-2" value="<?= h($editM['rating']??'5.0') ?>"></div>
      <div class="col-md-3"><label class="form-label fw-bold">Megtekintések</label><input type="number" name="views" class="form-control mb-2" value="<?= h($editM['views']??0) ?>"></div>
      <div class="col-md-3"><label class="form-label fw-bold">Weboldal URL</label><input type="text" name="website" class="form-control mb-2" placeholder="https://..." value="<?= h($editM['website']??'') ?>"></div>
      <div class="col-md-3"></div>

      <div class="col-12"><hr class="my-1"><p class="fw-bold text-muted small mb-2">📱 Elérhetőségek & Social media — <em>csak akkor töltse ki, ha a mesternek van ilyen</em></p></div>

      <div class="col-md-4">
        <label class="form-label fw-bold">📞 WhatsApp szám</label>
        <input type="text" name="whatsapp" class="form-control mb-2" placeholder="+36 30 …"
          value="<?= h($editM['whatsapp']??'') ?>">
        <?php if(!empty($editM['whatsapp'])): ?>
          <span class="badge bg-success-subtle text-success small">✅ Van WhatsApp</span>
        <?php else: ?>
          <span class="badge bg-secondary-subtle text-secondary small">— Nincs megadva</span>
        <?php endif; ?>
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">📞 Viber szám</label>
        <input type="text" name="viber" class="form-control mb-2" placeholder="+36 30 …"
          value="<?= h($editM['viber']??'') ?>">
        <?php if(!empty($editM['viber'])): ?>
          <span class="badge bg-success-subtle text-success small">✅ Van Viber</span>
        <?php else: ?>
          <span class="badge bg-secondary-subtle text-secondary small">— Nincs megadva</span>
        <?php endif; ?>
      </div>
      <div class="col-md-4"></div>

      <div class="col-md-3">
        <label class="form-label fw-bold">📘 Facebook URL</label>
        <input type="text" name="facebook" class="form-control mb-2" placeholder="https://facebook.com/…"
          value="<?= h($editM['facebook']??'') ?>">
        <?php if(!empty($editM['facebook'])): ?>
          <span class="badge bg-primary-subtle text-primary small">✅ Van Facebook</span>
        <?php else: ?>
          <span class="badge bg-secondary-subtle text-secondary small">— Nincs megadva</span>
        <?php endif; ?>
      </div>
      <div class="col-md-3">
        <label class="form-label fw-bold">📸 Instagram URL</label>
        <input type="text" name="instagram" class="form-control mb-2" placeholder="https://instagram.com/…"
          value="<?= h($editM['instagram']??'') ?>">
        <?php if(!empty($editM['instagram'])): ?>
          <span class="badge bg-danger-subtle text-danger small">✅ Van Instagram</span>
        <?php else: ?>
          <span class="badge bg-secondary-subtle text-secondary small">— Nincs megadva</span>
        <?php endif; ?>
      </div>
      <div class="col-md-3">
        <label class="form-label fw-bold">🎵 TikTok URL</label>
        <input type="text" name="tiktok" class="form-control mb-2" placeholder="https://tiktok.com/@…"
          value="<?= h($editM['tiktok']??'') ?>">
        <?php if(!empty($editM['tiktok'])): ?>
          <span class="badge bg-dark-subtle text-dark small">✅ Van TikTok</span>
        <?php else: ?>
          <span class="badge bg-secondary-subtle text-secondary small">— Nincs megadva</span>
        <?php endif; ?>
      </div>
      <div class="col-md-3">
        <label class="form-label fw-bold">▶️ YouTube URL</label>
        <input type="text" name="youtube" class="form-control mb-2" placeholder="https://youtube.com/@…"
          value="<?= h($editM['youtube']??'') ?>">
        <?php if(!empty($editM['youtube'])): ?>
          <span class="badge bg-danger-subtle text-danger small">✅ Van YouTube</span>
        <?php else: ?>
          <span class="badge bg-secondary-subtle text-secondary small">— Nincs megadva</span>
        <?php endif; ?>
      </div>
    </div>
    <div class="d-flex gap-2 mt-2">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=masters" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>
<?php else: ?>
<div class="tbl-card">
  <div class="d-flex gap-2 mb-3 flex-wrap">
    <input type="text" id="searchInput" class="form-control search-box" placeholder="🔍 Keresés…">
    <select id="filterCounty" class="form-select" style="max-width:180px">
      <option value="">Összes megye</option>
      <?php foreach ($COUNTIES as $c): ?><option value="<?= h($c) ?>"><?= h($c) ?></option><?php endforeach; ?>
    </select>
  </div>
  <div class="table-responsive">
    <table class="table table-hover align-middle" id="dataTable">
      <thead class="table-light"><tr><th>#</th><th>Név</th><th>Kategória</th><th>Város</th><th>Megye</th><th>Telefon</th><th>👁️</th><th>⭐</th><th>Műveletek</th></tr></thead>
      <tbody>
        <?php foreach ($masters as $m): ?>
        <tr data-county="<?= h($m['county']??'') ?>">
          <td class="text-muted small"><?= $m['id'] ?></td>
          <td class="fw-bold"><?= h($m['name']) ?></td>
          <td><span class="bc bc-cat"><?= h($m['category']) ?></span></td>
          <td><?= h($m['city']) ?></td>
          <td><?= h($m['county']) ?></td>
          <td><?= h($m['phone']??'') ?></td>
          <td class="text-muted small"><?= number_format((int)($m['views']??0),0,',',' ') ?></td>
          <td class="text-muted small"><?= number_format((float)($m['rating']??5),1) ?></td>
          <td class="text-nowrap">
            <button onclick="openMasterPreview(<?= h(json_encode($m, JSON_UNESCAPED_UNICODE)) ?>)" class="btn btn-sm btn-outline-success me-1" title="Weboldali előnézet">👁️ Előnézet</button>
            <a href="?tab=masters&action=edit&id=<?= $m['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <a href="?tab=masters&action=delete&id=<?= $m['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törli?')">🗑️</a>
          </td>
        </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endif; ?>

<?php
// ══════════════════════════════════════════════════════════════════════════════
// MUNKÁSOK
// ══════════════════════════════════════════════════════════════════════════════
elseif ($tab === 'workers'):
  $editW = ($action==='edit') ? ($id ? current(array_filter($workers, fn($w) => $w['id']===$id)) ?: null : null) : null;
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">🔧 Munkások (<?= count($workers) ?>)</h5>
</div>
<?php if (COUNTRY === 'at') require __DIR__ . '/at-employment-admin.php'; ?>
<?php if ($action==='edit' && $editW): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)">✏️ Munkás szerkesztése</h5>
  <form method="post" action="?tab=workers&action=save&id=<?= $editW['id'] ?>">
    <div class="row g-2">
      <div class="col-md-6"><label class="form-label fw-bold">Név *</label><input type="text" name="name" class="form-control mb-2" required value="<?= h($editW['name']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Szakterület</label><input type="text" name="specialty" class="form-control mb-2" value="<?= h($editW['specialty']??$editW['workHistory']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Város</label><input type="text" name="city" class="form-control mb-2" value="<?= h($editW['city']??'') ?>"></div>
      <div class="col-md-6"><?php selField($COUNTIES,'county',$editW['county']??'','Megye'); ?></div>
      <div class="col-md-4"><label class="form-label fw-bold">Telefon</label><input type="text" name="phone" class="form-control mb-2" value="<?= h($editW['phone']??'') ?>"></div>
      <div class="col-md-4"><label class="form-label fw-bold">Email</label><input type="email" name="email" class="form-control mb-2" value="<?= h($editW['email']??'') ?>"></div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Munkaidő típus</label>
        <select name="workType" class="form-select mb-2">
          <option value="full"<?= ($editW['workType']??'full')==='full'?' selected':'' ?>>Teljes munkaidő</option>
          <option value="part"<?= ($editW['workType']??'')==='part'?' selected':'' ?>>Részmunkaidő</option>
        </select>
      </div>
      <div class="col-12"><label class="form-label fw-bold">Bemutatkozás</label><textarea name="description" class="form-control mb-2" rows="4"><?= h($editW['description']??'') ?></textarea></div>
    </div>
    <div class="d-flex gap-2 mt-2">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=workers" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>
<?php else: ?>
<div class="tbl-card">
  <div class="d-flex gap-2 mb-3 flex-wrap">
    <input type="text" id="searchInput" class="form-control search-box" placeholder="🔍 Keresés…">
    <select id="filterApproved" class="form-select" style="max-width:190px">
      <option value="">Összes állapot</option>
      <option value="1">✅ Jóváhagyott</option>
      <option value="0">⏳ Függőben</option>
    </select>
  </div>
  <div class="table-responsive">
    <table class="table table-hover align-middle" id="dataTable">
      <thead class="table-light"><tr><th>#</th><th>Név</th><th>Szakma</th><th>Megye</th><th>Város</th><th>Tipus</th><th>Állapot</th><th>Műveletek</th></tr></thead>
      <tbody>
        <?php foreach ($workers as $w):
          $approved = !empty($w['isApproved']); ?>
        <tr data-approved="<?= $approved?'1':'0' ?>">
          <td class="text-muted small"><?= $w['id'] ?></td>
          <td class="fw-bold"><?= h($w['name']??'') ?></td>
          <td><span class="bc bc-cat"><?= h($w['specialty']??$w['workHistory']??'') ?></span></td>
          <td><?= h($w['county']??'') ?></td>
          <td><?= h($w['city']??'') ?></td>
          <td class="small"><?= ($w['workType']??'full') === 'full' ? 'Teljes idő' : 'Részmunkaidő' ?></td>
          <td><?php
            if ($approved) echo '<span class="bc bc-ok">✅ Jóváhagyva</span>';
            else echo '<span class="bc bc-pend">⏳ Függőben</span>';
          ?></td>
          <td class="text-nowrap">
            <button onclick="openWorkerPreview(<?= h(json_encode($w, JSON_UNESCAPED_UNICODE)) ?>)" class="btn btn-sm btn-outline-success me-1" title="Előnézet">👁️</button>
            <a href="?tab=workers&action=edit&id=<?= $w['id'] ?>" class="btn btn-sm btn-outline-primary me-1" title="Szerkesztés">✏️</a>
            <?php if (!$approved): ?>
            <a href="?tab=workers&action=approve&id=<?= $w['id'] ?>" class="btn btn-sm btn-success me-1" onclick="return confirm('Jóváhagyja?')">✅</a>
            <?php else: ?>
            <a href="?tab=workers&action=reject&id=<?= $w['id'] ?>" class="btn btn-sm btn-warning me-1" onclick="return confirm('Visszavonja a jóváhagyást?')">↩️</a>
            <?php endif; ?>
            <a href="?tab=workers&action=delete&id=<?= $w['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törli?')">🗑️</a>
          </td>
        </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endif; ?>

<?php
// ══════════════════════════════════════════════════════════════════════════════
// HIRDETÉSEK (MUNKABÖRZE MODERÁLÁS)
// ══════════════════════════════════════════════════════════════════════════════
elseif ($tab === 'jobs'):
  $filterView = $_GET['filter'] ?? 'pending';
  $displayJobs = match($filterView) {
    'approved' => array_values($approvedJobs),
    'rejected' => array_values($rejectedJobs),
    'all'      => array_values($jobs),
    default    => array_values($pendingJobs),
  };
  $editJ = ($action==='edit'||$action==='add') ? ($id ? (current(array_filter($jobs, fn($j) => (int)($j['id']??0) === $id)) ?: null) : null) : null;
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">📋 Hirdetések moderálása</h5>
  <a href="?tab=jobs&action=add" class="btn btn-orange btn-sm">+ Új hirdetés</a>
</div>

<!-- Szűrő fülek -->
<div class="d-flex gap-2 mb-3 flex-wrap">
  <a href="?tab=jobs&filter=pending"  class="btn btn-sm <?= $filterView==='pending' ?'btn-warning fw-bold':'btn-outline-secondary' ?>">⏳ Jóváhagyásra vár (<?= count($pendingJobs) ?>)</a>
  <a href="?tab=jobs&filter=approved" class="btn btn-sm <?= $filterView==='approved'?'btn-success fw-bold':'btn-outline-secondary' ?>">✅ Jóváhagyott (<?= count($approvedJobs) ?>)</a>
  <a href="?tab=jobs&filter=rejected" class="btn btn-sm <?= $filterView==='rejected'?'btn-danger fw-bold':'btn-outline-secondary' ?>">❌ Elutasított (<?= count($rejectedJobs) ?>)</a>
  <a href="?tab=jobs&filter=all"      class="btn btn-sm <?= $filterView==='all'     ?'btn-dark fw-bold':'btn-outline-secondary' ?>">📋 Összes (<?= count($jobs) ?>)</a>
</div>

<?php if ($action==='edit'||$action==='add'): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editJ ? '✏️ Hirdetés szerkesztése' : '➕ Új hirdetés' ?></h5>
  <form method="post" action="?tab=jobs&action=save<?= $id?"&id=$id":'' ?>">
    <div class="row g-2">
      <div class="col-12"><label class="form-label fw-bold">Cím *</label><input type="text" name="title" class="form-control mb-2" required value="<?= h($editJ['title']??'') ?>"></div>
      <div class="col-12"><label class="form-label fw-bold">Leírás *</label><textarea name="description" class="form-control mb-2" required><?= h($editJ['description']??'') ?></textarea></div>
      <div class="col-md-6"><?php selField($CATEGORIES,'category',$editJ['category']??'','Kategória *',true); ?></div>
      <div class="col-md-6"><?php selField($COUNTIES,'county',$editJ['county']??'','Megye *',true); ?></div>
      <div class="col-md-6"><label class="form-label fw-bold">Város *</label><input type="text" name="city" class="form-control mb-2" required value="<?= h($editJ['city']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Hirdető neve *</label><input type="text" name="posterName" class="form-control mb-2" required value="<?= h($editJ['posterName']??'') ?>"></div>
      <div class="col-md-4"><label class="form-label fw-bold">Telefon *</label><input type="text" name="phone" class="form-control mb-2" required value="<?= h($editJ['phone']??'') ?>"></div>
      <div class="col-md-4"><label class="form-label fw-bold">Kezdés</label><input type="date" name="startDate" class="form-control mb-2" value="<?= h($editJ['startDate']??'') ?>"></div>
      <div class="col-md-4"><label class="form-label fw-bold">Határidő *</label><input type="date" name="deadline" class="form-control mb-2" required value="<?= h($editJ['deadline']??'') ?>"></div>
      <div class="col-12"><label class="form-label fw-bold">Email</label><input type="email" name="email" class="form-control mb-2" value="<?= h($editJ['email']??'') ?>"></div>
    </div>
    <div class="d-flex gap-2 mt-2">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=jobs&filter=<?= h($filterView) ?>" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>
<?php else: ?>
<div class="tbl-card">
  <input type="text" id="searchInput" class="form-control search-box mb-3" placeholder="🔍 Keresés…">
  <div class="table-responsive">
    <table class="table table-hover align-middle" id="dataTable">
      <thead class="table-light">
        <tr><th>#</th><th>Cím</th><th>Kategória</th><th>Város</th><th>Hirdető</th><th>Állapot</th><th>Lejár</th><th>Beküldve</th><th>Műveletek</th></tr>
      </thead>
      <tbody>
        <?php foreach ($displayJobs as $j):
          $isProtectedPending = !empty($j['protectedPending']);
          $isPending  = empty($j['approved']) && empty($j['rejected']);
          $isApproved = !empty($j['approved']);
          $isRejected = !empty($j['rejected']);
          $isExp      = $isApproved && !empty($j['expiresAt']) && isExpired($j['expiresAt']);
        ?>
        <tr>
          <td class="text-muted small"><?= $isProtectedPending ? 'P-' . (int)$j['protectedPendingId'] : h($j['id']??'') ?></td>
          <td class="fw-bold" style="max-width:220px">
            <a href="javascript:void(0)" class="text-decoration-none job-preview-link"
               style="color:var(--navy)"
               onclick="openJobPreview(<?= h(json_encode($j, JSON_UNESCAPED_UNICODE)) ?>)"
            ><?= h($j['title']) ?></a>
            <br><small class="text-muted"><?= mb_substr(h($j['description']),0,60) ?>…</small>
            <?php if (!empty($j['workConstraints'])): ?><br><small class="text-warning-emphasis"><strong>Arbeitsbedingungen:</strong> <?= h($j['workConstraints']) ?></small><?php endif; ?>
          </td>
          <td>
            <span class="bc bc-cat"><?= h($j['categoryGroup']??$j['category']??'') ?></span>
            <?php if (!empty($j['specificSpecialty'])): ?><br><small><?= h($j['specificSpecialty']) ?></small><?php endif; ?>
            <?php if (!empty($j['subcategory'])): ?><br><small class="text-orange"><?= h($j['subcategory']) ?></small><?php endif; ?>
          </td>
          <td><?= h($j['city']) ?>, <?= h($j['county']??'') ?> <?= !empty($j['countryCode']) ? (strtoupper($j['countryCode']) === 'AT' ? '🇦🇹' : '🇩🇪') : (COUNTRY === 'at' ? '🇦🇹' : '🇩🇪') ?></td>
          <td><?= h($j['posterName']??'') ?><br><small class="text-muted"><?= h($j['phone']??'') ?></small></td>
          <td>
            <?php if ($isExp):     echo '<span class="bc bc-exp">⌛ Lejárt</span>';
            elseif ($isApproved):  echo '<span class="bc bc-ok">✅ Aktív</span><br><small class="text-muted">'.$j['durationDays'].' nap</small>';
            elseif ($isRejected):  echo '<span class="bc bc-rej">❌ Elutasítva</span>';
            else:                  echo '<span class="bc bc-pend">⏳ Függőben</span>'; endif; ?>
          </td>
          <td class="small"><?= $isProtectedPending ? '—' : h($j['expiresAt']??'—') ?></td>
          <td class="small text-muted"><?= h(substr($j['createdAt']??'',0,10)) ?></td>
          <td class="text-nowrap">
            <?php if ($isProtectedPending): ?>
            <form class="d-inline" method="post" action="?tab=jobs&action=approve-private&pending_id=<?= (int)$j['protectedPendingId'] ?>&filter=<?= h($filterView) ?>" onsubmit="return confirm('Nach Moderationsprüfung in die öffentliche Liste übernehmen?')">
              <input type="hidden" name="csrf_token" value="<?= h($adminCsrfToken) ?>">
              <button type="submit" class="btn btn-sm btn-success me-1">✅ Freigeben</button>
            </form>
            <form class="d-inline" method="post" action="?tab=jobs&action=reject-private&pending_id=<?= (int)$j['protectedPendingId'] ?>&filter=<?= h($filterView) ?>" onsubmit="return confirm('Diesen Auftrag ablehnen? Er bleibt privat gespeichert.')">
              <input type="hidden" name="csrf_token" value="<?= h($adminCsrfToken) ?>">
              <button type="submit" class="btn btn-sm btn-danger me-1">❌ Ablehnen</button>
            </form>
            <?php elseif ($isPending||$isExp||$isRejected): ?>
            <button class="btn btn-sm btn-success me-1" onclick="openApprove(<?= $j['id'] ?>, <?= h(json_encode($j['title'])) ?>)">✅ Jóváhagy</button>
            <?php endif; ?>
            <?php if (!$isProtectedPending && ($isPending||$isApproved)): ?>
            <button class="btn btn-sm btn-danger me-1" onclick="openReject(<?= $j['id'] ?>, <?= h(json_encode($j['title'])) ?>)">❌ Elutasít</button>
            <?php endif; ?>
            <?php if (!$isProtectedPending): ?>
            <a href="?tab=jobs&action=edit&id=<?= (int)$j['id'] ?>&filter=<?= h($filterView) ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <a href="?tab=jobs&action=delete&id=<?= (int)$j['id'] ?>&filter=<?= h($filterView) ?>" class="btn btn-sm btn-outline-secondary" onclick="return confirm('Biztosan törli?')">🗑️</a>
            <?php endif; ?>
          </td>
        </tr>
        <?php endforeach; ?>
        <?php if (empty($displayJobs)): ?>
        <tr><td colspan="9" class="text-center text-muted py-4">Nincs ilyen hirdetés</td></tr>
        <?php endif; ?>
      </tbody>
    </table>
  </div>
</div>

<!-- Jóváhagyás modal -->
<div class="approve-modal" id="approveModal">
  <div class="approve-box">
    <h5 class="fw-black mb-1" style="color:var(--navy)">✅ Hirdetés jóváhagyása</h5>
    <p class="text-muted small mb-3" id="approveTitle"></p>
    <form method="post" action="?tab=jobs&action=approve&filter=<?= h($filterView) ?>" id="approveForm">
      <input type="hidden" name="job_id_hidden" id="approveId">
      <label class="form-label fw-bold">Időtartam kiválasztása:</label>
      <div class="duration-btns mb-3">
        <label><input type="radio" name="duration" value="30" checked><span class="db-btn">30 nap</span></label>
        <label><input type="radio" name="duration" value="90"><span class="db-btn">90 nap</span></label>
        <label><input type="radio" name="duration" value="180"><span class="db-btn">180 nap</span></label>
        <label><input type="radio" name="duration" value="360"><span class="db-btn">360 nap</span></label>
        <label><input type="radio" name="duration" value="custom"><span class="db-btn">Egyedi</span></label>
      </div>
      <div id="customDaysDiv" style="display:none" class="mb-3">
        <label class="form-label fw-bold">Napok száma:</label>
        <input type="number" id="customDaysInput" name="custom_days" class="form-control" min="1" max="3650" value="60">
      </div>
      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-orange px-4">✅ Jóváhagyás</button>
        <button type="button" class="btn btn-outline-secondary px-4" onclick="closeModals()">Mégse</button>
      </div>
    </form>
  </div>
</div>

<!-- ═══ Elutasítás modal — munkabörze hirdetés ═══ -->
<div class="approve-modal" id="rejectModal">
  <div class="approve-box" style="max-width:500px">
    <h5 class="fw-black mb-1" style="color:#991b1b">❌ Hirdetés elutasítása</h5>
    <p class="text-muted small mb-3" id="rejectTitle"></p>
    <form method="post" action="" id="rejectForm">
      <input type="hidden" name="csrf_token" value="<?= h($adminCsrfToken) ?>">
      <input type="hidden" name="job_id_hidden" id="rejectId">
      <p class="fw-bold mb-2" style="font-size:.85rem">Miért utasítod el? (pipálj ki egyet vagy többet)</p>
      <div class="d-flex flex-column gap-2 mb-3 ps-1">
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="kepek" class="form-check-input mt-0"> 📷 Képek nem megfelelők vagy hiányoznak</label>
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="szoveg" class="form-check-input mt-0"> 📝 Szöveg nem megfelelő, hiányos vagy félrevezető</label>
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="telefon" class="form-check-input mt-0"> 📞 Telefonszám hibás vagy hiányzik</label>
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="helyszin" class="form-check-input mt-0"> 📍 Helyadatok hiányosak vagy helytelenek</label>
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="szabalyzat" class="form-check-input mt-0"> 🚫 Szabályzatba ütköző tartalom</label>
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="duplikat" class="form-check-input mt-0"> 🔄 Duplikált hirdetés</label>
      </div>
      <label class="form-label fw-bold" style="font-size:.85rem">✍️ Egyéb / kiegészítés (opcionális):</label>
      <textarea name="reason" class="form-control mb-3" rows="2" placeholder="Szabad szöveges megjegyzés..."></textarea>
      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-danger px-4">❌ Elutasítás küldése</button>
        <button type="button" class="btn btn-outline-secondary px-4" onclick="closeModals()">Mégse</button>
      </div>
    </form>
  </div>
</div>

<!-- ═══ Elutasítás modal — pending regisztrációk (mester / munkás / megrendelő) ═══ -->
<div class="approve-modal" id="pendingRejectModal">
  <div class="approve-box" style="max-width:500px">
    <h5 class="fw-black mb-1" style="color:#991b1b">❌ Regisztráció elutasítása</h5>
    <p class="text-muted small mb-3" id="pendingRejectName"></p>
    <form method="post" action="" id="pendingRejectForm">
      <input type="hidden" name="csrf_token" value="<?= h($adminCsrfToken) ?>">
      <p class="fw-bold mb-2" style="font-size:.85rem">Miért utasítod el? (pipálj ki egyet vagy többet)</p>
      <div class="d-flex flex-column gap-2 mb-3 ps-1">
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="kepek" class="form-check-input mt-0"> 📷 Képek nem megfelelők vagy hiányoznak</label>
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="szoveg" class="form-check-input mt-0"> 📝 Szöveg nem megfelelő, hiányos vagy félrevezető</label>
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="telefon" class="form-check-input mt-0"> 📞 Telefonszám hibás vagy hiányzik</label>
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="helyszin" class="form-check-input mt-0"> 📍 Helyadatok hiányosak vagy helytelenek</label>
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="szabalyzat" class="form-check-input mt-0"> 🚫 Szabályzatba ütköző tartalom</label>
        <label class="d-flex align-items-center gap-2"><input type="checkbox" name="reject_reasons[]" value="duplikat" class="form-check-input mt-0"> 🔄 Duplikált regisztráció</label>
      </div>
      <label class="form-label fw-bold" style="font-size:.85rem">✍️ Egyéb / kiegészítés (opcionális):</label>
      <textarea name="reason" class="form-control mb-3" rows="2" placeholder="Szabad szöveges megjegyzés..."></textarea>
      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-danger px-4">❌ Elutasítás küldése</button>
        <button type="button" class="btn btn-outline-secondary px-4" onclick="closeModals()">Mégse</button>
      </div>
    </form>
  </div>
</div>

<?php endif; ?>

<?php
// ══════════════════════════════════════════════════════════════════════════════
// TIPPEK & TRÜKKÖK
// ══════════════════════════════════════════════════════════════════════════════
elseif ($tab === 'articles'):
require __DIR__ . '/daily-tips-admin.php';
  $editA = ($action==='edit'||$action==='add') ? ($id ? current(array_filter($articles, fn($a) => $a['id']===$id)) ?: null : null) : null;
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">📚 Tippek & Trükkök (<?= count($articles) ?>)</h5>
  <a href="?tab=articles&action=add" class="btn btn-orange btn-sm">+ Új cikk</a>
</div>
<?php if ($action==='edit'||$action==='add'): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editA ? '✏️ Cikk szerkesztése' : '➕ Új cikk' ?></h5>
  <form method="post" action="?tab=articles&action=save<?= $id?"&id=$id":'' ?>">
    <div class="row g-2">
      <div class="col-12"><label class="form-label fw-bold">Cím *</label><input type="text" name="title" class="form-control mb-2" required value="<?= h($editA['title']??'') ?>"></div>
      <div class="col-md-6"><?php selField($ARTICLE_CATS,'category',$editA['category']??'','Kategória *',true); ?></div>
      <div class="col-md-3"><label class="form-label fw-bold">Olvasási idő (perc)</label><input type="number" name="readMins" class="form-control mb-2" min="1" max="60" value="<?= h($editA['readMins']??3) ?>"></div>
      <div class="col-md-3 d-flex align-items-end mb-2"><div class="form-check ms-2"><input type="checkbox" name="published" id="pubCheck" class="form-check-input" <?= !empty($editA['published'])?'checked':'' ?>><label for="pubCheck" class="form-check-label fw-bold">Publikált</label></div></div>
      <div class="col-12"><label class="form-label fw-bold">Rövid leírás (excerpt)</label><input type="text" name="excerpt" class="form-control mb-2" value="<?= h($editA['excerpt']??'') ?>"></div>
      <div class="col-12"><label class="form-label fw-bold">Kép URL (opcionális)</label><input type="text" name="image" class="form-control mb-2" placeholder="https://..." value="<?= h($editA['image']??'') ?>"></div>
      <div class="col-12"><label class="form-label fw-bold">Tartalom *</label><textarea name="content" class="form-control mb-2" rows="12" required style="min-height:280px"><?= h($editA['content']??'') ?></textarea><small class="text-muted">HTML formázás engedélyezett (h2, h3, p, ul, li, strong, em stb.)</small></div>
    </div>
    <div class="d-flex gap-2 mt-3">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=articles" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>
<?php else: ?>
<div class="tbl-card">
  <input type="text" id="searchInput" class="form-control search-box mb-3" placeholder="🔍 Keresés…">
  <div class="table-responsive">
    <table class="table table-hover align-middle" id="dataTable">
      <thead class="table-light"><tr><th>#</th><th>Cím</th><th>Kategória</th><th>Perc</th><th>Állapot</th><th>Létrehozva</th><th>Műveletek</th></tr></thead>
      <tbody>
        <?php foreach (array_reverse($articles) as $a): ?>
        <tr>
          <td class="text-muted small"><?= $a['id'] ?></td>
          <td class="fw-bold"><?= h($a['title']) ?><?php if (!empty($a['excerpt'])): ?><br><small class="text-muted"><?= mb_substr(h($a['excerpt']),0,60) ?>…</small><?php endif; ?></td>
          <td><span class="bc bc-cat"><?= h($a['category']??'') ?></span></td>
          <td class="small"><?= (int)($a['readMins']??3) ?> p</td>
          <td><?= !empty($a['published']) ? '<span class="bc bc-ok">✅ Publikált</span>' : '<span class="bc bc-pend">📝 Vázlat</span>' ?></td>
          <td class="small text-muted"><?= h(substr($a['createdAt']??'',0,10)) ?></td>
          <td class="text-nowrap">
            <button onclick="openArticlePreview(<?= h(json_encode($a, JSON_UNESCAPED_UNICODE)) ?>)" class="btn btn-sm btn-outline-success me-1" title="Előnézet">👁️</button>
            <a href="?tab=articles&action=toggle&id=<?= $a['id'] ?>" class="btn btn-sm btn-outline-secondary me-1"><?= !empty($a['published'])?'Elrejt':'✅ Publikál' ?></a>
            <a href="?tab=articles&action=edit&id=<?= $a['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <a href="?tab=articles&action=delete&id=<?= $a['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törli ezt a cikket?')">🗑️</a>
          </td>
        </tr>
        <?php endforeach; ?>
        <?php if (empty($articles)): ?><tr><td colspan="7" class="text-center text-muted py-4">Még nincs cikk. <a href="?tab=articles&action=add">Hozzon létre egyet!</a></td></tr><?php endif; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endif; ?>

<?php
// ══════════════════════════════════════════════════════════════════════════════
// BANNEREK
// ══════════════════════════════════════════════════════════════════════════════
elseif ($tab === 'banners'):
  require __DIR__ . '/ad-slider-admin.php';
  $editB = ($action==='edit'||$action==='add') ? ($id ? current(array_filter($banners, fn($b) => $b['id']===$id)) ?: null : null) : null;
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">🖼️ Bannerek (<?= count($banners) ?>)</h5>
  <a href="?tab=banners&action=add" class="btn btn-orange btn-sm">+ Új banner</a>
</div>
<?php if ($action==='edit'||$action==='add'): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editB ? '✏️ Banner szerkesztése' : '➕ Új banner' ?></h5>
  <form method="post" action="?tab=banners&action=save<?= $id?"&id=$id":'' ?>">
    <div class="row g-2">
      <div class="col-12"><label class="form-label fw-bold">Banner neve (azonosításhoz) *</label><input type="text" name="name" class="form-control mb-2" required value="<?= h($editB['name']??'') ?>"></div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Oldal / elhelyezés *</label>
        <select name="page" class="form-select mb-2" required>
          <?php foreach ($BANNER_PAGES as $pk => $pv): ?>
          <option value="<?= h($pk) ?>"<?= ($editB['page']??'all')===$pk?' selected':'' ?>><?= h($pv) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Banner típus (méret) *</label>
        <select name="placement" class="form-select mb-2" required>
          <?php foreach ($BANNER_TYPES as $tk => $tv): ?>
          <option value="<?= h($tk) ?>"<?= ($editB['placement']??'leaderboard')===$tk?' selected':'' ?>><?= h($tv) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="col-12"><label class="form-label fw-bold">Kép URL *</label><input type="url" name="imageUrl" class="form-control mb-2" required placeholder="https://..." value="<?= h($editB['imageUrl']??'') ?>"></div>
      <div class="col-12"><label class="form-label fw-bold">Kattintás URL (link)</label><input type="url" name="linkUrl" class="form-control mb-2" placeholder="https://..." value="<?= h($editB['linkUrl']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Alt szöveg</label><input type="text" name="altText" class="form-control mb-2" value="<?= h($editB['altText']??'') ?>"></div>
      <div class="col-md-3"><label class="form-label fw-bold">Lejárati dátum</label><input type="date" name="expiresAt" class="form-control mb-2" value="<?= h($editB['expiresAt']??'') ?>"></div>
      <div class="col-md-3 d-flex align-items-end mb-2"><div class="form-check ms-2"><input type="checkbox" name="active" id="activeCheck" class="form-check-input" <?= ($editB['active']??true)?'checked':'' ?>><label for="activeCheck" class="form-check-label fw-bold">Aktív</label></div></div>
      <?php if (!empty($editB['imageUrl'])): ?>
      <div class="col-12"><div class="p-2 bg-light rounded"><small class="text-muted fw-bold">Előnézet:</small><br><img src="<?= h($editB['imageUrl']) ?>" style="max-width:100%;max-height:120px;margin-top:.4rem" alt="banner preview" onerror="this.style.display='none'"></div></div>
      <?php endif; ?>
    </div>
    <div class="d-flex gap-2 mt-2">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=banners" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>
<?php else: ?>
<div class="tbl-card">
  <div class="row g-3 mb-3">
    <?php $bannersByPage = [];
    foreach ($banners as $b) { $bannersByPage[$b['page']??'all'][] = $b; }
    foreach ($BANNER_PAGES as $pk => $pv):
      $cnt = count($bannersByPage[$pk] ?? []);
      $activeCnt = count(array_filter($bannersByPage[$pk] ?? [], fn($b) => !empty($b['active'])));
    ?>
    <div class="col-6 col-md-4 col-lg-2">
      <div class="p-2 text-center rounded border" style="background:<?= $cnt>0?'#eff6ff':'#f8fafc' ?>">
        <div class="fw-bold small"><?= h($pv) ?></div>
        <div style="font-size:1.3rem;font-weight:900;color:var(--navy)"><?= $activeCnt ?><span style="font-size:.8rem;color:#94a3b8">/<?= $cnt ?></span></div>
        <div style="font-size:.68rem;color:#94a3b8">aktív/összes</div>
      </div>
    </div>
    <?php endforeach; ?>
  </div>
  <input type="text" id="searchInput" class="form-control search-box mb-3" placeholder="🔍 Keresés…">
  <div class="table-responsive">
    <table class="table table-hover align-middle" id="dataTable">
      <thead class="table-light"><tr><th>Kép</th><th>Név</th><th>Oldal</th><th>Típus</th><th>Állapot</th><th>Lejár</th><th>Műveletek</th></tr></thead>
      <tbody>
        <?php foreach ($banners as $b):
          $bActive = !empty($b['active']);
          $bExp = !empty($b['expiresAt']) && isExpired($b['expiresAt']);
        ?>
        <tr>
          <td style="width:80px"><?php if (!empty($b['imageUrl'])): ?><img src="<?= h($b['imageUrl']) ?>" style="max-width:70px;max-height:35px;object-fit:contain;border-radius:.3rem" onerror="this.style.display='none'"><?php endif; ?></td>
          <td class="fw-bold"><?= h($b['name']) ?></td>
          <td><span class="bc bc-cat"><?= h($BANNER_PAGES[$b['page']??'all'] ?? $b['page']) ?></span></td>
          <td class="small"><?= h($BANNER_TYPES[$b['placement']??''] ?? $b['placement']??'') ?></td>
          <td>
            <?php if ($bExp): echo '<span class="bc bc-exp">⌛ Lejárt</span>';
            elseif ($bActive): echo '<span class="bc bc-ok">✅ Aktív</span>';
            else: echo '<span class="bc bc-off">⏸️ Inaktív</span>'; endif; ?>
          </td>
          <td class="small text-muted"><?= h($b['expiresAt']??'Nincs') ?></td>
          <td class="text-nowrap">
            <a href="?tab=banners&action=toggle&id=<?= $b['id'] ?>" class="btn btn-sm btn-outline-secondary me-1"><?= $bActive ? '⏸️' : '▶️' ?></a>
            <a href="?tab=banners&action=edit&id=<?= $b['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <a href="?tab=banners&action=delete&id=<?= $b['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törli ezt a bannert?')">🗑️</a>
          </td>
        </tr>
        <?php endforeach; ?>
        <?php if (empty($banners)): ?><tr><td colspan="7" class="text-center text-muted py-4">Még nincs banner. <a href="?tab=banners&action=add">Adjon hozzá egyet!</a></td></tr><?php endif; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endif; ?>

<?php
// ══════════════════════════════════════════════════════════════════════════════
// MODERÁTOROK
// ══════════════════════════════════════════════════════════════════════════════
elseif ($tab === 'mods' && isAdmin()):
  $editMod = ($action==='edit'||$action==='add') ? ($id ? current(array_filter($mods, fn($m) => $m['id']===$id)) ?: null : null) : null;
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">👤 Moderátorok (<?= count($mods) ?>)</h5>
  <a href="?tab=mods&action=add" class="btn btn-orange btn-sm">+ Új moderátor</a>
</div>
<?php if ($action==='edit'||$action==='add'): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editMod ? '✏️ Moderátor szerkesztése' : '➕ Új moderátor' ?></h5>
  <form method="post" action="?tab=mods&action=save<?= $id?"&id=$id":'' ?>">
    <div class="row g-2">
      <div class="col-md-6"><label class="form-label fw-bold">Teljes név *</label><input type="text" name="modname" class="form-control mb-2" required value="<?= h($editMod['name']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Felhasználónév *</label><input type="text" name="username" class="form-control mb-2" required value="<?= h($editMod['username']??'') ?>" <?= $editMod?'readonly':'' ?>></div>
      <div class="col-12">
        <label class="form-label fw-bold">Jelszó <?= $editMod ? '(hagyja üresen ha nem változtat)' : '*' ?></label>
        <input type="password" name="password" class="form-control mb-2" <?= $editMod?'':'required' ?> autocomplete="new-password">
      </div>
      <div class="col-12">
        <label class="form-label fw-bold">Jogosultságok:</label>
        <div class="perm-check mt-1">
          <?php foreach ($PERMS_LIST as $pk => $pv): ?>
          <label>
            <input type="checkbox" name="perms[]" value="<?= h($pk) ?>" <?= in_array($pk, $editMod['permissions']??[], true)?'checked':'' ?>>
            <span><?= h($pv) ?></span>
          </label>
          <?php endforeach; ?>
        </div>
      </div>
    </div>
    <div class="alert alert-info small mt-3 rounded-3">
      💡 A moderátorok a belépési képernyőn <strong>Moderátor</strong> szerepkört és saját jelszavukat adják meg.
    </div>
    <div class="d-flex gap-2 mt-2">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=mods" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>
<?php else: ?>
<div class="tbl-card">
  <div class="table-responsive">
    <table class="table table-hover align-middle">
      <thead class="table-light"><tr><th>Név</th><th>Felhasználónév</th><th>Jogosultságok</th><th>Állapot</th><th>Létrehozva</th><th>Műveletek</th></tr></thead>
      <tbody>
        <?php foreach ($mods as $m): ?>
        <tr>
          <td class="fw-bold"><?= h($m['name']) ?></td>
          <td class="font-monospace small"><?= h($m['username']) ?></td>
          <td><?php foreach ($m['permissions']??[] as $p): ?><span class="bc bc-cat me-1"><?= h($PERMS_LIST[$p]??$p) ?></span><?php endforeach; ?></td>
          <td><?= !empty($m['active']) ? '<span class="bc bc-ok">✅ Aktív</span>' : '<span class="bc bc-off">⏸️ Inaktív</span>' ?></td>
          <td class="small text-muted"><?= h(substr($m['createdAt']??'',0,10)) ?></td>
          <td class="text-nowrap">
            <a href="?tab=mods&action=toggle&id=<?= $m['id'] ?>" class="btn btn-sm btn-outline-secondary me-1"><?= !empty($m['active'])?'⏸️ Tiltás':'▶️ Aktivál' ?></a>
            <a href="?tab=mods&action=edit&id=<?= $m['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <a href="?tab=mods&action=delete&id=<?= $m['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törli ezt a moderátort?')">🗑️</a>
          </td>
        </tr>
        <?php endforeach; ?>
        <?php if (empty($mods)): ?><tr><td colspan="6" class="text-center text-muted py-4">Még nincs moderátor. <a href="?tab=mods&action=add">Adjon hozzá egyet!</a></td></tr><?php endif; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endif; ?>

<?php
// ══════════════════════════════════════════════════════════════════════════════
// BEÁLLÍTÁSOK
// ══════════════════════════════════════════════════════════════════════════════
elseif ($tab === 'settings' && isAdmin()): ?>
<div class="topbar"><h5 class="mb-0 fw-black" style="color:var(--navy)">⚙️ Webhely beállítások</h5></div>
<div class="form-card">
  <form method="post">
    <h6 class="fw-black mb-3" style="color:var(--navy)">🌐 Alap adatok</h6>
    <div class="row g-2 mb-4">
      <div class="col-md-6"><label class="form-label fw-bold">Webhely neve</label><input type="text" name="site_name" class="form-control mb-2" value="<?= h($settings['site_name']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Szlogen / tagline</label><input type="text" name="tagline" class="form-control mb-2" value="<?= h($settings['tagline']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Kapcsolati email</label><input type="email" name="contact_email" class="form-control mb-2" value="<?= h($settings['contact_email']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Kapcsolati telefon</label><input type="text" name="contact_phone" class="form-control mb-2" value="<?= h($settings['contact_phone']??'') ?>"></div>
      <div class="col-12">
        <label class="form-label fw-bold">🛡️ Biztosítási kérelmek email-je <span class="badge bg-warning text-dark ms-1">Partner email</span></label>
        <input type="email" name="insurance_email" class="form-control mb-1" value="<?= h($settings['insurance_email']??'hajnal.luca@generalimail.hu') ?>" placeholder="hajnal.luca@generalimail.hu">
        <div class="form-text text-muted small">Erre a címre érkeznek az oldalról beküldött biztosítási ajánlatkérők. Ha partnert váltasz, csak írd át és mentsd el.</div>
      </div>
      <div class="col-12"><label class="form-label fw-bold">Lábléc megjegyzés</label><input type="text" name="footer_note" class="form-control mb-2" value="<?= h($settings['footer_note']??'') ?>"></div>
    </div>
    <h6 class="fw-black mb-3" style="color:var(--navy)">📱 Közösségi média linkek</h6>
    <div class="row g-2 mb-4">
      <div class="col-md-6"><label class="form-label fw-bold">Facebook</label><input type="url" name="facebook" class="form-control mb-2" placeholder="https://facebook.com/..." value="<?= h($settings['facebook']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Instagram</label><input type="url" name="instagram" class="form-control mb-2" placeholder="https://instagram.com/..." value="<?= h($settings['instagram']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">TikTok</label><input type="url" name="tiktok" class="form-control mb-2" placeholder="https://tiktok.com/@..." value="<?= h($settings['tiktok']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">YouTube</label><input type="url" name="youtube" class="form-control mb-2" placeholder="https://youtube.com/..." value="<?= h($settings['youtube']??'') ?>"></div>
    </div>
    <h6 class="fw-black mb-3" style="color:var(--navy)">🔐 Admin jelszó csere</h6>
    <div class="alert alert-secondary rounded-3 small">
      Az admin jelszó megváltoztatásához szerkessze az <code>index.php</code> fájl tetején az <code>ADMIN_PASSWORD</code> konstanst.
    </div>
    <button type="submit" name="save_settings" class="btn btn-orange px-5">💾 Beállítások mentése</button>
  </form>
</div>
<?php elseif ($tab === 'info-strip' && isAdmin()): ?>
<div class="topbar"><h5 class="mb-0 fw-black" style="color:var(--navy)">📣 Info sáv — <?= h(COUNTRY_LABEL) ?></h5></div>
<div class="form-card">
  <div class="alert alert-info small rounded-3">
    Az itt mentett üzenetek a <strong><?= h(COUNTRY_LABEL) ?></strong> publikus oldalain jelennek meg. Mentés után az oldal következő betöltésekor automatikusan frissülnek.
  </div>
  <form method="post">
    <div class="row g-3 mb-4">
      <div class="col-md-4">
        <label class="form-label fw-bold">Sáv felirata</label>
        <input type="text" name="info_label" maxlength="24" class="form-control" value="<?= h($infoStripConfig['label']) ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Váltás ideje</label>
        <div class="input-group"><input type="number" name="info_interval" min="2" max="30" class="form-control" value="<?= (int)($infoStripConfig['intervalMs'] / 1000) ?>"><span class="input-group-text">másodperc</span></div>
      </div>
      <div class="col-md-4 d-flex align-items-end">
        <div class="form-check form-switch mb-2">
          <input class="form-check-input" type="checkbox" role="switch" name="info_enabled" id="infoEnabled" <?= !empty($infoStripConfig['enabled']) ? 'checked' : '' ?>>
          <label class="form-check-label fw-bold" for="infoEnabled">Info sáv megjelenítése</label>
        </div>
      </div>
    </div>

    <h6 class="fw-black mb-3" style="color:var(--navy)">Üzenetek sorrendben</h6>
    <p class="text-muted small">Csak az aktív üzenetek váltakoznak a weboldalon. Az üresen hagyott sorok mentéskor nem jelennek meg.</p>
    <?php foreach ($infoStripConfig['messages'] as $index => $infoMessage): ?>
    <div class="card mb-2 border-light">
      <div class="card-body py-2">
        <div class="row g-2 align-items-center">
          <div class="col-auto text-muted fw-bold"><?= $index + 1 ?>.</div>
          <input type="hidden" name="info_id[]" value="<?= h($infoMessage['id']) ?>">
          <div class="col-md">
            <input type="text" name="info_text[]" class="form-control" value="<?= h($infoMessage['text']) ?>" placeholder="Írja be az üzenetet">
          </div>
          <div class="col-auto">
            <div class="form-check"><input class="form-check-input" type="checkbox" name="info_active[]" value="<?= $index ?>" id="infoActive<?= $index ?>" <?= !empty($infoMessage['active']) ? 'checked' : '' ?>><label class="form-check-label" for="infoActive<?= $index ?>">Aktív</label></div>
          </div>
          <div class="col-auto btn-group">
            <button type="submit" name="info_action" value="up:<?= $index ?>" class="btn btn-outline-secondary btn-sm" <?= $index === 0 ? 'disabled' : '' ?> title="Fel">↑</button>
            <button type="submit" name="info_action" value="down:<?= $index ?>" class="btn btn-outline-secondary btn-sm" <?= $index === count($infoStripConfig['messages']) - 1 ? 'disabled' : '' ?> title="Le">↓</button>
            <button type="submit" name="info_action" value="delete:<?= $index ?>" class="btn btn-outline-danger btn-sm" title="Törlés" onclick="return confirm('Biztosan törli ezt az üzenetet?')">🗑</button>
          </div>
        </div>
      </div>
    </div>
    <?php endforeach; ?>
    <?php if (empty($infoStripConfig['messages'])): ?><div class="alert alert-secondary small">Még nincs üzenet. Adjon hozzá egy új üzenetet.</div><?php endif; ?>
    <div class="d-flex gap-2 mt-4 flex-wrap">
      <button type="submit" name="info_action" value="add" class="btn btn-outline-primary">＋ Új üzenet</button>
      <button type="submit" name="info_action" value="save" class="btn btn-orange px-5">💾 Beállítások mentése</button>
    </div>
  </form>
</div>
<?php elseif ($tab === 'content' && isAdmin()):
  $siteConfig = readJson(SITECONFIG_FILE);
  $sliders = $siteConfig['sliders'] ?? [];
?>
<div class="topbar"><h5 class="mb-0 fw-black" style="color:var(--navy)">✏️ Oldaltartalom szerkesztése</h5></div>

<div class="form-card mb-4">
  <h6 class="fw-black mb-3" style="color:var(--navy)">📞 Kapcsolati adatok (Navbar + Footer + Ajánlatkérő)</h6>
  <form method="post">
    <div class="row g-2 mb-3">
      <div class="col-md-6">
        <label class="form-label fw-bold">Telefonszám (megjelenítés)</label>
        <input type="text" name="phone" class="form-control" value="<?= h($siteConfig['phone']??'+36 30 654 7123') ?>" placeholder="+36 30 654 7123">
        <div class="form-text">A +36-os formátumot hagyja, automatikusan generálódik a tel: href.</div>
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">E-mail cím (általános)</label>
        <input type="email" name="email" class="form-control" value="<?= h($siteConfig['email']??'info@fachmeister.eu') ?>">
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">E-mail cím (hirdetés / biztosítás)</label>
        <input type="email" name="insurance_email" class="form-control" value="<?= h($siteConfig['insurance_email']??'info@fachmeister.eu') ?>">
        <div class="form-text">Ez jelenik meg a Reklámanyagok és Biztosítás oldalakon.</div>
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Székhely cím</label>
        <input type="text" name="address" class="form-control" value="<?= h($siteConfig['address']??'1111 Budapest, Fachmeister utca 1.') ?>">
      </div>
    </div>
    <div class="alert alert-info small rounded-3">
      ⚠️ A kapcsolati adatok a <strong>statikus React oldalon</strong> jelennek meg. Módosítás után <strong>FTP deploy</strong> szükséges az érvényesítéshez.
    </div>
    <button type="submit" name="save_contact" class="btn btn-orange px-5">💾 Kapcsolati adatok mentése</button>
  </form>
</div>

<?php
// Képek listája az images/ mappából
$imgDir  = __DIR__ . '/../images/';
$imgExts = ['jpg','jpeg','png','webp','gif'];
$imgFiles = [];
if (is_dir($imgDir)) {
    foreach (scandir($imgDir) as $f) {
        $ext = strtolower(pathinfo($f, PATHINFO_EXTENSION));
        if (in_array($ext, $imgExts) && $f[0] !== '.') {
            $imgFiles[] = $f;
        }
    }
    sort($imgFiles);
}
?>
<div class="form-card mb-4">
  <h6 class="fw-black mb-3" style="color:var(--navy)">📷 Képfeltöltés &amp; Médiatár</h6>

  <!-- Feltöltési form -->
  <form method="post" enctype="multipart/form-data" class="mb-4">
    <div class="input-group" style="max-width:560px">
      <input type="file" name="upload_img" class="form-control" accept="image/jpeg,image/png,image/webp,image/gif" required>
      <button type="submit" class="btn btn-orange px-4">⬆️ Feltöltés</button>
    </div>
    <div class="form-text mt-1">Max 5 MB · jpg, jpeg, png, webp, gif · A feltöltött kép azonnal elérhető az oldalon.</div>
  </form>

  <!-- Galéria -->
  <?php if (empty($imgFiles)): ?>
  <div class="alert alert-secondary small rounded-3">Még nincs feltöltött kép. Töltse fel az első képet a fenti gombbal.</div>
  <?php else: ?>
  <div class="row g-3" id="imgGallery">
    <?php foreach ($imgFiles as $imgF): ?>
    <?php $imgUrl = '../images/' . rawurlencode($imgF); ?>
    <div class="col-6 col-md-4 col-lg-3">
      <div class="card border-0 bg-light rounded-3 h-100">
        <img src="<?= h($imgUrl) ?>" alt="<?= h($imgF) ?>"
             style="height:110px;object-fit:cover;border-radius:8px 8px 0 0;width:100%">
        <div class="card-body p-2">
          <div class="text-truncate small text-muted mb-1" title="<?= h($imgF) ?>"><?= h($imgF) ?></div>
          <div class="d-flex gap-1">
            <button type="button" class="btn btn-sm btn-outline-secondary flex-fill"
                    onclick="copyFname(this,'<?= addslashes($imgF) ?>')">📋 Másolás</button>
            <form method="post" style="margin:0" onsubmit="return confirm('Biztosan törli?')">
              <button type="submit" name="del_image" value="<?= h($imgF) ?>" class="btn btn-sm btn-outline-danger">🗑️</button>
            </form>
          </div>
        </div>
      </div>
    </div>
    <?php endforeach; ?>
  </div>
  <p class="text-muted small mt-2"><?= count($imgFiles) ?> kép a médiatárban.</p>
  <?php endif; ?>
</div>

<div class="form-card">
  <h6 class="fw-black mb-3" style="color:var(--navy)">🖼️ Hero Sliderek (<?= count($sliders) ?> db)</h6>
  <form method="post">
    <?php foreach ($sliders as $si => $slide): ?>
    <div class="card mb-3 border-0 bg-light rounded-3">
      <div class="card-body p-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h6 class="fw-bold mb-0 small" style="color:var(--navy)">Slide <?= $si + 1 ?></h6>
          <button type="submit" name="del_slide" value="<?= $si ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törli ezt a slide-ot?')">🗑️ Törlés</button>
        </div>
        <div class="row g-2">
          <div class="col-md-6"><label class="form-label fw-bold small">Kép fájlnév</label>
            <input type="text" name="slide_image[]" class="form-control form-control-sm" value="<?= h($slide['image']??'hero-1.png') ?>" placeholder="hero-1.png"></div>
          <div class="col-md-6"><label class="form-label fw-bold small">Badge szöveg</label>
            <input type="text" name="slide_badge[]" class="form-control form-control-sm" value="<?= h($slide['badge']??'') ?>" placeholder="74+ szakma kategória"></div>
          <div class="col-12"><label class="form-label fw-bold small">Főcím</label>
            <input type="text" name="slide_title[]" class="form-control form-control-sm" value="<?= h($slide['title']??'') ?>"></div>
          <div class="col-12"><label class="form-label fw-bold small">Alcím</label>
            <textarea name="slide_subtitle[]" class="form-control form-control-sm" rows="2"><?= h($slide['subtitle']??'') ?></textarea></div>
          <div class="col-md-6"><label class="form-label fw-bold small">CTA 1 szöveg</label>
            <input type="text" name="slide_cta[]" class="form-control form-control-sm" value="<?= h($slide['cta']??'') ?>"></div>
          <div class="col-md-6"><label class="form-label fw-bold small">CTA 1 link</label>
            <input type="text" name="slide_ctaLink[]" class="form-control form-control-sm" value="<?= h($slide['ctaLink']??'/fachmeisterek') ?>"></div>
          <div class="col-md-6"><label class="form-label fw-bold small">CTA 2 szöveg</label>
            <input type="text" name="slide_cta2[]" class="form-control form-control-sm" value="<?= h($slide['ctaSecondary']??'') ?>"></div>
          <div class="col-md-6"><label class="form-label fw-bold small">CTA 2 link</label>
            <input type="text" name="slide_cta2Link[]" class="form-control form-control-sm" value="<?= h($slide['ctaSecondaryLink']??'/munkaborze') ?>"></div>
        </div>
      </div>
    </div>
    <?php endforeach; ?>
    <?php if (empty($sliders)): ?>
    <div class="alert alert-secondary small">Még nincsenek sliderek. Adjon hozzá egyet az alábbi gombbal.</div>
    <?php endif; ?>
    <?php if (!empty($sliders)): ?>
    <button type="submit" name="save_sliders" class="btn btn-orange px-5 me-2">💾 Sliderek mentése</button>
    <?php endif; ?>
    <button type="submit" name="add_slide" class="btn btn-outline-secondary px-4">➕ Új slide hozzáadása</button>
  </form>
</div>
<?php elseif ($tab === 'analytics' && isAdmin()):
// ── Analytics adatok betöltése és aggregálása ──────────────────────────────
$analyticsFile = ADM_DIR . 'analytics.json';
$events = file_exists($analyticsFile) ? (json_decode(file_get_contents($analyticsFile), true) ?: []) : [];

// Összesítések
$today       = date('Y-m-d');
$yesterday   = date('Y-m-d', strtotime('-1 day'));
$last7days   = [];
for ($i = 6; $i >= 0; $i--) $last7days[] = date('Y-m-d', strtotime("-{$i} days"));

// Napi bontás
$byDay     = [];
$byCountry = [];
$byDevice  = [];
$byPage    = [];
$byRefCat  = [];
$sessions  = [];

foreach ($events as $e) {
    $d  = $e['date'] ?? '';
    $s  = $e['session'] ?? '';
    $dur = (int)($e['duration'] ?? 0);
    $cc  = $e['country'] ?? 'HU';
    $cn  = $e['country_name'] ?? $cc;
    $dev = $e['device'] ?? 'desktop';
    $pg  = $e['page'] ?? '/';
    $rc  = $e['ref_cat'] ?? 'direct';

    if (!isset($byDay[$d])) $byDay[$d] = ['visits'=>0,'sessions'=>[],'duration_sum'=>0,'duration_cnt'=>0];
    $byDay[$d]['visits']++;
    $byDay[$d]['sessions'][$s] = true;
    if ($dur > 0) { $byDay[$d]['duration_sum'] += $dur; $byDay[$d]['duration_cnt']++; }

    if (!isset($byCountry[$cc])) $byCountry[$cc] = ['name'=>$cn,'count'=>0];
    $byCountry[$cc]['count']++;

    $byDevice[$dev] = ($byDevice[$dev] ?? 0) + 1;

    // Oldal-lista (hash nélkül rövidítve)
    $pgKey = preg_replace('/#.*/', '', $pg);
    $pgKey = strlen($pgKey) > 50 ? substr($pgKey, 0, 47).'...' : $pgKey;
    $byPage[$pgKey] = ($byPage[$pgKey] ?? 0) + 1;

    $byRefCat[$rc] = ($byRefCat[$rc] ?? 0) + 1;
}

arsort($byCountry);
arsort($byPage);

$todayData = $byDay[$today] ?? ['visits'=>0,'sessions'=>[],'duration_sum'=>0,'duration_cnt'=>0];
$yesterData = $byDay[$yesterday] ?? ['visits'=>0,'sessions'=>[],'duration_sum'=>0,'duration_cnt'=>0];
$todayVisits   = $todayData['visits'];
$todaySessions = count($todayData['sessions']);
$todayAvgDur   = $todayData['duration_cnt'] > 0 ? round($todayData['duration_sum'] / $todayData['duration_cnt']) : 0;

$totalVisits = count($events);
$totalSessions = count(array_unique(array_column($events, 'session')));

// Legutóbbi 15 látogató
$recent = array_slice(array_reverse($events), 0, 15);

// Heti max (bar chart skálázáshoz)
$weekMax = 1;
foreach ($last7days as $d) { if (($byDay[$d]['visits'] ?? 0) > $weekMax) $weekMax = $byDay[$d]['visits']; }

$refLabels = ['direct'=>'Közvetlen','search'=>'Keresőből','social'=>'Közösségi','referral'=>'Más oldalról'];
?>
<div class="topbar" style="justify-content:space-between;align-items:center">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">📈 Analitika</h5>
  <span class="text-muted small">Utolsó 30 nap — <?= count($events) ?> esemény</span>
</div>

<?php if (empty($events)): ?>
<div class="form-card">
  <div class="text-center py-5">
    <div style="font-size:3rem">📊</div>
    <h5 class="fw-black mt-3" style="color:var(--navy)">Még nincs adat</h5>
    <p class="text-muted">Az analitika automatikusan gyűjt adatot, amint az oldalra érkeznek látogatók.<br>A tracker már aktív — az első látogatástól kezdve megjelennek itt az adatok.</p>
  </div>
</div>
<?php else: ?>

<!-- ── MAI NAPJÁRA ÖSSZEFOGLALÁS ─────────────────────────────────────────── -->
<div class="row g-3 mb-3">
  <div class="col-6 col-md-3">
    <div class="stat-card">
      <div><div class="num"><?= number_format($todayVisits,0,',',' ') ?></div><div class="lbl">Mai látogatás</div></div>
      <div class="ic">📊</div>
    </div>
  </div>
  <div class="col-6 col-md-3">
    <div class="stat-card">
      <div><div class="num"><?= number_format($todaySessions,0,',',' ') ?></div><div class="lbl">Mai munkamenet</div></div>
      <div class="ic">👤</div>
    </div>
  </div>
  <div class="col-6 col-md-3">
    <div class="stat-card">
      <div>
        <div class="num"><?= $todayAvgDur > 0 ? gmdate('i:s', $todayAvgDur) : '—' ?></div>
        <div class="lbl">Átl. idő az oldalon</div>
      </div>
      <div class="ic">⏱️</div>
    </div>
  </div>
  <div class="col-6 col-md-3">
    <div class="stat-card">
      <div><div class="num"><?= number_format($totalVisits,0,',',' ') ?></div><div class="lbl">Össz. látogatás (30n)</div></div>
      <div class="ic">🌐</div>
    </div>
  </div>
</div>

<div class="row g-3 mb-3">

  <!-- ── HETI TREND ──────────────────────────────────────────────────────── -->
  <div class="col-12 col-md-7">
    <div class="form-card h-100">
      <h6 class="fw-black mb-3" style="color:var(--navy)">📅 Utolsó 7 nap</h6>
      <table class="table table-sm mb-0" style="font-size:.83rem">
        <thead><tr><th>Dátum</th><th>Látogatás</th><th>Munkamenet</th><th>Átl. idő</th><th style="width:120px">Graf</th></tr></thead>
        <tbody>
        <?php foreach ($last7days as $d):
          $dd  = $byDay[$d] ?? ['visits'=>0,'sessions'=>[],'duration_sum'=>0,'duration_cnt'=>0];
          $vis = $dd['visits'];
          $ses = count($dd['sessions']);
          $dur = $dd['duration_cnt'] > 0 ? gmdate('i:s', round($dd['duration_sum']/$dd['duration_cnt'])) : '—';
          $pct = $weekMax > 0 ? min(100, round($vis/$weekMax*100)) : 0;
          $isToday = $d === $today;
        ?>
        <tr <?= $isToday ? 'style="background:#fff7ed"' : '' ?>>
          <td class="fw-bold"><?= $isToday ? '🟠 Ma' : date('M j.', strtotime($d)) ?></td>
          <td><?= number_format($vis,0,',',' ') ?></td>
          <td><?= number_format($ses,0,',',' ') ?></td>
          <td><?= $dur ?></td>
          <td>
            <div style="background:#e2e8f0;border-radius:4px;height:14px;overflow:hidden">
              <div style="background:<?= $isToday?'#f97316':'#1e3a8a' ?>;height:100%;width:<?= $pct ?>%;border-radius:4px;transition:width .3s"></div>
            </div>
          </td>
        </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>

  <!-- ── ÖSSZESÍTŐK ──────────────────────────────────────────────────────── -->
  <div class="col-12 col-md-5">
    <div class="form-card mb-3">
      <h6 class="fw-black mb-3" style="color:var(--navy)">💻 Eszköz típus</h6>
      <?php
        $totalDev = array_sum($byDevice);
        foreach ($byDevice as $dev => $cnt):
          $pct = $totalDev > 0 ? round($cnt/$totalDev*100) : 0;
          $icon = $dev === 'mobile' ? '📱' : '🖥️';
          $label = $dev === 'mobile' ? 'Mobil' : 'Asztali';
      ?>
      <div class="d-flex align-items-center gap-2 mb-2">
        <span style="min-width:80px;font-size:.83rem"><?= $icon ?> <?= $label ?></span>
        <div style="flex:1;background:#e2e8f0;border-radius:4px;height:12px;overflow:hidden">
          <div style="background:<?= $dev==='mobile'?'#f97316':'#1e3a8a' ?>;height:100%;width:<?= $pct ?>%;border-radius:4px"></div>
        </div>
        <span style="font-size:.8rem;min-width:40px;text-align:right;color:#64748b"><?= $pct ?>%</span>
      </div>
      <?php endforeach; ?>
    </div>

    <div class="form-card">
      <h6 class="fw-black mb-3" style="color:var(--navy)">🔗 Honnan jöttek</h6>
      <?php
        $totalRef = array_sum($byRefCat);
        $refColors = ['direct'=>'#475569','search'=>'#16a34a','social'=>'#f97316','referral'=>'#0284c7'];
        foreach ($byRefCat as $rc => $cnt):
          $pct = $totalRef > 0 ? round($cnt/$totalRef*100) : 0;
      ?>
      <div class="d-flex align-items-center gap-2 mb-2">
        <span style="min-width:100px;font-size:.8rem;color:#475569"><?= $refLabels[$rc] ?? $rc ?></span>
        <div style="flex:1;background:#e2e8f0;border-radius:4px;height:12px;overflow:hidden">
          <div style="background:<?= $refColors[$rc]??'#94a3b8' ?>;height:100%;width:<?= $pct ?>%;border-radius:4px"></div>
        </div>
        <span style="font-size:.8rem;min-width:50px;text-align:right;color:#64748b"><?= $cnt ?> (<?= $pct ?>%)</span>
      </div>
      <?php endforeach; ?>
    </div>
  </div>

</div>

<div class="row g-3 mb-3">

  <!-- ── ORSZÁGOK ──────────────────────────────────────────────────────── -->
  <div class="col-12 col-md-6">
    <div class="form-card h-100">
      <h6 class="fw-black mb-3" style="color:var(--navy)">🌍 Látogatók országa (top 10)</h6>
      <?php
        $topCountries = array_slice($byCountry, 0, 10, true);
        $maxCountry   = max(array_column($topCountries, 'count') ?: [1]);
        $flags = ['HU'=>'🇭🇺','DE'=>'🇩🇪','AT'=>'🇦🇹','US'=>'🇺🇸','SK'=>'🇸🇰','RO'=>'🇷🇴','GB'=>'🇬🇧','FR'=>'🇫🇷','CZ'=>'🇨🇿','PL'=>'🇵🇱','UA'=>'🇺🇦','HR'=>'🇭🇷','RS'=>'🇷🇸','IT'=>'🇮🇹','NL'=>'🇳🇱','CH'=>'🇨🇭','SE'=>'🇸🇪','CA'=>'🇨🇦','AU'=>'🇦🇺'];
        foreach ($topCountries as $cc => $info):
          $pct = $maxCountry > 0 ? round($info['count']/$maxCountry*100) : 0;
          $flag = $flags[$cc] ?? '🏳️';
      ?>
      <div class="d-flex align-items-center gap-2 mb-2">
        <span style="font-size:1.1rem"><?= $flag ?></span>
        <span style="min-width:110px;font-size:.82rem;color:#374151"><?= h($info['name']) ?></span>
        <div style="flex:1;background:#e2e8f0;border-radius:4px;height:12px;overflow:hidden">
          <div style="background:#1e3a8a;height:100%;width:<?= $pct ?>%;border-radius:4px"></div>
        </div>
        <span style="font-size:.8rem;min-width:36px;text-align:right;color:#64748b"><?= $info['count'] ?></span>
      </div>
      <?php endforeach; ?>
    </div>
  </div>

  <!-- ── TOP OLDALAK ──────────────────────────────────────────────────── -->
  <div class="col-12 col-md-6">
    <div class="form-card h-100">
      <h6 class="fw-black mb-3" style="color:var(--navy)">📄 Legnézettebb oldalak (top 10)</h6>
      <?php
        $topPages = array_slice($byPage, 0, 10, true);
        $maxPg    = max(array_values($topPages) ?: [1]);
        foreach ($topPages as $pg => $cnt):
          $pct = $maxPg > 0 ? round($cnt/$maxPg*100) : 0;
          $pgLabel = $pg === '/' ? '🏠 Főoldal' : ($pg ?: '🏠 Főoldal');
      ?>
      <div class="d-flex align-items-center gap-2 mb-2">
        <span style="flex:1;font-size:.8rem;color:#374151;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="<?= h($pg) ?>"><?= h($pgLabel) ?></span>
        <div style="min-width:80px;background:#e2e8f0;border-radius:4px;height:12px;overflow:hidden">
          <div style="background:#f97316;height:100%;width:<?= $pct ?>%;border-radius:4px"></div>
        </div>
        <span style="font-size:.8rem;min-width:32px;text-align:right;color:#64748b"><?= $cnt ?></span>
      </div>
      <?php endforeach; ?>
    </div>
  </div>

</div>

<!-- ── LEGUTÓBBI LÁTOGATÓK ────────────────────────────────────────────────── -->
<div class="form-card">
  <h6 class="fw-black mb-3" style="color:var(--navy)">🕐 Legutóbbi látogatók</h6>
  <div class="table-responsive">
    <table class="table table-sm table-hover" style="font-size:.8rem">
      <thead class="table-light">
        <tr><th>Időpont</th><th>Ország / Város</th><th>Oldal</th><th>Idő az oldalon</th><th>Eszköz</th><th>Forrás</th></tr>
      </thead>
      <tbody>
        <?php foreach ($recent as $e):
          $dur = (int)($e['duration'] ?? 0);
          $durStr = $dur > 0 ? gmdate('i:s', $dur) : '—';
          $cc = $e['country'] ?? 'HU';
          $flags2 = ['HU'=>'🇭🇺','DE'=>'🇩🇪','AT'=>'🇦🇹','US'=>'🇺🇸','SK'=>'🇸🇰','RO'=>'🇷🇴','GB'=>'🇬🇧','FR'=>'🇫🇷'];
          $flag2 = $flags2[$cc] ?? '🌐';
          $ts = $e['ts'] ?? '';
          $tsLocal = $ts ? date('M j. H:i', strtotime($ts)) : '';
          $dev = ($e['device']??'desktop') === 'mobile' ? '📱' : '🖥️';
          $refL = $refLabels[$e['ref_cat']??'direct'] ?? ($e['ref_cat']??'—');
          $pgShow = $e['page'] ?? '/';
          if (strlen($pgShow) > 35) $pgShow = substr($pgShow,0,32).'…';
        ?>
        <tr>
          <td class="text-muted"><?= h($tsLocal) ?></td>
          <td><?= $flag2 ?> <?= h($e['country_name']??$cc) ?><?= !empty($e['city']) ? ' / '.h($e['city']) : '' ?></td>
          <td><code style="font-size:.77rem"><?= h($pgShow) ?></code></td>
          <td><?= $durStr ?></td>
          <td><?= $dev ?></td>
          <td><span class="bc bc-cat" style="font-size:.7rem"><?= h($refL) ?></span></td>
        </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>

<?php endif; // empty $events

// ── KATEGÓRIÁK ───────────────────────────────────────────────────────────────

elseif ($tab === 'category-manager' && isAdmin()):
    require dirname(rtrim(DATA_DIR, '/')) . '/admin/category-manager/view.php';
elseif ($tab === 'categories' && isAdmin()):
$cats = readJson(CATEGORIES_DATA_FILE);
$editCat = $action === 'edit' && $id ? (current(array_filter($cats, fn($c) => $c['id'] === $id)) ?: null) : null;
$groups = ['haz'=>'🏠 Ház & Lakás','auto'=>'🚗 Autó & Jármű','egyeb'=>'⭐ Egyéb szakmák'];
?>
<div class="d-flex justify-content-between align-items-center mb-4">
  <div>
    <h4 class="mb-0">📂 Kategóriák</h4>
    <small class="text-muted"><?= count($cats) ?> kategória — szerkeszthető az oldalon megjelenő lista</small>
  </div>
  <a href="?tab=categories&action=edit" class="btn btn-orange btn-sm">+ Új kategória</a>
</div>
<?php if ($msg): ?><div class="alert alert-<?= $msgType === 'success' ? 'success' : 'danger' ?> py-2"><?= h($msg) ?></div><?php endif; ?>

<?php if ($action === 'edit'): ?>
<div class="card shadow-sm mb-4">
  <div class="card-header fw-bold"><?= $editCat ? '✏️ Kategória szerkesztése' : '➕ Új kategória' ?></div>
  <div class="card-body">
    <form method="post" action="?tab=categories&action=save<?= $editCat ? '&id='.$editCat['id'] : '' ?>">
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label fw-semibold">Név *</label>
          <input name="name" class="form-control" value="<?= h($editCat['name'] ?? '') ?>" required placeholder="pl. Villanyszerelő">
        </div>
        <div class="col-md-2">
          <label class="form-label fw-semibold">Ikon (emoji)</label>
          <input name="icon" class="form-control" value="<?= h($editCat['icon'] ?? '🛠️') ?>">
        </div>
        <div class="col-md-3">
          <label class="form-label fw-semibold">Főkategória *</label>
          <select name="group" class="form-select">
            <?php foreach ($groups as $k => $v): ?>
            <option value="<?= $k ?>" <?= ($editCat['group'] ?? 'haz') === $k ? 'selected' : '' ?>><?= $v ?></option>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="col-md-3">
          <label class="form-label fw-semibold">Slug (URL) *</label>
          <input name="slug" class="form-control font-monospace" value="<?= h($editCat['slug'] ?? '') ?>" required placeholder="pl. villanyszerelo">
        </div>
        <div class="col-md-2">
          <label class="form-label fw-semibold">Sorrend</label>
          <input type="number" name="sortOrder" class="form-control" value="<?= (int)($editCat['sortOrder'] ?? 0) ?>">
        </div>
        <div class="col-md-2 d-flex align-items-end pb-1">
          <div class="form-check">
            <input type="checkbox" name="isActive" class="form-check-input" id="isActive" <?= ($editCat['isActive'] ?? true) ? 'checked' : '' ?>>
            <label class="form-check-label fw-semibold" for="isActive">Aktív</label>
          </div>
        </div>
      </div>
      <div class="mt-3 d-flex gap-2">
        <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
        <a href="?tab=categories" class="btn btn-outline-secondary px-4">Mégse</a>
      </div>
    </form>
  </div>
</div>
<?php endif; ?>

<?php foreach ($groups as $gk => $glabel): ?>
<?php $grpCats = array_values(array_filter($cats, fn($c) => ($c['group'] ?? 'haz') === $gk)); ?>
<?php if (empty($grpCats)) continue; ?>
<div class="card shadow-sm mb-4">
  <div class="card-header fw-bold"><?= $glabel ?> <span class="badge bg-secondary ms-1"><?= count($grpCats) ?></span></div>
  <div class="table-responsive">
    <table class="table table-hover align-middle mb-0">
      <thead class="table-light">
        <tr><th style="width:50px">Ikon</th><th>Név</th><th>Slug</th><th>Sorrend</th><th>Állapot</th><th>Műveletek</th></tr>
      </thead>
      <tbody>
      <?php foreach ($grpCats as $c): ?>
      <tr>
        <td class="fs-4 text-center"><?= h($c['icon'] ?? '🛠️') ?></td>
        <td class="fw-semibold"><?= h($c['name']) ?></td>
        <td><code class="text-muted"><?= h($c['slug']) ?></code></td>
        <td><?= (int)($c['sortOrder'] ?? 0) ?></td>
        <td>
          <a href="?tab=categories&action=toggle&id=<?= $c['id'] ?>" class="badge <?= ($c['isActive'] ?? true) ? 'bg-success' : 'bg-secondary' ?> text-decoration-none">
            <?= ($c['isActive'] ?? true) ? '✓ Aktív' : '⏸ Inaktív' ?>
          </a>
        </td>
        <td>
          <a href="?tab=categories&action=edit&id=<?= $c['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
          <a href="?tab=categories&action=delete&id=<?= $c['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törlöd?')">🗑️</a>
        </td>
      </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endforeach; ?>
<?php

// ── KATEGÓRIA LEÍRÁSOK (SEO) ──────────────────────────────────────────────────
elseif ($tab === 'subcategories' && isAdmin()):
$editSubcategory = null;
if ($action === 'edit') {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $editSubcategory = [
            'id' => $id,
            'name' => $_POST['name'] ?? '',
            'status' => $_POST['status'] ?? 'draft',
            'category' => $_POST['category'] ?? '',
        ];
    } elseif ($id) {
        $editSubcategory = current(array_filter($subcategoriesData, fn($item) => (int)($item['id'] ?? 0) === $id)) ?: null;
    }
}
$selectedSubcategoryCategory = $editSubcategory['category']
    ?? (($editSubcategory['categoryGroupSlug'] ?? '') . '|' . ($editSubcategory['specialtySlug'] ?? ''));
$taxonomyRaw = @file_get_contents(__DIR__ . '/../php/submission-config.json');
$subcategoryTaxonomy = is_string($taxonomyRaw) ? json_decode($taxonomyRaw, true) : [];
?>
<div class="d-flex justify-content-between align-items-center mb-4">
  <div>
    <h4 class="mb-0">↳ Unterkategorien</h4>
    <small class="text-muted">Optionale, veröffentlichte Unterkategorien unter unveränderten Fachmeister-Kategorien für <?= COUNTRY === 'at' ? 'Österreich' : 'Deutschland' ?>.</small>
  </div>
  <a href="?tab=subcategories&action=edit" class="btn btn-orange btn-sm">+ Unterkategorie hinzufügen</a>
</div>
<?php if ($msg && $tab === 'subcategories'): ?><div class="alert alert-<?= $msgType === 'success' ? 'success' : 'danger' ?> py-2"><?= h($msg) ?></div><?php endif; ?>
<?php if ($action === 'edit'): ?>
<div class="card shadow-sm mb-4">
  <div class="card-header fw-bold"><?= $editSubcategory && !empty($editSubcategory['id']) ? 'Unterkategorie bearbeiten' : 'Neue Unterkategorie' ?></div>
  <div class="card-body">
    <form method="post" action="?tab=subcategories&action=save<?= !empty($editSubcategory['id']) ? '&id='.(int)$editSubcategory['id'] : '' ?>">
      <div class="alert alert-info py-2 small">Der Eltern-Eintrag wird aus dem bestehenden Fachmeister-Katalog gewählt. Kategorien werden nicht geändert. Ein Entwurf erscheint nicht in öffentlichen Auswahlfeldern.</div>
      <div class="row g-3">
        <div class="col-md-7">
          <label class="form-label fw-semibold">Bestehende Fachmeister-Kategorie *</label>
          <select name="category" class="form-select" required>
            <option value="">Kategorie auswählen...</option>
            <?php foreach (($subcategoryTaxonomy['groups'] ?? []) as $groupSlug => $group): ?>
              <optgroup label="<?= h($group['label'] ?? $groupSlug) ?>">
                <?php foreach (($group['children'] ?? []) as $specialtySlug => $specialtyLabel):
                    $pair = $groupSlug . '|' . $specialtySlug; ?>
                  <option value="<?= h($pair) ?>" <?= $selectedSubcategoryCategory === $pair ? 'selected' : '' ?>>
                    <?= h($specialtyLabel) ?>
                  </option>
                <?php endforeach; ?>
              </optgroup>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="col-md-5">
          <label class="form-label fw-semibold">Unterkategorie-Name *</label>
          <input name="name" maxlength="120" class="form-control" value="<?= h($editSubcategory['name'] ?? '') ?>" required>
        </div>
        <div class="col-md-6">
          <label class="form-label fw-semibold">Status</label>
          <select name="status" class="form-select">
            <option value="draft" <?= ($editSubcategory['status'] ?? 'draft') === 'draft' ? 'selected' : '' ?>>Entwurf</option>
            <option value="published" <?= ($editSubcategory['status'] ?? '') === 'published' ? 'selected' : '' ?>>Veröffentlichen</option>
          </select>
        </div>
      </div>
      <div class="mt-3 d-flex gap-2">
        <button type="submit" class="btn btn-orange px-4">Speichern</button>
        <a href="?tab=subcategories" class="btn btn-outline-secondary px-4">Abbrechen</a>
      </div>
    </form>
  </div>
</div>
<?php endif; ?>
<?php if (!$subcategoriesData): ?>
<div class="alert alert-secondary">Derzeit sind keine Unterkategorien angelegt. Neue Unterkategorien werden erst nach expliziter Veröffentlichung in den öffentlichen Formularen angeboten.</div>
<?php else: ?>
<div class="card shadow-sm">
  <div class="table-responsive">
    <table class="table table-hover align-middle mb-0">
      <thead class="table-light"><tr><th>Bestehende Kategorie</th><th>Unterkategorie</th><th>Status</th><th>Aktionen</th></tr></thead>
      <tbody>
      <?php foreach ($subcategoriesData as $subcategory):
        $group = $subcategoryTaxonomy['groups'][$subcategory['categoryGroupSlug'] ?? ''] ?? [];
        $parentLabel = $group['label'] ?? ($subcategory['categoryGroupSlug'] ?? '');
        $categoryLabel = $group['children'][$subcategory['specialtySlug'] ?? ''] ?? ($subcategory['specialtySlug'] ?? '');
      ?>
      <tr>
        <td><small><?= h($parentLabel) ?></small><br><strong><?= h($categoryLabel) ?></strong></td>
        <td class="fw-semibold"><?= h($subcategory['name'] ?? '') ?></td>
        <td><span class="badge <?= ($subcategory['status'] ?? '') === 'published' ? 'bg-success' : 'bg-secondary' ?>"><?= ($subcategory['status'] ?? '') === 'published' ? 'Veröffentlicht' : 'Entwurf' ?></span></td>
        <td class="d-flex gap-1">
          <a href="?tab=subcategories&action=edit&id=<?= (int)($subcategory['id'] ?? 0) ?>" class="btn btn-sm btn-outline-primary">Bearbeiten</a>
          <form method="post" action="?tab=subcategories&action=delete&id=<?= (int)($subcategory['id'] ?? 0) ?>" onsubmit="return confirm('Diese Unterkategorie löschen?')">
            <button type="submit" class="btn btn-sm btn-outline-danger">Löschen</button>
          </form>
        </td>
      </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endif; ?>
<?php

elseif ($tab === 'category-seo' && isAdmin()):
$catPages = readJson(CATEGORY_PAGES_FILE);
$editPage = ($action === 'edit' && $id) ? (current(array_filter($catPages, fn($p) => $p['id'] === $id)) ?: null) : null;
$groups = ['Ház & Lakás' => '🏠', 'Autó & Jármű' => '🚗', 'Egyéb szakmák' => '⭐'];
?>
<div class="d-flex justify-content-between align-items-center mb-4">
  <div>
    <h4 class="mb-0">📄 Kategória leírások</h4>
    <small class="text-muted"><?= count($catPages) ?> leírás — ezek jelennek meg a footerben lévő kategória oldalon (/mesterségek/slug)</small>
  </div>
  <a href="?tab=category-seo&action=edit" class="btn btn-orange btn-sm">+ Új leírás</a>
</div>
<?php if ($msg): ?><div class="alert alert-<?= $msgType === 'success' ? 'success' : 'danger' ?> py-2"><?= h($msg) ?></div><?php endif; ?>

<?php if ($action === 'edit'): ?>
<div class="card shadow-sm mb-4">
  <div class="card-header fw-bold"><?= $editPage ? '✏️ Leírás szerkesztése: '.h($editPage['name'] ?? '') : '➕ Új kategória leírás' ?></div>
  <div class="card-body">
    <form method="post" action="?tab=category-seo&action=save<?= $editPage ? '&id='.$editPage['id'] : '' ?>">
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label fw-semibold">Kategória neve *</label>
          <input name="name" class="form-control" value="<?= h($editPage['name'] ?? '') ?>" required placeholder="pl. Villanyszerelő">
        </div>
        <div class="col-md-3">
          <label class="form-label fw-semibold">Slug (URL) *</label>
          <input name="slug" class="form-control font-monospace" value="<?= h($editPage['slug'] ?? '') ?>" required placeholder="pl. villanyszerelo">
          <small class="text-muted">Az URL-ben szerepel: /mesterségek/<strong>slug</strong></small>
        </div>
        <div class="col-md-5">
          <label class="form-label fw-semibold">Főkategória csoport</label>
          <select name="groupLabel" class="form-select">
            <?php foreach ($groups as $glabel => $gemoji): ?>
            <option value="<?= h($glabel) ?>" <?= ($editPage['groupLabel'] ?? '') === $glabel ? 'selected' : '' ?>><?= $gemoji ?> <?= h($glabel) ?></option>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold">Rövid leírás (kártyán jelenik meg)</label>
          <textarea name="shortDescription" class="form-control" rows="2" placeholder="Egy mondatos összefoglaló a szakmáról..."><?= h($editPage['shortDescription'] ?? '') ?></textarea>
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold">Részletes leírás (SEO szöveg)</label>
          <textarea name="description" class="form-control" rows="6" placeholder="Mikor érdemes hívni? Mire számítson? Részletes szöveg..."><?= h($editPage['description'] ?? '') ?></textarea>
        </div>
        <div class="col-md-6">
          <label class="form-label fw-semibold">Elvégzett munkák (soronként 1)</label>
          <textarea name="servicesOffered" class="form-control" rows="4" placeholder="Konnektor csere&#10;Biztosítéktábla csere&#10;Új hálózat kiépítése"><?= h($editPage['servicesOffered'] ?? '') ?></textarea>
        </div>
        <div class="col-md-6">
          <label class="form-label fw-semibold">Átlagos díj</label>
          <input name="avgPrice" class="form-control mb-3" value="<?= h($editPage['avgPrice'] ?? '') ?>" placeholder="pl. 5 000 – 12 000 Ft/óra">
          <label class="form-label fw-semibold">Kulcsszavak (vesszővel)</label>
          <input name="keywords" class="form-control" value="<?= h($editPage['keywords'] ?? '') ?>" placeholder="pl. villanyszerelő, konnektor csere">
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold">Meta Title <small class="text-muted fw-normal">(max 60 karakter, Google találati lista)</small></label>
          <input name="metaTitle" class="form-control" value="<?= h($editPage['metaTitle'] ?? '') ?>" placeholder="pl. Villanyszerelő szakemberek | fachmeister.eu" maxlength="80">
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold">Meta Description <small class="text-muted fw-normal">(max 160 karakter, Google keresési leírás)</small></label>
          <textarea name="metaDescription" class="form-control" rows="2" maxlength="200" placeholder="pl. Megbízható villanyszerelők Magyarország-szerte..."><?= h($editPage['metaDescription'] ?? '') ?></textarea>
        </div>
      </div>

      <?php if (!empty($editPage['metaTitle']) || !empty($editPage['metaDescription'])): ?>
      <div class="mt-3 p-3 rounded" style="background:#f8f5ff;border:1px solid #ddd6fe">
        <div class="fw-bold text-purple mb-1" style="color:#7c3aed;font-size:.75rem">🔍 GOOGLE ELŐNÉZET</div>
        <div style="color:#1a0dab;font-size:1rem;font-weight:600"><?= h($editPage['metaTitle'] ?? $editPage['name'] ?? '') ?></div>
        <div style="color:#188038;font-size:.8rem">https://fachmeister.eu/mesterségek/<?= h($editPage['slug'] ?? '') ?></div>
        <div style="color:#4d5156;font-size:.85rem"><?= h($editPage['metaDescription'] ?? '') ?></div>
      </div>
      <?php endif; ?>

      <div class="mt-3 d-flex gap-2">
        <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
        <a href="?tab=category-seo" class="btn btn-outline-secondary px-4">Mégse</a>
        <a href="<?= SITE_URL ?>/mesterségek/<?= h($editPage['slug'] ?? '') ?>" target="_blank" class="btn btn-outline-primary px-4 ms-auto">👁️ Oldal megtekintése →</a>
      </div>
    </form>
  </div>
</div>
<?php endif; ?>

<?php if (!empty($catPages)): ?>
<div class="card shadow-sm">
  <div class="card-header fw-bold">Meglévő kategória leírások</div>
  <div class="table-responsive">
    <table class="table table-hover align-middle mb-0">
      <thead class="table-light">
        <tr><th>Kategória</th><th>Csoport</th><th>Rövid leírás</th><th>Meta title</th><th>Frissítve</th><th>Műveletek</th></tr>
      </thead>
      <tbody>
      <?php foreach ($catPages as $p): ?>
      <tr>
        <td>
          <div class="fw-semibold"><?= h($p['name']) ?></div>
          <code class="text-muted small"><?= h($p['slug']) ?></code>
        </td>
        <td><small><?= h($p['groupLabel'] ?? '—') ?></small></td>
        <td style="max-width:200px"><small class="text-muted"><?= h(mb_substr($p['shortDescription'] ?? '—', 0, 80)) ?></small></td>
        <td style="max-width:180px"><small><?= !empty($p['metaTitle']) ? '✓ ' . h(mb_substr($p['metaTitle'], 0, 40)) . '…' : '<span class="text-warning">⚠️ Hiányzik</span>' ?></small></td>
        <td><small class="text-muted"><?= h(substr($p['updatedAt'] ?? '—', 0, 10)) ?></small></td>
        <td class="text-nowrap">
          <a href="?tab=category-seo&action=edit&id=<?= $p['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
          <a href="<?= SITE_URL ?>/mesterségek/<?= h($p['slug']) ?>" target="_blank" class="btn btn-sm btn-outline-secondary me-1">👁️</a>
          <a href="?tab=category-seo&action=delete&id=<?= $p['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törlöd?')">🗑️</a>
        </td>
      </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php else: ?>
<div class="card shadow-sm">
  <div class="card-body text-center text-muted py-5">
    <div class="fs-1 mb-3">📄</div>
    <p>Még nincs kategória leírás. <a href="?tab=category-seo&action=edit" class="text-orange">Hozzon létre egyet!</a></p>
  </div>
</div>
<?php endif; ?>
<?php

endif; // tab === analytics / categories / category-seo / subcategories

?>

</div><!-- /main -->

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
<script>
// Keresés + szűrők
const si = document.getElementById('searchInput');
const fa = document.getElementById('filterApproved');
const fc = document.getElementById('filterCounty');
const tbl = document.getElementById('dataTable');
function filterTable() {
  if (!tbl) return;
  const q  = si ? si.value.toLowerCase() : '';
  const fv = fa ? fa.value : '';
  const fcc = fc ? fc.value : '';
  tbl.querySelectorAll('tbody tr').forEach(r => {
    const textOk  = !q   || r.textContent.toLowerCase().includes(q);
    const apprOk  = !fv  || r.dataset.approved === fv;
    const countyOk = !fcc || (r.dataset.county||'') === fcc;
    r.style.display = (textOk && apprOk && countyOk) ? '' : 'none';
  });
}
if (si)  si.addEventListener('input',  filterTable);
if (fa)  fa.addEventListener('change', filterTable);
if (fc)  fc.addEventListener('change', filterTable);

// Hirdetés jóváhagyás modal
function openApprove(id, title) {
  document.getElementById('approveId').value = id;
  document.getElementById('approveTitle').textContent = title;
  document.getElementById('approveForm').action = '?tab=jobs&action=approve&id=' + id + '&filter=<?= h($filterView??'pending') ?>';
  document.getElementById('approveModal').classList.add('show');
}
function openReject(id, title) {
  // reset checkboxes
  document.querySelectorAll('#rejectModal input[type=checkbox]').forEach(c => c.checked = false);
  document.querySelector('#rejectModal textarea').value = '';
  document.getElementById('rejectId').value = id;
  document.getElementById('rejectTitle').textContent = title;
  document.getElementById('rejectForm').action = '?tab=jobs&action=reject&id=' + id + '&filter=<?= h($filterView??'pending') ?>';
  document.getElementById('rejectModal').classList.add('show');
}
function openPendingReject(actionName, id, name) {
  // reset checkboxes
  document.querySelectorAll('#pendingRejectModal input[type=checkbox]').forEach(c => c.checked = false);
  document.querySelector('#pendingRejectModal textarea').value = '';
  document.getElementById('pendingRejectName').textContent = name;
  document.getElementById('pendingRejectForm').action = '?tab=pending&action=' + actionName + '&id=' + id;
  document.getElementById('pendingRejectModal').classList.add('show');
}
function closeModals() {
  document.querySelectorAll('.approve-modal').forEach(m => m.classList.remove('show'));
}

// Képfájlnév vágólapra másolása
function copyFname(btn, fname) {
  navigator.clipboard.writeText(fname).then(() => {
    const orig = btn.textContent;
    btn.textContent = '✅ Másolva!';
    btn.classList.add('btn-success');
    btn.classList.remove('btn-outline-secondary');
    setTimeout(() => {
      btn.textContent = orig;
      btn.classList.remove('btn-success');
      btn.classList.add('btn-outline-secondary');
    }, 1800);
  }).catch(() => {
    prompt('Fájlnév:', fname);
  });
}
document.querySelectorAll('.approve-modal').forEach(m => {
  m.addEventListener('click', e => {
    if (e.target === m) { closeModals(); closeJobPreview(); }
  });
});

// ── Hirdetés előnézet modal ────────────────────────────────
function openJobPreview(job) {
  const modal = document.getElementById('jobPreviewModal');
  if (!modal) return;

  // Fejléc
  document.getElementById('jpTitle').textContent    = job.title    || '(cím nélkül)';
  document.getElementById('jpCategory').textContent = job.category || '';

  // Helyszín
  const loc = [job.city, job.county ? job.county + ' megye' : ''].filter(Boolean).join(', ');
  document.getElementById('jpLocation').querySelector('span').textContent = loc || '—';

  // Határidő
  const dl = job.deadline ? new Date(job.deadline).toLocaleDateString('hu-HU') : null;
  const dlEl = document.getElementById('jpDeadline');
  dlEl.style.display = dl ? 'flex' : 'none';
  dlEl.querySelector('span').textContent = dl ? 'Határidő: ' + dl : '';

  // Kezdés
  const st = job.startDate ? new Date(job.startDate).toLocaleDateString('hu-HU') : null;
  const stEl = document.getElementById('jpStart');
  stEl.style.display = st ? 'flex' : 'none';
  stEl.querySelector('span').textContent = st ? 'Kezdés: ' + st : '';

  // Leírás
  document.getElementById('jpDescription').textContent = job.description || '';

  // Képek
  const imgs = Array.isArray(job.images) ? job.images.filter(Boolean) : [];
  const imgWrap = document.getElementById('jpImagesWrap');
  const imgBox  = document.getElementById('jpImages');
  imgBox.innerHTML = '';
  if (imgs.length) {
    imgs.forEach(src => {
      const img = document.createElement('img');
      img.src    = src;
      img.alt    = job.title;
      img.style.cssText = 'height:140px;border-radius:10px;object-fit:cover;border:1px solid #e2e8f0;cursor:pointer';
      img.onclick = () => window.open(src, '_blank');
      img.onerror = () => img.style.display = 'none';
      imgBox.appendChild(img);
    });
    imgWrap.style.display = 'block';
  } else {
    imgWrap.style.display = 'none';
  }

  // Megrendelő adatai
  const contact = document.getElementById('jpContact');
  contact.innerHTML = '';
  const row = (icon, html) => `<div style="display:flex;align-items:center;gap:.75rem">
    <div style="background:#fff;padding:.45rem;border-radius:50%;border:1px solid #e2e8f0;width:2.1rem;height:2.1rem;display:flex;align-items:center;justify-content:center;font-size:1rem;flex-shrink:0">${icon}</div>
    <div>${html}</div></div>`;
  if (job.posterName) contact.innerHTML += row('👤', `<span style="font-weight:600">${esc(job.posterName)}</span>`);
  if (job.phone)      contact.innerHTML += row('📞', `<a href="tel:${esc(job.phone)}" style="font-weight:700;color:#1e3a8a">${esc(job.phone)}</a>`);
  if (job.email)      contact.innerHTML += row('✉️', `<a href="mailto:${esc(job.email)}" style="color:#1e3a8a;word-break:break-all">${esc(job.email)}</a>`);
  if (job.whatsappPhone) contact.innerHTML += row('💬', `<a href="https://wa.me/${job.whatsappPhone.replace(/\D/g,'')}" target="_blank" style="color:#25d366;font-weight:700">${esc(job.whatsappPhone)} (WhatsApp)</a>`);
  if (job.viberPhone) contact.innerHTML += row('📳', `<span style="color:#7360f2;font-weight:700">${esc(job.viberPhone)} (Viber)</span>`);

  // Akciógombok (admin: jóváhagy / elutasít a meglévő modalokkal)
  const actions = document.getElementById('jpActions');
  actions.innerHTML = '';
  const isPending  = !job.approved && !job.rejected;
  const isApproved = !!job.approved;
  const isRejected = !!job.rejected;
  if (isPending || isRejected) {
    const btnA = document.createElement('button');
    btnA.className = 'btn btn-success';
    btnA.textContent = '✅ Jóváhagyás';
    btnA.onclick = () => { closeJobPreview(); openApprove(job.id, job.title); };
    actions.appendChild(btnA);
  }
  if (isPending || isApproved) {
    const btnR = document.createElement('button');
    btnR.className = 'btn btn-danger';
    btnR.textContent = '❌ Elutasítás';
    btnR.onclick = () => { closeJobPreview(); openReject(job.id, job.title); };
    actions.appendChild(btnR);
  }
  const btnEdit = document.createElement('a');
  btnEdit.href = '?tab=jobs&action=edit&id=' + job.id;
  btnEdit.className = 'btn btn-outline-primary';
  btnEdit.textContent = '✏️ Szerkesztés';
  actions.appendChild(btnEdit);
  const btnClose = document.createElement('button');
  btnClose.className = 'btn btn-outline-secondary ms-auto';
  btnClose.textContent = '✕ Bezárás';
  btnClose.onclick = closeJobPreview;
  actions.appendChild(btnClose);

  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeJobPreview() {
  const modal = document.getElementById('jobPreviewModal');
  if (modal) modal.classList.remove('show');
  document.body.style.overflow = '';
}

// ── Mester weboldali előnézet modal ────────────────────────────────
const MASTER_CAT_STYLES = {
  'Villanyszerelő':     { emoji:'⚡', bg:'#fff7ed', color:'#c2410c', gradient:'linear-gradient(135deg,#f97316,#fb923c)' },
  'Vízszerelő':         { emoji:'🚿', bg:'#eff6ff', color:'#1d4ed8', gradient:'linear-gradient(135deg,#0ea5e9,#38bdf8)' },
  'Vízvezeték-szerelő': { emoji:'🔧', bg:'#eff6ff', color:'#1d4ed8', gradient:'linear-gradient(135deg,#0ea5e9,#38bdf8)' },
  'Festő-mázoló':       { emoji:'🖌️', bg:'#faf5ff', color:'#7e22ce', gradient:'linear-gradient(135deg,#8b5cf6,#a78bfa)' },
  'Kőműves':            { emoji:'🧱', bg:'#f0fdf4', color:'#15803d', gradient:'linear-gradient(135deg,#16a34a,#22c55e)' },
  'Ács-tetőfedő':       { emoji:'🪚', bg:'#fff7ed', color:'#b45309', gradient:'linear-gradient(135deg,#d97706,#fbbf24)' },
  'Burkoló':            { emoji:'🪟', bg:'#f0f9ff', color:'#0369a1', gradient:'linear-gradient(135deg,#0284c7,#38bdf8)' },
  'Asztalos':           { emoji:'🪵', bg:'#fdf4ff', color:'#7e22ce', gradient:'linear-gradient(135deg,#9333ea,#c084fc)' },
  'Gáz-fűtésszerelő':  { emoji:'🔥', bg:'#fff1f2', color:'#be123c', gradient:'linear-gradient(135deg,#dc2626,#f87171)' },
  'Gipszkartonos':      { emoji:'🏗️', bg:'#f0fdf4', color:'#166534', gradient:'linear-gradient(135deg,#15803d,#4ade80)' },
  'Kertész':            { emoji:'🌿', bg:'#f0fdf4', color:'#15803d', gradient:'linear-gradient(135deg,#16a34a,#86efac)' },
  'Klímaszerelő':       { emoji:'❄️', bg:'#eff6ff', color:'#0369a1', gradient:'linear-gradient(135deg,#0284c7,#7dd3fc)' },
  'Autószerelő':        { emoji:'🔧', bg:'#fef2f2', color:'#b91c1c', gradient:'linear-gradient(135deg,#dc2626,#f87171)' },
  'Autófényező':        { emoji:'🎨', bg:'#fef2f2', color:'#b91c1c', gradient:'linear-gradient(135deg,#dc2626,#f87171)' },
  'Karosszéria':        { emoji:'🚗', bg:'#fef2f2', color:'#b91c1c', gradient:'linear-gradient(135deg,#dc2626,#f87171)' },
  'Gumiszerelő':        { emoji:'🛞', bg:'#f1f5f9', color:'#334155', gradient:'linear-gradient(135deg,#475569,#94a3b8)' },
  'Lakatos':            { emoji:'🔩', bg:'#f1f5f9', color:'#334155', gradient:'linear-gradient(135deg,#475569,#94a3b8)' },
  'Tetőfedő':           { emoji:'🏠', bg:'#fef9c3', color:'#a16207', gradient:'linear-gradient(135deg,#ca8a04,#fde047)' },
  'Informatikus':       { emoji:'💻', bg:'#f0f9ff', color:'#0c4a6e', gradient:'linear-gradient(135deg,#0369a1,#38bdf8)' },
  'Fodrász':            { emoji:'✂️', bg:'#fdf4ff', color:'#7e22ce', gradient:'linear-gradient(135deg,#9333ea,#c084fc)' },
  'Körmös':             { emoji:'💅', bg:'#fdf4ff', color:'#be185d', gradient:'linear-gradient(135deg,#db2777,#f472b6)' },
  'Kutyaszalon':        { emoji:'🐾', bg:'#f0fdf4', color:'#15803d', gradient:'linear-gradient(135deg,#16a34a,#86efac)' },
  'Takarítás':          { emoji:'🧹', bg:'#eff6ff', color:'#1d4ed8', gradient:'linear-gradient(135deg,#2563eb,#60a5fa)' },
};
const MASTER_REF_PHOTOS = {
  'Villanyszerelő': ['https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=400&q=80','https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80','https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=80'],
  'Vízszerelő':     ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80','https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=400&q=80','https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80'],
  'Festő-mázoló':   ['https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=400&q=80','https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400&q=80','https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80'],
  'Kőműves':        ['https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=80','https://images.unsplash.com/photo-1565008447742-97f6f38c985c?w=400&q=80','https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?w=400&q=80'],
  'Ács-tetőfedő':   ['https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=400&q=80','https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?w=400&q=80','https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=80'],
  'Kertész':        ['https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&q=80','https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=400&q=80','https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80'],
  'Autószerelő':    ['https://images.unsplash.com/photo-1632823471565-1ecdf5c6da12?w=400&q=80','https://images.unsplash.com/photo-1580274455191-1c62238fa333?w=400&q=80','https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&q=80'],
};
const MASTER_DEFAULT_PHOTOS = [
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=80',
  'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?w=400&q=80',
  'https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?w=400&q=80',
];

function openMasterPreview(master) {
  const modal = document.getElementById('masterPreviewModal');
  if (!modal) return;

  const cat = MASTER_CAT_STYLES[master.category] || { emoji:'🛠️', bg:'#f1f5f9', color:'#1e3a8a', gradient:'linear-gradient(135deg,#1e3a8a,#1e40af)' };

  // Header gradient
  document.getElementById('mpHeader').style.background = cat.gradient;

  // Pending badge
  const pendingBadge = document.getElementById('mpPendingBadge');
  pendingBadge.style.display = master._pending ? 'block' : 'none';

  // Profil kép vagy emoji az emoji boxban
  const emojiBox = document.getElementById('mpEmojiBox');
  const emojiSpan = document.getElementById('mpEmoji');
  if (master.imageUrl) {
    emojiBox.style.padding = '0';
    emojiBox.style.fontSize = '0';
    emojiBox.innerHTML = `<img src="${esc(master.imageUrl)}" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.innerHTML='<span style=\\'font-size:3rem\\'>${cat.emoji}</span>';this.parentElement.style.fontSize=''">`;
  } else {
    emojiBox.style.padding = '';
    emojiBox.style.fontSize = '3rem';
    emojiBox.innerHTML = `<span>${cat.emoji}</span>`;
  }

  // Rating badge
  document.getElementById('mpRatingBadge').textContent = '⭐ ' + parseFloat(master.rating || 5).toFixed(1);

  // Kategória badge
  const catBadge = document.getElementById('mpCatBadge');
  catBadge.textContent = master.category || 'Szakember';
  catBadge.style.background = cat.bg;
  catBadge.style.color = cat.color;

  // Views
  document.getElementById('mpViews').textContent = parseInt(master.views || 0).toLocaleString('hu-HU');

  // Név
  document.getElementById('mpName').textContent = master.name || '—';

  // Helyszín
  let loc = [master.city, master.county ? master.county + ' megye' : ''].filter(Boolean).join(', ');
  if (master.zipCode) loc = master.zipCode + ' ' + loc;
  document.getElementById('mpLocationText').textContent = loc || '—';

  // Leírás
  const descWrap = document.getElementById('mpDescWrap');
  const descEl = document.getElementById('mpDescription');
  if (master.description) {
    descEl.textContent = master.description;
    descWrap.style.display = 'block';
  } else {
    descWrap.style.display = 'none';
  }

  // Fotók: saját fotók > kategória referencia fotók
  const photosSection = document.getElementById('mpPhotosSection');
  const photosGrid = document.getElementById('mpPhotosGrid');
  photosGrid.innerHTML = '';
  let photos = [];
  if (Array.isArray(master.photos) && master.photos.length) {
    photos = master.photos;
  } else {
    photos = MASTER_REF_PHOTOS[master.category] || MASTER_DEFAULT_PHOTOS;
  }
  photos.slice(0, 6).forEach((url, i) => {
    const div = document.createElement('div');
    div.style.cssText = 'aspect-ratio:1;border-radius:.75rem;overflow:hidden;background:#f1f5f9;position:relative';
    const isPlaceholder = !Array.isArray(master.photos) || !master.photos.length;
    if (isPlaceholder) {
      div.style.opacity = '.6';
      div.title = 'Placeholder kép (nincs saját referenciafotó feltöltve)';
    }
    div.innerHTML = `<img src="${esc(url)}" alt="Referencia ${i+1}" style="width:100%;height:100%;object-fit:cover" loading="lazy" onerror="this.parentElement.style.display='none'">`;
    if (isPlaceholder && i === 0) {
      const badge = document.createElement('div');
      badge.style.cssText = 'position:absolute;bottom:.3rem;left:.3rem;right:.3rem;background:rgba(0,0,0,.55);color:#fff;font-size:.6rem;font-weight:700;text-align:center;border-radius:.3rem;padding:.15rem .3rem';
      badge.textContent = 'Demo kép';
      div.appendChild(badge);
    }
    photosGrid.appendChild(div);
  });
  photosSection.style.display = 'block';

  // Elérhetőség
  const contactWrap = document.getElementById('mpContactWrap');
  const contactTitle = document.getElementById('mpContactTitle');
  const contactItems = document.getElementById('mpContactItems');
  contactWrap.style.borderColor = cat.color + '40';
  contactWrap.style.background = cat.bg;
  contactTitle.style.color = cat.color;
  contactItems.innerHTML = '';

  function contactRow(icon, label, value, href) {
    if (!value) return;
    const a = document.createElement('a');
    a.href = href || '#';
    if (href) { a.target = '_blank'; a.rel = 'noopener'; }
    a.style.cssText = 'display:flex;align-items:center;gap:.75rem;background:#fff;border-radius:.75rem;padding:.75rem 1rem;text-decoration:none;transition:box-shadow .15s';
    a.onmouseover = () => a.style.boxShadow = '0 2px 12px rgba(0,0,0,.12)';
    a.onmouseout  = () => a.style.boxShadow = '';
    a.innerHTML = `
      <div style="width:2.5rem;height:2.5rem;border-radius:50%;background:${cat.color};display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.1rem;flex-shrink:0">${icon}</div>
      <div style="flex:1;min-width:0">
        <div style="font-size:.65rem;color:#9ca3af;font-weight:700;text-transform:uppercase;letter-spacing:.05em">${label}</div>
        <div style="font-weight:800;color:#1f2937;font-size:.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(value)}</div>
      </div>
      <span style="color:#d1d5db">›</span>`;
    contactItems.appendChild(a);
  }

  contactRow('📞', 'Telefon', master.phone, master.phone ? 'tel:' + master.phone : null);
  contactRow('💬', 'WhatsApp', master.whatsapp, master.whatsapp ? 'https://wa.me/' + master.whatsapp.replace(/\D/g,'') : null);
  contactRow('📱', 'Viber', master.viber, master.viber ? 'viber://chat?number=' + master.viber.replace(/\D/g,'') : null);
  contactRow('✉️', 'Email', master.email, master.email ? 'mailto:' + master.email : null);
  contactRow('🌐', 'Weboldal', master.website, master.website);

  // Social
  const socialSection = document.getElementById('mpSocialSection');
  const socialGrid = document.getElementById('mpSocialGrid');
  socialGrid.innerHTML = '';
  const socials = [
    { key:'facebook',  label:'Facebook',  bg:'#1877f2', icon:'f' },
    { key:'instagram', label:'Instagram', bg:'linear-gradient(135deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)', icon:'ig' },
    { key:'tiktok',    label:'TikTok',    bg:'#000',    icon:'tt' },
    { key:'youtube',   label:'YouTube',   bg:'#ff0000', icon:'yt' },
  ];
  let hasSocial = false;
  socials.forEach(s => {
    if (!master[s.key]) return;
    hasSocial = true;
    const a = document.createElement('a');
    a.href = master[s.key];
    a.target = '_blank'; a.rel = 'noopener';
    a.style.cssText = `display:flex;align-items:center;justify-content:center;gap:.5rem;padding:.75rem;border-radius:.75rem;background:${s.bg};color:#fff;font-weight:700;font-size:.85rem;text-decoration:none`;
    a.textContent = s.label;
    socialGrid.appendChild(a);
  });
  socialSection.style.display = hasSocial ? 'block' : 'none';

  // Admin akciógombok
  const mpActions = document.getElementById('mpActions');
  if (mpActions) {
    mpActions.innerHTML = '';
    const btnEdit = document.createElement('a');
    if (master._pending) {
      btnEdit.href = '?tab=pending&action=edit-mester&id=' + master.id;
    } else {
      btnEdit.href = '?tab=masters&action=edit&id=' + master.id;
    }
    btnEdit.className = 'btn btn-outline-primary fw-bold';
    btnEdit.textContent = '✏️ Adatok szerkesztése';
    mpActions.appendChild(btnEdit);
    const btnClose2 = document.createElement('button');
    btnClose2.className = 'btn btn-outline-secondary ms-auto';
    btnClose2.textContent = '✕ Bezárás';
    btnClose2.onclick = closeMasterPreview;
    mpActions.appendChild(btnClose2);
  }

  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeMasterPreview() {
  const modal = document.getElementById('masterPreviewModal');
  if (modal) modal.classList.remove('show');
  document.body.style.overflow = '';
}

function esc(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// Egyedi napok a duration selectionben
document.querySelectorAll('input[name="duration"]').forEach(r => {
  r.addEventListener('change', () => {
    const div = document.getElementById('customDaysDiv');
    if (div) div.style.display = r.value === 'custom' ? 'block' : 'none';
  });
});

// Form submit: ha custom duration, replace value
const approveForm = document.getElementById('approveForm');
if (approveForm) {
  approveForm.addEventListener('submit', function(e) {
    const selected = document.querySelector('input[name="duration"]:checked');
    if (selected && selected.value === 'custom') {
      const custom = document.getElementById('customDaysInput');
      if (custom && custom.value) {
        selected.value = custom.value;
      }
    }
  });
}

// Kattintás a modal hátterére → bezárás (globális kezelő)
document.addEventListener('click', function(e) {
  const mp = document.getElementById('masterPreviewModal');
  if (mp && e.target === mp) closeMasterPreview();
  const jp = document.getElementById('jobPreviewModal');
  if (jp && e.target === jp) closeJobPreview();
});
</script>

<!-- ═══ GLOBÁLIS MESTER ELŐNÉZET MODAL (minden tabon elérhető) ═══ -->
<div class="approve-modal" id="masterPreviewModal" style="align-items:flex-start;padding:2rem 1rem;overflow-y:auto">
  <div id="masterPreviewBox" style="background:#fff;border-radius:1.5rem;max-width:680px;width:100%;box-shadow:0 8px 48px rgba(0,0,0,.28);overflow:hidden;position:relative">
    <div id="mpHeader" style="position:relative;height:210px;display:flex;align-items:center;justify-content:center;overflow:hidden">
      <svg style="position:absolute;inset:0;width:100%;height:100%;opacity:.08" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
        <path d="M200,20 L20,130 L60,130 L60,200 L150,200 L150,155 L250,155 L250,200 L340,200 L340,130 L380,130 Z" fill="white"/>
      </svg>
      <button onclick="closeMasterPreview()" style="position:absolute;top:1rem;right:1rem;background:rgba(0,0,0,.35);border:none;color:#fff;border-radius:50%;width:2.4rem;height:2.4rem;font-size:1.25rem;cursor:pointer;line-height:1;z-index:10">✕</button>
      <button onclick="closeMasterPreview()" style="position:absolute;top:1rem;left:1rem;background:rgba(0,0,0,.3);border:none;color:#fff;border-radius:20px;padding:.35rem .9rem;font-size:.82rem;font-weight:700;cursor:pointer;z-index:10">← Vissza</button>
      <div id="mpPendingBadge" style="position:absolute;top:3.5rem;left:1rem;display:none">
        <span style="background:#f97316;color:#fff;font-size:.72rem;font-weight:800;padding:.3rem .8rem;border-radius:20px">⏳ JÓVÁHAGYÁSRA VÁR</span>
      </div>
      <div style="position:relative;z-index:5;display:flex;flex-direction:column;align-items:center;gap:.75rem">
        <div id="mpEmojiBox" style="width:88px;height:88px;border-radius:1.25rem;display:flex;align-items:center;justify-content:center;font-size:3rem;background:rgba(255,255,255,.22);border:2px solid rgba(255,255,255,.4);overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.18)"></div>
        <div style="display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center">
          <span style="background:#22c55e;color:#fff;font-size:.73rem;font-weight:800;padding:.28rem .8rem;border-radius:20px;display:flex;align-items:center;gap:.3rem">✔ Ellenőrzött mester</span>
          <span id="mpRatingBadge" style="background:rgba(255,255,255,.22);color:#fff;font-size:.73rem;font-weight:800;padding:.28rem .8rem;border-radius:20px">⭐ 5.0</span>
        </div>
      </div>
    </div>

    <div style="padding:1.5rem 1.75rem 2rem">
      <div style="margin-bottom:1.25rem">
        <div style="display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;margin-bottom:.6rem">
          <div style="display:inline-flex;align-items:baseline;background:#0f1f4a;border-radius:5px;padding:.28rem .55rem">
            <span style="color:#f97316;font-weight:900;font-size:.82rem;text-transform:uppercase">FACH</span><span style="color:#fff;font-weight:900;font-size:.67rem;text-transform:uppercase">MEISTER</span>
          </div>
          <span id="mpCatBadge" style="font-size:.76rem;font-weight:800;padding:.28rem .75rem;border-radius:20px"></span>
          <span style="font-size:.73rem;color:#9ca3af;margin-left:auto">👁️ <span id="mpViews">0</span></span>
        </div>
        <h2 id="mpName" style="font-size:1.6rem;font-weight:900;color:#0f1f4a;margin:0 0 .45rem;line-height:1.2"></h2>
        <div style="display:flex;align-items:center;gap:.4rem;color:#6b7280;font-size:.9rem">
          <span>📍</span><span id="mpLocationText"></span>
        </div>
      </div>

      <div id="mpDescWrap" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:1rem;padding:1.1rem 1.25rem;margin-bottom:1.25rem;display:none">
        <p id="mpDescription" style="color:#1e3a8a;line-height:1.75;font-size:.9rem;font-style:italic;margin:0"></p>
        <p style="color:#f97316;font-weight:900;font-size:.82rem;margin:.5rem 0 0">— fachmeister.eu</p>
      </div>

      <div id="mpPhotosSection" style="margin-bottom:1.25rem">
        <h3 style="font-size:.77rem;font-weight:800;color:#6b7280;text-transform:uppercase;letter-spacing:.08em;margin:0 0 .7rem;display:flex;align-items:center;gap:.4rem">📸 Referencia munkák</h3>
        <div id="mpPhotosGrid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem"></div>
      </div>

      <div id="mpContactWrap" style="border-radius:1rem;border:2px solid #e5e7eb;padding:1.25rem;margin-bottom:1.25rem;background:#f9fafb">
        <h3 id="mpContactTitle" style="font-size:.95rem;font-weight:800;color:#0f1f4a;margin:0 0 .9rem">📞 Közvetlen elérhetőség</h3>
        <div id="mpContactItems" style="display:flex;flex-direction:column;gap:.55rem"></div>
      </div>

      <div id="mpSocialSection" style="display:none;margin-bottom:1.25rem">
        <h3 style="font-size:.77rem;font-weight:800;color:#6b7280;text-transform:uppercase;letter-spacing:.08em;margin:0 0 .7rem">Közösségi média & Videók</h3>
        <div id="mpSocialGrid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:.5rem"></div>
      </div>

      <div id="mpActions" style="display:flex;gap:.6rem;flex-wrap:wrap;border-top:1px solid #e5e7eb;padding-top:1rem;margin-bottom:1rem"></div>
      <div style="background:linear-gradient(135deg,#0f1f4a,#1e3a8a);border-radius:1rem;padding:1.25rem;text-align:center">
        <p style="color:#fff;font-weight:900;font-size:.95rem;margin:0 0 .25rem">Megtalálta a megfelelő szakembert?</p>
        <p style="color:#bfdbfe;font-size:.82rem;margin:0 0 .875rem">Hívja fel azonnal vagy regisztráljon mesterként!</p>
        <button onclick="closeMasterPreview()" style="background:#f97316;color:#fff;font-weight:800;border:none;padding:.55rem 1.75rem;border-radius:.75rem;font-size:.9rem;cursor:pointer;box-shadow:0 2px 8px rgba(249,115,22,.4)">✕ Bezárás</button>
      </div>
    </div>
  </div>
</div>

<!-- ═══ GLOBÁLIS HIRDETÉS ELŐNÉZET MODAL (minden tabon elérhető) ═══ -->
<div class="approve-modal" id="jobPreviewModal" style="align-items:flex-start;padding:2rem 1rem;overflow-y:auto">
  <div id="jobPreviewBox" style="background:#fff;border-radius:1.25rem;max-width:780px;width:100%;box-shadow:0 8px 48px rgba(0,0,0,.22);overflow:hidden;position:relative">
    <div id="jpHeader" style="background:#0f1f4a;color:#fff;padding:2rem 2rem 1.5rem">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem">
        <div style="flex:1">
          <span id="jpCategory" style="display:inline-block;background:rgba(255,255,255,.18);color:#fff;font-size:.78rem;font-weight:700;border-radius:20px;padding:.25rem .75rem;margin-bottom:.75rem"></span>
          <h2 id="jpTitle" style="font-size:1.6rem;font-weight:900;margin:0 0 1rem"></h2>
          <div style="display:flex;flex-wrap:wrap;gap:1.25rem;font-size:.88rem;color:rgba(255,255,255,.8)">
            <span id="jpLocation" style="display:flex;align-items:center;gap:.4rem">📍 <span></span></span>
            <span id="jpDeadline"  style="display:flex;align-items:center;gap:.4rem;color:#fbbf24">🕐 <span></span></span>
            <span id="jpStart"     style="display:flex;align-items:center;gap:.4rem">📅 <span></span></span>
          </div>
        </div>
        <button onclick="closeJobPreview()" style="background:rgba(255,255,255,.15);border:none;color:#fff;border-radius:50%;width:2.2rem;height:2.2rem;font-size:1.2rem;cursor:pointer;flex-shrink:0;line-height:1">✕</button>
      </div>
    </div>
    <div style="padding:1.75rem 2rem">
      <div style="display:grid;grid-template-columns:1fr;gap:1.5rem">
        <div id="jpLeft">
          <h3 style="font-size:1.1rem;font-weight:800;color:#0f1f4a;margin:0 0 .75rem">Munka leírása</h3>
          <p id="jpDescription" style="white-space:pre-wrap;color:#4b5563;line-height:1.7;margin:0"></p>
          <div id="jpImagesWrap" style="margin-top:1.25rem;display:none">
            <h4 style="font-size:.95rem;font-weight:700;color:#0f1f4a;margin:0 0 .6rem">📷 Csatolt képek</h4>
            <div id="jpImages" style="display:flex;gap:.75rem;flex-wrap:wrap"></div>
          </div>
        </div>
        <div>
          <div style="background:#f1f5f9;border-radius:.875rem;padding:1.25rem;border:1px solid #e2e8f0">
            <h3 style="font-size:1rem;font-weight:800;color:#0f1f4a;margin:0 0 1rem">Megrendelő adatai</h3>
            <div id="jpContact" style="display:flex;flex-direction:column;gap:.75rem"></div>
          </div>
        </div>
      </div>
      <div id="jpActions" style="margin-top:1.5rem;display:flex;gap:.6rem;flex-wrap:wrap;border-top:1px solid #e5e7eb;padding-top:1.25rem"></div>
    </div>
  </div>
</div>

<!-- ═══ MUNKÁS ELŐNÉZET MODAL ═══ -->
<div class="approve-modal" id="workerPreviewModal" style="align-items:flex-start;padding:2rem 1rem;overflow-y:auto">
  <div style="background:#fff;border-radius:1.25rem;max-width:560px;width:100%;box-shadow:0 8px 48px rgba(0,0,0,.22);overflow:hidden">
    <div style="background:linear-gradient(135deg,#1e3a8a,#0f1f4a);color:#fff;padding:1.75rem 2rem 1.5rem;position:relative">
      <button onclick="closeWorkerPreview()" style="position:absolute;top:1rem;right:1rem;background:rgba(255,255,255,.15);border:none;color:#fff;border-radius:50%;width:2.2rem;height:2.2rem;font-size:1.2rem;cursor:pointer;line-height:1">✕</button>
      <div style="font-size:2.5rem;margin-bottom:.5rem">🔧</div>
      <h2 id="wpName" style="font-size:1.5rem;font-weight:900;margin:0 0 .4rem"></h2>
      <div id="wpSpecialty" style="background:rgba(255,255,255,.18);display:inline-block;font-size:.8rem;font-weight:700;border-radius:20px;padding:.2rem .75rem"></div>
    </div>
    <div style="padding:1.5rem 2rem">
      <div id="wpDetails" style="display:flex;flex-direction:column;gap:.65rem;margin-bottom:1.25rem"></div>
      <div id="wpDescription" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:.75rem;padding:1rem 1.25rem;margin-bottom:1.25rem;display:none">
        <p id="wpDescText" style="color:#1e3a8a;line-height:1.7;font-size:.9rem;margin:0"></p>
      </div>
      <div id="wpActions" style="display:flex;gap:.6rem;flex-wrap:wrap;border-top:1px solid #e5e7eb;padding-top:1rem"></div>
    </div>
  </div>
</div>

<!-- ═══ CIKK ELŐNÉZET MODAL ═══ -->
<div class="approve-modal" id="articlePreviewModal" style="align-items:flex-start;padding:2rem 1rem;overflow-y:auto">
  <div style="background:#fff;border-radius:1.25rem;max-width:680px;width:100%;box-shadow:0 8px 48px rgba(0,0,0,.22);overflow:hidden">
    <div id="apHeader" style="background:linear-gradient(135deg,#0f1f4a,#1e3a8a);color:#fff;padding:2rem 2rem 1.5rem;position:relative">
      <button onclick="closeArticlePreview()" style="position:absolute;top:1rem;right:1rem;background:rgba(255,255,255,.15);border:none;color:#fff;border-radius:50%;width:2.2rem;height:2.2rem;font-size:1.2rem;cursor:pointer;line-height:1">✕</button>
      <span id="apCategory" style="display:inline-block;background:rgba(255,255,255,.18);font-size:.78rem;font-weight:700;border-radius:20px;padding:.2rem .75rem;margin-bottom:.75rem"></span>
      <h2 id="apTitle" style="font-size:1.5rem;font-weight:900;margin:0 0 .5rem"></h2>
      <div style="font-size:.85rem;color:rgba(255,255,255,.75)">📚 <span id="apMeta"></span></div>
    </div>
    <div style="padding:1.75rem 2rem">
      <div id="apImage" style="margin-bottom:1.25rem;display:none"><img id="apImg" src="" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:.75rem"></div>
      <div id="apExcerpt" style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:.75rem;padding:1rem 1.25rem;margin-bottom:1.25rem;font-style:italic;color:#166534;font-weight:600;display:none"></div>
      <div id="apContent" style="color:#374151;line-height:1.8;font-size:.93rem;max-height:350px;overflow-y:auto;border:1px solid #e5e7eb;border-radius:.75rem;padding:1.25rem;margin-bottom:1.25rem"></div>
      <div id="apActions" style="display:flex;gap:.6rem;flex-wrap:wrap;border-top:1px solid #e5e7eb;padding-top:1rem"></div>
    </div>
  </div>
</div>

<script>
// ── Munkás előnézet ─────────────────────────────────────────
function openWorkerPreview(w) {
  const modal = document.getElementById('workerPreviewModal');
  if (!modal) return;
  document.getElementById('wpName').textContent = w.name || '—';
  document.getElementById('wpSpecialty').textContent = w.specialty || w.workHistory || 'Munkakereső';
  const details = document.getElementById('wpDetails');
  details.innerHTML = '';
  const row = (icon, label, val, href) => {
    if (!val) return;
    const d = document.createElement('div');
    d.style.cssText = 'display:flex;align-items:center;gap:.65rem;background:#f8fafc;border-radius:.6rem;padding:.55rem .9rem';
    d.innerHTML = `<span style="font-size:1.1rem">${icon}</span><div><div style="font-size:.65rem;color:#9ca3af;font-weight:700;text-transform:uppercase">${label}</div><div style="font-weight:700;color:#0f1f4a">${href?`<a href="${href}" style="color:#1e3a8a">${esc(val)}</a>`:esc(val)}</div></div>`;
    details.appendChild(d);
  };
  row('📍', 'Helyszín', [w.city, w.county ? w.county + ' megye' : ''].filter(Boolean).join(', '), null);
  row('📞', 'Telefon', w.phone, w.phone ? 'tel:' + w.phone : null);
  row('✉️', 'Email', w.email, w.email ? 'mailto:' + w.email : null);
  row('⏰', 'Munkaidő', (w.workType === 'part') ? 'Részmunkaidő' : 'Teljes munkaidő', null);
  row('📅', 'Regisztrálva', w.createdAt ? w.createdAt.substring(0,10) : '', null);
  const descWrap = document.getElementById('wpDescription');
  const descText = document.getElementById('wpDescText');
  if (w.description) { descText.textContent = w.description; descWrap.style.display = 'block'; }
  else { descWrap.style.display = 'none'; }
  const actions = document.getElementById('wpActions');
  actions.innerHTML = '';
  const btnEdit = document.createElement('a');
  btnEdit.href = '?tab=workers&action=edit&id=' + w.id;
  btnEdit.className = 'btn btn-outline-primary fw-bold';
  btnEdit.textContent = '✏️ Szerkesztés';
  actions.appendChild(btnEdit);
  const statusBadge = !w.isApproved ?
    '<span class="bc bc-pend">⏳ Függőben</span>' :
    '<span class="bc bc-ok">✅ Jóváhagyva</span>';
  const statusDiv = document.createElement('div');
  statusDiv.style.cssText = 'display:flex;align-items:center';
  statusDiv.innerHTML = statusBadge;
  actions.appendChild(statusDiv);
  const btnClose = document.createElement('button');
  btnClose.className = 'btn btn-outline-secondary ms-auto';
  btnClose.textContent = '✕ Bezárás';
  btnClose.onclick = closeWorkerPreview;
  actions.appendChild(btnClose);
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeWorkerPreview() {
  const modal = document.getElementById('workerPreviewModal');
  if (modal) modal.classList.remove('show');
  document.body.style.overflow = '';
}

// ── Cikk előnézet ─────────────────────────────────────────
function openArticlePreview(a) {
  const modal = document.getElementById('articlePreviewModal');
  if (!modal) return;
  document.getElementById('apTitle').textContent = a.title || '(cím nélkül)';
  document.getElementById('apCategory').textContent = a.category || 'Cikk';
  const published = !!a.published;
  document.getElementById('apMeta').textContent =
    (a.readMins ? a.readMins + ' perces olvasás' : '') +
    (published ? '  ✅ Publikált' : '  📝 Vázlat');
  const imgWrap = document.getElementById('apImage');
  const img = document.getElementById('apImg');
  if (a.image) { img.src = a.image; imgWrap.style.display = 'block'; }
  else { imgWrap.style.display = 'none'; }
  const excerptEl = document.getElementById('apExcerpt');
  if (a.excerpt) { excerptEl.textContent = a.excerpt; excerptEl.style.display = 'block'; }
  else { excerptEl.style.display = 'none'; }
  document.getElementById('apContent').innerHTML = a.content || '<em style="color:#9ca3af">Nincs tartalom</em>';
  const actions = document.getElementById('apActions');
  actions.innerHTML = '';
  const btnEdit = document.createElement('a');
  btnEdit.href = '?tab=articles&action=edit&id=' + a.id;
  btnEdit.className = 'btn btn-outline-primary fw-bold';
  btnEdit.textContent = '✏️ Szerkesztés';
  actions.appendChild(btnEdit);
  const btnToggle = document.createElement('a');
  btnToggle.href = '?tab=articles&action=toggle&id=' + a.id;
  btnToggle.className = 'btn btn-outline-secondary';
  btnToggle.textContent = published ? '👁️ Elrejt' : '✅ Publikál';
  actions.appendChild(btnToggle);
  const btnClose = document.createElement('button');
  btnClose.className = 'btn btn-outline-secondary ms-auto';
  btnClose.textContent = '✕ Bezárás';
  btnClose.onclick = closeArticlePreview;
  actions.appendChild(btnClose);
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeArticlePreview() {
  const modal = document.getElementById('articlePreviewModal');
  if (modal) modal.classList.remove('show');
  document.body.style.overflow = '';
}

// Kattintás a modal hátterére → bezárás (worker + article)
document.addEventListener('click', function(e) {
  const wm = document.getElementById('workerPreviewModal');
  if (wm && e.target === wm) closeWorkerPreview();
  const am = document.getElementById('articlePreviewModal');
  if (am && e.target === am) closeArticlePreview();
});
</script>

<script defer data-country="<?= defined('COUNTRY') ? htmlspecialchars((string)COUNTRY, ENT_QUOTES, 'UTF-8') : 'de' ?>" src="/js/admin-network.js?v=2"></script></body>
</html>
<?php

// ═══════════════════════════════════════════════════════════════════════════════
// BEJELENTKEZÉSI OLDAL
// ═══════════════════════════════════════════════════════════════════════════════
function showLogin(?string $err): void { ?>
<!DOCTYPE html>
<html lang="hu">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>FACHMEISTER Admin – Belépés</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<style>
  body{background:linear-gradient(135deg,#0f1f4a 0%,#1e3a8a 100%);min-height:100vh;display:flex;align-items:center;justify-content:center}
  .card{border-radius:1.5rem;border:none;box-shadow:0 20px 60px rgba(0,0,0,.35);width:380px}
  .szak{color:#f97316;font-weight:900;font-size:2.1rem}.mester{color:#0f1f4a;font-weight:900;font-size:1.7rem}
  .btn-orange{background:#f97316;border:none;color:#fff;font-weight:700;padding:.75rem}
  .btn-orange:hover{background:#ea6c0a;color:#fff}
  .form-control:focus,.form-select:focus{border-color:#f97316;box-shadow:0 0 0 .25rem rgba(249,115,22,.2)}
  .role-pills{display:flex;gap:.5rem;margin-bottom:1rem}
  .role-pills label{flex:1;text-align:center;cursor:pointer}
  .role-pills input{display:none}
  .role-pill{display:block;padding:.5rem;border:2px solid #e2e8f0;border-radius:.6rem;font-weight:700;font-size:.85rem;transition:.15s}
  .role-pills input:checked + .role-pill{border-color:#f97316;background:#fff7ed;color:#f97316}
</style>
<link rel="stylesheet" href="/css/admin-network.css?v=1"><link rel="stylesheet" href="/css/tips-paper-theme-2d24e0921843.css" data-country-tips-style="true">
<script defer src="/js/tips-paper-theme-9a3cd51f5b03.js" data-country-tips-script="true"></script>
</head>
<body>
<div class="card p-5">
  <div class="text-center mb-4">
    <div><span class="szak">FACH</span><span class="mester">MEISTER</span></div>
    <div class="text-muted small mt-1 fw-bold">ADMIN PANEL</div>
    <div class="text-muted small mt-2 fw-bold"><?= COUNTRY_LABEL ?></div>
  </div>
  <?php if ($err): ?><div class="alert alert-danger rounded-3 py-2 text-center small"><?= htmlspecialchars($err, ENT_QUOTES) ?></div><?php endif; ?>
  <form method="post" action="" id="loginForm">
    <!-- Admin / Moderátor -->
    <label class="form-label fw-bold mb-1">Belépési típus</label>
    <div class="role-pills">
      <label><input type="radio" name="login_role" value="admin" checked id="roleAdmin"><span class="role-pill">🔑 Főadmin</span></label>
      <label><input type="radio" name="login_role" value="moderator" id="roleMod"><span class="role-pill">👤 Moderátor</span></label>
    </div>
    <div id="usernameField" style="display:none">
      <label class="form-label fw-bold">Felhasználónév</label>
      <input type="text" name="login_user" id="loginUser" class="form-control mb-3" placeholder="Felhasználónév" autocomplete="username">
    </div>
    <label class="form-label fw-bold">Jelszó</label>
    <input type="password" name="login_pw" class="form-control form-control-lg mb-3" placeholder="Jelszó" autofocus required autocomplete="current-password">
    <button type="submit" class="btn btn-orange w-100 fs-6">🔐 Belépés</button>
  </form>
  <div class="text-center mt-3">
    <a href="<?= SITE_URL ?>/admin/<?= COUNTRY === 'at' ? 'de' : 'at' ?>/" class="small">
      <?= COUNTRY === 'at' ? '🇩🇪 Deutschland' : '🇦🇹 Österreich' ?> Admin-Login
    </a>
  </div>
  <div class="text-center mt-3"><small class="text-muted">www.fachmeister.eu admin</small></div>
</div>
<script>
document.querySelectorAll('input[name="login_role"]').forEach(r => {
  r.addEventListener('change', () => {
    const isMod = document.getElementById('roleMod').checked;
    document.getElementById('usernameField').style.display = isMod ? 'block' : 'none';
    document.getElementById('loginUser').required = isMod;
  });
});
</script>
<script defer data-country="<?= defined('COUNTRY') ? htmlspecialchars((string)COUNTRY, ENT_QUOTES, 'UTF-8') : 'de' ?>" src="/js/admin-network.js?v=2"></script></body></html>
<?php }
