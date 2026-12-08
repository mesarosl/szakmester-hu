<?php
// Start the new editor's CSRF session before any existing HTML output.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (($_GET['tab'] ?? '') === 'banners' && session_status() !== PHP_SESSION_ACTIVE) {
    session_set_cookie_params(['path'=>'/admin/','secure'=>!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off','httponly'=>true,'samesite'=>'Lax']);
    if (!session_start()) { http_response_code(503); exit('Admin security session is unavailable.'); }
}
// ══════════════════════════════════════════════════════════════════════════════
//  SZAKMESTER.HU — Teljes Admin Panel v4.0
//  Moderátorok • Hirdetés jóváhagyás • Tippek & Trükkök • Bannerek • Beállítások
// ══════════════════════════════════════════════════════════════════════════════

// ── Konfiguráció ──────────────────────────────────────────────────────────────
define('AUTH_COOKIE',    'sz_adm4');
require_once __DIR__.'/../php/platform-heart/bootstrap.php';
define('SITE_URL', platformHeartOrigin('https://www.szakmester.hu'));
require_once __DIR__ . '/../php/worker-approval-security.php';
require_once __DIR__ . '/../php/article-media.php';

// Keep the login form and its host-only session cookie on the same canonical host.
// 307 preserves an already submitted form from an older cached apex login page.
if (strtolower((string)($_SERVER['HTTP_HOST'] ?? '')) === 'szakmester.hu') {
    $query = $_SERVER['QUERY_STRING'] ?? '';
    if (!is_string($query) || preg_match('/[\r\n]/', $query)) $query = '';
    header('Location: ' . SITE_URL . '/admin/' . ($query !== '' ? '?' . $query : ''),
        true, ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' ? 307 : 302);
    exit;
}

// ── Elérési utak ──────────────────────────────────────────────────────────────
define('DATA_DIR',    __DIR__ . '/../data/');      // DB exportok (deploy felülírja)
define('ADM_DIR',     __DIR__ . '/../admin-data/'); // Admin által kezelt adatok (NEM írja felül deploy)

define('MASTERS_FILE',    DATA_DIR . 'masters.json');
define('WORKERS_FILE',    DATA_DIR . 'jobs.json');
define('JOBS_FILE',       DATA_DIR . 'jobs-munkaborze.json');
define('ARTICLES_FILE',   ADM_DIR  . 'articles.json');
define('NEWS_FILE',       ADM_DIR  . 'news.json');
define('BANNERS_FILE',    ADM_DIR  . 'banners.json');
define('MODS_FILE',       ADM_DIR  . 'moderators.json');
define('SETTINGS_FILE',   ADM_DIR  . 'settings.json');
define('SITECONFIG_FILE', ADM_DIR  . 'site-config.json');
define('PENDING_MESTER_FILE',    ADM_DIR . 'pending-mester.json');
define('PENDING_MUNKAS_FILE',    ADM_DIR . 'pending-munkas.json');
define('PENDING_MEGRENDELO_FILE', ADM_DIR . 'pending-megrendelo.json');
define('EXTRA_CATEGORIES_FILE',  ADM_DIR . 'extra-categories.json');
define('CATEGORY_PAGES_FILE',    ADM_DIR . 'category-pages.json');
define('CATEGORIES_DATA_FILE',   DATA_DIR . 'categories.json');
define('SUBCATEGORIES_FILE',      ADM_DIR . 'subcategories.json');
define('PRICING_FILE',           ADM_DIR . 'pricing.json');
define('PRICING_DEFAULT_FILE',   DATA_DIR . 'pricing-default.json');
define('DELETED_CATEGORIES_FILE', ADM_DIR . 'deleted-categories.json');
require_once __DIR__ . '/../php/text-sync-core.php';

// ── Admin-data mappa létrehozása + alapfájlok ─────────────────────────────────
if (!is_dir(ADM_DIR)) mkdir(ADM_DIR, 0755, true);

// .htaccess védi az admin-data mappát
$htFile = ADM_DIR . '.htaccess';
if (!file_exists($htFile)) file_put_contents($htFile, "Deny from all\n");

$defaults = [
    ARTICLES_FILE          => [],
    NEWS_FILE              => [],
    BANNERS_FILE           => [],
    MODS_FILE              => [],
    PENDING_MESTER_FILE    => [],
    PENDING_MUNKAS_FILE    => [],
    PENDING_MEGRENDELO_FILE => [],
    SITECONFIG_FILE => [
        'phone'           => '+36 30 654 7123',
        'phone_href'      => 'tel:+36306547123',
        'email'           => 'mesarosl@gmail.com',
        'insurance_email' => 'mesarosl@gmail.com',
        'address'         => '1111 Budapest, Szakmester utca 1.',
        'slogan'          => 'Ide egy szakmester kell!',
        'header_registration_visible' => true,
        'header_registration_label' => 'Regisztráció',
        'info_messages'   => [
            '🔨 Szakmakategóriák és a Magyarország-térkép egy helyen.',
            '💡 Tippek és trükkök otthoni felújításhoz – nézze meg cikkeinket!',
            '📋 A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek.',
        ],
        'insurance_title' => 'Védett szakember = sikeres vállalkozás',
        'insurance_description' => 'Felelősségbiztosítás nélkül minden munkánál kockázatot vállal. Kérjen tájékoztatást az elérhető biztosítási lehetőségekről.',
        'sliders' => [
            ['image'=>'hero-1.png','title'=>'Magyarország szakember keresője','subtitle'=>'Villanyszerelőtől a kőművestig – minden szakma egy helyen!','badge'=>'74+ szakma kategória','cta'=>'Szakembert keresek','ctaLink'=>'/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester','ctaSecondary'=>'Hirdetést feladok','ctaSecondaryLink'=>'/hirdetes-feladasa'],
            ['image'=>'hero-2.png','title'=>'Adj fel munkát – kapj ajánlatokat!','subtitle'=>'A Munkabörze segítségével a szakemberek megtalálják az Ön projektjét.','badge'=>'Ingyenes regisztráció','cta'=>'Munkát adok fel','ctaLink'=>'/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok','ctaSecondary'=>'Megnézem a hirdetéseket','ctaSecondaryLink'=>'/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok'],
            ['image'=>'hero-3.png','title'=>'Legyen Ön is látható szakmesterként!','subtitle'=>'Regisztráljon mesternek és érje el a potenciális megbízókat.','badge'=>'Prémium megjelenés','cta'=>'Regisztrálok mesternek','ctaLink'=>'/hirdetes-feladasa','ctaSecondary'=>'Tudj meg többet','ctaSecondaryLink'=>'/kontakt'],
        ],
    ],
    SETTINGS_FILE => [
        'site_name'     => 'SZAKMESTER.HU',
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
function adminCredentials(): ?array {
    static $credentials = null;
    if ($credentials !== null) return $credentials ?: null;
    // PHP return file: direct HTTP access never displays its contents, even if .htaccess is unavailable.
    $file = ADM_DIR . 'admin-credentials.php';
    $value = is_file($file) ? require $file : null;
    $credentials = is_array($value) && is_string($value['passwordHash'] ?? null)
        && is_string($value['sessionKey'] ?? null)
        && preg_match('/^[a-f0-9]{64}$/D', $value['sessionKey']) ? $value : [];
    return $credentials ?: null;
}
function adminToken(): string {
    $credentials = adminCredentials();
    return $credentials ? hash_hmac('sha256', 'szakmester:admin:v2', $credentials['sessionKey']) : '';
}
function modToken(string $pw, string $uname): string {
    $credentials = adminCredentials();
    return $credentials ? 'v2:' . hash_hmac('sha256', $pw . ':mod:' . $uname, $credentials['sessionKey']) : '';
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
    if (!adminCredentials() || !is_string($_COOKIE[AUTH_COOKIE] ?? null)) return null;
    $tok = $_COOKIE[AUTH_COOKIE];
    if (hash_equals(adminToken(), $tok)) {
        return ['role' => 'admin', 'name' => 'Főadmin', 'perms' => ['all']];
    }
    $mods = readJson(MODS_FILE);
    foreach ($mods as $m) {
        if (!empty($m['active']) && is_string($m['token'] ?? null)
            && strncmp($m['token'], 'v2:', 3) === 0 && hash_equals($m['token'], $tok)) {
            return ['role' => 'moderator', 'name' => $m['name'], 'uname' => $m['username'], 'perms' => $m['permissions'] ?? []];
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
    if ($p === 'categories' || $p === 'subcategories' || $p === 'articles') return true;
    if ($u['role'] === 'admin') return true;
    // A hírek és ajánlatok minden aktív moderátor számára szerkeszthetők.
    if ($p === 'news' && $u['role'] === 'moderator') return true;
    return in_array($p, $u['perms'], true) || in_array('all', $u['perms'], true);
}

function setCookieHeader(string $value, int $maxAge = 2592000): void {
    $exp = gmdate('D, d-M-Y H:i:s T', time() + $maxAge);
    $secure = (strpos(SITE_URL, 'https://') === 0) ? '; Secure' : '';
    header("Set-Cookie: " . AUTH_COOKIE . "={$value}; Expires={$exp}; Max-Age={$maxAge}; Path=/; HttpOnly; SameSite=Lax" . $secure);
}

// ── Kilépés ───────────────────────────────────────────────────────────────────
if (isset($_POST['logout'])) {
    setCookieHeader('', -86400);
    header('Location: ' . SITE_URL . '/admin/');
    exit;
}

// ── Belépés ───────────────────────────────────────────────────────────────────
if (isset($_POST['login_pw'])) {
    $pw    = is_string($_POST['login_pw']) ? $_POST['login_pw'] : '';
    $uname = trim(is_string($_POST['login_user'] ?? null) ? $_POST['login_user'] : '');
    $role  = $_POST['login_role'] ?? 'admin';

    $credentials = adminCredentials();
    $adminUserOk = !isset($credentials['usernameHash']) || $credentials['usernameHash'] === ''
        || ($uname !== '' && hash_equals((string)$credentials['usernameHash'], hash('sha256', $uname)));
    if ($role === 'admin' && $credentials && $adminUserOk && password_verify($pw, $credentials['passwordHash'])) {
        setCookieHeader(adminToken());
        $reviewReturn=(($_GET['tab']??'')==='ad-changes'&&is_string($_GET['request']??null)
            &&preg_match('/^[a-f0-9]{32}$/D',$_GET['request']))
            ?'?tab=ad-changes&request='.rawurlencode($_GET['request']):'';
        header('Location: ' . SITE_URL . '/admin/'.$reviewReturn);
        exit;
    }

    if ($role === 'moderator' && $uname && $credentials) {
        $mods = readJson(MODS_FILE);
        foreach ($mods as $m) {
            if ($m['username'] === $uname && !empty($m['active']) && isset($m['pw_hash']) && password_verify($pw, $m['pw_hash'])) {
                setCookieHeader(modToken($pw, $uname));
                // frissítjük a token-t az aktuális jelszóval
                header('Location: ' . SITE_URL . '/admin/');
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

// ═══════════════════════════════════════════════════════════════════════════════
// JSON HELPERS
// ═══════════════════════════════════════════════════════════════════════════════
function readJson(string $f): array {
    if (!file_exists($f)) {
        huTextSyncRememberRead($f, null);
        return [];
    }
    $raw = file_get_contents($f);
    huTextSyncRememberRead($f, is_string($raw) ? $raw : null);
    $d = json_decode((string)$raw, true);
    return is_array($d) ? $d : [];
}
function readCategoryPages(): array {
    // A régi leírásokat az első mentésig is megőrizzük; az üres védett fájl már szándékos állapot.
    if (file_exists(CATEGORY_PAGES_FILE)) return readJson(CATEGORY_PAGES_FILE);
    huTextSyncRememberRead(CATEGORY_PAGES_FILE, null);
    return readJson(DATA_DIR . 'category-pages.json');
}
function readSubcategories(): ?array {
    if (!file_exists(SUBCATEGORIES_FILE)) {
        huTextSyncRememberRead(SUBCATEGORIES_FILE, null);
        return [];
    }
    $raw = (string)@file_get_contents(SUBCATEGORIES_FILE);
    huTextSyncRememberRead(SUBCATEGORIES_FILE, $raw);
    $data = json_decode($raw, true);
    return is_array($data) && array_is_list($data) ? $data : null;
}
function writeSubcategories(array $items): bool {
    if (function_exists('huTextSyncWriteLegacy')) {
        $tracked = huTextSyncWriteLegacy(SUBCATEGORIES_FILE, $items);
        if ($tracked !== null) return $tracked;
    }
    $json = json_encode($items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    if ($json === false) return false;
    $temp = @tempnam(ADM_DIR, 'subcategories-');
    if ($temp === false) return false;
    $saved = @file_put_contents($temp, $json) === strlen($json) && @rename($temp, SUBCATEGORIES_FILE);
    if (!$saved) @unlink($temp);
    return $saved;
}
function writeJson(string $f, array $d): bool {
    if (function_exists('huTextSyncWriteLegacy')) {
        $tracked = huTextSyncWriteLegacy($f, $d);
        if ($tracked !== null) return $tracked;
    }
    $json = json_encode($d, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    return $json !== false && file_put_contents($f, $json, LOCK_EX) === strlen($json);
}
function cleanupNewsMedia(string $path, array $remainingItems): void {
    if (!preg_match('~^/images/news/[a-f0-9]{32}\.(?:jpg|png|webp|mp4|webm)$~D', $path)) return;
    foreach ($remainingItems as $item) {
        if (($item['mediaPath'] ?? '') === $path) return;
    }
    $file = __DIR__ . '/..' . $path;
    if (is_file($file)) @unlink($file);
}
function homeHeroTextLength(string $value): int {
    if (function_exists('mb_strlen')) return mb_strlen($value, 'UTF-8');
    $matched = preg_match_all('/./us', $value, $characters);
    return $matched === false ? -1 : $matched;
}
function homeHeroSafeMediaPath(mixed $path, string $kind): bool {
    if (!is_string($path) || strlen($path) > 220 || str_contains($path, '..')
        || !preg_match('~^images/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp|mp4|webm)$~iD', $path, $match)) {
        return false;
    }
    $extension = strtolower($match[1]);
    return $kind === 'video'
        ? in_array($extension, ['mp4', 'webm'], true)
        : ($kind === 'image'
            ? in_array($extension, ['jpg', 'jpeg', 'png', 'webp'], true)
            : ($kind === 'media' && in_array($extension, ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'webm'], true)));
}
function homeHeroUploadedFile(string $field, string $id): ?array {
    $upload = $_FILES[$field] ?? null;
    if (!is_array($upload) || !isset($upload['error'][$id])) return null;
    return [
        'name' => $upload['name'][$id] ?? '',
        'type' => $upload['type'][$id] ?? '',
        'tmp_name' => $upload['tmp_name'][$id] ?? '',
        'error' => $upload['error'][$id],
        'size' => $upload['size'][$id] ?? 0,
    ];
}
function homeHeroValidateUpload(?array $file, string $kind): ?array {
    if ($file === null || (int)$file['error'] === UPLOAD_ERR_NO_FILE) return null;
    $error = (int)$file['error'];
    if ($error !== UPLOAD_ERR_OK) {
        throw new RuntimeException($error === UPLOAD_ERR_INI_SIZE || $error === UPLOAD_ERR_FORM_SIZE
            ? 'A kiválasztott fájl túllépi a szerver feltöltési korlátját.'
            : 'A fájl feltöltése nem sikerült. Válassza ki újra, majd próbálja meg ismét.');
    }
    $tmpName = $file['tmp_name'];
    if (!is_string($tmpName) || !is_uploaded_file($tmpName) || !is_int($file['size']) && !ctype_digit((string)$file['size'])) {
        throw new RuntimeException('A feltöltött fájl nem érvényes.');
    }
    $size = (int)$file['size'];
    $extension = '';
    if ($kind === 'image') {
        if ($size < 1 || $size > 8 * 1024 * 1024) throw new RuntimeException('A kép legfeljebb 8 MB lehet.');
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($tmpName);
        $image = @getimagesize($tmpName);
        $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
        if (!is_array($image) || !isset($extensions[$mime]) || ($image['mime'] ?? '') !== $mime) {
            throw new RuntimeException('Csak valódi JPG, PNG vagy WebP kép tölthető fel.');
        }
        $extension = $extensions[$mime];
    } elseif ($kind === 'media') {
        if ($size < 1) throw new RuntimeException('A kiválasztott fájl üres.');
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime = $finfo->file($tmpName);
        if (in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)) {
            if ($size > 8 * 1024 * 1024) throw new RuntimeException('A kép legfeljebb 8 MB lehet.');
            $image = @getimagesize($tmpName);
            $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
            if (!is_array($image) || ($image['mime'] ?? '') !== $mime) {
                throw new RuntimeException('A feltöltött fájl nem érvényes kép.');
            }
            $extension = $extensions[$mime];
            $kind = 'image';
        } else {
            if ($size > 25 * 1024 * 1024) throw new RuntimeException('A videó legfeljebb 25 MB lehet.');
            $extensions = ['video/mp4' => 'mp4', 'video/webm' => 'webm'];
            if (!isset($extensions[$mime])) throw new RuntimeException('Csak JPG, PNG, WebP, MP4 vagy WebM fájl tölthető fel.');
            $extension = $extensions[$mime];
            $kind = 'video';
        }
    } else {
        throw new RuntimeException('A média típusa nem támogatott.');
    }
    return ['tmpName' => $tmpName, 'extension' => $extension, 'kind' => $kind];
}
function writeCategoryJson(string $file, array $items): bool {
    if (function_exists('huTextSyncWriteLegacy')) {
        $tracked = huTextSyncWriteLegacy($file, $items);
        if ($tracked !== null) return $tracked;
    }
    $json = json_encode($items, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    if ($json === false) return false;
    $tmp = @tempnam(dirname($file), 'category-');
    if ($tmp === false) return false;
    $ok = @file_put_contents($tmp, $json) === strlen($json)
        && @chmod($tmp, 0644)
        && @rename($tmp, $file);
    if (!$ok) @unlink($tmp);
    return $ok;
}
function nextId(array $items): int {
    if (empty($items)) return 1;
    $ids = array_filter(array_column($items, 'id'), 'is_int');
    return empty($ids) ? 1 : max($ids) + 1;
}
function activeCategorySlug(string $value): ?string {
    foreach (readJson(CATEGORIES_DATA_FILE) as $cat) {
        if (!empty($cat['isActive']) && !empty($cat['slug'])
            && ($value === $cat['slug'] || $value === ($cat['name'] ?? ''))) {
            return $cat['slug'];
        }
    }
    return null;
}
require_once __DIR__ . '/worker-professions-admin.php';

function categoryLabel(string $value): string {
    $value = categoryManagerCanonical($value);
    static $labels = null;
    if ($labels === null) {
        $labels = [];
        foreach (readJson(CATEGORIES_DATA_FILE) as $cat) {
            if (!empty($cat['slug']) && !empty($cat['name'])) $labels[$cat['slug']] = $cat['name'];
        }
    }
    return $labels[$value] ?? $value;
}
function workerCountryLabel(string $code): string {
    static $labels = null;
    if ($labels === null) {
        $labels = [];
        $countries = json_decode((string)@file_get_contents(__DIR__ . '/../data/work-countries.json'), true);
        foreach (is_array($countries) ? $countries : [] as $country) {
            if (is_array($country) && is_string($country['code'] ?? null) && is_string($country['name'] ?? null)) {
                $labels[$country['code']] = $country['name'];
            }
        }
    }
    return $labels[$code] ?? $code;
}
function workerReviewPreferences(array $worker): array {
    $typeLabels = ['full' => 'Teljes munkaidő', 'part' => 'Részmunkaidő', 'occasional' => 'Alkalmi munka', 'side' => 'Másodállás'];
    $statusLabels = ['other' => 'Egyéb munkakereső', 'student' => 'Tanuló', 'retired' => 'Nyugdíjas'];
    $categories = is_array($worker['categorySlugs'] ?? null)
        ? array_values(array_filter($worker['categorySlugs'], 'is_string')) : [];
    $types = is_array($worker['workTypes'] ?? null)
        ? array_values(array_filter($worker['workTypes'], 'is_string')) : [];
    $countries = is_array($worker['workCountries'] ?? null)
        ? array_values(array_filter($worker['workCountries'], 'is_string')) : [];
    $counties = is_array($worker['workCounties'] ?? null)
        ? array_values(array_filter($worker['workCounties'], 'is_string')) : [];
    $status = is_string($worker['workerStatus'] ?? null) ? $worker['workerStatus'] : '';
    $bio = is_string($worker['bio'] ?? null) ? $worker['bio'] : '';
    $subcategories = is_array($worker['subcategories'] ?? null)
        ? array_values(array_filter($worker['subcategories'], 'is_array')) : [];
    return [
        'categories' => $categories
            ? implode(', ', array_map('workerProfessionLabel', $categories))
            : (is_string($worker['specialty'] ?? null) ? $worker['specialty'] : 'Nincs megadva'),
        'subcategories' => $subcategories
            ? implode(', ', array_map(static fn($child) => (string)($child['name'] ?? $child['slug'] ?? ''), $subcategories))
            : 'Nincs megadva',
        'workTypes' => $types
            ? implode(', ', array_map(static fn($type) => $typeLabels[$type] ?? $type, $types))
            : 'Nincs megadva',
        'workerStatus' => $statusLabels[$status] ?? 'Nincs megadva',
        'workCountries' => $countries
            ? implode(', ', array_map(static fn($code) => workerCountryLabel($code), $countries))
            : 'Nincs megadva',
        'workCounties' => $counties
            ? implode(', ', $counties)
            : (in_array('HU', $countries, true) ? 'Bármely magyarországi megye' : 'Nincs magyarországi megye megadva'),
        'bio' => $bio ?: 'Nincs megadva',
        'consent' => ($worker['publicSearchConsent'] ?? null) === true,
    ];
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
    $profileUrl = 'https://www.szakmester.hu/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester';

    $subject = "=?UTF-8?B?" . base64_encode("✅ Profilod aktiválva! – Szakmester.hu") . "?=";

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
              <span style="color:#f97316;">SZAK</span>MESTER
            </div>
            <div style="color:#94a3b8;font-size:13px;margin-top:6px;">szakmester.hu — Magyarország szakember portálja</div>
          </td>
        </tr>

        <!-- Fő tartalom -->
        <tr>
          <td style="padding:40px 40px 20px;">
            <div style="text-align:center;margin-bottom:28px;">
              <div style="font-size:52px;margin-bottom:12px;">🎉</div>
              <h1 style="margin:0;font-size:24px;color:#0f1f4a;font-weight:800;">Gratulálunk, ' . htmlspecialchars($name, ENT_QUOTES, 'UTF-8') . '!</h1>
              <p style="color:#475569;font-size:15px;margin:10px 0 0;">' . $typeLabelBig . ' profilod <strong style="color:#16a34a;">sikeresen aktiválva</strong> lett a Szakmester.hu oldalon!</p>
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
                Azzal, hogy csatlakoztál a Szakmester.hu közösségéhez, hozzájárulsz egy megbízható, 
                erős szakember-bázis kiépítéséhez Magyarországon. <strong>Ezzel a mi munkánkat is elismered</strong> — 
                és ez nekünk nagyon sokat jelent!<br><br>
                Együtt olyan platformot építünk, ahol a jó szakemberek megtalálják az ügyfeleiket, 
                az ügyfelek pedig megbízható segítséget kapnak. <strong>— Team Szakmester</strong>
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
              <strong style="color:#f97316;">SZAK</strong><strong style="color:#ffffff;">MESTER</strong> &nbsp;|&nbsp; 
              <a href="https://www.szakmester.hu" style="color:#94a3b8;text-decoration:none;">www.szakmester.hu</a><br>
              Ez az üzenet automatikusan lett elküldve az aktiváció során.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>';

    $from = 'noreply@szakmester.hu';
    $msgId = '<activation-' . time() . '-' . rand(1000,9999) . '@szakmester.hu>';
    $headers = implode("\r\n", [
        "From: Szakmester.hu <{$from}>",
        "Reply-To: info@szakmester.hu",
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

    $subject = "=?UTF-8?B?" . base64_encode("❌ Hirdetésed nem kerülhetett fel – Szakmester.hu") . "?=";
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
              <span style="color:#f97316;">SZAK</span>MESTER
            </div>
            <div style="color:#94a3b8;font-size:13px;margin-top:6px;">szakmester.hu — Magyarország szakember portálja</div>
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
                A <strong>Szakmester.hu</strong> nem tudja a hirdetést feltenni, mivel az adatok hiányosak, vagy hibákat észleltünk a beküldött tartalomban.<br><br>
                Kérjük, keressenek meg minket — közösen átnézzük, miért is utasítottuk el a hirdetést, és segítünk kijavítani!
              </p>
              ' . $safeReason . '
            </div>

            <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:20px 24px;margin-bottom:24px;">
              <p style="margin:0 0 12px;color:#166534;font-weight:700;font-size:14px;">📞 Lépjen velünk kapcsolatba:</p>
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:6px 0;">
                    <a href="mailto:info@szakmester.hu" style="color:#0f1f4a;font-size:14px;font-weight:600;text-decoration:none;">
                      ✉️ &nbsp;info@szakmester.hu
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
              <a href="https://www.szakmester.hu/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok" style="display:inline-block;background:#f97316;color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-weight:700;font-size:15px;letter-spacing:0.5px;">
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
              <strong style="color:#f97316;">SZAK</strong><strong style="color:#ffffff;">MESTER</strong> &nbsp;|&nbsp;
              <a href="https://www.szakmester.hu" style="color:#94a3b8;text-decoration:none;">www.szakmester.hu</a><br>
              Ez az üzenet automatikusan lett elküldve az elutasítás során.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>';

    $from = 'noreply@szakmester.hu';
    $msgId = '<reject-' . time() . '-' . rand(1000,9999) . '@szakmester.hu>';
    $headers = implode("\r\n", [
        "From: Szakmester.hu <{$from}>",
        "Reply-To: info@szakmester.hu",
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

// ═══════════════════════════════════════════════════════════════════════════════
// ROUTING
// ═══════════════════════════════════════════════════════════════════════════════
$tab    = $_GET['tab']    ?? 'dashboard';
$action = $_GET['action'] ?? '';
$id     = isset($_GET['id']) ? (int)$_GET['id'] : null;
$msg    = '';
$msgType = 'success';
require __DIR__.'/person-moderation-controller.php';
require __DIR__.'/ad-revisions-controller.php';
// PLATFORM_HEART_CONTROLLER_V1: owner-only; no changes to existing admin routes.
if ($tab === 'platform-heart') require __DIR__.'/platform-heart-controller.php';

// Jogosultság-ellenőrzés

if ($tab === 'category-manager') {
    require dirname(rtrim(DATA_DIR, '/')) . '/admin/category-manager/bootstrap.php';
}
$tabPerms = [
    'ad-changes' => 'admin_only',
    'ai' => 'admin_only',
    'master-registration' => 'admin_only',
    'online-market' => 'admin_only',
    'brand-logos' => 'brand-logos',
    'category-manager' => 'admin_only',
    'pricing'      => 'admin_only',
    'info-strip'   => 'admin_only',
    'news'         => 'news',
    'masters'      => 'masters',
    'workers'      => 'workers',
    'jobs'         => 'jobs',
    'master-ads'   => 'jobs',
    'pending'      => 'masters',
    'articles'     => 'articles',
    'banners'      => 'banners',
    'mods'         => 'admin_only',
    'settings'     => 'admin_only',
    'content'      => 'admin_only',
    'analytics'    => 'admin_only',
    'owner-overview' => 'admin_only',
    'platform-category-ads' => 'admin_only',
    'categories'   => 'categories',
    'subcategories'=> 'subcategories',
    'category-seo' => 'admin_only',
];
if (isset($tabPerms[$tab])) {
    $req = $tabPerms[$tab];
    if ($req === 'admin_only' && !isAdmin()) { $tab = 'dashboard'; }
    elseif ($req !== 'admin_only' && !canDo($req)) { $tab = 'dashboard'; }
}

if ($tab === 'ai' && isAdmin()) require __DIR__.'/ai-controller.php';
if ($tab === 'owner-overview') {
    require __DIR__.'/owner-overview-controller.php';
}
if ($tab === 'platform-category-ads') {
    require __DIR__.'/platform-category-ads-controller.php';
}
if ($tab === 'master-registration' && isset($_GET['mr-media'])) {
    if (!isAdmin() || !canDo('masters')) { http_response_code(403); exit; }
    require_once __DIR__ . '/../php/master-registration-admin-core.php';
    registrationAdminStreamMedia((string)($_GET['mr-id'] ?? ''),(string)($_GET['mr-media'] ?? ''));
}

if ($tab === 'master-registration' && isAdmin()) {
    require __DIR__ . '/master-registration-controller.php';
}

if ($tab === 'pending' && $action === 'approve-munkas') {
    $method = (string)($_SERVER['REQUEST_METHOD'] ?? '');
    if ($method !== 'POST') {
        header('Allow: POST');
        http_response_code(405);
        $msgType = 'error';
        $msg = 'A munkakereső jóváhagyásához biztonságos POST űrlapot használjon.';
        $action = '';
    } else {
        $postedToken = is_string($_POST['csrf_token'] ?? null) ? $_POST['csrf_token'] : '';
        $authCookie = is_string($_COOKIE[AUTH_COOKIE] ?? null) ? $_COOKIE[AUTH_COOKIE] : '';
        if (!workerApprovalRequestAllowed($method, (int)($id ?? 0), $postedToken, $authCookie, canDo('masters'))) {
            http_response_code(403);
            $msgType = 'error';
            $msg = 'Érvénytelen vagy lejárt jóváhagyási űrlap. Frissítse az oldalt, majd próbálja újra.';
            $action = '';
        }
    }
}

if ($tab === 'master-ads' && canDo('jobs')) {
    require_once __DIR__ . '/master-ads-panel.php';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $expectedCsrf = hash_hmac('sha256', 'szakmester-master-ads', (string)($_COOKIE[AUTH_COOKIE] ?? ''));
        if (!hash_equals($expectedCsrf, (string)($_POST['csrf_token'] ?? ''))) {
            $msg = 'Érvénytelen űrlap. Frissítse az oldalt, majd próbálja újra.';
            $msgType = 'danger';
        } else {
            $masterAdsAction = is_string($_POST['master_ads_action'] ?? null) ? $_POST['master_ads_action'] : '';
            $masterAdsId = filter_var($_POST['master_ads_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
            if ($masterAdsAction === 'save-package') {
                try {
                    $msg = masterAdsPanelSavePackage($_POST, isAdmin());
                } catch (Throwable $error) {
                    $msg = $error->getMessage();
                    $msgType = 'danger';
                }
            } elseif ($masterAdsAction === 'save') {
                try {
                    $msg = masterAdsPanelSave($_POST, $masterAdsId ? (int)$masterAdsId : 0, isAdmin());
                } catch (Throwable $error) {
                    $msg = $error->getMessage();
                    $msgType = 'danger';
                }
            } elseif (!$masterAdsId || !in_array($masterAdsAction, ['approve', 'reject', 'delete'], true)) {
                $msg = 'Érvénytelen mesterhirdetés-művelet.';
                $msgType = 'danger';
            } else {
                try {
                    $msg = masterAdsPanelMutate($masterAdsAction, (int)$masterAdsId);
                } catch (Throwable $error) {
                    $msg = $error->getMessage();
                    $msgType = 'danger';
                }
            }
        }
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// CRUD LOGIKA
// ═══════════════════════════════════════════════════════════════════════════════

// ── HÍREK, AJÁNLATOK ÉS OLDALON MEGJELENŐ ÉRTESÍTÉSEK ──────────────────────
if ($tab === 'news' && canDo('news') && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $expectedCsrf = hash_hmac('sha256', 'szakmester-news', (string)($_COOKIE[AUTH_COOKIE] ?? ''));
    if (!hash_equals($expectedCsrf, (string)($_POST['csrf_token'] ?? ''))) {
        $msg = 'Érvénytelen űrlap. Frissítse az oldalt, majd próbálja újra.';
        $msgType = 'danger';
    } else {
        $newsItems = readJson(NEWS_FILE);
        $newsAction = is_string($_POST['news_action'] ?? null) ? $_POST['news_action'] : '';
        $newsId = filter_var($_POST['news_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        $existingIndex = $newsId ? array_search($newsId, array_column($newsItems, 'id'), true) : false;
        if ($newsAction === 'save') {
            $title = trim(is_string($_POST['title'] ?? null) ? $_POST['title'] : '');
            $body = trim(is_string($_POST['body'] ?? null) ? $_POST['body'] : '');
            $type = $_POST['type'] ?? '';
            $mediaType = is_string($_POST['mediaType'] ?? null) ? $_POST['mediaType'] : 'none';
            $upload = $_FILES['newsMedia'] ?? null;
            $uploadedMediaPath = '';
            $mediaError = '';
            if (!in_array($mediaType, ['none', 'image', 'video'], true)) $mediaError = 'Válasszon érvényes médiatípust.';
            if ($upload && ($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
                if ($mediaType === 'none') $mediaError = 'Feltöltéshez előbb válasszon képet vagy videót.';
                elseif (($upload['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) $mediaError = 'A feltöltés hibával leállt (kód: ' . (int)$upload['error'] . '). Ellenőrizze a szerver feltöltési korlátját.';
                elseif (!is_uploaded_file($upload['tmp_name'] ?? '')) $mediaError = 'A feltöltött fájl nem érvényes.';
                elseif (($upload['size'] ?? 0) < 1 || $upload['size'] > ($mediaType === 'image' ? 5 : 25) * 1024 * 1024) $mediaError = $mediaType === 'image' ? 'A kép legfeljebb 5 MB lehet.' : 'A videó legfeljebb 25 MB lehet.';
                else {
                    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($upload['tmp_name']);
                    if ($mediaType === 'image') {
                        $imageInfo = @getimagesize($upload['tmp_name']);
                        $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
                        if (!$imageInfo || ($imageInfo['mime'] ?? '') !== $mime || !isset($extensions[$mime])
                            || $imageInfo[0] > 4096 || $imageInfo[1] > 4096) {
                            $mediaError = 'Csak valódi, legfeljebb 4096 × 4096 pixeles JPG, PNG vagy WebP kép tölthető fel.';
                        }
                    } else {
                        $extensions = ['video/mp4' => 'mp4', 'video/webm' => 'webm'];
                        if (!isset($extensions[$mime])) $mediaError = 'Csak MP4 vagy WebM videó tölthető fel.';
                    }
                    if ($mediaError === '') $uploadedMediaPath = '/images/news/' . bin2hex(random_bytes(16)) . '.' . $extensions[$mime];
                }
            }
            $linkLabel = trim(is_string($_POST['linkLabel'] ?? null) ? $_POST['linkLabel'] : '');
            $linkUrl = trim(is_string($_POST['linkUrl'] ?? null) ? $_POST['linkUrl'] : '');
            $expiryInput = trim(is_string($_POST['expiresAt'] ?? null) ? $_POST['expiresAt'] : '');
            $expiresAt = '';
            if ($expiryInput !== '') {
                $date = DateTimeImmutable::createFromFormat('!Y-m-d\TH:i', $expiryInput, new DateTimeZone('Europe/Budapest'));
                if ($date && $date->format('Y-m-d\TH:i') === $expiryInput) $expiresAt = $date->format(DateTimeInterface::ATOM);
            }
            $validLink = $linkUrl === '' || (
                (str_starts_with($linkUrl, '/') && !str_starts_with($linkUrl, '//') && !str_starts_with($linkUrl, '/\\'))
                || (filter_var($linkUrl, FILTER_VALIDATE_URL) && parse_url($linkUrl, PHP_URL_SCHEME) === 'https')
            );
            if (($newsId && $existingIndex === false) || mb_strlen($title) < 3 || mb_strlen($title) > 120
                || mb_strlen($body) < 10 || mb_strlen($body) > 4000
                || !in_array($type, ['news', 'offer', 'notice'], true)
                || mb_strlen($linkLabel) > 60 || strlen($linkUrl) > 500 || !$validLink
                || ($linkUrl !== '' && $linkLabel === '') || ($expiryInput !== '' && $expiresAt === '') || $mediaError !== '') {
                $msg = $mediaError ?: 'Ellenőrizze a címet, szöveget, típust, linket és a lejárati dátumot.';
                $msgType = 'danger';
                $action = $newsId ? 'edit' : 'add';
                $id = $newsId ?: null;
            } else {
                $old = $existingIndex !== false ? $newsItems[$existingIndex] : [];
                $previousPath = (string)($old['mediaPath'] ?? '');
                $mediaPath = $mediaType !== 'none' && ($old['mediaType'] ?? '') === $mediaType
                    ? $previousPath : '';
                if ($uploadedMediaPath !== '') $mediaPath = $uploadedMediaPath;
                if ($mediaType !== 'none' && $mediaPath === '') {
                    $mediaError = 'A kiválasztott képhez vagy videóhoz töltsön fel fájlt.';
                }
                $storedPath = '';
                if ($uploadedMediaPath !== '' && $mediaError === '') {
                    $mediaDir = __DIR__ . '/../images/news';
                    if (!is_dir($mediaDir) && !@mkdir($mediaDir, 0755, true) && !is_dir($mediaDir)) {
                        $mediaError = 'A hírek médiamappája nem hozható létre.';
                    } else {
                        $storedPath = __DIR__ . '/..' . $uploadedMediaPath;
                        if (!@move_uploaded_file($upload['tmp_name'], $storedPath)) {
                            $storedPath = '';
                            $mediaError = 'A médiafájl mentése sikertelen.';
                        }
                    }
                }
                $entry = [
                    'id' => $newsId ?: nextId($newsItems),
                    'type' => $type,
                    'title' => $title,
                    'body' => $body,
                    'mediaType' => $mediaType,
                    'mediaPath' => $mediaPath,
                    'linkLabel' => $linkLabel,
                    'linkUrl' => $linkUrl,
                    'expiresAt' => $expiresAt,
                    'published' => isset($_POST['published']),
                    'createdAt' => $old['createdAt'] ?? gmdate(DateTimeInterface::ATOM),
                    'updatedAt' => gmdate(DateTimeInterface::ATOM),
                ];
                if ($mediaError !== '') {
                    $msg = $mediaError; $msgType = 'danger';
                    $action = $newsId ? 'edit' : 'add'; $id = $newsId ?: null;
                } else {
                    if ($existingIndex !== false) $newsItems[$existingIndex] = $entry;
                    else $newsItems[] = $entry;
                    if (writeJson(NEWS_FILE, $newsItems)) {
                        if ($previousPath !== '' && $previousPath !== $mediaPath) cleanupNewsMedia($previousPath, $newsItems);
                        $msg = $newsId ? 'Bejegyzés módosítva.' : 'Új bejegyzés létrehozva.';
                        $action = ''; $id = null;
                    } else {
                        if ($storedPath !== '') @unlink($storedPath);
                        $msg = 'A mentés sikertelen. Ellenőrizze a tárhely írási jogát.'; $msgType = 'danger';
                    }
                }
            }
        } elseif (in_array($newsAction, ['toggle', 'delete'], true) && $existingIndex !== false) {
            $removedPath = $newsAction === 'delete' ? (string)($newsItems[$existingIndex]['mediaPath'] ?? '') : '';
            if ($newsAction === 'delete') array_splice($newsItems, $existingIndex, 1);
            else $newsItems[$existingIndex]['published'] = empty($newsItems[$existingIndex]['published']);
            if (writeJson(NEWS_FILE, $newsItems)) {
                if ($removedPath !== '') cleanupNewsMedia($removedPath, $newsItems);
                $msg = $newsAction === 'delete' ? 'Bejegyzés törölve.' : 'Megjelenés módosítva.';
            }
            else { $msg = 'A módosítás sikertelen.'; $msgType = 'danger'; }
        } else { $msg = 'Nem található a kiválasztott bejegyzés.'; $msgType = 'danger'; }
    }
}

// ── INFÓSÁV: önálló szerkesztő, a többi oldalbeállítás módosítása nélkül ──────
if ($tab === 'info-strip' && isAdmin() && $_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['save_info_strip'])) {
    $expectedCsrf = hash_hmac('sha256', 'szakmester-info-strip', (string)($_COOKIE[AUTH_COOKIE] ?? ''));
    if (!hash_equals($expectedCsrf, (string)($_POST['csrf_token'] ?? ''))) {
        $msg = 'Érvénytelen űrlap. Frissítse az oldalt és próbálja újra.';
        $msgType = 'danger';
    } else {
        $raw = isset($_POST['info_messages']) && is_string($_POST['info_messages']) ? $_POST['info_messages'] : '';
        $lines = preg_split('/\R/u', $raw);
        $messages = is_array($lines) ? array_values(array_filter(array_map('trim', $lines), fn($line) => $line !== '')) : [];
        if (count($messages) < 1 || count($messages) > 12 ||
            array_reduce($messages, fn($tooLong, $line) => $tooLong || mb_strlen($line) > 200, false)) {
            $msg = 'Adjon meg 1–12 üzenetet, soronként egyet, legfeljebb 200 karakterrel.';
            $msgType = 'danger';
        } else {
            $publicFile = DATA_DIR . 'site-settings.json';
            $previousPrivate = readJson(SITECONFIG_FILE);
            $previousPublic = readJson($publicFile);
            if (!$previousPublic || !is_file($publicFile)) {
                $msg = 'Nem található az élő oldal beállításfájlja. Az infósáv nem lett módosítva.';
                $msgType = 'danger';
            } else {
                $nextPrivate = $previousPrivate;
                $nextPublic = $previousPublic;
                $nextPrivate['info_messages'] = $messages;
                $nextPublic['info_messages'] = $messages;
                unset($nextPublic['homeHero']);
                if (writeJson(SITECONFIG_FILE, $nextPrivate)) {
                    if (writeJson($publicFile, $nextPublic)) {
                        $msg = 'Az infósáv mentve. A nyilvános oldalon újratöltés után látható.';
                    } else {
                        writeJson(SITECONFIG_FILE, $previousPrivate);
                        $msg = 'A nyilvános infósáv mentése sikertelen. Ellenőrizze a tárhely írási jogát.';
                        $msgType = 'danger';
                    }
                } else {
                    $msg = 'Az infósáv mentése sikertelen. Ellenőrizze a tárhely írási jogát.';
                    $msgType = 'danger';
                }
            }
        }
    }
}

// ── ÁRJEGYZÉK (a publikus PHP végpont ugyanazt a védett fájlt olvassa) ────────
if ($tab === 'pricing' && isAdmin() && $_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['save_pricing'])) {
    readJson(PRICING_FILE);
}
if ($tab === 'pricing' && isAdmin() && $_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['save_pricing'])) {
    $expectedCsrf = hash_hmac('sha256', 'szakmester-pricing', (string)($_COOKIE[AUTH_COOKIE] ?? ''));
    if (!hash_equals($expectedCsrf, (string)($_POST['csrf_token'] ?? ''))) {
        $msg = 'Érvénytelen űrlap. Frissítse az oldalt, majd próbálja újra.';
        $msgType = 'danger';
    } else {
        $plans = [];
        $slugs = [];
        foreach (range(0, 3) as $i) {
            $row = $_POST['plans'][$i] ?? [];
            if (!is_array($row)) { $msg = 'Négy csomag adata szükséges.'; break; }
            $name = trim((string)($row['name'] ?? ''));
            $slug = trim((string)($row['slug'] ?? ''));
            $description = trim((string)($row['description'] ?? ''));
            $price = trim((string)($row['price'] ?? ''));
            $metaTitle = trim((string)($row['metaTitle'] ?? ''));
            $metaDescription = trim((string)($row['metaDescription'] ?? ''));
            $features = array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', (string)($row['features'] ?? ''))), fn($s) => $s !== ''));
            if ($name === '' || mb_strlen($name) > 80 || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug)
                || strlen($slug) > 80 || in_array($slug, $slugs, true)
                || $description === '' || mb_strlen($description) > 400
                || mb_strlen($price) > 80 || mb_strlen($metaTitle) > 150
                || mb_strlen($metaDescription) > 300 || count($features) < 1 || count($features) > 10
                || array_reduce($features, fn($long, $f) => $long || mb_strlen($f) > 160, false)) {
                $msg = 'Ellenőrizze a négy csomagot: név, egyedi kisbetűs slug, leírás és 1–10 rövid funkció kötelező.';
                break;
            }
            $slugs[] = $slug;
            $plans[] = compact('name', 'slug', 'description', 'price', 'features', 'metaTitle', 'metaDescription');
        }
        if ($msg !== '') {
            $msgType = 'danger';
        } elseif (writeJson(PRICING_FILE, ['plans' => array_slice($plans, 0, 3), 'lucky' => $plans[3]])) {
            $msg = 'Az árjegyzék mentve. A nyilvános oldal a következő betöltéskor frissül.';
        } else {
            $msg = 'Nem sikerült elmenteni az árjegyzéket. Ellenőrizze az admin-data mappa írási jogát.';
            $msgType = 'danger';
        }
    }
}

// ── MESTEREK ──────────────────────────────────────────────────────────────────
if ($tab === 'masters') {
    // ADR_INVOICE_SQL_V1: authenticated, SQL-only paid-master billing.
    require_once dirname(__DIR__) . '/services/adriagroup/billing/native.php';
    adr_native_invoice_api(dirname(__DIR__), defined('COUNTRY') ? (string)COUNTRY : 'hu');
    $masters = readJson(MASTERS_FILE);
    if ($action === 'delete' && $id && canDo('masters')) {
        $masters = array_values(array_filter($masters, fn($m) => $m['id'] !== $id));
        writeJson(MASTERS_FILE, $masters);
        $msg = 'Mester törölve.'; $action = '';
    }
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('masters') && activeCategorySlug(trim($_POST['category'] ?? '')) === null) {
        $msgType = 'error'; $msg = 'Válasszon aktív kategóriát a kategórialistából.'; $action = 'edit';
    }
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('masters')) {
        $ex = $id ? (current(array_filter($masters, fn($m) => $m['id'] === $id)) ?: []) : [];
        $item = array_merge($ex, [
            'id'          => $id ?? nextId($masters),
            'name'        => trim($_POST['name'] ?? ''),
            'category'    => activeCategorySlug(trim($_POST['category'] ?? '')),
            'city'        => trim($_POST['city'] ?? ''),
            'county'      => trim($_POST['county'] ?? ''),
            'zip_code'    => trim($_POST['zip_code'] ?? '') ?: null,
            // Csak önként nyilvánossá tett utcanév, nem a regisztráció privát címe.
            'publicStreet' => trim($_POST['publicStreet'] ?? '') ?: null,
            'phone'       => trim($_POST['phone'] ?? ''),
            'email'       => trim($_POST['email'] ?? ''),
            'description' => trim($_POST['description'] ?? ''),
            'rating'      => (float)($_POST['rating'] ?? 5.0),
            'views'       => (int)($_POST['views'] ?? 0),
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
        writeJson(MASTERS_FILE, $masters);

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
            'publicStreet' => $item['publicStreet'] ?? null,
            'phone'     => $item['phone']     ?? null,
            'email'     => $item['email']     ?? null,
        ], fn($v) => $v !== null && $v !== '');
        writeJson($overridesFile, $overrides);

        $msg = $id ? 'Mester módosítva — social linkek elmentve.' : 'Új mester hozzáadva.';
        $id = null; $action = '';
    }
}

// ── MUNKÁSOK ──────────────────────────────────────────────────────────────────
if ($tab === 'workers') {
    $workers = readJson(WORKERS_FILE);
    if ($action === 'delete' && $id && canDo('workers')) {
        $workers = array_values(array_filter($workers, fn($w) => $w['id'] !== $id));
        writeJson(WORKERS_FILE, $workers); $msg = 'Munkás törölve.'; $action = '';
    }
    if ($action === 'approve' && $id && canDo('workers')) {
        foreach ($workers as &$w) { if ($w['id'] === $id) { $w['isApproved'] = true; $w['approvedAt'] = nowStr(); break; } }
        writeJson(WORKERS_FILE, $workers); $msg = 'Munkás jóváhagyva.'; $action = '';
    }
    if ($action === 'reject' && $id && canDo('workers')) {
        foreach ($workers as &$w) { if ($w['id'] === $id) { $w['isApproved'] = false; $w['rejectedAt'] = nowStr(); break; } }
        writeJson(WORKERS_FILE, $workers); $msg = 'Munkás elutasítva.'; $action = '';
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
        writeJson(WORKERS_FILE, $workers);
        $msg = 'Munkás adatai mentve.'; $action = '';
    }
}

// ── HIRDETÉSEK (munkabörze) ───────────────────────────────────────────────────
if ($tab === 'jobs') {
    $jobs = readJson(JOBS_FILE);
    $pendingSubmissionsFile = ADM_DIR . 'pending-job.json';
    $approvedSubmissionsFile = ADM_DIR . 'approved-jobs.json';
    $pendingSubmissions = readJson($pendingSubmissionsFile);
    $approvedSubmissions = readJson($approvedSubmissionsFile);
    $knownJobIds = array_map(fn($j) => (int)($j['id'] ?? 0), $jobs);
    foreach ($approvedSubmissions as $submittedJob) {
        $submittedJob['approved'] = true;
        $submittedJob['submissionPending'] = false;
        if (!in_array((int)($submittedJob['id'] ?? 0), $knownJobIds, true)) {
            $jobs[] = $submittedJob;
            $knownJobIds[] = (int)($submittedJob['id'] ?? 0);
        }
    }
    foreach ($pendingSubmissions as $submittedJob) {
        if (($submittedJob['status'] ?? 'pending') === 'approved') continue;
        if (!in_array((int)($submittedJob['id'] ?? 0), $knownJobIds, true)) {
            $submittedJob['submissionPending'] = true;
            if (($submittedJob['status'] ?? 'pending') === 'rejected') {
                $submittedJob['rejected'] = true;
                $submittedJob['rejectReason'] = $submittedJob['rejectReason'] ?? '';
            }
            $jobs[] = $submittedJob;
            $knownJobIds[] = (int)($submittedJob['id'] ?? 0);
        }
    }

    if ($action === 'approve' && $id && canDo('jobs')) {
        $days = isset($_POST['duration']) ? (int)$_POST['duration'] : 30;
        if ($days < 1) $days = 30;
        $approvedSubmission = null;
        foreach ($jobs as &$j) {
            if ($j['id'] === $id) {
                $j['approved']     = true;
                $j['approvedAt']   = nowStr();
                $j['durationDays'] = $days;
                $j['expiresAt']    = addDays($days);
                $j['rejected']     = false;
                $j['rejectReason'] = null;
                if (!empty($j['submissionPending'])) {
                    unset($j['submissionPending'], $j['pendingType'], $j['status']);
                    $j['source'] = 'php-admin';
                    $approvedSubmission = $j;
                }
                break;
            }
        }
        unset($j);
        $publicJobs = array_values(array_filter($jobs, fn($job) => empty($job['submissionPending'])));
        $approvedSaved = true;
        if ($approvedSubmission !== null) {
            $approvedSubmissions = array_values(array_filter($approvedSubmissions, fn($job) => (int)($job['id'] ?? 0) !== $id));
            $approvedSubmissions[] = $approvedSubmission;
            $approvedSaved = writeJson($approvedSubmissionsFile, $approvedSubmissions);
            if ($approvedSaved) {
                foreach ($pendingSubmissions as &$pendingJob) {
                    if ((int)($pendingJob['id'] ?? 0) === $id) {
                        $pendingJob['status'] = 'approved';
                        $pendingJob['approvedAt'] = nowStr();
                        break;
                    }
                }
                unset($pendingJob);
                writeJson($pendingSubmissionsFile, $pendingSubmissions);
            }
        }
        if (!$approvedSaved || !writeJson(JOBS_FILE, $publicJobs)) {
            $msgType = 'danger';
            $msg = 'A hirdetés jóváhagyása nem menthető. Próbálja újra később.';
            $jobs = readJson(JOBS_FILE);
        } else {
            $msg = "Hirdetés jóváhagyva — {$days} napra.";
        }
        $action = '';
    }

    if ($action === 'reject' && $id && canDo('jobs')) {
        $checks = (array)($_POST['reject_reasons'] ?? []);
        $free   = trim($_POST['reason'] ?? '');
        $reason = buildRejectReasons($checks, $free) ?: 'Nem megfelelő tartalom';
        foreach ($jobs as &$j) {
            if ($j['id'] === $id) {
                $j['approved']        = false;
                $j['rejected']        = true;
                $j['rejectReason']    = $reason;
                $j['rejectReasons']   = $checks;
                $j['rejectedAt']      = nowStr();
                if (!empty($j['email'])) {
                    sendRejectionEmail($j['email'], $j['posterName'] ?? 'Feladó', $j['title'] ?? 'Hirdetés', $reason);
                }
                break;
            }
        }
        unset($j);
        foreach ($pendingSubmissions as &$pendingJob) {
            if ((int)($pendingJob['id'] ?? 0) === $id) {
                $pendingJob['status'] = 'rejected';
                $pendingJob['rejectedAt'] = nowStr();
                $pendingJob['rejectReason'] = $reason;
                break;
            }
        }
        unset($pendingJob);
        writeJson($pendingSubmissionsFile, $pendingSubmissions);
        $publicJobs = array_values(array_filter($jobs, fn($job) => empty($job['submissionPending'])));
        writeJson(JOBS_FILE, $publicJobs); $msg = 'Hirdetés elutasítva — értesítő email elküldve.'; $action = '';
    }

    if ($action === 'delete' && $id && canDo('jobs')) {
        $jobs = array_values(array_filter($jobs, fn($j) => $j['id'] !== $id));
        $pendingSubmissions = array_values(array_filter($pendingSubmissions, fn($j) => (int)($j['id'] ?? 0) !== $id));
        $approvedSubmissions = array_values(array_filter($approvedSubmissions, fn($j) => (int)($j['id'] ?? 0) !== $id));
        writeJson($pendingSubmissionsFile, $pendingSubmissions);
        writeJson($approvedSubmissionsFile, $approvedSubmissions);
        $publicJobs = array_values(array_filter($jobs, fn($job) => empty($job['submissionPending'])));
        writeJson(JOBS_FILE, $publicJobs); $msg = 'Hirdetés törölve.'; $action = '';
    }

    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('jobs') && activeCategorySlug(trim($_POST['category'] ?? '')) === null) {
        $msgType = 'error'; $msg = 'Válasszon aktív kategóriát a kategórialistából.'; $action = 'edit';
    }
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('jobs')) {
        require_once __DIR__ . '/../php/master-specialties.php';
        try {
            $parentSlug = activeCategorySlug(trim($_POST['category'] ?? ''));
            $childSlugs = $_POST['subcategorySlugs'] ?? [];
            if (!is_array($childSlugs) || count($childSlugs) > 50) throw new DomainException('Érvénytelen alkategória-választás.');
            $requestedChildren = array_map(static fn($slug) => ['parentSlug' => $parentSlug, 'slug' => $slug], $childSlugs);
            $validatedJobSpecialties = validatedMasterSpecialties([
                'categorySlug' => $parentSlug,
                'categorySlugs' => [$parentSlug],
                'subcategories' => $requestedChildren,
            ]);
        } catch (DomainException $e) {
            $msgType = 'error'; $msg = $e->getMessage(); $action = 'edit';
        } catch (RuntimeException $e) {
            $msgType = 'error'; $msg = $e->getMessage(); $action = 'edit';
        }
    }
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('jobs')) {
        $ex = $id ? (current(array_filter($jobs, fn($j) => $j['id'] === $id)) ?: []) : [];
        $item = array_merge($ex, [
            'id'          => $id ?? nextId($jobs),
            'title'       => trim($_POST['title'] ?? ''),
            'description' => trim($_POST['description'] ?? ''),
            'category'    => activeCategorySlug(trim($_POST['category'] ?? '')),
            'city'        => trim($_POST['city'] ?? ''),
            'county'      => trim($_POST['county'] ?? ''),
            'posterName'  => trim($_POST['posterName'] ?? ''),
            'phone'       => trim($_POST['phone'] ?? ''),
            'email'       => trim($_POST['email'] ?? '') ?: null,
            'startDate'   => trim($_POST['startDate'] ?? ''),
            'deadline'    => trim($_POST['deadline'] ?? ''),
            'images'      => [],
            'workConstraints' => trim($_POST['workConstraints'] ?? $ex['workConstraints'] ?? ''),
            'subcategories' => $validatedJobSpecialties['subcategories'] ?? ($ex['subcategories'] ?? []),
        ]);
        if ($id) { foreach ($jobs as &$j) { if ($j['id'] === $id) { $j = $item; break; } } }
        else { $jobs[] = $item; }
        $publicJobs = array_values(array_filter($jobs, fn($job) => empty($job['submissionPending'])));
        writeJson(JOBS_FILE, $publicJobs);
        foreach ($pendingSubmissions as &$pendingJob) {
            if ((int)($pendingJob['id'] ?? 0) === (int)$item['id']) {
                $pendingJob = array_merge($pendingJob, $item);
                break;
            }
        }
        unset($pendingJob);
        writeJson($pendingSubmissionsFile, $pendingSubmissions);
        $msg = $id ? 'Hirdetés módosítva.' : 'Új hirdetés hozzáadva.';
        $id = null; $action = '';
    }
}

// ── KATEGÓRIÁK ───────────────────────────────────────────────────────────────
if ($tab === 'categories') {
    $cats = readJson(CATEGORIES_DATA_FILE);
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('categories')) {
        $id2 = isset($_GET['id']) ? (int)$_GET['id'] : null;
        $slug = trim(strtolower(preg_replace('/[^a-z0-9]+/i', '-', trim($_POST['slug'] ?? ''))), '-');
        $iconChoice = is_string($_POST['icon_choice'] ?? null) ? trim($_POST['icon_choice']) : '';
        $icon = $iconChoice !== '' ? $iconChoice : trim((string)($_POST['icon'] ?? ''));
        $validIcon = $icon === '' || (preg_match('~^icons/categories/[0-9]+\.svg$~D', $icon)
            && is_file(__DIR__ . '/../' . $icon));
        $oldCats = $cats;
        $oldCat = $id2 ? (current(array_filter($cats, fn($c) => (int)($c['id'] ?? 0) === $id2)) ?: null) : null;
        $oldSlug = $oldCat['slug'] ?? '';
        $renaming = $oldCat && $oldSlug !== $slug;
        $item = array_merge($oldCat ?? [], [
            'id'        => $id2 ?? nextId($cats),
            'name'      => trim($_POST['name'] ?? ''),
            'slug'      => $slug,
            'icon'      => $icon,
            'group'     => trim($_POST['group'] ?? 'haz'),
            'sortOrder' => (int)($_POST['sortOrder'] ?? 0),
            'isActive'  => isset($_POST['isActive']),
        ]);
        if ($renaming) {
            $item['aliases'] = array_values(array_unique(array_filter(
                array_merge($oldCat['aliases'] ?? [], [$oldSlug]),
                fn($alias) => $alias !== $slug
            )));
        }
        $duplicate = array_filter($cats, fn($c) => (int)($c['id'] ?? 0) !== $id2
            && (($c['slug'] ?? '') === $slug || in_array($slug, $c['aliases'] ?? [], true)));
        $normalizeIcon = static fn($icon) => preg_replace('/[\x{FE0E}\x{FE0F}]/u', '', trim((string)$icon));
        $duplicateIcon = $item['isActive'] && $item['icon'] !== '' && count(array_filter(
            $cats,
            fn($c) => (int)($c['id'] ?? 0) !== (int)$item['id']
                && !empty($c['isActive'])
                && $normalizeIcon($c['icon'] ?? '') === $normalizeIcon($item['icon'])
        )) > 0;
        $oldPages = readCategoryPages();
        $oldChildren = readSubcategories();
        $hasChildren = $oldCat && count(array_filter($oldChildren ?? [], fn($s) => ($s['parentSlug'] ?? '') === $oldSlug)) > 0;
        $changedGroup = $hasChildren && ($oldCat['group'] ?? '') !== $item['group'];
        if ($oldChildren === null || ($id2 && !$oldCat) || $item['name'] === '' || $slug === ''
            || !in_array($item['group'], ['haz', 'auto', 'egyeb'], true) || $duplicate || $changedGroup
            || !$validIcon || ($item['isActive'] && $item['icon'] === '') || $duplicateIcon) {
            $msgType = 'error';
            $msg = $oldChildren === null
                ? 'Az alkategória-adatfájl nem olvasható; a kategória nem módosult.'
                : ($duplicateIcon
                ? 'Ezt az ikont már másik aktív kategória használja. Válasszon különböző ikont.'
                : ($changedGroup
                ? 'A főcsoport nem módosítható, amíg a kategóriának alkategóriái vannak.'
                : (!$validIcon
                ? 'A megadott SVG-ikon nem található. Válasszon a megjelenített ikonok közül.'
                : 'A név, az egyedi URL-azonosító, az aktív kategóriához egyedi ikon és a három csoport egyike kötelező. A kategória nem lett mentve.')));
        } else {
            $pages = $oldPages;
            $groupLabels = ['haz' => 'Ház & Lakás', 'auto' => 'Autó & Jármű', 'egyeb' => 'Egyéb szolgáltatások'];
            $seoFields = ['shortDescription', 'description', 'servicesOffered', 'avgPrice',
                'metaTitle', 'metaDescription', 'keywords'];
            $seo = [];
            foreach ($seoFields as $field) $seo[$field] = trim((string)($_POST[$field] ?? ''));
            $pageIndex = null;
            foreach ($pages as $i => $page) {
                if (($page['slug'] ?? '') === ($oldCat ? $oldSlug : $slug)) { $pageIndex = $i; break; }
            }
            if ($pageIndex !== null || count(array_filter($seo, fn($value) => $value !== '')) > 0) {
                $page = $pageIndex !== null ? $pages[$pageIndex] : ['id' => nextId($pages)];
                $page = array_merge($page, $seo, [
                    'slug' => $slug, 'name' => $item['name'],
                    'groupLabel' => $groupLabels[$item['group']], 'updatedAt' => nowStr(),
                ]);
                if ($pageIndex !== null) $pages[$pageIndex] = $page;
                else $pages[] = $page;
            }
            $children = $oldChildren;
            if ($renaming) {
                foreach ($children as &$child) {
                    if (($child['parentSlug'] ?? '') === $oldSlug) $child['parentSlug'] = $slug;
                }
                unset($child);
            }
            if ($id2) { foreach ($cats as &$c) { if ((int)$c['id'] === $id2) { $c = $item; break; } } unset($c); }
            else { $cats[] = $item; }
            $pagesChanged = $pages !== $oldPages;
            $childrenChanged = $children !== $oldChildren;
            $hadProtectedPages = file_exists(CATEGORY_PAGES_FILE);
            $savedPages = !$pagesChanged || writeCategoryJson(CATEGORY_PAGES_FILE, $pages);
            $savedChildren = $savedPages && (!$childrenChanged || writeSubcategories($children));
            $savedCats = $savedChildren && writeCategoryJson(CATEGORIES_DATA_FILE, $cats);
            if ($savedCats) {
                $msg = $id2 ? 'Kategória, leírás és metaadatok mentve.' : 'Új kategória mentve.';
                if ($renaming) $msg .= ' A régi URL az újra irányít.';
            } else {
                // A kategóriafájl atomikus írása sikertelen volt, ezért az eredeti még a helyén van.
                $restored = true;
                if ($pagesChanged && $savedPages) {
                    $restored = ($hadProtectedPages
                        ? writeCategoryJson(CATEGORY_PAGES_FILE, $oldPages)
                        : @unlink(CATEGORY_PAGES_FILE)) && $restored;
                }
                if ($childrenChanged && $savedChildren) {
                    $restored = writeSubcategories($oldChildren) && $restored;
                }
                $msgType = 'error';
                $msg = $restored
                    ? 'A mentés nem sikerült; a korábbi kategóriaadatok visszaálltak.'
                    : 'A mentés megszakadt, és a visszaállítás sem sikerült. Ne módosítsa tovább a kategóriát; ellenőrizze az élő adatokat.';
            }
        }
        $action = $msgType === 'success' ? '' : 'edit';
    }
    if ($action === 'delete' && isset($_GET['id']) && canDo('categories')) {
        $did = (int)$_GET['id'];
        $oldCat = current(array_filter($cats, fn($c) => (int)($c['id'] ?? 0) === $did)) ?: null;
        $cookie = is_string($_COOKIE[AUTH_COOKIE] ?? null) ? $_COOKIE[AUTH_COOKIE] : '';
        $expectedCsrf = hash_hmac('sha256', 'szakmester-category-delete:' . $did, $cookie);
        $postedCsrf = is_string($_POST['csrf_token'] ?? null) ? $_POST['csrf_token'] : '';
        if ($_SERVER['REQUEST_METHOD'] !== 'POST' || $did < 1 || $cookie === ''
            || !hash_equals($expectedCsrf, $postedCsrf)) {
            http_response_code(403);
            $msgType = 'error'; $msg = 'A törléshez a Kategóriák lapon található Törlés gombot használja.';
        } elseif (!$oldCat) {
            $msgType = 'error'; $msg = 'A kategória már nem található.';
        } else {
            $hadArchive = is_file(DELETED_CATEGORIES_FILE);
            $archiveRaw = $hadArchive ? @file_get_contents(DELETED_CATEGORIES_FILE) : '[]';
            $archive = is_string($archiveRaw) ? json_decode($archiveRaw, true) : null;
            $children = readSubcategories();
            if (!is_array($archive) || !array_is_list($archive) || $children === null) {
                $msgType = 'error'; $msg = 'A biztonsági mentés vagy az alkategóriák nem olvashatók; a kategória nem változott.';
            } else {
                $previousArchive = $archive;
                $archive[] = [
                    'deletedAt' => nowStr(), 'category' => $oldCat,
                    'pages' => array_values(array_filter(readCategoryPages(), fn($p) => ($p['slug'] ?? '') === $oldCat['slug'])),
                    'subcategories' => array_values(array_filter($children, fn($s) => ($s['parentSlug'] ?? '') === $oldCat['slug'])),
                ];
                if (!writeCategoryJson(DELETED_CATEGORIES_FILE, $archive)) {
                    $msgType = 'error'; $msg = 'Nem készült biztonsági mentés, ezért a kategória nem változott.';
                } else {
                    $remaining = array_values(array_filter($cats, fn($c) => (int)($c['id'] ?? 0) !== $did));
                    if (writeCategoryJson(CATEGORIES_DATA_FILE, $remaining)) {
                        $cats = $remaining;
                        $msg = 'Kategória törölve. A kapcsolódó adatok biztonsági másolatban megmaradtak.';
                        $action = '';
                    } else {
                        $restored = $hadArchive
                            ? writeCategoryJson(DELETED_CATEGORIES_FILE, $previousArchive)
                            : @unlink(DELETED_CATEGORIES_FILE);
                        $msgType = 'error';
                        $msg = $restored
                            ? 'A kategória törlése nem sikerült; a régi adatok megmaradtak.'
                            : 'A kategória törlése nem sikerült, és a biztonsági mentés visszaállítása sem. Ellenőrizze az élő adatokat.';
                    }
                }
            }
        }
    }
    if ($action === 'toggle' && isset($_GET['id']) && canDo('categories')) {
        $tid = (int)$_GET['id'];
        $target = current(array_filter($cats, fn($c) => (int)($c['id'] ?? 0) === $tid)) ?: null;
        $icon = $target ? trim((string)($target['icon'] ?? '')) : '';
        $duplicateIcon = $target && empty($target['isActive']) && $icon !== '' && count(array_filter(
            $cats,
            fn($c) => (int)($c['id'] ?? 0) !== $tid && !empty($c['isActive'])
                && preg_replace('/[\x{FE0E}\x{FE0F}]/u', '', (string)($c['icon'] ?? ''))
                    === preg_replace('/[\x{FE0E}\x{FE0F}]/u', '', $icon)
        )) > 0;
        if (!$target || (empty($target['isActive']) && ($icon === '' || $duplicateIcon))) {
            $msgType = 'error';
            $msg = 'Az aktiváláshoz válasszon olyan ikont, amelyet másik aktív kategória nem használ.';
        } else {
            foreach ($cats as &$c) { if ((int)$c['id'] === $tid) { $c['isActive'] = !($c['isActive'] ?? true); break; } }
            unset($c);
            writeJson(CATEGORIES_DATA_FILE, $cats); $msg = 'Állapot módosítva.'; $action = '';
        }
    }
}

// ── ALKATEGÓRIÁK ──────────────────────────────────────────────────────────────
if ($tab === 'subcategories' && canDo('subcategories') && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $children = readSubcategories();
    if ($children === null) {
        $msgType = 'error';
        $msg = 'Az alkategória-adatfájl nem olvasható. Nem történt mentés.';
    } elseif ($action === 'save') {
        $id2 = isset($_GET['id']) ? (int)$_GET['id'] : 0;
        $old = $id2 ? (current(array_filter($children, fn($s) => (int)($s['id'] ?? 0) === $id2)) ?: null) : null;
        $parent = trim((string)($_POST['parentSlug'] ?? ''));
        $slug = strtolower(trim((string)($_POST['slug'] ?? '')));
        $name = trim((string)($_POST['name'] ?? ''));
        $catalogue = readJson(CATEGORIES_DATA_FILE);
        $parentExists = count(array_filter($catalogue, fn($c) => ($c['slug'] ?? '') === $parent)) === 1;
        $duplicate = count(array_filter($children, fn($s) =>
            ($s['parentSlug'] ?? '') === $parent && ($s['slug'] ?? '') === $slug && (int)($s['id'] ?? 0) !== $id2)) > 0;
        if (($id2 && !$old) || !$parentExists || $name === '' || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug) ||
            $duplicate || ($old && (($old['parentSlug'] ?? '') !== $parent || ($old['slug'] ?? '') !== $slug))) {
            $msgType = 'error';
            $msg = 'Válasszon létező szülőt, adjon meg nevet és egyedi, ékezet nélküli slugot. A mentett alkategória szülője és URL-je nem változtatható.';
        } else {
            $entry = array_merge($old ?? [], [
                'id' => $old['id'] ?? nextId($children),
                'parentSlug' => $parent,
                'slug' => $slug,
                'name' => $name,
                'shortDescription' => trim((string)($_POST['shortDescription'] ?? '')),
                'description' => trim((string)($_POST['description'] ?? '')),
                'metaTitle' => trim((string)($_POST['metaTitle'] ?? '')),
                'metaDescription' => trim((string)($_POST['metaDescription'] ?? '')),
                'keywords' => trim((string)($_POST['keywords'] ?? '')),
                'sortOrder' => (int)($_POST['sortOrder'] ?? 0),
                'isActive' => true,
            ]);
            if ($old) {
                foreach ($children as &$child) { if ((int)$child['id'] === $id2) { $child = $entry; break; } }
                unset($child);
            } else $children[] = $entry;
            if (writeSubcategories($children)) {
                $msg = 'Alkategória mentve.'; $action = '';
            } else {
                $msgType = 'error'; $msg = 'A mentés sikertelen; az éles adat nem változott.';
            }
        }
    } elseif ($action === 'delete') {
        $id2 = (int)($_POST['id'] ?? 0);
        $found = $id2 > 0 && count(array_filter($children, fn($s) => (int)($s['id'] ?? 0) === $id2)) === 1;
        if ($found) $children = array_values(array_filter($children, fn($s) => (int)($s['id'] ?? 0) !== $id2));
        if ($found && writeSubcategories($children)) {
            $msg = 'Alkategória törölve.'; $action = '';
        } else {
            $msgType = 'error'; $msg = 'Az alkategória törlése sikertelen.';
        }
    }
}

// ── KATEGÓRIA LEÍRÁSOK (SEO) ──────────────────────────────────────────────────
if ($tab === 'category-seo') {
    $catPages = readCategoryPages();
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && isAdmin()) {
        $id2 = isset($_GET['id']) ? (int)$_GET['id'] : null;
        $slug = trim((string)($_POST['slug'] ?? ''));
        $cat = current(array_filter(readJson(CATEGORIES_DATA_FILE), fn($c) => ($c['slug'] ?? '') === $slug)) ?: null;
        $existing = current(array_filter($catPages, fn($p) => ($p['slug'] ?? '') === $slug)) ?: null;
        $edit = $id2 ? (current(array_filter($catPages, fn($p) => (int)($p['id'] ?? 0) === $id2)) ?: null) : null;
        if (!$cat || !($cat['isActive'] ?? true) || ($id2 && (!$edit || ($edit['slug'] ?? '') !== $slug))) {
            $msgType = 'error';
            $msg = 'Válasszon létező, aktív kategóriát. A leírás nem lett mentve.';
            $action = 'edit';
        } else {
        $groupLabels = ['haz' => 'Ház & Lakás', 'auto' => 'Autó & Jármű', 'egyeb' => 'Egyéb szolgáltatások'];
        $item = array_merge($existing ?: [], [
            'id'               => $existing['id'] ?? nextId($catPages),
            'slug'             => $cat['slug'],
            'name'             => $cat['name'],
            'groupLabel'       => $groupLabels[$cat['group'] ?? ''] ?? '',
            'shortDescription' => trim($_POST['shortDescription'] ?? ''),
            'description'      => trim($_POST['description'] ?? ''),
            'servicesOffered'  => trim($_POST['servicesOffered'] ?? ''),
            'avgPrice'         => trim($_POST['avgPrice'] ?? ''),
            'metaTitle'        => trim($_POST['metaTitle'] ?? ''),
            'metaDescription'  => trim($_POST['metaDescription'] ?? ''),
            'keywords'         => trim($_POST['keywords'] ?? ''),
            'updatedAt'        => nowStr(),
        ]);
        if ($existing) { foreach ($catPages as &$p) { if (($p['slug'] ?? '') === $slug) { $p = $item; break; } } unset($p); }
        else { $catPages[] = $item; }
        if (writeCategoryJson(CATEGORY_PAGES_FILE, $catPages)) {
            $msg = $existing ? 'Leírás mentve.' : 'Új leírás hozzáadva.'; $action = '';
        } else {
            $msgType = 'error'; $msg = 'A leírás mentése sikertelen.'; $action = 'edit';
        }
        }
    }
    if ($action === 'delete' && isset($_GET['id']) && isAdmin()) {
        $did = (int)$_GET['id'];
        $catPages = array_values(array_filter($catPages, fn($p) => $p['id'] !== $did));
        if (writeCategoryJson(CATEGORY_PAGES_FILE, $catPages)) { $msg = 'Leírás törölve.'; $action = ''; }
        else { $msgType = 'error'; $msg = 'A leírás törlése sikertelen.'; }
    }
}

// ── TIPPEK & TRÜKKÖK ──────────────────────────────────────────────────────────
if ($tab === 'articles') {
    $articles = readJson(ARTICLES_FILE);
    $articleCsrf = hash_hmac('sha256', 'szakmester-articles', (string)($_COOKIE[AUTH_COOKIE] ?? ''));
    if (in_array($action, ['save', 'delete', 'toggle'], true) && canDo('articles')
        && ($_SERVER['REQUEST_METHOD'] !== 'POST'
            || !is_string($_POST['article_csrf'] ?? null)
            || !hash_equals($articleCsrf, $_POST['article_csrf']))) {
        http_response_code(403);
        $msgType = 'danger'; $msg = 'A módosításhoz a Tippek és trükkök űrlapját használja.';
        $action = '';
    }
    if ($action === 'delete' && $id && canDo('articles')) {
        $remaining = array_values(array_filter($articles, fn($a) => (int)$a['id'] !== $id));
        if (count($remaining) === count($articles)) {
            $msgType = 'danger'; $msg = 'A cikk nem található.';
        } elseif (writeCategoryJson(ARTICLES_FILE, $remaining)) {
            $articles = $remaining; $msg = 'Cikk törölve.';
        } else {
            $msgType = 'danger'; $msg = 'A cikk törlése nem sikerült. Próbálja újra később.';
        }
        $action = '';
    }
    if ($action === 'toggle' && $id && canDo('articles')) {
        $found = false;
        foreach ($articles as &$a) {
            if ($a['id'] === $id) { $a['published'] = !($a['published'] ?? false); $found = true; break; }
        }
        unset($a);
        if (!$found) {
            $msgType = 'danger'; $msg = 'A cikk nem található.';
        } elseif (writeCategoryJson(ARTICLES_FILE, $articles)) {
            $msg = 'Megjelenés állapota módosítva.';
        } else {
            $articles = readJson(ARTICLES_FILE);
            $msgType = 'danger'; $msg = 'A publikálás mentése nem sikerült. A cikk állapota nem változott.';
        }
        $action = '';
    }
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('articles')) {
        $ex = $id ? (current(array_filter($articles, fn($a) => (int)$a['id'] === $id)) ?: null) : null;
        $submittedArticle = array_merge($ex ?? [], $_POST);
        $newlyUploaded = [];
        try {
            $title = trim((string)($_POST['title'] ?? ''));
            $subtitle = trim((string)($_POST['subtitle'] ?? ''));
            $category = trim((string)($_POST['category'] ?? ''));
            $content = trim((string)($_POST['content'] ?? ''));
            $kind = (string)($_POST['kind'] ?? '');
            $design = (string)($_POST['design'] ?? '');
            $readMins = (int)($_POST['readMins'] ?? 3);
            $youtube = trim((string)($_POST['youtube'] ?? ''));
            $image = trim((string)($_POST['image'] ?? ''));
            if ($id && !$ex) throw new RuntimeException('A szerkesztett bejegyzés már nem található.');
            if ($title === '' || $category === '' || $content === '' || !in_array($kind, ['Tipp', 'Trükk'], true)
                || $readMins < 1 || $readMins > 60) {
                throw new RuntimeException('A cím, a típus, a kategória és a tartalom kötelező; az olvasási idő 1–60 perc lehet.');
            }
            if (!in_array($design, ['editorial', 'guide', 'visual', 'workshop', 'minimal'], true)) {
                throw new RuntimeException('Válasszon egyet az öt cikkmegjelenés közül.');
            }
            if (homeHeroTextLength($title) > 180 || homeHeroTextLength($subtitle) > 240
                || homeHeroTextLength($content) > 30000 || homeHeroTextLength((string)($_POST['excerpt'] ?? '')) > 700) {
                throw new RuntimeException('A cím, alcím, rövid leírás vagy a cikk szövege túl hosszú.');
            }
            if ($youtube !== '' && articleYouTubeId($youtube) === null) {
                throw new RuntimeException('Csak érvényes YouTube- vagy youtu.be-videólink adható meg.');
            }
            if ($image !== '' && articleSafeImageUrl($image) === null) {
                throw new RuntimeException('A külső kép URL-jének biztonságos https-címnek kell lennie.');
            }
            $sectionsRaw = $_POST['sections'] ?? [];
            if (!is_array($sectionsRaw) || count($sectionsRaw) > 6) throw new RuntimeException('Legfeljebb hat tartalmi szakasz adható hozzá.');
            $sections = [];
            foreach ($sectionsRaw as $raw) {
                if (!is_array($raw)) throw new RuntimeException('A tartalmi szakasz formátuma hibás.');
                foreach (['heading', 'body', 'linkLabel', 'linkUrl'] as $key) {
                    if (!is_string($raw[$key] ?? '')) throw new RuntimeException('A szakasz egyik mezője érvénytelen.');
                }
                $heading = trim($raw['heading'] ?? '');
                $body = trim($raw['body'] ?? '');
                $linkLabel = trim($raw['linkLabel'] ?? '');
                $linkUrl = trim($raw['linkUrl'] ?? '');
                if ($heading === '' && $body === '' && $linkLabel === '' && $linkUrl === '') continue;
                if ($heading === '' && $body === '') throw new RuntimeException('A szakaszhoz cím vagy leírás szükséges.');
                if (homeHeroTextLength($heading) > 140 || homeHeroTextLength($body) > 3000 || homeHeroTextLength($linkLabel) > 100
                    || ($linkUrl !== '' && articleSafeLinkUrl($linkUrl) === null)
                    || (($linkLabel === '') !== ($linkUrl === ''))) {
                    throw new RuntimeException('A szakasz túl hosszú vagy a hivatkozás hiányos/érvénytelen.');
                }
                $sections[] = compact('heading', 'body', 'linkLabel', 'linkUrl');
            }
            $galleryInput = $_POST['galleryUrls'] ?? '';
            if (!is_string($galleryInput) || strlen($galleryInput) > 6500) {
                throw new RuntimeException('A további képek listája túl hosszú.');
            }
            $gallery = [];
            foreach (preg_split('/\R/u', trim($galleryInput)) ?: [] as $galleryLine) {
                $galleryLine = trim($galleryLine);
                if ($galleryLine === '') continue;
                if (articleSafeImageUrl($galleryLine) === null) {
                    throw new RuntimeException('A további képekhez csak biztonságos https-képcím adható meg.');
                }
                $gallery[] = $galleryLine;
            }
            if (count($gallery) > 6) throw new RuntimeException('Legfeljebb hat további kép adható a cikkhez.');
            $upload = $_FILES['articleImage'] ?? null;
            if (is_array($upload) && (int)($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
                $uploadedPath = saveArticleWebp($upload, (string)($_POST['newImageName'] ?? ''));
                $newlyUploaded[] = $uploadedPath;
                $image = SITE_URL . $uploadedPath;
            }
            $galleryUploads = $_FILES['galleryImages'] ?? null;
            if (is_array($galleryUploads)) {
                $errors = $galleryUploads['error'] ?? [];
                if (!is_array($errors) || count($errors) > 3) {
                    throw new RuntimeException('Egyszerre legfeljebb három további kép tölthető fel.');
                }
                foreach ($errors as $index => $error) {
                    if ((int)$error === UPLOAD_ERR_NO_FILE) continue;
                    if (count($gallery) >= 6) throw new RuntimeException('Legfeljebb hat további kép adható a cikkhez.');
                    $file = [];
                    foreach (['name', 'tmp_name', 'error', 'size', 'type'] as $key) {
                        $file[$key] = $galleryUploads[$key][$index] ?? null;
                    }
                    $uploadedPath = saveArticleWebp($file, 'galeria-' . bin2hex(random_bytes(9)));
                    $newlyUploaded[] = $uploadedPath;
                    $gallery[] = SITE_URL . $uploadedPath;
                }
            }
            $item = array_merge($ex ?? [], [
                'id' => $id ?? nextId($articles),
                'title' => $title,
                'slug' => strtolower(trim(preg_replace('/[^a-z0-9]+/i', '-', $title), '-')),
                'kind' => $kind,
                'category' => $category,
                'subtitle' => $subtitle,
                'excerpt' => trim((string)($_POST['excerpt'] ?? '')),
                'content' => $content,
                'image' => $image !== '' ? $image : null,
                'youtube' => $youtube !== '' ? 'https://www.youtube.com/watch?v=' . articleYouTubeId($youtube) : null,
                'sections' => $sections,
                'gallery' => $gallery,
                'design' => $design,
                'readMins' => $readMins,
                'published' => isset($_POST['published']),
                'createdAt' => $ex['createdAt'] ?? nowStr(),
                'updatedAt' => nowStr(),
            ]);
            $updated = $articles;
            if ($id) {
                foreach ($updated as &$a) { if ((int)$a['id'] === $id) { $a = $item; break; } }
                unset($a);
            } else { $updated[] = $item; }
            if (!writeCategoryJson(ARTICLES_FILE, $updated)) throw new RuntimeException('A bejegyzés mentése sikertelen; a régi adatok megmaradtak.');
            $articles = $updated;
            $msg = $id ? 'Bejegyzés módosítva.' : 'Új bejegyzés hozzáadva.';
            $id = null; $action = ''; $submittedArticle = null;
        } catch (Throwable $error) {
            foreach ($newlyUploaded as $uploadedPath) @unlink(__DIR__ . '/..' . $uploadedPath);
            $msgType = 'danger'; $msg = $error->getMessage();
            $action = $id ? 'edit' : 'add';
        }
    }
}

// ── BANNEREK ──────────────────────────────────────────────────────────────────
if ($tab === 'banners') {
    $banners = readJson(BANNERS_FILE);
    // Loopia sessions are not reliable here; use a random, host-only cookie
    // paired with the hidden form token for banner mutations only.
    $bannerCsrfCookieName = 'szakmester_banner_csrf';
    $bannerCsrfCookie = (string)($_COOKIE[$bannerCsrfCookieName] ?? '');
    if ($_SERVER['REQUEST_METHOD'] === 'GET' && canDo('banners')
        && !preg_match('/^[a-f0-9]{64}$/D', $bannerCsrfCookie)) {
        $bannerCsrfCookie = bin2hex(random_bytes(32));
        $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? '; Secure' : '';
        header('Set-Cookie: ' . $bannerCsrfCookieName . '=' . $bannerCsrfCookie
            . '; Expires=' . gmdate('D, d-M-Y H:i:s T', time() + 2592000)
            . '; Max-Age=2592000; Path=/admin/; HttpOnly; SameSite=Lax' . $secure);
    }
    $bannerCsrfToken = preg_match('/^[a-f0-9]{64}$/D', $bannerCsrfCookie)
        ? hash_hmac('sha256', 'banner-actions', $bannerCsrfCookie . adminToken()) : '';
    $submittedBannerCsrf = $_POST['_bannerCsrf'] ?? null;
    $bannerCsrfValid = $_SERVER['REQUEST_METHOD'] === 'POST'
        && $bannerCsrfToken !== '' && is_string($submittedBannerCsrf)
        && hash_equals($bannerCsrfToken, $submittedBannerCsrf);
    if (in_array($action, ['save', 'toggle', 'delete'], true)
        && canDo('banners') && !$bannerCsrfValid) {
        $msgType = 'danger';
        $msg = 'A banner nem módosult: a biztonsági ellenőrzés sikertelen. Frissítse az adminoldalt, majd próbálja újra.';
        $action = '';
    }
    $saveBannerRecords = static function (callable $change) use (&$banners): bool {
        $lockPath = BANNERS_FILE . '.lock';
        $lock = @fopen($lockPath, 'c');
        if (!$lock || !flock($lock, LOCK_EX)) {
            if ($lock) fclose($lock);
            return false;
        }
        try {
            $current = file_exists(BANNERS_FILE) ? json_decode((string)file_get_contents(BANNERS_FILE), true) : [];
            if (!is_array($current)) return false;
            $updated = $change($current);
            if (!is_array($updated)) return false;
            if (function_exists('huTextSyncWriteLegacy')) {
                $tracked = huTextSyncWriteLegacy(BANNERS_FILE, $updated);
                if ($tracked !== null) {
                    if (!$tracked) return false;
                    $banners = $updated;
                    return true;
                }
            }
            $json = json_encode($updated, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            if ($json === false) return false;
            $tmp = tempnam(ADM_DIR, '.banners-');
            if ($tmp === false) return false;
            $written = file_put_contents($tmp, $json, LOCK_EX);
            if ($written !== strlen($json) || !@rename($tmp, BANNERS_FILE)) {
                @unlink($tmp);
                return false;
            }
            $banners = $updated;
            return true;
        } finally {
            flock($lock, LOCK_UN);
            fclose($lock);
        }
    };
    $bannerError = static function (string $message) use (&$msg, &$msgType, &$action, &$id, &$bannerFormValues): void {
        $msgType = 'danger';
        $msg = $message;
        $action = $id ? 'edit' : 'add';
        $bannerFormValues = $_POST;
    };
    if ($action === 'delete' && $id && canDo('banners')) {
        $found = false;
        $ok = $saveBannerRecords(static function (array $records) use ($id, &$found): array {
            $kept = [];
            foreach ($records as $record) {
                if ((string)($record['id'] ?? '') === (string)$id) $found = true;
                else $kept[] = $record;
            }
            return $kept;
        });
        if ($ok) { $msg = $found ? 'Banner törölve.' : 'A banner nem található.'; $action = ''; }
        else { $msgType = 'danger'; $msg = 'A bannerek mentése sikertelen; az adatfájl változatlan maradt.'; }
    }
    if ($action === 'toggle' && $id && canDo('banners')) {
        $found = false;
        $ok = $saveBannerRecords(static function (array $records) use ($id, &$found): array {
            foreach ($records as &$record) {
                if ((string)($record['id'] ?? '') === (string)$id) {
                    $record['active'] = !($record['active'] ?? true);
                    $found = true;
                    break;
                }
            }
            unset($record);
            return $records;
        });
        if ($ok) { $msg = $found ? 'Banner állapota módosítva.' : 'A banner nem található.'; $action = ''; }
        else { $msgType = 'danger'; $msg = 'A bannerek mentése sikertelen; az adatfájl változatlan maradt.'; }
    }
    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST' && canDo('banners')) {
        $ex = $id ? (current(array_filter($banners, fn($b) => (string)($b['id'] ?? '') === (string)$id)) ?: []) : [];
        $name = trim((string)($_POST['name'] ?? ''));
        $page = trim((string)($_POST['page'] ?? ''));
        $slot = trim((string)($_POST['slot'] ?? ''));
        $placement = trim((string)($_POST['placement'] ?? ''));
        $imageUrl = trim((string)($_POST['imageUrl'] ?? ''));
        $videoUrl = trim((string)($_POST['videoUrl'] ?? ''));
        $linkMode = trim((string)($_POST['linkMode'] ?? ''));
        $linkInput = trim((string)($_POST['linkInput'] ?? ''));
        $advertiserId = trim((string)($_POST['advertiserId'] ?? ''));
        $startInput = trim((string)($_POST['startsAt'] ?? ''));
        $expiryInput = trim((string)($_POST['expiresAt'] ?? ''));
        $mediaType = trim((string)($_POST['mediaType'] ?? 'image'));
        $studioPosition = filter_var($_POST['studioPosition'] ?? null, FILTER_VALIDATE_INT);
        $studioDesign = (string)($_POST['studioDesign'] ?? 'editorial');
        $studioAlign = (string)($_POST['studioAlign'] ?? 'left');
        $studioExtraAlign = (string)($_POST['studioExtraAlign'] ?? 'left');
        $studioWidth = filter_var($_POST['studioWidth'] ?? null, FILTER_VALIDATE_INT);
        $studioHeight = filter_var($_POST['studioHeight'] ?? null, FILTER_VALIDATE_INT);
        $studioExtra = trim((string)($_POST['studioExtra'] ?? ''));
        $studioCta = trim((string)($_POST['studioCta'] ?? ''));
        $studioYoutube = trim((string)($_POST['studioYoutube'] ?? ''));
        $errors = [];
        $validPages = ['*', '/', '/szakmesterek', '/szakmesterek/*', '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester', '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester/*', '/munkaborze', '/munkaborze/*', '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok', '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok/*', '/kontakt', '/tippek-trukkok', '/tippek-trukkok/*', '/hirdetes-feladasa', '/reklamanyagok', '/allasborze-allashirdetesek-allas-kereses', '/aszf', '/adatvedelem', '/cookie-kezeles', '/arjegyzek', '/impresszum', '/rolunk', '/szabalyzat', '/regisztracio/mester', '/regisztracio/munkas', '/regisztracio/megrendelo', '/belepés', '/szakmestereknak', '/mesterségek', '/mesterségek/*', '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai', '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/*'];
        foreach (readJson(CATEGORIES_DATA_FILE) as $category) {
            if (!empty($category['slug'])) {
                $validPages[] = '/mesterségek/' . $category['slug'];
                $validPages[] = '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/' . $category['slug'];
            }
        }
        if ($name === '') $errors[] = 'A banner neve kötelező.';
        if (mb_strlen(trim((string)($_POST['metaTitle'] ?? ''))) > 150
            || mb_strlen(trim((string)($_POST['metaDescription'] ?? ''))) > 300
            || mb_strlen(trim((string)($_POST['metaKeywords'] ?? ''))) > 250) {
            $errors[] = 'A banner SEO-címe legfeljebb 150, leírása 300, kulcsszavai 250 karakter hosszúak lehetnek.';
        }
        if (!in_array($page, $validPages, true)) $errors[] = 'Válasszon érvényes oldalt vagy kategóriát.';
        if (!in_array($slot, ['top', 'middle', 'bottom', 'floating', 'inline', 'house', 'studio'], true)) $errors[] = 'Válasszon érvényes pozíciót.';
        if ($slot === 'studio') {
            if ($studioPosition === false || $studioPosition < 1 || $studioPosition > 3) $errors[] = 'Válassza ki az 1., 2. vagy 3. számozott bannerhelyet.';
            $studioOccupants = 0;
            $studioCapacity = $page === '/' && (int)$studioPosition === 3 ? 3 : 1;
            foreach ($banners as $existingBanner) {
                $sameStudio = ($existingBanner['slot'] ?? '') === 'studio'
                    && ($existingBanner['page'] ?? '') === $page
                    && (int)($existingBanner['studioPosition'] ?? 0) === (int)$studioPosition;
                $legacyPaid = $studioCapacity === 3 && ($existingBanner['slot'] ?? '') === 'bottom'
                    && in_array($existingBanner['page'] ?? '', ['/', '*', '/*'], true);
                if ((string)($existingBanner['id'] ?? '') !== (string)($id ?? '')
                    && ($sameStudio || $legacyPaid)) {
                    $studioOccupants++;
                }
            }
            if ($studioOccupants >= $studioCapacity) $errors[] = $studioCapacity === 3
                ? 'A Fizetett hirdetések szekció három céges helye már foglalt. Szerkessze az egyik meglévő hirdetést.'
                : 'Ezen az oldalon ez a számozott bannerhely már foglalt. Szerkessze a meglévő bannert vagy válasszon másik helyet.';
            if (!in_array($studioDesign, ['editorial', 'cinematic', 'print', 'workshop', 'minimal'], true)) $errors[] = 'Válasszon egyet az öt megjelenés közül.';
            if (!in_array($studioAlign, ['left', 'center', 'right'], true)) $errors[] = 'Válasszon szövegigazítást.';
            if (!in_array($studioExtraAlign, ['left', 'center', 'right'], true)) $errors[] = 'Válassza ki a második szöveg helyét.';
            if ($studioWidth === false || $studioWidth < 280 || $studioWidth > 1600
                || $studioHeight === false || $studioHeight < 80 || $studioHeight > 800) {
                $errors[] = 'A banner mérete 280–1600 px széles és 80–800 px magas lehet.';
            }
            if (homeHeroTextLength($studioExtra) > 400 || homeHeroTextLength($studioCta) > 90
                || homeHeroTextLength((string)($_POST['title'] ?? '')) > 180
                || homeHeroTextLength((string)($_POST['body'] ?? '')) > 2500) $errors[] = 'A bannerszöveg túl hosszú.';
            if ($studioYoutube !== '' && articleYouTubeId($studioYoutube) === null) $errors[] = 'Csak érvényes HTTPS YouTube- vagy youtu.be-linket adjon meg.';
        }
        if ($slot === 'house' && $page !== '/') $errors[] = 'A saját hirdetések kizárólag a főoldalon jelenhetnek meg: válassza a Főoldalt.';
        if ($slot === 'house' && !in_array($mediaType, ['image', 'video'], true)) $errors[] = 'Válasszon képet vagy videót.';
        if ($slot === 'house' && (trim((string)($_POST['title'] ?? '')) === '' || trim((string)($_POST['body'] ?? '')) === '')) $errors[] = 'A saját hirdetés címe és szövege kötelező.';
        if (!in_array($placement, ['leaderboard', 'billboard', 'sidebar', 'mobile', 'interstitial'], true)) $errors[] = 'Válasszon érvényes bannerméretet.';
        if (!in_array($linkMode, ['none', 'external', 'internal', 'profile', 'email'], true)) $errors[] = 'Válasszon érvényes hivatkozástípust.';
        if (!in_array($advertiserId, array_map(fn($master) => (string)($master['id'] ?? ''), readJson(MASTERS_FILE)), true) && $advertiserId !== '') {
            $errors[] = 'A kiválasztott hirdető nem található a mesterek között.';
        }
        $finalLink = null;
        if ($linkMode === 'external') {
            if (!filter_var($linkInput, FILTER_VALIDATE_URL) || !in_array(strtolower((string)parse_url($linkInput, PHP_URL_SCHEME)), ['http', 'https'], true)) $errors[] = 'A külső hivatkozás csak érvényes http:// vagy https:// URL lehet.';
            else $finalLink = $linkInput;
        } elseif ($linkMode === 'internal') {
            if ($linkInput === '' || $linkInput[0] !== '/' || str_starts_with($linkInput, '//') || str_contains($linkInput, '\\') || preg_match('/[\x00-\x1F\x7F]/', $linkInput)) $errors[] = 'A belső hivatkozás egy webhelyen belüli /útvonal legyen (külső URL nélkül).';
            else $finalLink = $linkInput;
        } elseif ($linkMode === 'profile') {
            if ($advertiserId === '') $errors[] = 'Mesterprofil-hivatkozáshoz válasszon mestert.';
            else $finalLink = '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester/' . rawurlencode($advertiserId);
        } elseif ($linkMode === 'email') {
            if (!filter_var($linkInput, FILTER_VALIDATE_EMAIL)) $errors[] = 'Adjon meg érvényes kapcsolattartói e-mail címet a hivatkozáshoz.';
            else $finalLink = 'mailto:' . $linkInput;
        }
        $contactEmail = trim((string)($_POST['contactEmail'] ?? ''));
        if ($contactEmail !== '' && !filter_var($contactEmail, FILTER_VALIDATE_EMAIL)) $errors[] = 'A kapcsolattartói e-mail cím formátuma hibás.';
        $startValue = null;
        if ($startInput !== '') {
            $startDate = DateTimeImmutable::createFromFormat('!Y-m-d\TH:i', $startInput, new DateTimeZone('Europe/Vienna'));
            if (!$startDate || $startDate->format('Y-m-d\TH:i') !== $startInput) $errors[] = 'A kezdési idő formátuma hibás.';
            else $startValue = $startDate->format('Y-m-d\TH:i:sP');
        }
        $expiryValue = null;
        if ($expiryInput !== '') {
            $expiryDate = DateTimeImmutable::createFromFormat('!Y-m-d\TH:i', $expiryInput, new DateTimeZone('Europe/Vienna'));
            if (!$expiryDate || $expiryDate->format('Y-m-d\TH:i') !== $expiryInput) $errors[] = 'A lejárati idő formátuma hibás.';
            else $expiryValue = $expiryDate->format('Y-m-d\TH:i:sP');
        }
        if ($slot === 'house' && (!$startValue || !$expiryValue)) $errors[] = 'A saját hirdetéshez kezdési és lejárati idő is szükséges.';
        if ($startValue && $expiryValue && new DateTimeImmutable($startValue) >= new DateTimeImmutable($expiryValue)) $errors[] = 'A lejáratnak a kezdési idő után kell lennie.';
        $videoUpload = $_FILES['bannerVideo'] ?? null;
        $uploadedVideoUrl = null;
        if ($videoUpload && ($videoUpload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            if ($slot !== 'house' || $mediaType !== 'video') $errors[] = 'Videó csak saját videós hirdetéshez tölthető fel.';
            elseif (($videoUpload['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) $errors[] = 'A videófeltöltés hibával leállt (kód: ' . (int)$videoUpload['error'] . '). Ellenőrizze a szerver feltöltési méretkorlátját.';
            elseif (($videoUpload['size'] ?? 0) < 1 || $videoUpload['size'] > 25 * 1024 * 1024) $errors[] = 'A videó legfeljebb 25 MB lehet.';
            elseif (!is_uploaded_file($videoUpload['tmp_name'] ?? '')) $errors[] = 'A videó nem érvényes feltöltés.';
            else {
                $videoMime = (new finfo(FILEINFO_MIME_TYPE))->file($videoUpload['tmp_name']);
                $videoExtensions = ['video/mp4' => 'mp4', 'video/webm' => 'webm'];
                if (!isset($videoExtensions[$videoMime])) $errors[] = 'Csak MP4 vagy WebM videó tölthető fel.';
                else $uploadedVideoUrl = '/images/banners/' . bin2hex(random_bytes(16)) . '.' . $videoExtensions[$videoMime];
            }
        }
        if ($slot === 'house' && $mediaType === 'video' && $videoUrl !== '') {
            $videoScheme = strtolower((string)parse_url($videoUrl, PHP_URL_SCHEME));
            $localVideo = str_starts_with($videoUrl, '/') && !str_starts_with($videoUrl, '//') && !str_contains($videoUrl, '\\') && !preg_match('/[\x00-\x1F\x7F]/', $videoUrl);
            $remoteVideo = filter_var($videoUrl, FILTER_VALIDATE_URL) && $videoScheme === 'https' && parse_url($videoUrl, PHP_URL_HOST) && !parse_url($videoUrl, PHP_URL_USER) && !parse_url($videoUrl, PHP_URL_PASS);
            if (!$localVideo && !$remoteVideo) $errors[] = 'A videó URL-je belső /útvonal vagy biztonságos https:// cím legyen.';
        }
        $upload = $_FILES['bannerImage'] ?? null;
        $uploadedImageUrl = null;
        if ($upload && ($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            if (($upload['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) $errors[] = 'A képfeltöltés hibával leállt (kód: ' . (int)$upload['error'] . ').';
            elseif (($upload['size'] ?? 0) > 5 * 1024 * 1024) $errors[] = 'A bannerkép legfeljebb 5 MB lehet.';
            elseif (!is_uploaded_file($upload['tmp_name'] ?? '')) $errors[] = 'A feltöltött fájl nem érvényes feltöltés.';
            else {
                $imageInfo = @getimagesize($upload['tmp_name']);
                $finfo = new finfo(FILEINFO_MIME_TYPE);
                $mime = $finfo->file($upload['tmp_name']);
                $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/gif' => 'gif', 'image/webp' => 'webp'];
                if (!$imageInfo || !isset($extensions[$mime]) || ($imageInfo['mime'] ?? '') !== $mime) $errors[] = 'Csak valódi JPEG, PNG, GIF vagy WebP kép tölthető fel; SVG nem engedélyezett.';
                else $uploadedImageUrl = '/images/banners/' . bin2hex(random_bytes(16)) . '.' . $extensions[$mime];
            }
        }
        if (!$uploadedImageUrl && $imageUrl !== '') {
            $scheme = strtolower((string)parse_url($imageUrl, PHP_URL_SCHEME));
            $isLocalImagePath = str_starts_with($imageUrl, '/') && !str_starts_with($imageUrl, '//') && !str_contains($imageUrl, '\\') && !preg_match('/[\x00-\x1F\x7F]/', $imageUrl);
            $isRemoteImageUrl = filter_var($imageUrl, FILTER_VALIDATE_URL) && in_array($scheme, ['http', 'https'], true) && parse_url($imageUrl, PHP_URL_HOST) && !parse_url($imageUrl, PHP_URL_USER) && !parse_url($imageUrl, PHP_URL_PASS);
            if (!$isLocalImagePath && !$isRemoteImageUrl) $errors[] = 'A kép URL-je webhelyen belüli /útvonal vagy érvényes http:// vagy https:// URL legyen.';
        }
        if ($slot === 'studio' && !$uploadedImageUrl && $imageUrl === '' && empty($ex['imageUrl'])
            && $studioYoutube === '' && trim((string)($_POST['title'] ?? '')) === ''
            && trim((string)($_POST['body'] ?? '')) === '') $errors[] = 'A bannerhez kép, YouTube-videó vagy szöveg szükséges.';
        if ($slot !== 'studio' && ($slot !== 'house' || $mediaType === 'image') && !$uploadedImageUrl && $imageUrl === '' && empty($ex['imageUrl'])) $errors[] = 'Töltsön fel képet vagy adjon meg kép URL-t.';
        if ($slot === 'house' && $mediaType === 'video' && !$uploadedVideoUrl && $videoUrl === '' && empty($ex['videoUrl'])) $errors[] = 'Töltsön fel MP4/WebM videót vagy adja meg a videó URL-jét.';
        if ($errors) {
            $bannerError(implode(' ', $errors));
        } else {
            $imagePath = null;
            $videoPath = null;
            if ($uploadedImageUrl) {
                $imageDir = __DIR__ . '/../images/banners';
                if (!is_dir($imageDir) && !@mkdir($imageDir, 0755, true) && !is_dir($imageDir)) {
                    $bannerError('A bannerképek mappája nem hozható létre.');
                } else {
                    $imagePath = __DIR__ . '/..' . $uploadedImageUrl;
                    if (!@move_uploaded_file($upload['tmp_name'], $imagePath)) $bannerError('A bannerkép mentése sikertelen.');
                }
            }
            if ($uploadedVideoUrl && (!$msg || $msgType !== 'danger')) {
                $videoDir = __DIR__ . '/../images/banners';
                if (!is_dir($videoDir) && !@mkdir($videoDir, 0755, true) && !is_dir($videoDir)) {
                    $bannerError('A videók mappája nem hozható létre.');
                } else {
                    $videoPath = __DIR__ . '/..' . $uploadedVideoUrl;
                    if (!@move_uploaded_file($videoUpload['tmp_name'], $videoPath)) $bannerError('A videó mentése sikertelen.');
                }
            }
            if (!$msg || $msgType !== 'danger') {
                $saveFound = $id === null;
                $ok = $saveBannerRecords(static function (array $records) use ($id, $ex, $name, $page, $slot, $placement, $imageUrl, $videoUrl, $uploadedImageUrl, $uploadedVideoUrl, $mediaType, $finalLink, $linkMode, $contactEmail, $startValue, $expiryValue, $advertiserId, $studioPosition, $studioDesign, $studioAlign, $studioExtraAlign, $studioWidth, $studioHeight, $studioExtra, $studioCta, $studioYoutube, &$saveFound): array {
                    $item = array_merge($ex, [
                        'id' => $ex['id'] ?? ($id ?? nextId($records)),
                        'name' => $name,
                        'page' => $page,
                        'slot' => $slot,
                        'placement' => $placement,
                        'imageUrl' => $uploadedImageUrl ?? ($imageUrl !== '' ? $imageUrl : ($ex['imageUrl'] ?? '')),
                        'videoUrl' => $uploadedVideoUrl ?? ($videoUrl !== '' ? $videoUrl : ($ex['videoUrl'] ?? '')),
                        'mediaType' => $slot === 'house' ? $mediaType : 'image',
                        'studioPosition' => $slot === 'studio' ? $studioPosition : null,
                        'studioDesign' => $slot === 'studio' ? $studioDesign : null,
                        'studioAlign' => $slot === 'studio' ? $studioAlign : null,
                        'studioExtraAlign' => $slot === 'studio' ? $studioExtraAlign : null,
                        'studioWidth' => $slot === 'studio' ? $studioWidth : null,
                        'studioHeight' => $slot === 'studio' ? $studioHeight : null,
                        'studioExtra' => $slot === 'studio' ? $studioExtra : null,
                        'studioCta' => $slot === 'studio' ? $studioCta : null,
                        'studioYoutube' => $slot === 'studio' && $studioYoutube !== ''
                            ? 'https://www.youtube.com/watch?v=' . articleYouTubeId($studioYoutube) : null,
                        'title' => trim((string)($_POST['title'] ?? '')),
                        'body' => trim((string)($_POST['body'] ?? '')),
                        'altText' => trim((string)($_POST['altText'] ?? '')),
                        'metaTitle' => trim((string)($_POST['metaTitle'] ?? '')),
                        'metaDescription' => trim((string)($_POST['metaDescription'] ?? '')),
                        'metaKeywords' => trim((string)($_POST['metaKeywords'] ?? '')),
                        'contactEmail' => $contactEmail,
                        'linkMode' => $linkMode,
                        'linkUrl' => $finalLink,
                        'advertiserId' => $advertiserId !== '' ? $advertiserId : null,
                        'active' => isset($_POST['active']),
                        'startsAt' => $startValue,
                        'expiresAt' => $expiryValue,
                        'createdAt' => $ex['createdAt'] ?? date('c'),
                    ]);
                    if ($id !== null) {
                        foreach ($records as &$record) {
                            if ((string)($record['id'] ?? '') === (string)$id) { $record = $item; $saveFound = true; break; }
                        }
                        unset($record);
                    } else $records[] = $item;
                    return $records;
                });
                if ($ok && $saveFound) {
                    $msg = $id ? 'Banner módosítva.' : 'Új banner hozzáadva.';
                    $msgType = 'success';
                    $id = null; $action = '';
                } else {
                    if ($imagePath && file_exists($imagePath)) @unlink($imagePath);
                    if ($videoPath && file_exists($videoPath)) @unlink($videoPath);
                    $bannerError('A banner mentése sikertelen; a korábbi privát adatfájl változatlan maradt.');
                }
            }
        }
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
                $item['token']   = modToken($pw, $uname);
            }
            if ($id) { foreach ($mods as &$m) { if ($m['id'] === $id) { $m = $item; break; } } }
            else { $mods[] = $item; }
            writeJson(MODS_FILE, $mods);
            $msg = $id ? 'Moderátor módosítva.' : 'Új moderátor hozzáadva.';
            $id = null; $action = '';
        }
    }
}

// ── OLDALTARTALOM (slider, kapcsolati adatok) ─────────────────────────────────
if ($tab === 'content' && isAdmin()) {
    $siteConfig = readJson(SITECONFIG_FILE);
    $contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
    $postLimit = trim((string)ini_get('post_max_size'));
    $postLimitBytes = (int)$postLimit;
    if (preg_match('/^(\d+)\s*([KMG])$/i', $postLimit, $postLimitMatch)) {
        $postLimitBytes = (int)$postLimitMatch[1] * match (strtoupper($postLimitMatch[2])) {
            'G' => 1024 * 1024 * 1024,
            'M' => 1024 * 1024,
            default => 1024,
        };
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && $contentLength > 0 && $postLimitBytes > 0 && $contentLength > $postLimitBytes) {
        $homeHeroSaveError = 'A feltöltés meghaladja a tárhely teljes kérésméret-korlátját. Válasszon egyszerre kevesebb fájlt, vagy töltsön fel kisebb videót.';
    }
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
            $siteConfig['slogan']          = mb_substr(trim((string)($_POST['slogan'] ?? '')), 0, 120);
            $siteConfig['insurance_title'] = mb_substr(trim((string)($_POST['insurance_title'] ?? '')), 0, 160);
            $siteConfig['insurance_description'] = mb_substr(trim((string)($_POST['insurance_description'] ?? '')), 0, 600);
            $savedPrivate = writeJson(SITECONFIG_FILE, $siteConfig);
            // Azonnali hatás: frissítjük a publikus site-settings.json-t is
            $curSettings = readJson(SETTINGS_FILE);
            $publicConfig = array_merge($siteConfig, [
                'facebook' => $curSettings['facebook'] ?? '',
                'instagram'=> $curSettings['instagram']?? '',
                'tiktok'   => $curSettings['tiktok']   ?? '',
                'youtube'  => $curSettings['youtube']  ?? '',
            ]);
            unset($publicConfig['homeHero']);
            $savedPublic = writeJson(DATA_DIR . 'site-settings.json', $publicConfig);
            $msg = $savedPrivate && $savedPublic
                ? 'Oldaltartalom mentve és azonnal érvényes a weboldalon!'
                : 'A mentés nem sikerült teljesen. Ellenőrizze a tárhely írási jogosultságait!';
        }
        if (isset($_POST['save_home_hero'])) {
            $newlyUploaded = [];
            try {
                $cookie = is_string($_COOKIE[AUTH_COOKIE] ?? null) ? $_COOKIE[AUTH_COOKIE] : '';
                $csrf = is_string($_POST['csrf_token'] ?? null) ? $_POST['csrf_token'] : '';
                $expectedCsrf = hash_hmac('sha256', 'szakmester-home-hero', $cookie);
                if ($cookie === '' || $csrf === '' || !hash_equals($expectedCsrf, $csrf)) {
                    throw new RuntimeException('A munkamenet ellenőrzése lejárt. Frissítse az oldalt, majd próbálja meg újra.');
                }

                $defaultsData = readJson(DATA_DIR . 'home-hero-defaults.json');
                $defaultEntries = $defaultsData['entries'] ?? [];
                $postedEntries = $_POST['hero'] ?? null;
                if (!is_array($defaultEntries) || count($defaultEntries) !== 5 || !is_array($postedEntries) || count($postedEntries) !== 5) {
                    throw new RuntimeException('Az öt főoldali menü hiánytalan mentése nem sikerült. Frissítse az oldalt.');
                }

                $existingEntries = $siteConfig['homeHero']['entries'] ?? [];
                $existingById = [];
                if (is_array($existingEntries)) {
                    foreach ($existingEntries as $existingEntry) {
                        if (is_array($existingEntry) && is_string($existingEntry['id'] ?? null)) {
                            $existingById[$existingEntry['id']] = $existingEntry;
                        }
                    }
                }

                $newEntries = [];
                $uploadsToMove = [];
                $textLimits = [
                    'label' => ['Menünév', 45, true],
                    'eyebrow' => ['Kis címsor', 80, false],
                    'heading' => ['Főcím', 110, true],
                    'description' => ['Leírás', 600, false],
                    'cta' => ['Gomb felirata', 55, true],
                ];
                foreach ($defaultEntries as $defaultEntry) {
                    if (!is_array($defaultEntry) || !is_string($defaultEntry['id'] ?? null)) {
                        throw new RuntimeException('A főoldali menük alapbeállítása hibás.');
                    }
                    $id = $defaultEntry['id'];
                    $input = $postedEntries[$id] ?? null;
                    if (!is_array($input)) throw new RuntimeException('Mind az öt főoldali menüt mentse el.');
                    $existing = $existingById[$id] ?? $defaultEntry;
                    $entry = ['id' => $id];
                    foreach (['tileZoom' => 'Menükép nagyítása', 'mediaZoom' => 'Tartalom nagyítása'] as $zoomField => $zoomLabel) {
                        $zoomValue = $input[$zoomField] ?? null;
                        if (!is_string($zoomValue) || !preg_match('/\A(?:50|[5-9][0-9]|1[0-9]{2}|200)\z/', $zoomValue)) {
                            throw new RuntimeException($zoomLabel . ': 50 és 200 közötti egész százalékértéket adjon meg.');
                        }
                        $entry[$zoomField] = (int)$zoomValue;
                    }
                    foreach ($textLimits as $field => [$fieldName, $maxLength, $required]) {
                        $value = $input[$field] ?? null;
                        if (!is_string($value) || preg_match('//u', $value) !== 1 || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', $value)) {
                            throw new RuntimeException($fieldName . ': érvénytelen szöveg.');
                        }
                        $value = trim($value);
                        $length = homeHeroTextLength($value);
                        if ($length < 0 || $length > $maxLength || ($required && $length === 0)) {
                            throw new RuntimeException($fieldName . ': ' . ($required ? 'kötelező mező' : 'túl hosszú szöveg') . ' (legfeljebb ' . $maxLength . ' karakter).');
                        }
                        $entry[$field] = $value;
                    }

                    $compactInput = $input['compactLabel'] ?? null;
                    if (!is_array($compactInput)) throw new RuntimeException('A rövid menüfelirat mind az öt menünél kötelező.');
                    $compactLabel = [];
                    foreach ($compactInput as $line) {
                        if (!is_string($line) || preg_match('//u', $line) !== 1) throw new RuntimeException('A rövid menüfelirat formátuma nem érvényes.');
                        $line = trim($line);
                        if ($line !== '') $compactLabel[] = $line;
                    }
                    if (count($compactLabel) < 1 || count($compactLabel) > 2) {
                        throw new RuntimeException('A rövid menüfelirat egy vagy két nem üres sorból állhat.');
                    }
                    foreach ($compactLabel as $line) {
                        if (homeHeroTextLength($line) > 24) throw new RuntimeException('A rövid menüfelirat soronként legfeljebb 24 karakter lehet.');
                    }
                    $entry['compactLabel'] = $compactLabel;

                    $tileImage = $existing['tileImage'] ?? $defaultEntry['tileImage'];
                    $mediaUrl = $existing['mediaUrl'] ?? $defaultEntry['mediaUrl'];
                    $mediaType = $existing['mediaType'] ?? $defaultEntry['mediaType'];
                    if (!homeHeroSafeMediaPath($tileImage, 'image')) $tileImage = $defaultEntry['tileImage'];
                    if (!in_array($mediaType, ['image', 'video'], true)
                        || !homeHeroSafeMediaPath($mediaUrl, $mediaType === 'video' ? 'video' : 'image')) {
                        $mediaType = $defaultEntry['mediaType'];
                        $mediaUrl = $defaultEntry['mediaUrl'];
                    }

                    $tileUpload = homeHeroValidateUpload(homeHeroUploadedFile('hero_tile', $id), 'image');
                    if ($tileUpload !== null) $uploadsToMove[] = ['id' => $id, 'target' => 'tileImage', 'upload' => $tileUpload];
                    $mediaUpload = homeHeroValidateUpload(homeHeroUploadedFile('hero_media', $id), 'media');
                    if ($mediaUpload !== null) $uploadsToMove[] = ['id' => $id, 'target' => 'media', 'upload' => $mediaUpload];

                    $entry['tileImage'] = $tileImage;
                    $entry['mediaType'] = $mediaType;
                    $entry['mediaUrl'] = $mediaUrl;
                    $newEntries[$id] = $entry;
                }
                if (count($newEntries) !== 5) throw new RuntimeException('Pontosan öt főoldali menü mentése szükséges.');

                if (!empty($uploadsToMove)) {
                    $uploadDirectory = __DIR__ . '/../images/hero-admin';
                    if (is_link($uploadDirectory) || (!is_dir($uploadDirectory) && !@mkdir($uploadDirectory, 0755, true) && !is_dir($uploadDirectory))) {
                        throw new RuntimeException('A médiafeltöltések mappája nem hozható létre.');
                    }
                    // Loopia tiltja a legtöbb .htaccess direktívát. Csak a
                    // hitelesített kép/videó-típusokat engedjük itt menteni,
                    // és egyszerű indexszel akadályozzuk meg a mappa listázását.
                    $indexFile = $uploadDirectory . '/index.html';
                    if (!is_file($indexFile) && @file_put_contents($indexFile, '<!doctype html><title></title>', LOCK_EX) === false) {
                        throw new RuntimeException('A feltöltési mappa nem készíthető elő.');
                    }
                    foreach ($uploadsToMove as $uploadInfo) {
                        $filename = bin2hex(random_bytes(18)) . '.' . $uploadInfo['upload']['extension'];
                        $destination = $uploadDirectory . '/' . $filename;
                        if (!move_uploaded_file($uploadInfo['upload']['tmpName'], $destination)) {
                            throw new RuntimeException('Egy médiafájl mentése nem sikerült. A többi mezőt nem mentettük.');
                        }
                        $newlyUploaded[] = $destination;
                        if ($uploadInfo['target'] === 'tileImage') {
                            $newEntries[$uploadInfo['id']]['tileImage'] = 'images/hero-admin/' . $filename;
                        } else {
                            $newEntries[$uploadInfo['id']]['mediaUrl'] = 'images/hero-admin/' . $filename;
                            $newEntries[$uploadInfo['id']]['mediaType'] = $uploadInfo['upload']['kind'];
                        }
                    }
                }

                $nextSiteConfig = $siteConfig;
                $nextSiteConfig['homeHero'] = ['entries' => array_values($newEntries)];
                if (!writeJson(SITECONFIG_FILE, $nextSiteConfig)) {
                    throw new RuntimeException('A beállítások mentése nem sikerült. Ellenőrizze a tárhely írási jogosultságát.');
                }
                $siteConfig = $nextSiteConfig;
                $msg = 'A főoldali menük tartalma biztonságosan elmentve az admin által kezelt tárhelyre.';
                $msgType = 'success';
            } catch (Throwable $exception) {
                foreach ($newlyUploaded as $uploadedPath) {
                    if (is_file($uploadedPath)) @unlink($uploadedPath);
                }
                $homeHeroSaveError = $exception->getMessage();
            }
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
                    'ctaLink'        => trim($ctaLinks[$i] ?? '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester'),
                    'ctaSecondary'   => trim($cta2s[$i] ?? ''),
                    'ctaSecondaryLink' => trim($cta2Links[$i] ?? '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok'),
                ];
            }
            if (!empty($slides)) {
                $siteConfig['sliders'] = $slides;
                writeJson(SITECONFIG_FILE, $siteConfig);
                $curSettings2 = readJson(SETTINGS_FILE);
                $publicConfig = array_merge($siteConfig, [
                    'facebook' => $curSettings2['facebook'] ?? '',
                    'instagram'=> $curSettings2['instagram']?? '',
                    'tiktok'   => $curSettings2['tiktok']   ?? '',
                    'youtube'  => $curSettings2['youtube']  ?? '',
                ]);
                unset($publicConfig['homeHero']);
                writeJson(DATA_DIR . 'site-settings.json', $publicConfig);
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
        $specialties = null;
        if ($found) {
            require_once __DIR__ . '/../php/master-specialties.php';
            try {
                $specialties = validatedMasterSpecialties($found);
            } catch (DomainException | RuntimeException $e) {
                $msgType = 'error';
                $msg = 'A mester szakmáit ellenőrizni kell jóváhagyás előtt: ' . $e->getMessage();
                $found = null;
            }
        }
        if ($found) {
            writeJson(PENDING_MESTER_FILE, $pendings);
            $newMaster = [
                'id'          => 0, // ideiglenes, merge-nél felülíródik
                'name'        => trim(($found['firstName'] ?? '') . ' ' . ($found['lastName'] ?? '')),
                'category'    => $specialties['categorySlug'],
                'categorySlugs' => $specialties['categorySlugs'],
                'subcategories' => $specialties['subcategories'],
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
                'highlightColor' => null,
                'approvedAt'  => nowStr(),
                'createdAt'   => nowStr(),
                'source'      => 'php-admin',
            ];
            // 1. Mentés az approved-masters.json-ba (deploy-biztos, nem íródik felül)
            $approvedFile = ADM_DIR . 'approved-masters.json';
            $approved = readJson($approvedFile);
            $approved[] = $newMaster;
            writeJson($approvedFile, $approved);
            // 2. Hozzáadjuk a masters.json-hoz is (azonnali megjelenítés)
            $masters = readJson(MASTERS_FILE);
            $newMaster['id'] = nextId($masters);
            $masters[] = $newMaster;
            writeJson(MASTERS_FILE, $masters);
            // Aktivációs email küldése az ügyfélnek
            $mesterName = trim(($found['firstName'] ?? '') . ' ' . ($found['lastName'] ?? ''));
            sendActivationEmail($found['email'] ?? '', $mesterName ?: 'Kedves Mester', 'mester');
            $msg = 'Mester jóváhagyva! Email értesítő elküldve az ügyfélnek. Megjelenik az oldalon.';
        }
        $action = '';
    }
    if ($action === 'save-munkas-edit' && $_SERVER['REQUEST_METHOD'] === 'POST' && isAdmin()) {
        $pendings = readJson(PENDING_MUNKAS_FILE);
        $workerProfessionSaveError = null;
        foreach ($pendings as &$p) {
            if ((int)($p['id'] ?? 0) === $id) {
                try { workerProfessionAdminApply($p, $_POST); }
                catch (DomainException | RuntimeException $e) { $workerProfessionSaveError = $e->getMessage(); break; }
                $p['name']        = trim($_POST['name']        ?? $p['name']        ?? '');
                $p['phone']       = trim($_POST['phone']       ?? $p['phone']       ?? '');
                $p['email']       = trim($_POST['email']       ?? $p['email']       ?? '');
                $p['city']        = trim($_POST['city']        ?? $p['city']        ?? '');
                $p['county']      = trim($_POST['county']      ?? $p['county']      ?? '');
                $p['specialty']   = trim($_POST['specialty']   ?? $p['specialty']   ?? '');
                $p['workHistory'] = trim($_POST['workHistory'] ?? $p['workHistory'] ?? '');
                $p['experienceDescription'] = trim($_POST['experienceDescription'] ?? $p['experienceDescription'] ?? '');
                $p['bio']         = trim($_POST['bio']         ?? '') ?: null;
                $p['whatsapp']    = trim($_POST['whatsapp']    ?? '') ?: null;
                break;
            }
        }
        unset($p);
        if ($workerProfessionSaveError === null) writeJson(PENDING_MUNKAS_FILE, $pendings);
        $msgType = $workerProfessionSaveError === null ? 'success' : 'error';
        $msg = $workerProfessionSaveError ?? 'Munkakereső adatai módosítva.'; $action = '';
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
    if ($action === 'save-mester-edit' && $_SERVER['REQUEST_METHOD'] === 'POST' && isAdmin() && activeCategorySlug(trim($_POST['categorySlug'] ?? '')) === null) {
        $msgType = 'error'; $msg = 'Válasszon aktív kategóriát a kategórialistából.'; $action = 'edit-mester';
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
                $newPrimary = activeCategorySlug(trim($_POST['categorySlug'] ?? ''));
                $oldPrimary = $p['categorySlug'] ?? '';
                $otherParents = array_values(array_filter($p['categorySlugs'] ?? [], fn($slug) => $slug !== $oldPrimary && $slug !== $newPrimary));
                $p['categorySlug'] = $newPrimary;
                $p['categorySlugs'] = array_merge([$newPrimary], $otherParents);
                $p['subcategories'] = array_values(array_filter($p['subcategories'] ?? [], fn($child) =>
                    is_array($child) && in_array($child['parentSlug'] ?? null, $p['categorySlugs'], true)));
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
    if ($action === 'approve-munkas' && $id
        && workerApprovalRequestAllowed(
            (string)($_SERVER['REQUEST_METHOD'] ?? ''),
            (int)$id,
            is_string($_POST['csrf_token'] ?? null) ? $_POST['csrf_token'] : '',
            is_string($_COOKIE[AUTH_COOKIE] ?? null) ? $_COOKIE[AUTH_COOKIE] : '',
            canDo('masters')
        )) {
        $pendings = readJson(PENDING_MUNKAS_FILE);
        $found = null;
        $pendingIndex = null;
        $matchingStatus = null;
        foreach ($pendings as $index => $pendingWorker) {
            if ((int)($pendingWorker['id'] ?? 0) === $id) {
                $matchingStatus = $pendingWorker['status'] ?? '';
                if (!workerApprovalRecordIsPending($pendingWorker)) break;
                $found = $pendingWorker;
                $pendingIndex = $index;
                break;
            }
        }
        if ($matchingStatus !== null && $matchingStatus !== 'pending') {
            $msgType = 'error';
            $msg = 'Ez a munkakeresői jelentkezés már feldolgozásra került; a jóváhagyás ismétlése nem engedélyezett.';
        }
        $publicProfileReady = $found !== null
            && ($found['publicSearchConsent'] ?? null) === true
            && is_string($found['displayName'] ?? null) && trim($found['displayName']) !== ''
            && is_array($found['categorySlugs'] ?? null) && !empty($found['categorySlugs'])
            && is_array($found['workTypes'] ?? null) && !empty($found['workTypes'])
            && is_array($found['workCountries'] ?? null) && !empty($found['workCountries'])
            && in_array($found['workerStatus'] ?? null, ['other', 'student', 'retired'], true);
        if (!$publicProfileReady && $matchingStatus === null) {
            $msgType = 'error';
            $msg = 'A munkakereső profilja nem hagyható jóvá: hiányzik a nyilvános megjelenéshez szükséges adat vagy a hozzájárulás.';
            $found = null;
        }
        if ($found) {
            require_once __DIR__ . '/../php/master-specialties.php';
            try {
                $checked = validatedWorkerSpecialties([
                    'categorySlugs' => $found['categorySlugs'],
                    'subcategories' => $found['subcategories'] ?? [],
                ]);
                $found['categorySlugs'] = $checked['categorySlugs'];
                $found['subcategories'] = $checked['subcategories'];
                require_once __DIR__ . '/../php/advertiser-details-core.php';
                if(array_key_exists('advertiserDetails',$found))
                    $found['advertiserDetails']=advertiserDetailsValidate($found['advertiserDetails']);
            } catch (DomainException | RuntimeException | InvalidArgumentException $e) {
                $msgType = 'error';
                $msg = 'A munkakereső profilja nem hagyható jóvá: ' . $e->getMessage();
                $found = null;
            }
        }
        if ($found) {
            $found['status'] = 'approved';
            $found['approvedAt'] = nowStr();
            $found['publicProfileVersion'] = 2;
            $pendings[$pendingIndex] = $found;
            $approvedFile = ADM_DIR . 'approved-workers.json';
            $approvedContents = is_file($approvedFile) ? @file_get_contents($approvedFile) : '[]';
            $approved = is_string($approvedContents) ? json_decode($approvedContents, true) : null;
            if (!is_array($approved)
                || ($approved !== [] && array_keys($approved) !== range(0, count($approved) - 1))) {
                $msgType = 'error';
                $msg = 'A munkakeresői jóváhagyási tár nem olvasható; a profilt nem hagytuk jóvá.';
                $found = null;
            }
        }
        if ($found) {
            $publicCounty = in_array('HU', $found['workCountries'], true)
                ? (($found['workCounties'][0] ?? '') ?: '')
                : '';
            $newWorker = [
                'id'          => 0,
                'displayName' => $found['displayName'],
                'specialty'   => $found['specialty'] ?? '',
                'experienceCategorySlugs' => $found['experienceCategorySlugs'] ?? [],
                'categorySlugs' => $found['categorySlugs'] ?? [],
                'county'      => $publicCounty,
                'workType'    => $found['workType'] ?? 'full',
                'workTypes'   => $found['workTypes'],
                'workerStatus' => $found['workerStatus'],
                'workCountries' => $found['workCountries'],
                'workCounties' => $found['workCounties'] ?? [],
                'bio' => $found['bio'] ?? '',
                'experienceDescription' => $found['experienceDescription'] ?? '',
                'subcategories' => $found['subcategories'] ?? [],
                'publicSearchConsent' => true,
                'publicProfileVersion' => 2,
                'isApproved'  => true,
                'approvedAt'  => nowStr(),
                'createdAt'   => $found['createdAt'] ?? nowStr(),
                'source'      => 'php-admin',
                'sourcePendingId' => $id,
                'advertiserDetails' => $found['advertiserDetails'] ?? advertiserDetailsEmpty(),
                'birthDate' => $found['birthDate'] ?? ($found['advertiserDetails']['birthDate'] ?? ''),
                'age' => advertiserDetailsAge($found['birthDate'] ?? ($found['advertiserDetails']['birthDate'] ?? '')) ?? ($found['age'] ?? null),
                'workerAccountId' => $found['workerAccountId'] ?? null,
            ];
            // Private admin data remains authoritative; the public PHP endpoint
            // applies a strict projection. Never copy contact or home-location
            // data into the publicly downloadable workers JSON feed.
            $approvedIndex = null;
            foreach ($approved as $index => $approvedWorker) {
                if (is_array($approvedWorker)
                    && (int)($approvedWorker['sourcePendingId'] ?? 0) === $id) {
                    $approvedIndex = $index;
                    break;
                }
            }
            $alreadyPublished = $approvedIndex !== null;
            $newWorker['id'] = $alreadyPublished
                ? (int)($approved[$approvedIndex]['id'] ?? nextId($approved))
                : nextId($approved);
            if ($alreadyPublished) $approved[$approvedIndex] = $newWorker;
            else $approved[] = $newWorker;
            if (!writeJson($approvedFile, $approved)) {
                $msgType = 'error';
                $msg = 'A munkakeresői jóváhagyás nem menthető; a profilt nem tettük közzé.';
            } elseif (!writeJson(PENDING_MUNKAS_FILE, $pendings)) {
                $msgType = 'error';
                $msg = 'A profil jóváhagyása megtörtént, de az adminisztrációs várólista nem frissült. Ne hagyja jóvá újra; ellenőrizze a profilt.';
            } else {
                if (!$alreadyPublished) {
                    sendActivationEmail($found['email'] ?? '', $found['name'] ?? 'Kedves Munkakereső', 'munkas');
                }
                $msg = 'Munkakereső jóváhagyva! Az anonimizált profil megjelenik a keresőben.';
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
            $cats = readJson(CATEGORIES_DATA_FILE);
            $transliterated = function_exists('iconv') ? @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $catName) : false;
            $slug = $transliterated === false ? '' : trim(strtolower(preg_replace('/[^a-z0-9]+/i', '-', $transliterated)), '-');
            $exists = array_filter($cats, fn($cat) => mb_strtolower($cat['name'] ?? '') === mb_strtolower($catName) || ($slug !== '' && ($cat['slug'] ?? '') === $slug));
            if ($slug === '') {
                $msgType = 'error'; $msg = 'A kategória URL-azonosítója nem állítható elő. Adja hozzá a Kategóriák lapon.';
            } elseif (!$exists) {
                $cats[] = ['id' => nextId($cats), 'name' => $catName, 'slug' => $slug, 'icon' => '', 'group' => 'egyeb', 'sortOrder' => max(array_map(fn($cat) => ($cat['group'] ?? '') === 'egyeb' ? (int)($cat['sortOrder'] ?? 0) : 0, $cats) ?: [0]) + 1, 'isActive' => false];
                writeJson(CATEGORIES_DATA_FILE, $cats);
                $msg = "✅ \"$catName\" vázlatkategóriaként létrejött. A Kategóriák lapon adjon hozzá egyedi ikont, majd aktiválja.";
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
        readJson(SETTINGS_FILE); // Capture a per-request CAS baseline before the admin form writes.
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
        $invalidSocial = false;
        foreach (['facebook', 'instagram', 'tiktok', 'youtube'] as $network) {
            $url = $settings[$network];
            if ($url !== '' && (!filter_var($url, FILTER_VALIDATE_URL)
                || !in_array(strtolower((string)parse_url($url, PHP_URL_SCHEME)), ['https', 'http'], true))) {
                $invalidSocial = true;
                break;
            }
        }
        if ($invalidSocial) {
            $msg = 'A közösségi linkekhez teljes http:// vagy https:// címet adjon meg.';
            $msgType = 'danger';
        } else {
            $currentSiteConfig = readJson(SITECONFIG_FILE);
            if ($settings['contact_phone'] !== '') {
                $currentSiteConfig['phone'] = $settings['contact_phone'];
                $digits = preg_replace('/\D/', '', $settings['contact_phone']);
                $currentSiteConfig['phone_href'] = $digits ? 'tel:+' . $digits : '';
            }
            if ($settings['contact_email'] !== '') $currentSiteConfig['email'] = $settings['contact_email'];
            $slogan = trim($_POST['header_slogan'] ?? '');
            if ($slogan !== '') $currentSiteConfig['slogan'] = $slogan;
            $currentSiteConfig['header_registration_visible'] = isset($_POST['header_registration_visible']);
            $registrationLabel = trim($_POST['header_registration_label'] ?? '');
            $currentSiteConfig['header_registration_label'] = $registrationLabel !== '' ? $registrationLabel : 'Regisztráció';
            $currentSiteConfig['insurance_email'] = $settings['insurance_email'];
            foreach (['facebook', 'instagram', 'tiktok', 'youtube'] as $network) {
                $currentSiteConfig[$network] = $settings[$network];
            }
            $savedConfig = writeJson(SITECONFIG_FILE, $currentSiteConfig);
            $publicConfig = $currentSiteConfig;
            unset($publicConfig['homeHero']);
            $savedPublic = writeJson(DATA_DIR . 'site-settings.json', $publicConfig);
            $savedSettings = writeJson(SETTINGS_FILE, $settings);
            if ($savedConfig && $savedPublic && $savedSettings) {
                $msg = 'Fejléc és közösségi linkek mentve — frissítés után az éles oldalon is láthatók.';
            } else {
                $msg = 'A fejléc mentése nem sikerült minden adatfájlba. Ellenőrizze a szerver írási jogait.';
                $msgType = 'danger';
            }
        }
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// ADATOK BETÖLTÉSE RENDERINGHEZ
// ═══════════════════════════════════════════════════════════════════════════════
$masters      = readJson(MASTERS_FILE);
$workers      = readJson(WORKERS_FILE);
$jobs         = ($tab === 'jobs' && isset($jobs)) ? $jobs : readJson(JOBS_FILE);
$articles     = readJson(ARTICLES_FILE);
$newsItems    = readJson(NEWS_FILE);
$banners      = readJson(BANNERS_FILE);
$mods         = readJson(MODS_FILE);
$settings     = readJson(SETTINGS_FILE);
$authUser     = getAuthUser();
$catsData     = readJson(CATEGORIES_DATA_FILE);
$catPages     = readCategoryPages();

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
$pendingJobs  = array_filter($jobs, fn($j) => empty($j['approved']) && empty($j['rejected']));
$approvedJobs = array_filter($jobs, fn($j) => !empty($j['approved']));
$rejectedJobs = array_filter($jobs, fn($j) => !empty($j['rejected']));
$expiredJobs  = array_filter($jobs, fn($j) => !empty($j['approved']) && !empty($j['expiresAt']) && isExpired($j['expiresAt']));

$CATEGORIES = [];
$categoryRows = array_values(array_filter(readJson(CATEGORIES_DATA_FILE), fn($cat) =>
    !empty($cat['isActive']) && !empty($cat['slug']) && !empty($cat['name'])
    && in_array($cat['group'] ?? '', ['haz', 'auto', 'egyeb'], true)));
usort($categoryRows, fn($a, $b) =>
    (array_search($a['group'], ['haz', 'auto', 'egyeb'], true) <=> array_search($b['group'], ['haz', 'auto', 'egyeb'], true))
    ?: ((int)($a['sortOrder'] ?? 0) <=> (int)($b['sortOrder'] ?? 0))
    ?: ((int)($a['id'] ?? 0) <=> (int)($b['id'] ?? 0)));
foreach ($categoryRows as $cat) $CATEGORIES[$cat['slug']] = $cat['name'];
$COUNTIES = [
    'Budapest','Pest','Fejér','Komárom-Esztergom','Veszprém',
    'Győr-Moson-Sopron','Vas','Zala','Somogy','Tolna','Baranya',
    'Bács-Kiskun','Csongrád-Csanád','Békés','Jász-Nagykun-Szolnok',
    'Hajdú-Bihar','Szabolcs-Szatmár-Bereg','Borsod-Abaúj-Zemplén','Heves','Nógrád'
];
$ARTICLE_CATS = ['Villanyszerelés','Vízszerelés','Festés','Kőműves','Általános','Jogi tanácsok','Pénzügy','Őszi-téli','Tavaszi-nyári'];
$BANNER_PAGES = [
    '*'                 => '🌐 Minden oldal',
    '/'                 => '🏠 Főoldal',
    '/tippek-trukkok' => '📚 Tippek és trükkök',
    '/tippek-trukkok/*' => '📚 Tippek és trükkök cikkek',
    '/szakmesterek'     => '👷 Szakmesterek (régi URL)',
    '/szakmesterek/*'   => '👷 Mesterprofilok (régi URL)',
    '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester' => '👷 Szakmesterek',
    '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester/*' => '👷 Mesterprofilok',
    '/munkaborze'       => '📋 Munkabörze (régi URL)',
    '/munkaborze/*'     => '📋 Munkabörze részletek (régi URL)',
    '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok' => '📋 Munkabörze',
    '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok/*' => '📋 Munkabörze részletek',
    '/kontakt'          => '✉️ Kapcsolat',
    '/hirdetes-feladasa' => '📣 Hirdetés feladása',
    '/reklamanyagok' => '🖼️ Reklámanyagok',
    '/allasborze-allashirdetesek-allas-kereses' => '🔧 Munkát keresők',
    '/aszf' => '⚖️ Általános szerződési feltételek',
    '/adatvedelem' => '🔒 Adatvédelem',
    '/cookie-kezeles' => '🍪 Cookie kezelés',
    '/arjegyzek' => '💶 Árjegyzék',
    '/impresszum' => 'ℹ️ Impresszum',
    '/rolunk' => '👥 Rólunk',
    '/szabalyzat' => '📜 Szabályzat',
    '/regisztracio/mester' => '📝 Mester regisztráció',
    '/regisztracio/munkas' => '📝 Munkás regisztráció',
    '/regisztracio/megrendelo' => '📝 Megrendelő regisztráció',
    '/belepés' => '🔐 Belépés',
    '/szakmestereknak' => '👷 Szakmestereknek (archív)',
    '/mesterségek' => '🧰 Mesterségek (régi URL)',
    '/mesterségek/*'    => '🧰 Minden szakmakategória (régi URL)',
    '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai' => '🧰 Mesterségek',
    '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/*' => '🧰 Minden szakmakategória',
];
$bannerCategoryRows = array_values(array_filter(readJson(CATEGORIES_DATA_FILE), fn($category) => !empty($category['slug']) && !empty($category['name'])));
foreach ($bannerCategoryRows as $category) {
    $BANNER_PAGES['/mesterségek/' . $category['slug']] = '🧰 ' . $category['name'] . ' (régi URL)';
    $BANNER_PAGES['/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/' . $category['slug']] = '🧰 ' . $category['name'];
}
$BANNER_LEGACY_MAP = [
    'all' => ['page' => '*', 'slot' => 'top'], 'all_leaderboard' => ['page' => '*', 'slot' => 'top'],
    'all_floating' => ['page' => '*', 'slot' => 'floating'],
    'home_hero' => ['page' => '/', 'slot' => 'top'], 'home_billboard' => ['page' => '/', 'slot' => 'middle'],
    'home_sidebar' => ['page' => '/', 'slot' => 'bottom'], 'home_floating' => ['page' => '/', 'slot' => 'floating'],
    'masters_top' => ['page' => '/szakmesterek', 'slot' => 'top'], 'masters_left' => ['page' => '/szakmesterek', 'slot' => 'middle'],
    'masters_right' => ['page' => '/szakmesterek', 'slot' => 'middle'],
    'munkaborze_top' => ['page' => '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok', 'slot' => 'top'], 'munkaborze_side' => ['page' => '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok', 'slot' => 'middle'],
    'tips_top' => ['page' => '/tippek-trukkok', 'slot' => 'top'],
    '/tippek' => ['page' => '/tippek-trukkok', 'slot' => 'top'],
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
    // Existing records may still use an older category name. Keep their value
    // selected on edit instead of silently replacing it with an empty choice.
    if ($sel !== '' && !in_array($sel, $opts, true) && !array_key_exists($sel, $opts)) {
        echo "<option value='" . h($sel) . "' selected>" . h($sel) . " (korábbi érték)</option>";
    }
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
<title>SZAKMESTER Admin v4</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<style>
  :root{--navy:#0f1f4a;--orange:#f97316;--gold:#fbbf24}
  body{background:#f1f5f9;font-family:'Segoe UI',sans-serif;font-size:.91rem}
  .sidebar{width:230px;height:100vh;background:var(--navy);position:fixed;top:0;left:0;z-index:100;display:flex;flex-direction:column;overflow-y:auto}
  .sidebar .brand{padding:1.3rem 1.1rem;border-bottom:1px solid rgba(255,255,255,.1)}
  .szak{color:var(--orange);font-weight:900;font-size:1.3rem}.mester{color:#fff;font-weight:900;font-size:1.05rem}
  .sidebar nav a{display:flex;align-items:center;gap:.6rem;padding:.65rem 1.1rem;color:rgba(255,255,255,.65);text-decoration:none;border-left:3px solid transparent;transition:.15s;font-weight:600;font-size:.85rem}
  .sidebar nav a:hover,.sidebar nav a.active{color:#fff;background:rgba(255,255,255,.1);border-left-color:var(--orange)}
  .category-icon-picker{display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:.5rem;max-height:300px;overflow-y:auto;padding:.65rem;border:1px solid #dee2e6;border-radius:.5rem;background:#f8fafc}
  .category-icon-choice{cursor:pointer;position:relative}
  .category-icon-choice input{position:absolute;opacity:0;width:1px;height:1px}
  .category-icon-choice span{display:flex;min-height:83px;flex-direction:column;align-items:center;justify-content:center;gap:.25rem;padding:.45rem;border:2px solid #dee2e6;border-radius:.5rem;background:#fff;font-size:.68rem;text-align:center;line-height:1.2}
  .category-icon-choice img{width:38px;height:38px}
  .category-icon-choice input:checked+span{border-color:var(--orange);background:#fff7ed}
  .category-icon-choice input:focus-visible+span{outline:2px solid var(--navy);outline-offset:2px}
  .category-icon-choice input:disabled+span{opacity:.48;cursor:not-allowed}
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
    <span class="szak">SZAK</span><span class="mester">MESTER</span>
    <div style="font-size:.65rem;color:rgba(255,255,255,.35);margin-top:.1rem">Admin Panel v4</div>
  </div>
  <nav class="mt-1">
    <?php if (isAdmin()): ?><a href="?tab=ad-changes" class="<?= $tab==='ad-changes'?'active':'' ?>">Hirdetések javításai <span class="badge-cnt"><?= $adRevPendingCount===null?'–':$adRevPendingCount ?></span></a><?php endif; ?>
    <?php if (isAdmin()): ?><a href="?tab=online-market" class="<?= $tab==='online-market'?'active':'' ?>">Online piac és bérlés</a><?php endif; ?>
    <a href="?tab=dashboard" class="<?= $tab==='dashboard'?'active':'' ?>">📊 Dashboard</a>
    <?php if (isAdmin()): ?>
    <a href="?tab=analytics" class="<?= $tab==='analytics'?'active':'' ?>">📈 Analitika</a>
    <?php endif; ?>
    <div class="nav-sep">Kategóriák</div>
    <?php if (isAdmin()): ?><a href="?tab=category-manager">Kategóriakezelő – mesterek és munkások</a><?php endif; ?>
<a href="?tab=categories" class="<?= $tab==='categories'?'active':'' ?>">📂 Kategóriák <span class="badge-cnt"><?= count($catsData) ?></span></a>
    <?php if (canDo('field-sales')): ?><a href="?tab=field-sales" class="<?= $tab==='field-sales'?'active':'' ?>">Üzenetsablonok / Field-Sales</a><?php endif; ?>
    <a href="?tab=subcategories" class="<?= $tab==='subcategories'?'active':'' ?>">↳ Alkategóriák <span class="badge-cnt"><?= count(readSubcategories() ?? []) ?></span></a>
    <?php if (isAdmin()): ?>
    <a href="?tab=category-seo" class="<?= $tab==='category-seo'?'active':'' ?>">📄 Leírások és Google-metaadatok <span class="badge-cnt"><?= count($catPages) ?></span></a>
    <?php endif; ?>
    <?php if (canDo('jobs')): ?>
    <div class="nav-sep">Szakember hirdetések</div>
    <?php if (isAdmin()): ?><a href="?tab=master-registration" class="<?= $tab==='master-registration'?'active':'' ?>">Mesterregisztrációk és csomagok</a><?php endif; ?>
    <a href="?tab=master-ads" class="<?= $tab==='master-ads'?'active':'' ?>">📌 Szakember hirdetések</a>
    <?php endif; ?>
    <div class="nav-sep">Tartalom</div>
    <?php if (canDo('masters')): ?>
    <a href="?tab=masters" class="<?= $tab==='masters'?'active':'' ?>">👷 Mesterek <span class="badge-cnt"><?= count($masters) ?></span></a>
    <?php endif; ?>
    <?php if (canDo('workers')): ?>
    <a href="?tab=workers" class="<?= $tab==='workers'?'active':'' ?>">🔧 Munkások <span class="badge-cnt"><?= count($workers) ?></span></a>
    <?php endif; ?>
    <?php if (canDo('jobs')): ?>
    <a href="?tab=jobs" class="<?= $tab==='jobs'?'active':'' ?>">📋 Hirdetések
      <?php $p = isset($pendingJobs) ? count($pendingJobs) : 0; if($p>0): ?><span class="badge-cnt" style="background:#f97316"><?= $p ?></span><?php endif; ?>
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
    <?php if (canDo('news')): ?>
    <a href="?tab=news" class="<?= $tab==='news'?'active':'' ?>">📰 Hírek és ajánlatok</a>
    <?php endif; ?>
    <?php if (isAdmin()): ?>
    <a href="?tab=pricing" class="<?= $tab==='pricing'?'active':'' ?>">🏷️ Árjegyzék</a>
    <a href="?tab=owner-overview" class="<?= $tab==='owner-overview'?'active':'' ?>">Országos főadmin – jelentkezők</a>
    <a href="?tab=platform-heart" class="<?= $tab==='platform-heart'?'active':'' ?>">Rendszervédelem – központi vezérlő</a>
    <a href="?tab=platform-category-ads">Platformhirdetések – országok és lépések</a>
    <a href="adriagroup-nexus.php?view=owner-overview">Nexus – minden ország áttekintése</a>
    <a href="?tab=info-strip" class="<?= $tab==='info-strip'?'active':'' ?>">📣 Infósáv</a>
    <div class="nav-sep">Adminisztráció</div>
    <a href="?tab=ai" class="<?= $tab==='ai'?'active':'' ?>">AI</a>
    <a href="?tab=mods" class="<?= $tab==='mods'?'active':'' ?>">👤 Moderátorok <span class="badge-cnt"><?= count($mods) ?></span></a>
    <a href="?tab=content" class="<?= $tab==='content'?'active':'' ?>">✏️ Oldaltartalom</a>
    <?php if (isAdmin()): ?><a href="/php/text-sync-admin.php">🕘 Szövegelőzmények és visszaállítás</a><?php endif; ?>
    <a href="?tab=settings#header-social" class="<?= $tab==='settings'?'active':'' ?>">📱 Fejléc és közösségi linkek</a>
    <?php endif; ?>
    <a data-logo-media-nav="true" href="?tab=brand-logos" class="<?= $tab==='brand-logos'?'active':'' ?>">Arculati logók és nyomdai fájlok</a>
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
<div class="alert alert-<?= $msgType === 'success' ? 'success' : 'danger' ?> alert-dismissible fade show rounded-3 shadow-sm">
  <?= $msgType === 'success' ? '✅ ' : '❌ ' ?><?= h($msg) ?> <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
</div>
<?php endif; ?>

<?php
// ══════════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════════════════════════════════════
if ($tab === 'ai' && isAdmin()) { require __DIR__.'/ai-panel.php'; }
if ($tab === 'brand-logos' && canDo('brand-logos')) { require __DIR__ . '/logo-media-admin.php'; }
if ($tab === 'field-sales' && canDo('field-sales')) { require __DIR__ . '/field-sales.php'; }
if ($tab === 'dashboard'): ?>
<div class="topbar"><h5 class="mb-0 fw-black" style="color:var(--navy)">📊 Dashboard</h5><?php if (isAdmin()): ?><a class="btn btn-orange btn-sm" href="?tab=analytics">📈 Analitika megnyitása</a><?php endif; ?><span class="text-muted small"><?= date('Y. F j. l') ?></span></div>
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
      <tr><td><a href="?tab=jobs&filter=pending" class="fw-bold text-decoration-none"><?= h($j['title']) ?></a></td><td><span class="bc bc-cat"><?= h(categoryLabel($j['category'])) ?></span></td><td><?= h($j['posterName'] ?? '') ?></td></tr>
      <?php endforeach; ?>
    </tbody></table>
    <a href="?tab=jobs&filter=pending" class="btn btn-orange btn-sm">Összes moderálása →</a>
    <?php endif; ?>
  </div></div>
  <div class="col-md-6"><div class="tbl-card">
    <h6 class="fw-black mb-3" style="color:var(--navy)">👷 Utolsó 5 mester</h6>
    <table class="table table-sm table-hover mb-2"><thead><tr><th>Név</th><th>Kategória</th><th>Város</th></tr></thead><tbody>
      <?php foreach (array_slice(array_reverse($masters),0,5) as $m): ?>
      <tr><td class="fw-bold"><?= h($m['name']) ?></td><td><span class="bc bc-cat"><?= h(categoryLabel($m['category'])) ?></span></td><td><?= h($m['city']) ?></td></tr>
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
  <?php require __DIR__.'/pending-rejection-modal.php'; ?>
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
       <?php if (!empty($editPM['categorySlugs']) || !empty($editPM['subcategories'])): ?>
       <div class="col-12"><strong>Regisztrációkor választott szakmák:</strong>
         <?php foreach (($editPM['categorySlugs'] ?? []) as $slug): ?><span class="badge bg-primary me-1"><?= h(categoryLabel($slug)) ?></span><?php endforeach; ?>
         <?php foreach (($editPM['subcategories'] ?? []) as $child): ?><span class="badge bg-info text-dark me-1"><?= h(($child['parentSlug'] ?? '') . ' / ' . ($child['slug'] ?? '')) ?></span><?php endforeach; ?>
         <div class="form-text">Az első kategória itt módosítható. A többi kiválasztott szakma és alkategória megmarad; jóváhagyáskor az aktuális aktív listához ellenőrizzük őket.</div>
       </div>
       <?php endif; ?>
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
  <?php
    $editWorkerWorkTypes = ['full' => 'Teljes munkaidő', 'part' => 'Részmunkaidő', 'occasional' => 'Alkalmi munka', 'side' => 'Másodállás'];
    $editWorkerStatuses = ['other' => 'Egyéb munkakereső', 'student' => 'Tanuló', 'retired' => 'Nyugdíjas'];
    $editWorkerTypes = is_array($editPW['workTypes'] ?? null) ? array_values(array_filter($editPW['workTypes'], 'is_string')) : [];
    $editWorkerCountries = is_array($editPW['workCountries'] ?? null) ? array_values(array_filter($editPW['workCountries'], 'is_string')) : [];
    $editWorkerCounties = is_array($editPW['workCounties'] ?? null) ? array_values(array_filter($editPW['workCounties'], 'is_string')) : [];
    $editWorkerCategories = is_array($editPW['categorySlugs'] ?? null) ? array_values(array_filter($editPW['categorySlugs'], 'is_string')) : [];
    $editWorkerSubcategories = is_array($editPW['subcategories'] ?? null) ? array_values(array_filter($editPW['subcategories'], 'is_array')) : [];
  ?>
  <div class="alert alert-info">
    <strong>Nyilvános profil és keresési feltételek — jóváhagyás előtt ellenőrizendő</strong>
    <div class="mt-2"><strong>Kategóriák:</strong>
      <?= h(implode(', ', array_map('workerProfessionLabel', $editWorkerCategories)) ?: ($editPW['specialty'] ?? 'Nincs megadva')) ?>
      <?php if ($editWorkerSubcategories): ?>
        · <strong>Alkategóriák:</strong> <?= h(implode(', ', array_map(static fn($item) => (string)($item['name'] ?? $item['slug'] ?? ''), $editWorkerSubcategories))) ?>
      <?php endif; ?>
    </div>
    <div class="mt-1"><strong>Munkavégzés:</strong>
      <?= h(implode(', ', array_map(static fn($type) => $editWorkerWorkTypes[$type] ?? $type, $editWorkerTypes)) ?: 'Nincs megadva') ?>
      · <strong>Helyzet:</strong> <?= h($editWorkerStatuses[$editPW['workerStatus'] ?? ''] ?? 'Nincs megadva') ?>
    </div>
    <div class="mt-1"><strong>Vállalt országok:</strong>
      <?= h(implode(', ', array_map(static fn($code) => workerCountryLabel((string)$code), $editWorkerCountries)) ?: 'Nincs megadva') ?>
      · <strong>Magyarországi munkavégzés:</strong>
      <?= h($editWorkerCounties ? implode(', ', $editWorkerCounties) : (in_array('HU', $editWorkerCountries, true) ? 'Bármely megye' : 'Nincs külön magyarországi megye megadva')) ?>
    </div>
    <div class="mt-1"><strong>Nyilvános bemutatkozás:</strong> <?= h(is_string($editPW['bio'] ?? null) ? $editPW['bio'] : 'Nincs megadva') ?></div>
    <div class="mt-1"><strong>Tapasztalat:</strong> <?= h(is_string($editPW['experienceDescription'] ?? null) ? $editPW['experienceDescription'] : 'Nincs megadva') ?></div>
    <?php if (($editPW['publicSearchConsent'] ?? null) === true): ?>
      <div class="mt-2 text-success fw-bold">✅ Hozzájárult a bemutatkozó profil közzétételéhez jóváhagyás után.</div>
    <?php else: ?>
      <div class="mt-2 text-danger fw-bold">⛔ Nincs igazolt nyilvános közzétételi hozzájárulás; a jóváhagyást a rendszer letiltja.</div>
    <?php endif; ?>
  </div>
  <form method="post" action="?tab=pending&action=save-munkas-edit&id=<?= $editPW['id'] ?>">
    <div class="row g-2">
      <?php workerProfessionAdminFields($editPW); ?>
      <div class="col-md-6"><label class="form-label fw-bold">Teljes név *</label><input name="name" class="form-control" value="<?= h($editPW['name']??'') ?>" required></div>
      <div class="col-md-3"><label class="form-label fw-bold">Telefon *</label><input name="phone" class="form-control" value="<?= h($editPW['phone']??'') ?>" required></div>
      <div class="col-md-3"><label class="form-label fw-bold">WhatsApp</label><input name="whatsapp" class="form-control" value="<?= h($editPW['whatsapp']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Email</label><input type="email" name="email" class="form-control" value="<?= h($editPW['email']??'') ?>"></div>
      <div class="col-md-3"><label class="form-label fw-bold">Lakóhely városa — privát</label><input name="city" class="form-control" value="<?= h($editPW['city']??'') ?>" required></div>
      <div class="col-md-3"><?php selField($COUNTIES,'county',$editPW['county']??'','Lakóhely megyéje — privát',true); ?></div>
      <div class="col-md-6"><label class="form-label fw-bold">Szakterület *</label><input name="specialty" class="form-control" value="<?= h($editPW['specialty']??'') ?>" required></div>
      <div class="col-md-6"><label class="form-label fw-bold">Munkatapasztalat</label><input name="workHistory" class="form-control" value="<?= h($editPW['workHistory']??'') ?>"></div>
      <?php if (!empty($editPW['subcategories'])): ?><div class="col-12"><strong>Kiválasztott tapasztalati alkategóriák:</strong> <?php foreach ($editPW['subcategories'] as $child): ?><span class="badge bg-info text-dark me-1"><?= h($child['name'] ?? $child['slug'] ?? '') ?></span><?php endforeach; ?></div><?php endif; ?>
      <div class="col-12"><label class="form-label fw-bold">Tapasztalat leírása</label><textarea name="experienceDescription" class="form-control" rows="3" maxlength="3000"><?= h($editPW['experienceDescription']??'') ?></textarea></div>
      <div class="col-12"><label class="form-label fw-bold">Rövid bemutatkozás</label><textarea name="bio" class="form-control" rows="3"><?= h($editPW['bio']??'') ?></textarea></div>
    </div>
    <div class="d-flex gap-2 mt-3">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=pending" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
  <div class="d-flex align-items-center gap-2 mt-2 flex-wrap">
    <form method="post" action="?tab=pending&action=approve-munkas&id=<?= (int)$editPW['id'] ?>" onsubmit="return confirm('Jóváhagyja az utoljára mentett adatokat?')">
      <input type="hidden" name="csrf_token" value="<?= h(workerApprovalCsrfToken((string)($_COOKIE[AUTH_COOKIE] ?? ''), (int)$editPW['id'])) ?>">
      <button type="submit" class="btn btn-success px-4">✅ Jóváhagyás (mentett adatok)</button>
    </form>
    <small class="text-muted">Előbb mentse a szerkesztéseket; a jóváhagyás az utoljára mentett adatokat használja.</small>
  </div>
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
         <?php foreach (($pm['categorySlugs'] ?? [$pm['categorySlug'] ?? '-']) as $slug): ?>
           <span class="bc bc-cat me-1"><?= h(categoryLabel($slug)) ?></span>
         <?php endforeach; ?>
         <?php foreach (($pm['subcategories'] ?? []) as $child): ?>
           <div class="small text-muted">↳ <?= h(($child['parentSlug'] ?? '') . ' / ' . ($child['slug'] ?? '')) ?></div>
         <?php endforeach; ?>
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
          <?php huAdminDeleteForm('pending','delete-mester',(string)$pm['id']); ?>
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
    <?php foreach ($pendingMunkasok as $pm): $review = workerReviewPreferences($pm); ?>
    <tr>
      <td class="fw-bold"><?= h($pm['name']??'-') ?></td>
      <td><a href="mailto:<?= h($pm['email']??'') ?>"><?= h($pm['email']??'-') ?></a></td>
      <td><?= h($pm['phone']??'-') ?></td>
      <td><span class="bc bc-cat"><?= h($pm['specialty']??'-') ?></span><?php if (!empty($pm['subcategories'])): ?><br><small class="text-muted"><?= h(implode(', ', array_map(static fn($child) => (string)($child['name'] ?? $child['slug'] ?? ''), $pm['subcategories']))) ?></small><?php endif; ?><?php if (!empty($pm['experienceDescription'])): ?><br><small><?= h(mb_substr($pm['experienceDescription'], 0, 80)) ?></small><?php endif; ?></td>
      <td><?= h($pm['city']??'-') ?>, <?= h($pm['county']??'-') ?></td>
      <td><small class="text-muted"><?= h(substr($pm['createdAt']??'',0,16)) ?></small></td>
      <td>
        <div class="d-flex gap-1 flex-wrap">
          <form method="post" action="?tab=pending&action=approve-munkas&id=<?= (int)$pm['id'] ?>" onsubmit="return confirm('Jóváhagyja ezt a munkakeresőt?')">
            <input type="hidden" name="csrf_token" value="<?= h(workerApprovalCsrfToken((string)($_COOKIE[AUTH_COOKIE] ?? ''), (int)$pm['id'])) ?>">
            <button type="submit" class="btn btn-success btn-sm fw-bold">✅ Jóváhagyás</button>
          </form>
          <button type="button" class="btn btn-outline-danger btn-sm" onclick="openPendingReject('reject-munkas', <?= (int)$pm['id'] ?>, <?= h(json_encode($pm['name']??'')) ?>)">❌</button>
          <?php huAdminDeleteForm('pending','delete-munkas',(string)$pm['id']); ?>
          <a href="?tab=pending&action=edit-munkas&id=<?= (int)$pm['id'] ?>" class="btn btn-outline-primary btn-sm">✏️</a>
        </div>
      </td>
    </tr>
    <tr class="table-light">
      <td colspan="7" class="small">
        <div><strong>Keresési kategóriák:</strong> <?= h($review['categories']) ?> · <strong>Alkategóriák:</strong> <?= h($review['subcategories']) ?></div>
        <?php require_once __DIR__.'/../php/advertiser-details-review.php'; advertiserDetailsReview($pm['advertiserDetails'] ?? null); ?>
        <div><strong>Munkavégzés:</strong> <?= h($review['workTypes']) ?> · <strong>Helyzet:</strong> <?= h($review['workerStatus']) ?></div>
        <div><strong>Vállalt országok:</strong> <?= h($review['workCountries']) ?> · <strong>Magyarországi munkamegyék:</strong> <?= h($review['workCounties']) ?></div>
        <div class="text-break"><strong>Nyilvános bemutatkozás:</strong> <?= h($review['bio']) ?></div>
        <?php if ($review['consent']): ?>
          <div class="text-success fw-bold">✅ Hozzájárult a profil nyilvános megjelenítéséhez jóváhagyás után.</div>
        <?php else: ?>
          <div class="text-danger fw-bold">⛔ Nincs nyilvános közzétételi hozzájárulás; a rendszer letiltja a jóváhagyást.</div>
        <?php endif; ?>
      </td>
    </tr>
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
        <button type="button" class="btn btn-outline-danger btn-sm" onclick="openPendingReject('reject-megrendelo', <?= (int)$pm['id'] ?>, <?= h(json_encode(trim(($pm['firstName']??'').' '.($pm['lastName']??'')))) ?>)">Elutasítás</button>
        <?php huAdminDeleteForm('pending','delete-megrendelo',(string)$pm['id']); ?>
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
$onlineMarketCountry='hu'; require dirname(__DIR__).'/services/online-market/panel.php'; ?>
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
      <div class="col-md-4"><label class="form-label fw-bold">Nyilvános utcanév (opcionális)</label><input type="text" name="publicStreet" class="form-control mb-2" value="<?= h($editM['publicStreet']??'') ?>"><small class="text-muted">Csak ha az utcát nyilvánosan meg lehet jeleníteni; magáncímet ne adjon meg.</small></div>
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
          <td><span class="bc bc-cat"><?= h(categoryLabel($m['category'])) ?></span></td>
          <td><?= h($m['city']) ?></td>
          <td><?= h($m['county']) ?></td>
          <td><?= h($m['phone']??'') ?></td>
          <td class="text-muted small"><?= number_format((int)($m['views']??0),0,',',' ') ?></td>
          <td class="text-muted small"><?= number_format((float)($m['rating']??5),1) ?></td>
          <td class="text-nowrap">
            <button onclick="openMasterPreview(<?= h(json_encode($m, JSON_UNESCAPED_UNICODE)) ?>)" class="btn btn-sm btn-outline-success me-1" title="Weboldali előnézet">👁️ Előnézet</button>
            <a href="?tab=masters&action=edit&id=<?= $m['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <?php huAdminDeleteForm('masters','delete',(string)$m['id']); ?>
          </td>
        </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endif; ?>

<?php if (in_array($tab, ['masters','platform-category-ads'], true) && isAdmin()) require __DIR__.'/hu-masters-overview.php'; ?>
<?php if ($tab === 'masters' && isAdmin()) require dirname(__DIR__) . '/services/adriagroup/billing/panel.php'; ?>
<?php
// ══════════════════════════════════════════════════════════════════════════════
// MUNKÁSOK
// ══════════════════════════════════════════════════════════════════════════════
elseif ($tab === 'workers'):
  require __DIR__.'/hu-employment-admin.php';
  $editW = ($action==='edit') ? ($id ? current(array_filter($workers, fn($w) => $w['id']===$id)) ?: null : null) : null;
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">🔧 Munkások (<?= count($workers) ?>)</h5>
</div>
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
            <?php huAdminWorkerRejectForm((string)$w['id']); ?>
            <?php endif; ?>
            <?php huAdminDeleteForm('workers','delete',(string)$w['id']); ?>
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
<?php
  $jobSubcategoryCatalogue = readSubcategories() ?? [];
  $jobActiveCategoryNames = [];
  foreach (readJson(CATEGORIES_DATA_FILE) as $categoryRow) {
      if (!empty($categoryRow['isActive']) && !empty($categoryRow['slug'])) $jobActiveCategoryNames[$categoryRow['slug']] = $categoryRow['name'] ?? $categoryRow['slug'];
  }
?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editJ ? '✏️ Hirdetés szerkesztése' : '➕ Új hirdetés' ?></h5>
  <form method="post" action="?tab=jobs&action=save<?= $id?"&id=$id":'' ?>">
    <div class="row g-2">
      <div class="col-12"><label class="form-label fw-bold">Cím *</label><input type="text" name="title" class="form-control mb-2" required value="<?= h($editJ['title']??'') ?>"></div>
      <div class="col-12"><label class="form-label fw-bold">Leírás *</label><textarea name="description" class="form-control mb-2" required><?= h($editJ['description']??'') ?></textarea></div>
      <div class="col-12">
        <label class="form-label fw-bold">Publikált alkategóriák</label>
        <div class="border rounded p-3 d-flex flex-wrap gap-3" id="job-subcategory-options">
          <?php foreach ($jobSubcategoryCatalogue as $child):
            $childParent = (string)($child['parentSlug'] ?? '');
            if (empty($child['isActive']) || !isset($jobActiveCategoryNames[$childParent])) continue;
            $isChosen = count(array_filter($editJ['subcategories'] ?? [], fn($selected) =>
                is_array($selected) && ($selected['parentSlug'] ?? '') === $childParent && ($selected['slug'] ?? '') === ($child['slug'] ?? ''))) > 0;
          ?>
            <label class="small d-flex align-items-center gap-1 job-subcategory-choice" data-parent="<?= h($childParent) ?>">
              <input type="checkbox" name="subcategorySlugs[]" value="<?= h($child['slug'] ?? '') ?>" <?= $isChosen ? 'checked' : '' ?>>
              <?= h($child['name'] ?? $child['slug'] ?? '') ?> <span class="text-muted">(<?= h($jobActiveCategoryNames[$childParent]) ?>)</span>
            </label>
          <?php endforeach; ?>
          <?php if (empty($jobSubcategoryCatalogue)): ?><span class="small text-muted">Nincsenek elérhető alkategóriák.</span><?php endif; ?>
        </div>
        <small class="text-muted">Csak a kiválasztott aktív kategória alatti aktív alkategóriák kerülnek mentésre.</small>
      </div>
      <div class="col-12"><label class="form-label fw-bold">Munkavégzési feltételek (opcionális)</label><textarea name="workConstraints" class="form-control mb-2" maxlength="1000" rows="2"><?= h($editJ['workConstraints']??'') ?></textarea><small class="text-muted">Az adott feladatra vonatkozó megjegyzés; nem általános jogi feltétel.</small></div>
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
<script>
(() => {
  const category = document.querySelector('select[name="category"]');
  const choices = document.querySelectorAll('.job-subcategory-choice');
  if (!category) return;
  const update = () => choices.forEach((choice) => {
    const show = choice.dataset.parent === category.value;
    choice.hidden = !show;
    if (!show) choice.querySelector('input').checked = false;
  });
  category.addEventListener('change', update);
  update();
})();
</script>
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
          $isPending  = empty($j['approved']) && empty($j['rejected']);
          $isApproved = !empty($j['approved']);
          $isRejected = !empty($j['rejected']);
          $isExp      = $isApproved && !empty($j['expiresAt']) && isExpired($j['expiresAt']);
        ?>
        <tr>
          <td class="text-muted small"><?= $j['id'] ?></td>
          <td class="fw-bold" style="max-width:220px">
            <a href="javascript:void(0)" class="text-decoration-none job-preview-link"
               style="color:var(--navy)"
               onclick="openJobPreview(<?= h(json_encode($j, JSON_UNESCAPED_UNICODE)) ?>)"
            ><?= h($j['title']) ?></a>
            <br><small class="text-muted"><?= mb_substr(h($j['description']),0,60) ?>…</small>
          </td>
          <td><span class="bc bc-cat"><?= h(categoryLabel($j['category'])) ?></span></td>
          <td><?= h($j['city']) ?></td>
          <td><?= h($j['posterName']??'') ?><br><small class="text-muted"><?= h($j['phone']??'') ?></small></td>
          <td>
            <?php if ($isExp):     echo '<span class="bc bc-exp">⌛ Lejárt</span>';
            elseif ($isApproved):  echo '<span class="bc bc-ok">✅ Aktív</span><br><small class="text-muted">'.$j['durationDays'].' nap</small>';
            elseif ($isRejected):  echo '<span class="bc bc-rej">❌ Elutasítva</span>';
            else:                  echo '<span class="bc bc-pend">⏳ Függőben</span>'; endif; ?>
          </td>
          <td class="small"><?= h($j['expiresAt']??'—') ?></td>
          <td class="small text-muted"><?= h(substr($j['createdAt']??'',0,10)) ?></td>
          <td class="text-nowrap">
            <?php if ($isPending||$isExp||$isRejected): ?>
            <button class="btn btn-sm btn-success me-1" onclick="openApprove(<?= $j['id'] ?>, <?= h(json_encode($j['title'])) ?>)">✅ Jóváhagy</button>
            <?php endif; ?>
            <?php if ($isPending||$isApproved): ?>
            <button class="btn btn-sm btn-danger me-1" onclick="openReject(<?= $j['id'] ?>, <?= h(json_encode($j['title'])) ?>)">❌ Elutasít</button>
            <?php endif; ?>
            <a href="?tab=jobs&action=edit&id=<?= $j['id'] ?>&filter=<?= h($filterView) ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <a href="?tab=jobs&action=delete&id=<?= $j['id'] ?>&filter=<?= h($filterView) ?>" class="btn btn-sm btn-outline-secondary" onclick="return confirm('Biztosan törli?')">🗑️</a>
          </td>
        </tr>
        <?php if (!empty($j['subcategories']) || !empty($j['workConstraints'])): ?><tr class="table-light"><td></td><td colspan="8" class="small"><?php if (!empty($j['subcategories'])): ?><strong>Alkategóriák:</strong> <?= h(implode(', ', array_map(static fn($child) => (string)($child['name'] ?? $child['slug'] ?? ''), $j['subcategories']))) ?>. <?php endif; ?><?php if (!empty($j['workConstraints'])): ?><strong>Munkafeltételek:</strong> <?= h($j['workConstraints']) ?><?php endif; ?></td></tr><?php endif; ?>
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
// MESTER SAJÁT HIRDETÉSEI — külön moderációs sor
// ══════════════════════════════════════════════════════════════════════════════
elseif ($tab === 'platform-category-ads' && isAdmin()):
  require __DIR__.'/../services/platform-category-ads/ui/admin.php';
elseif ($tab === 'platform-heart' && isAdmin()):
  require __DIR__.'/platform-heart-view.php';
elseif ($tab === 'owner-overview' && isAdmin()):
  require __DIR__.'/../services/adriagroup/overview-ui/panel.php';
elseif ($tab === 'ad-changes' && isAdmin()):
  require __DIR__.'/ad-revisions-panel.php';
elseif ($tab === 'master-registration' && isAdmin()):
  require __DIR__ . '/master-registration-controller.php';
  require __DIR__ . '/master-registration-panel.php';
?>
<?php
elseif ($tab === 'master-ads' && canDo('jobs')):
  $masterAdsCsrf = hash_hmac('sha256', 'szakmester-master-ads', (string)($_COOKIE[AUTH_COOKIE] ?? ''));
?>
<?php try { renderMasterAdsPanel($masterAdsCsrf); } catch (Throwable $error) { ?>
  <div class="alert alert-danger"><?= h($error->getMessage()) ?></div>
<?php } ?>

<?php
// ══════════════════════════════════════════════════════════════════════════════
// TIPPEK & TRÜKKÖK
// ══════════════════════════════════════════════════════════════════════════════
elseif ($tab === 'articles'):
require __DIR__ . '/daily-tips-admin.php';
  $editA = ($action==='edit'||$action==='add') ? ($submittedArticle ?? ($id ? current(array_filter($articles, fn($a) => $a['id']===$id)) ?: null : null)) : null;
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">📚 Tippek & Trükkök (<?= count($articles) ?>)</h5>
  <a href="?tab=articles&action=add" class="btn btn-orange btn-sm">+ Új cikk</a>
</div>
<?php if ($action==='edit'||$action==='add'): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editA ? '✏️ Cikk szerkesztése' : '➕ Új cikk' ?></h5>
  <link rel="stylesheet" href="../css/article-designs.css?v=1">
  <script defer src="../js/article-design-picker.js?v=1"></script>
  <form id="article-editor" method="post" enctype="multipart/form-data" action="?tab=articles&action=save<?= $id?"&id=$id":'' ?>">
    <input type="hidden" name="article_csrf" value="<?= h($articleCsrf) ?>">
    <input type="hidden" name="design" value="<?= h(in_array($editA['design'] ?? '', ['editorial', 'guide', 'visual', 'workshop', 'minimal'], true) ? $editA['design'] : 'editorial') ?>">
    <section data-article-stage="content">
    <p class="text-muted small fw-bold">1 / 2 · Először írja meg a cikket. A megjelenéseket a következő lépésben, a saját tartalmával nézheti meg.</p>
    <div class="row g-2">
      <div class="col-12"><label class="form-label fw-bold">Cím *</label><input type="text" name="title" class="form-control mb-2" maxlength="180" required value="<?= h($editA['title']??'') ?>"></div>
      <div class="col-12"><label class="form-label fw-bold">Alcím</label><input type="text" name="subtitle" class="form-control mb-2" maxlength="240" placeholder="Rövid kiegészítő cím a cikk elején" value="<?= h($editA['subtitle']??'') ?>"></div>
      <div class="col-md-3"><label class="form-label fw-bold">Bejegyzés típusa *</label>
        <select name="kind" class="form-select mb-2" required>
          <option value="Tipp" <?= ($editA['kind'] ?? 'Tipp') === 'Tipp' ? 'selected' : '' ?>>💡 Tipp</option>
          <option value="Trükk" <?= ($editA['kind'] ?? '') === 'Trükk' ? 'selected' : '' ?>>🛠️ Trükk</option>
        </select>
      </div>
      <div class="col-md-6"><?php
        // A korábbi cikkek szerkesztésekor az eredeti címke ne vesszen el mentéskor.
        $articleCategoryOptions = $ARTICLE_CATS;
        if (!empty($editA['category']) && !in_array($editA['category'], $articleCategoryOptions, true)) {
            array_unshift($articleCategoryOptions, $editA['category']);
        }
        selField($articleCategoryOptions,'category',$editA['category']??'','Kategória *',true);
      ?></div>
      <div class="col-md-3"><label class="form-label fw-bold">Olvasási idő (perc)</label><input type="number" name="readMins" class="form-control mb-2" min="1" max="60" value="<?= h($editA['readMins']??3) ?>"></div>
      <div class="col-md-3 d-flex align-items-end mb-2"><div class="form-check ms-2"><input type="checkbox" name="published" id="pubCheck" class="form-check-input" <?= !empty($editA['published'])?'checked':'' ?>><label for="pubCheck" class="form-check-label fw-bold">Publikált</label></div></div>
      <div class="col-12"><label class="form-label fw-bold">Rövid leírás</label><input type="text" name="excerpt" class="form-control mb-2" maxlength="700" placeholder="A cikk bevezetője; a cikklistán is ez jelenik meg" value="<?= h($editA['excerpt']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Kép feltöltése (JPG, PNG, WebP · max. 8 MB)</label>
        <input type="file" id="articleImage" name="articleImage" accept="image/jpeg,image/png,image/webp" class="form-control mb-2" onchange="document.getElementById('newImageName').required = this.files.length > 0">
        <small class="text-muted">A feltöltött képet legfeljebb 1400 × 1000 px-es, legfeljebb 550 KB-os WebP-képpé alakítjuk.</small>
      </div>
      <div class="col-md-6"><label class="form-label fw-bold">Új képfájlnév feltöltéskor *</label>
        <input type="text" id="newImageName" name="newImageName" class="form-control mb-2" maxlength="80" placeholder="pl. festesi-tipp-nappali" value="<?= h($editA['newImageName'] ?? '') ?>">
        <small class="text-muted">Új kép csak az eredetitől eltérő, még szabad névvel menthető. A .webp kiterjesztést automatikusan hozzáadjuk.</small>
      </div>
      <div class="col-12"><label class="form-label fw-bold">Meglévő kép URL-je (opcionális)</label>
        <input type="url" name="image" class="form-control mb-2" placeholder="https://..." value="<?= h($editA['image']??'') ?>">
        <small class="text-muted">Új kép kiválasztása esetén a feltöltött, átnevezett és tömörített kép kerül a cikkhez. Üres URL és feltöltés nélkül a kép eltávolítható.</small>
      </div>
      <div class="col-12"><label class="form-label fw-bold">YouTube-videó linkje (opcionális)</label>
        <input type="url" name="youtube" class="form-control mb-2" placeholder="https://www.youtube.com/watch?v=..." value="<?= h($editA['youtube']??'') ?>">
        <small class="text-muted">YouTube, Shorts és youtu.be videólink is használható. A videó a publikált bejegyzés alatt jelenik meg.</small>
      </div>
      <div class="col-12"><label class="form-label fw-bold">Tartalom *</label><textarea name="content" class="form-control mb-2" rows="12" required style="min-height:280px"><?= h($editA['content']??'') ?></textarea><small class="text-muted">HTML formázás engedélyezett (h2, h3, p, ul, li, strong, em stb.)</small></div>
      <div class="col-12 mt-4">
        <h6 class="fw-bold">További címek, leírások és hivatkozások</h6>
        <p class="text-muted small">Legfeljebb 6 külön szakaszt adhat hozzá. Minden szakaszhoz külön címet, leírást és opcionális hivatkozást írhat.</p>
        <div data-article-sections>
        <?php foreach (array_slice(is_array($editA['sections'] ?? null) ? $editA['sections'] : [], 0, 6) as $sectionIndex => $section): if (!is_array($section)) continue; ?>
          <div class="article-section" style="border:1px solid #d7dfe1;border-radius:12px;padding:20px;margin:12px 0;background:#fffdfa">
            <div class="d-flex align-items-center justify-content-between mb-2"><strong>Szakasz <span data-section-number><?= str_pad((string)($sectionIndex+1),2,'0',STR_PAD_LEFT) ?></span></strong><button type="button" class="btn btn-outline-secondary btn-sm" data-remove-section>Szakasz eltávolítása</button></div>
            <label class="form-label fw-bold d-block">Szakasz címe<input type="text" class="form-control" name="sections[<?= $sectionIndex ?>][heading]" maxlength="140" value="<?= h($section['heading'] ?? '') ?>"></label>
            <label class="form-label fw-bold d-block mt-2">Szakasz szövege<textarea class="form-control" name="sections[<?= $sectionIndex ?>][body]" rows="4" maxlength="3000"><?= h($section['body'] ?? '') ?></textarea></label>
            <label class="form-label fw-bold d-block mt-2">Hivatkozás felirata<input type="text" class="form-control" name="sections[<?= $sectionIndex ?>][linkLabel]" maxlength="100" value="<?= h($section['linkLabel'] ?? '') ?>"></label>
            <label class="form-label fw-bold d-block mt-2">Hivatkozás URL-je<input type="text" class="form-control" name="sections[<?= $sectionIndex ?>][linkUrl]" maxlength="500" placeholder="https://... vagy /oldal" value="<?= h($section['linkUrl'] ?? '') ?>"></label>
          </div>
        <?php endforeach; ?>
        </div>
        <button type="button" class="btn btn-outline-primary btn-sm mt-2" data-add-section>+ Új szakasz</button>
      </div>
      <div class="col-12 mt-4" data-article-gallery>
        <h6 class="fw-bold">További képek a cikkhez</h6>
        <label class="form-label fw-bold">Képek HTTPS-címei, soronként egy (legfeljebb 6)</label>
        <textarea class="form-control mb-2" name="galleryUrls" rows="3" placeholder="https://..."><?= h($editA['galleryUrls'] ?? implode("\n", is_array($editA['gallery'] ?? null) ? $editA['gallery'] : [])) ?></textarea>
        <label class="form-label fw-bold">Vagy további képek feltöltése (egyszerre legfeljebb 3)</label>
        <input type="file" class="form-control" name="galleryImages[]" accept="image/jpeg,image/png,image/webp" multiple>
        <small class="text-muted">A feltöltött képek saját új nevet és legfeljebb 550 KB-os WebP-formátumot kapnak. Szerkesztésnél a fenti listából egy sor törlésével az adott kép levehető a cikkről, de a fájl nem törlődik.</small>
      </div>
    </div>
    <div class="d-flex gap-2 mt-3">
      <button type="button" class="btn btn-orange px-4" data-article-next>Megjelenések megtekintése →</button>
      <a href="?tab=articles" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
    </section>
    <section data-article-stage="design" hidden>
      <span class="article-design-picker__eyebrow">2 / 2 · Az utolsó lépés</span>
      <h2 class="article-design-picker__heading">Melyik legyen a cikk megjelenése?</h2>
      <p class="article-design-picker__intro">Az alábbi öt változat a most beírt címmel, szöveggel, linkekkel, képekkel és videóval készül. Válasszon egyet; alatta a teljes cikket is megnézheti.</p>
      <div data-article-options role="radiogroup" aria-label="A cikk megjelenése"></div>
      <div data-article-preview aria-live="polite"></div>
      <div class="d-flex flex-wrap gap-2 mt-4">
        <button type="button" class="btn btn-outline-secondary px-4" data-article-back>← Vissza a tartalomhoz</button>
        <button type="submit" class="btn btn-orange px-4" data-article-save>💾 <?= !empty($editA['published']) ? 'Mentés és közzététel' : 'Vázlat mentése' ?></button>
        <a href="?tab=articles" class="btn btn-outline-secondary px-4">Mégse</a>
      </div>
      <p class="text-muted small mt-2">A választott megjelenés a mentett cikkel együtt kerül közzétételre. Ha a „Publikált” jelölő nincs bejelölve, a bejegyzés vázlat marad.</p>
    </section>
  </form>
</div>
<?php else: ?>
<div class="tbl-card">
  <input type="text" id="searchInput" class="form-control search-box mb-3" placeholder="🔍 Keresés…">
  <div class="table-responsive">
    <table class="table table-hover align-middle" id="dataTable">
      <thead class="table-light"><tr><th>#</th><th>Cím</th><th>Típus</th><th>Kategória</th><th>Perc</th><th>Állapot</th><th>Létrehozva</th><th>Műveletek</th></tr></thead>
      <tbody>
        <?php foreach (array_reverse($articles) as $a): ?>
        <tr>
          <td class="text-muted small"><?= $a['id'] ?></td>
          <td class="fw-bold"><?= h($a['title']) ?><?php if (!empty($a['excerpt'])): ?><br><small class="text-muted"><?= mb_substr(h($a['excerpt']),0,60) ?>…</small><?php endif; ?></td>
          <td><?= h($a['kind'] ?? 'Tipp') ?></td>
          <td><span class="bc bc-cat"><?= h($a['category']??'') ?></span></td>
          <td class="small"><?= (int)($a['readMins']??3) ?> p</td>
          <td><?= !empty($a['published']) ? '<span class="bc bc-ok">✅ Publikált</span>' : '<span class="bc bc-pend">📝 Vázlat</span>' ?></td>
          <td class="small text-muted"><?= h(substr($a['createdAt']??'',0,10)) ?></td>
          <td class="text-nowrap">
            <button onclick="openArticlePreview(<?= h(json_encode($a, JSON_UNESCAPED_UNICODE)) ?>)" class="btn btn-sm btn-outline-success me-1" title="Előnézet">👁️</button>
            <form method="post" action="?tab=articles&action=toggle&id=<?= (int)$a['id'] ?>" class="d-inline">
              <input type="hidden" name="article_csrf" value="<?= h($articleCsrf) ?>">
              <button type="submit" class="btn btn-sm btn-outline-secondary me-1"><?= !empty($a['published'])?'Elrejt':'✅ Publikál' ?></button>
            </form>
            <a href="?tab=articles&action=edit&id=<?= $a['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <form method="post" action="?tab=articles&action=delete&id=<?= (int)$a['id'] ?>" class="d-inline" onsubmit="return confirm('Biztosan törli ezt a bejegyzést?')">
              <input type="hidden" name="article_csrf" value="<?= h($articleCsrf) ?>">
              <button type="submit" class="btn btn-sm btn-outline-danger">🗑️</button>
            </form>
          </td>
        </tr>
        <?php endforeach; ?>
        <?php if (empty($articles)): ?><tr><td colspan="8" class="text-center text-muted py-4">Még nincs cikk. <a href="?tab=articles&action=add">Hozzon létre egyet!</a></td></tr><?php endif; ?>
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
  $bannerValues = $bannerFormValues ?? [];
  $newHouseAd = $action === 'add' && ($_GET['kind'] ?? '') === 'house';
  $editPage = $editB['page'] ?? '/';
  if (isset($BANNER_LEGACY_MAP[$editPage])) $editPage = $BANNER_LEGACY_MAP[$editPage]['page'];
  $editSlot = $editB['slot'] ?? ($newHouseAd ? 'house' : ($action === 'add' ? 'studio' : ($BANNER_LEGACY_MAP[$editB['page'] ?? '']['slot'] ?? 'top')));
  $startEdit = $editB['startsAt'] ?? '';
  if ($startEdit) { try { $startEdit = (new DateTimeImmutable($startEdit))->setTimezone(new DateTimeZone('Europe/Vienna'))->format('Y-m-d\TH:i'); } catch (Throwable $e) { $startEdit = ''; } }
  $expiryEdit = $editB['expiresAt'] ?? '';
  if ($expiryEdit && preg_match('/^\d{4}-\d{2}-\d{2}$/', $expiryEdit)) $expiryEdit .= 'T23:59';
  elseif ($expiryEdit) { try { $expiryEdit = (new DateTimeImmutable($expiryEdit))->setTimezone(new DateTimeZone('Europe/Vienna'))->format('Y-m-d\TH:i'); } catch (Throwable $e) { $expiryEdit = ''; } }
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">🖼️ Bannerek (<?= count($banners) ?>)</h5>
  <div class="d-flex gap-2"><a href="?tab=banners&action=add&kind=house" class="btn btn-outline-primary btn-sm">+ Saját hirdetés</a><a href="?tab=banners&action=add" class="btn btn-orange btn-sm">+ Új banner</a></div>
</div>
<?php if ($action==='edit'||$action==='add'): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editB ? '✏️ Banner szerkesztése' : '➕ Új banner' ?></h5>
  <link rel="stylesheet" href="../css/banner-studio.css?v=1">
  <script defer src="../js/banner-studio-text.js?v=1"></script>
  <script defer src="../js/banner-studio-admin.js?v=1"></script>
  <div class="alert alert-info">
    <strong>Hova kerül a reklám?</strong> Saját hirdetés: külön főoldali részben kép vagy videó, szöveg és érvényességi idő.
    Felső: a főoldalon a térkép alatt, nem a fejlécnél.
    Középső: a hirdetéslista felénél; alsó: az utolsó hirdetés után.
    Listakártya: hét valódi hirdetésenként egy, ugyanakkora kártya, mint a hirdetések.
     Üres listán nem jelenik meg listakártya. A nyilvános hirdetéslisták jelenleg szünetelnek.
     Az új, számozott bannerhelyek a hirdetéslisták kártyáitól elkülönülnek.
  </div>
  <form id="bannerStudioForm" method="post" enctype="multipart/form-data" action="?tab=banners&action=save<?= $id?"&id=$id":'' ?>">
    <input type="hidden" name="_bannerCsrf" value="<?= h($bannerCsrfToken ?? '') ?>">
    <div class="row g-2">
      <div class="col-12"><label class="form-label fw-bold">Banner neve (azonosításhoz) *</label><input type="text" name="name" class="form-control mb-2" required value="<?= h($bannerValues['name'] ?? $editB['name'] ?? '') ?>"></div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Oldal / kategória *</label>
        <select name="page" class="form-select mb-2" required>
          <?php foreach ($BANNER_PAGES as $pk => $pv): ?>
          <option value="<?= h($pk) ?>"<?= ($bannerValues['page'] ?? $editPage)===$pk?' selected':'' ?>><?= h($pv) ?> — <?= h($pk) ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="col-md-3"><label class="form-label fw-bold">Pozíció *</label><select name="slot" id="bannerSlot" class="form-select mb-2" required>
         <?php foreach (['studio'=>'Számozott bannerhely (1–3)','house'=>'Saját hirdetések – főoldal','top'=>'Korábbi felső banner','middle'=>'Korábbi középső banner','bottom'=>'Korábbi alsó banner','inline'=>'Listakártya (minden 7. után)','floating'=>'Lebegő'] as $sk=>$sv): ?>
        <option value="<?= h($sk) ?>"<?= ($bannerValues['slot'] ?? $editSlot)===$sk?' selected':'' ?>><?= h($sv) ?></option>
        <?php endforeach; ?>
      </select></div>
      <div class="col-md-3" id="bannerMediaTypeWrap"><label class="form-label fw-bold">Saját hirdetés médiája *</label><select name="mediaType" id="bannerMediaType" class="form-select mb-2">
        <option value="image"<?= ($bannerValues['mediaType'] ?? $editB['mediaType'] ?? 'image') === 'image' ? ' selected' : '' ?>>Kép</option>
        <option value="video"<?= ($bannerValues['mediaType'] ?? $editB['mediaType'] ?? '') === 'video' ? ' selected' : '' ?>>Videó</option>
      </select></div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Banner típus (méret) *</label>
        <select name="placement" id="bannerPlacement" class="form-select mb-2" required>
          <?php foreach ($BANNER_TYPES as $tk => $tv): ?>
          <option value="<?= h($tk) ?>"<?= ($bannerValues['placement'] ?? $editB['placement'] ?? 'leaderboard')===$tk?' selected':'' ?>><?= h($tv) ?></option>
          <?php endforeach; ?>
        </select>
        <small id="bannerDimensions" class="text-muted"></small>
      </div>
      <div class="col-12" data-studio-only>
        <div class="banner-studio-slot-guide">
          <div class="banner-studio-slot-guide__item"><strong>01 · Nyitóhely</strong><span>Főoldal: nyitó képblokk után; más oldal: a tartalom elején. Ajánlott: 970 × 90 px.</span></div>
          <div class="banner-studio-slot-guide__item"><strong>02 · Tartalmi hely</strong><span>Főoldal: a térkép után; más oldal: a tartalom közepén. Ajánlott: 970 × 250 px.</span></div>
          <div class="banner-studio-slot-guide__item"><strong>03 · Záróhely</strong><span>Főoldal: az árak közelében; más oldal: a tartalom vége előtt. Ajánlott: 300 × 250 px.</span></div>
        </div>
        <small class="text-muted">Az „Oldal / kategória” mező határozza meg, melyik oldalon jelenik meg a kiválasztott számozott hely. A „Minden oldal” az összes oldalon ugyanazt a helyet jelenti. A régi hirdetés- és bannerhelyek változatlanok.</small>
      </div>
      <div class="col-md-4" data-studio-only><label class="form-label fw-bold">Bannerhely száma *</label><select name="studioPosition" class="form-select mb-2">
        <?php foreach ([1=>'01 · Nyitóhely',2=>'02 · Tartalmi hely',3=>'03 · Fizetett hirdetések · 3 cég'] as $number=>$label): ?>
        <option value="<?= $number ?>"<?= (int)($bannerValues['studioPosition'] ?? $editB['studioPosition'] ?? 1)===$number?' selected':'' ?>><?= h($label) ?></option>
        <?php endforeach; ?>
      </select></div>
      <div class="col-md-4" data-studio-only><label class="form-label fw-bold">Szélesség (px) *</label><input type="number" name="studioWidth" min="280" max="1600" class="form-control mb-2" value="<?= h($bannerValues['studioWidth'] ?? $editB['studioWidth'] ?? 970) ?>"></div>
      <div class="col-md-4" data-studio-only><label class="form-label fw-bold">Magasság (px) *</label><input type="number" name="studioHeight" min="80" max="800" class="form-control mb-2" value="<?= h($bannerValues['studioHeight'] ?? $editB['studioHeight'] ?? 90) ?>"></div>
      <div class="col-md-6 banner-image-field"><label class="form-label fw-bold">Kép feltöltése (JPEG/PNG/GIF/WebP, max. 5 MB)</label><input type="file" name="bannerImage" accept="image/jpeg,image/png,image/gif,image/webp" class="form-control mb-2"><small class="text-muted">A képet a választott méret arányában készítse el; telefonon a helyhez igazítjuk.</small></div>
      <div class="col-md-6 banner-image-field"><label class="form-label fw-bold">Vagy kép URL</label><input type="text" name="imageUrl" class="form-control mb-2" placeholder="https://... vagy /images/..." value="<?= h($bannerValues['imageUrl'] ?? $editB['imageUrl'] ?? '') ?>"></div>
      <div class="col-12" id="bannerVideoWrap"><label class="form-label fw-bold">Videó feltöltése (MP4/WebM, max. 25 MB)</label><input type="file" name="bannerVideo" accept="video/mp4,video/webm" class="form-control mb-2"><small class="text-muted">Nagyobb fájlnál a szerver feltöltési korlátja is számít; új videóval a régit lecserélheti.</small><label class="form-label fw-bold mt-2">Vagy videó URL (HTTPS / belső útvonal)</label><input type="text" name="videoUrl" class="form-control mb-2" placeholder="https://.../video.mp4 vagy /images/banners/video.mp4" value="<?= h($bannerValues['videoUrl'] ?? $editB['videoUrl'] ?? '') ?>"></div>
      <div class="col-12" data-studio-only><label class="form-label fw-bold">YouTube-videó linkje (opcionális)</label><input type="url" name="studioYoutube" class="form-control mb-2" placeholder="https://www.youtube.com/watch?v=..." value="<?= h($bannerValues['studioYoutube'] ?? $editB['studioYoutube'] ?? '') ?>"><small class="text-muted">A videó a kiválasztott bannerhelyen, a szöveg mellett jelenik meg. A képet felülírja, ha mindkettőt megadja.</small></div>
      <div class="col-md-6"><label class="form-label fw-bold">Cím</label><input type="text" name="title" class="form-control mb-2" placeholder="Példa: Kedvezményes tetőfelújítás" value="<?= h($bannerValues['title'] ?? $editB['title'] ?? '') ?>"><small class="text-muted">Ez a reklámkártyán látható főcím.</small></div>
      <div class="col-md-6"><label class="form-label fw-bold">Alternatív szöveg</label><input type="text" name="altText" class="form-control mb-2" placeholder="Példa: Tetőfedő munka közben" value="<?= h($bannerValues['altText'] ?? $editB['altText'] ?? '') ?>"><small class="text-muted">A képet írja le, nem a hirdetés címét.</small></div>
      <div class="col-12"><label class="form-label fw-bold">Szöveg (egyszerű szöveg + **félkövér**, _dőlt_, - lista, [link](https://...))</label>
        <div class="btn-group btn-group-sm mb-1" role="group">
          <button type="button" class="btn btn-outline-secondary" onclick="bannerWrap('**','**')"><b>B</b></button>
          <button type="button" class="btn btn-outline-secondary" onclick="bannerWrap('_','_')"><i>I</i></button>
          <button type="button" class="btn btn-outline-secondary" onclick="bannerWrap('__','__')"><u>U</u></button>
          <button type="button" class="btn btn-outline-secondary" onclick="bannerInsert('## ')">H2</button>
          <button type="button" class="btn btn-outline-secondary" onclick="bannerInsert('- ')">• Listaelem</button>
          <button type="button" class="btn btn-outline-secondary" onclick="bannerInsert('1. ')">1. Listaelem</button>
          <button type="button" class="btn btn-outline-secondary" onclick="bannerWrap('==','==')">Kiemelés</button>
          <button type="button" class="btn btn-outline-secondary" onclick="bannerWrap('[','](https://example.com)')">🔗 Link</button>
        </div>
        <textarea id="bannerBody" name="body" class="form-control mb-2" rows="5" placeholder="Példa: Kérjen ajánlatot még ma!&#10;- Ingyenes felmérés&#10;- Gyors kiszállás"><?= h($bannerValues['body'] ?? $editB['body'] ?? '') ?></textarea>
      </div>
      <div class="col-md-8" data-studio-only><label class="form-label fw-bold">Második szöveg / kiemelés</label><textarea name="studioExtra" class="form-control mb-2" rows="2" maxlength="400" placeholder="Akciós részletek vagy rövid kiegészítés"><?= h($bannerValues['studioExtra'] ?? $editB['studioExtra'] ?? '') ?></textarea></div>
      <div class="col-md-4" data-studio-only><label class="form-label fw-bold">Gomb felirata</label><input type="text" name="studioCta" maxlength="90" class="form-control mb-2" placeholder="Tudjon meg többet" value="<?= h($bannerValues['studioCta'] ?? $editB['studioCta'] ?? '') ?>"></div>
      <div class="col-md-4" data-studio-only><label class="form-label fw-bold">Szöveg helye</label><select name="studioAlign" class="form-select mb-2">
        <?php foreach (['left'=>'Bal oldalon','center'=>'Középen','right'=>'Jobb oldalon'] as $align=>$label): ?>
        <option value="<?= $align ?>"<?= ($bannerValues['studioAlign'] ?? $editB['studioAlign'] ?? 'left')===$align?' selected':'' ?>><?= h($label) ?></option>
        <?php endforeach; ?>
      </select></div>
      <div class="col-md-4" data-studio-only><label class="form-label fw-bold">Második szöveg helye</label><select name="studioExtraAlign" class="form-select mb-2">
        <?php foreach (['left'=>'Bal oldalon','center'=>'Középen','right'=>'Jobb oldalon'] as $align=>$label): ?>
        <option value="<?= $align ?>"<?= ($bannerValues['studioExtraAlign'] ?? $editB['studioExtraAlign'] ?? 'left')===$align?' selected':'' ?>><?= h($label) ?></option>
        <?php endforeach; ?>
      </select></div>
      <div class="col-12" data-studio-only>
        <h6 class="fw-bold mt-3">Válasszon az öt megjelenés közül</h6>
        <p class="text-muted small">Mindegyik az itt megadott szöveget és képet vagy videót mutatja. A választott dizájn a közzétett bannerre is érvényes.</p>
        <div class="banner-studio-options" data-studio-options>
          <?php foreach (['editorial'=>'Szerkesztőségi','cinematic'=>'Mozis','print'=>'Nyomtatott','workshop'=>'Műhely','minimal'=>'Letisztult'] as $style=>$label): ?>
          <label class="banner-studio-option">
            <input type="radio" name="studioDesign" value="<?= $style ?>"<?= ($bannerValues['studioDesign'] ?? $editB['studioDesign'] ?? 'editorial')===$style?' checked':'' ?>>
            <strong><?= h($label) ?></strong><div data-studio-sample="<?= h($style) ?>"></div>
          </label>
          <?php endforeach; ?>
        </div>
        <h6 class="fw-bold mt-3">Teljes előnézet</h6>
        <div class="banner-studio-preview" data-studio-preview></div>
      </div>
      <div class="col-12"><div class="alert alert-light border mb-0 mt-2"><strong>SEO minden bannerhez</strong> — a számozott, korábbi, listakártyás, lebegő és saját hirdetésekhez is külön megadható. Ezek a megjelenő banner saját adatai; az oldal SEO-címét és leírását nem írják felül.</div></div>
      <div class="col-md-6"><label class="form-label fw-bold">Banner SEO-címe</label><input type="text" name="metaTitle" maxlength="150" class="form-control mb-2" placeholder="Példa: Tetőfelújítás – Partner neve" value="<?= h($bannerValues['metaTitle'] ?? $editB['metaTitle'] ?? '') ?>"><small class="text-muted">A banner keresők számára megadott címe; a látható főcímtől független.</small></div>
      <div class="col-md-6"><label class="form-label fw-bold">Banner SEO-leírása</label><textarea name="metaDescription" maxlength="300" class="form-control mb-2" rows="2" placeholder="Írja le röviden, mit kínál a banner"><?= h($bannerValues['metaDescription'] ?? $editB['metaDescription'] ?? '') ?></textarea><small class="text-muted">A bannerhez tartozó szöveg, nem az egész oldal meta description mezője.</small></div>
      <div class="col-md-6"><label class="form-label fw-bold">Banner SEO-kulcsszavai</label><input type="text" name="metaKeywords" maxlength="250" class="form-control mb-2" placeholder="Példa: tetőfelújítás, tetőfedő" value="<?= h($bannerValues['metaKeywords'] ?? $editB['metaKeywords'] ?? '') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Kapcsolattartó e-mail</label><input type="email" name="contactEmail" class="form-control mb-2" value="<?= h($bannerValues['contactEmail'] ?? $editB['contactEmail'] ?? '') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Hivatkozás típusa</label><select name="linkMode" id="bannerLinkMode" class="form-select mb-2">
        <?php foreach (['none'=>'Nincs hivatkozás','external'=>'Külső URL','internal'=>'Belső útvonal','profile'=>'Mesterprofil','email'=>'E-mail'] as $lk=>$lv): ?>
        <option value="<?= h($lk) ?>"<?= ($bannerValues['linkMode'] ?? $editB['linkMode'] ?? ($newHouseAd ? 'none' : 'external'))===$lk?' selected':'' ?>><?= h($lv) ?></option>
        <?php endforeach; ?>
      </select></div>
      <div class="col-md-6" id="bannerLinkInputWrap"><label class="form-label fw-bold">URL / e-mail</label><input type="text" name="linkInput" class="form-control mb-2" placeholder="Példa: https://partner.hu/ajanlat" value="<?= h($bannerValues['linkInput'] ?? (($editB['linkMode'] ?? '') === 'email' ? substr((string)($editB['linkUrl'] ?? ''), 7) : ($editB['linkUrl'] ?? ''))) ?>"><small class="text-muted">Ide jut az olvasó a képre vagy a Részletek gombra kattintva.</small></div>
      <div class="col-md-6" id="bannerProfileWrap"><label class="form-label fw-bold">Mesterprofil</label><select name="advertiserId" class="form-select mb-2"><option value="">Válasszon mestert…</option>
        <?php foreach ($masters as $master): ?><option value="<?= h($master['id'] ?? '') ?>"<?= (string)($bannerValues['advertiserId'] ?? $editB['advertiserId'] ?? '')===(string)($master['id'] ?? '')?' selected':'' ?>><?= h(trim(($master['firstName']??'').' '.($master['lastName']??'')) ?: ($master['name']??'Mester')) ?> (ID: <?= h($master['id'] ?? '') ?>)</option><?php endforeach; ?>
      </select><small class="text-warning">A mesterprofil URL-ek jelenleg szünetelhetnek; mentés előtt ellenőrizze a profil elérhetőségét.</small></div>
      <div class="col-md-3"><label class="form-label fw-bold">Érvényes ettől (Europe/Vienna)</label><input type="datetime-local" name="startsAt" id="bannerStartsAt" class="form-control mb-2" value="<?= h($bannerValues['startsAt'] ?? $startEdit) ?>"></div>
      <div class="col-md-3"><label class="form-label fw-bold">Érvényes eddig (Europe/Vienna)</label><input type="datetime-local" name="expiresAt" id="bannerExpiresAt" class="form-control mb-2" value="<?= h($bannerValues['expiresAt'] ?? $expiryEdit) ?>"></div>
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
<script>
function bannerWrap(before, after) {
  const field = document.getElementById('bannerBody'), start = field.selectionStart, end = field.selectionEnd;
  const selected = field.value.slice(start, end) || 'szöveg';
  field.setRangeText(before + selected + after, start, end, 'select'); field.focus();
}
function bannerInsert(text) {
  const field = document.getElementById('bannerBody'), start = field.selectionStart;
  field.setRangeText(text, start, field.selectionEnd, 'end'); field.focus();
}
function bannerLinkFields() {
  const mode = document.getElementById('bannerLinkMode').value;
  document.getElementById('bannerProfileWrap').style.display = mode === 'profile' ? '' : 'none';
  document.getElementById('bannerLinkInputWrap').style.display = mode === 'profile' || mode === 'none' ? 'none' : '';
}
document.getElementById('bannerLinkMode').addEventListener('change', bannerLinkFields); bannerLinkFields();
function bannerHouseFields() {
  const house = document.getElementById('bannerSlot').value === 'house';
  const studio = document.getElementById('bannerSlot').value === 'studio';
  const video = house && document.getElementById('bannerMediaType').value === 'video';
  document.getElementById('bannerMediaTypeWrap').style.display = house ? '' : 'none';
  document.getElementById('bannerVideoWrap').style.display = video ? '' : 'none';
  document.querySelectorAll('.banner-image-field').forEach(field => field.style.display = video ? 'none' : '');
  document.getElementById('bannerStartsAt').required = house;
  document.getElementById('bannerExpiresAt').required = house;
  document.querySelectorAll('[data-studio-only]').forEach(field => field.hidden = !studio);
  if (house) {
    document.querySelector('[name="page"]').value = '/';
    const mode = document.getElementById('bannerLinkMode');
    if (mode.value === 'external' && !document.querySelector('[name="linkInput"]').value.trim()) {
      mode.value = 'none';
      bannerLinkFields();
    }
  }
}
document.getElementById('bannerSlot').addEventListener('change', bannerHouseFields);
document.getElementById('bannerMediaType').addEventListener('change', bannerHouseFields);
bannerHouseFields();
const bannerSizes = {leaderboard:'970 × 90 px', billboard:'970 × 250 px', sidebar:'300 × 250 px', mobile:'320 × 100 px', interstitial:'468 × 60 px'};
function bannerSizeHint() {
  const slot = document.getElementById('bannerSlot').value, type = document.getElementById('bannerPlacement').value;
  document.getElementById('bannerDimensions').textContent = 'Ajánlott képméret: ' + bannerSizes[type] + (slot === 'inline' ? ' · Listakártyához a 300 × 250 px ajánlott.' : '');
}
 document.getElementById('bannerSlot').addEventListener('change', bannerSizeHint);
document.getElementById('bannerPlacement').addEventListener('change', bannerSizeHint);
bannerSizeHint();
</script>
<?php else: ?>
<div class="tbl-card">
  <div class="row g-3 mb-3">
    <?php $bannersByPage = [];
     foreach ($banners as $b) { $legacyLoc = $BANNER_LEGACY_MAP[$b['page']??''] ?? []; $bannersByPage[$legacyLoc['page'] ?? ($b['page']??'*')][] = $b; }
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
      <thead class="table-light"><tr><th>Média</th><th>Név</th><th>Oldal</th><th>Típus</th><th>Állapot</th><th>Érvényesség</th><th>Műveletek</th></tr></thead>
      <tbody>
        <?php foreach ($banners as $b):
          $bActive = !empty($b['active']);
          $bExp = !empty($b['expiresAt']) && isExpired($b['expiresAt']);
          $bScheduled = !empty($b['startsAt']) && strtotime($b['startsAt']) > time();
        ?>
        <tr>
          <td style="width:80px"><?php if (($b['mediaType'] ?? '') === 'video'): ?>🎬 Videó<?php elseif (!empty($b['imageUrl'])): ?><img src="<?= h($b['imageUrl']) ?>" style="max-width:70px;max-height:35px;object-fit:contain;border-radius:.3rem" onerror="this.style.display='none'"><?php endif; ?></td>
          <td class="fw-bold"><?= h($b['name']) ?></td>
           <?php $bannerPage = $BANNER_LEGACY_MAP[$b['page']??''] ?? null; $bannerPageValue = $bannerPage['page'] ?? ($b['page']??'*'); $bannerSlotValue = $b['slot'] ?? ($bannerPage['slot'] ?? 'top'); ?>
           <td><span class="bc bc-cat"><?= h($BANNER_PAGES[$bannerPageValue] ?? $bannerPageValue) ?> · <?= $bannerSlotValue === 'house' ? 'Saját hirdetés' : h($bannerSlotValue) ?></span></td>
          <td class="small"><?= h($BANNER_TYPES[$b['placement']??''] ?? $b['placement']??'') ?></td>
          <td>
             <?php if (!$bActive): echo '<span class="bc bc-off">⏸️ Inaktív</span>';
             elseif ($bExp): echo '<span class="bc bc-exp">⌛ Lejárt</span>';
             elseif ($bScheduled): echo '<span class="bc bc-cat">🕒 Ütemezve</span>';
             else: echo '<span class="bc bc-ok">✅ Aktív</span>'; endif; ?>
          </td>
           <td class="small text-muted"><?= h($b['startsAt'] ?? 'Azonnal') ?> – <?= h($b['expiresAt'] ?? 'Nincs lejárat') ?></td>
          <td class="text-nowrap">
            <form method="post" action="?tab=banners&action=toggle&id=<?= h($b['id']) ?>" class="d-inline">
              <input type="hidden" name="_bannerCsrf" value="<?= h($bannerCsrfToken ?? '') ?>">
              <button type="submit" class="btn btn-sm btn-outline-secondary me-1" aria-label="Banner aktív állapotának váltása"><?= $bActive ? '⏸️' : '▶️' ?></button>
            </form>
            <a href="?tab=banners&action=edit&id=<?= $b['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <form method="post" action="?tab=banners&action=delete&id=<?= h($b['id']) ?>" class="d-inline" onsubmit="return confirm('Biztosan törli ezt a bannert?')">
              <input type="hidden" name="_bannerCsrf" value="<?= h($bannerCsrfToken ?? '') ?>">
              <button type="submit" class="btn btn-sm btn-outline-danger" aria-label="Banner törlése">🗑️</button>
            </form>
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
<?php $headerSettings = array_merge(readJson(DATA_DIR . 'site-settings.json'), readJson(SITECONFIG_FILE)); ?>
<div class="topbar"><h5 class="mb-0 fw-black" style="color:var(--navy)">📱 Fejléc és webhely beállítások</h5></div>
<div class="form-card">
  <form method="post">
    <p id="header-social" class="text-muted small">Itt módosítható a nyilvános fejléc szlogenje, telefonszáma, regisztrációs menüpontja és közösségi hivatkozásai. A négy közösségi ikon mindig látszik; URL nélkül nem kattintható.</p>
    <h6 class="fw-black mb-3" style="color:var(--navy)">🌐 Alap adatok</h6>
    <div class="row g-2 mb-4">
      <div class="col-md-6"><label class="form-label fw-bold">Webhely neve</label><input type="text" name="site_name" class="form-control mb-2" value="<?= h($settings['site_name']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Webhely tagline (nem a fejléc szlogenje)</label><input type="text" name="tagline" class="form-control mb-2" value="<?= h($settings['tagline']??'') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold" for="header_slogan">Fejléc szlogenje – minden képernyőn látható</label><input id="header_slogan" type="text" name="header_slogan" class="form-control mb-2" value="<?= h($headerSettings['slogan']??'Ide egy szakmester kell!') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Kapcsolati email</label><input type="email" name="contact_email" class="form-control mb-2" value="<?= h(($settings['contact_email']??'') ?: ($headerSettings['email']??'')) ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Fejléc telefonszáma</label><input type="text" name="contact_phone" class="form-control mb-2" value="<?= h($headerSettings['phone']??($settings['contact_phone']??'')) ?>"></div>
      <div class="col-12">
        <label class="form-label fw-bold">🛡️ Biztosítási kérelmek email-je <span class="badge bg-warning text-dark ms-1">Partner email</span></label>
        <input type="email" name="insurance_email" class="form-control mb-1" value="<?= h($settings['insurance_email']??'hajnal.luca@generalimail.hu') ?>" placeholder="hajnal.luca@generalimail.hu">
        <div class="form-text text-muted small">Erre a címre érkeznek az oldalról beküldött biztosítási ajánlatkérők. Ha partnert váltasz, csak írd át és mentsd el.</div>
      </div>
      <div class="col-12"><label class="form-label fw-bold">Lábléc megjegyzés</label><input type="text" name="footer_note" class="form-control mb-2" value="<?= h($settings['footer_note']??'') ?>"></div>
    </div>
    <h6 class="fw-black mb-3" style="color:var(--navy)">👤 Regisztrációs menü</h6>
    <div class="row g-2 mb-4">
      <div class="col-md-6"><label class="form-label fw-bold" for="header_registration_label">Menüpont felirata</label><input id="header_registration_label" type="text" name="header_registration_label" maxlength="60" class="form-control" value="<?= h($headerSettings['header_registration_label']??'Regisztráció') ?>"></div>
      <div class="col-md-6 d-flex align-items-center"><label class="form-check-label fw-bold"><input type="checkbox" name="header_registration_visible" value="1" class="form-check-input me-2" <?= ($headerSettings['header_registration_visible']??true) ? 'checked' : '' ?>>Regisztrációs menüpont megjelenítése</label></div>
      <div class="col-12 text-muted small">A szakember, munkakereső és megrendelő menüpont jelenleg a szüneteltetésről szóló oldalra vezet; ez a beállítás nem indítja el a regisztrációt.</div>
    </div>
    <h6 class="fw-black mb-3" style="color:var(--navy)">📱 Közösségi média linkek</h6>
    <div class="row g-2 mb-4">
      <div class="col-md-6"><label class="form-label fw-bold">Facebook</label><input type="url" name="facebook" class="form-control mb-2" placeholder="https://facebook.com/..." value="<?= h(($settings['facebook']??'') ?: ($headerSettings['facebook']??'')) ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Instagram</label><input type="url" name="instagram" class="form-control mb-2" placeholder="https://instagram.com/..." value="<?= h(($settings['instagram']??'') ?: ($headerSettings['instagram']??'')) ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">TikTok</label><input type="url" name="tiktok" class="form-control mb-2" placeholder="https://tiktok.com/@..." value="<?= h(($settings['tiktok']??'') ?: ($headerSettings['tiktok']??'')) ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">YouTube</label><input type="url" name="youtube" class="form-control mb-2" placeholder="https://youtube.com/..." value="<?= h(($settings['youtube']??'') ?: ($headerSettings['youtube']??'')) ?>"></div>
    </div>
    <h6 class="fw-black mb-3" style="color:var(--navy)">🔐 Admin jelszó csere</h6>
    <div class="alert alert-secondary rounded-3 small">
      Az adminjelszó nem szerepel a forráskódban. A módosításához a védett hitelesítési fájlt kell biztonságosan frissíteni; a régi munkameneteket a munkamenetkulcs cseréje érvényteleníti.
    </div>
    <button type="submit" name="save_settings" class="btn btn-orange px-5">💾 Beállítások mentése</button>
  </form>
</div>
<?php elseif ($tab === 'news' && canDo('news')):
  $editNews = ($action === 'edit' && $id)
    ? (current(array_filter($newsItems, fn($entry) => (int)($entry['id'] ?? 0) === $id)) ?: null)
    : null;
  if ($msgType === 'danger' && ($_POST['news_action'] ?? '') === 'save') {
    $savedMediaPath = $editNews['mediaPath'] ?? '';
    $editNews = [
      'id' => $id,
      'type' => $_POST['type'] ?? 'news',
      'title' => $_POST['title'] ?? '',
      'body' => $_POST['body'] ?? '',
      'mediaType' => $_POST['mediaType'] ?? 'none',
      'mediaPath' => $savedMediaPath,
      'linkLabel' => $_POST['linkLabel'] ?? '',
      'linkUrl' => $_POST['linkUrl'] ?? '',
      'expiresAt' => $_POST['expiresAt'] ?? '',
      'published' => isset($_POST['published']),
    ];
  }
  $expiresDisplay = $editNews['expiresAt'] ?? '';
  if ($expiresDisplay && !preg_match('/^\d{4}-\d\d-\d\dT\d\d:\d\d$/', $expiresDisplay)) {
    try { $expiresDisplay = (new DateTimeImmutable($expiresDisplay))->setTimezone(new DateTimeZone('Europe/Budapest'))->format('Y-m-d\TH:i'); }
    catch (Throwable $e) { $expiresDisplay = ''; }
  }
  $newsCsrf = hash_hmac('sha256', 'szakmester-news', (string)($_COOKIE[AUTH_COOKIE] ?? ''));
?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">📰 Hírek és ajánlatok (<?= count($newsItems) ?>)</h5>
  <a href="?tab=news&action=add" class="btn btn-orange btn-sm">+ Új bejegyzés</a>
</div>
  <p class="text-muted">A publikált hírek, ajánlatok és értesítések a főoldal „Hírek és ajánlatok” szakaszában jelennek meg. Kép vagy videó a meglévő, kis méretű kártyán belül jelenik meg. Ez <strong>nem</strong> küld e-mailt vagy push értesítést a látogatóknak.</p>
<?php if ($action === 'add' || $action === 'edit'): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-3" style="color:var(--navy)"><?= $action === 'edit' ? 'Bejegyzés szerkesztése' : 'Új hír, ajánlat vagy értesítés' ?></h5>
  <form method="post" action="?tab=news" enctype="multipart/form-data">
    <input type="hidden" name="csrf_token" value="<?= h($newsCsrf) ?>">
    <input type="hidden" name="news_action" value="save">
    <input type="hidden" name="news_id" value="<?= (int)($editNews['id'] ?? 0) ?>">
    <div class="row g-3">
      <div class="col-md-4"><label for="news-type" class="form-label fw-bold">Típus *</label>
        <select id="news-type" name="type" class="form-select" required>
          <?php foreach (['news'=>'Hír', 'offer'=>'Ajánlat', 'notice'=>'Értesítés'] as $key=>$label): ?>
          <option value="<?= $key ?>" <?= ($editNews['type'] ?? 'news') === $key ? 'selected' : '' ?>><?= $label ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="col-md-8"><label for="news-title" class="form-label fw-bold">Cím *</label>
        <input id="news-title" name="title" class="form-control" required minlength="3" maxlength="120" value="<?= h($editNews['title'] ?? '') ?>">
      </div>
      <div class="col-12"><label for="news-body" class="form-label fw-bold">Szöveg *</label>
        <textarea id="news-body" name="body" class="form-control" rows="6" required minlength="10" maxlength="4000"><?= h($editNews['body'] ?? '') ?></textarea>
      </div>
      <div class="col-md-4"><label for="news-media-type" class="form-label fw-bold">Média (opcionális)</label>
        <select id="news-media-type" name="mediaType" class="form-select">
          <?php foreach (['none'=>'Nincs – csak szöveg', 'image'=>'Kép', 'video'=>'Videó'] as $key=>$label): ?>
          <option value="<?= $key ?>" <?= ($editNews['mediaType'] ?? 'none') === $key ? 'selected' : '' ?>><?= $label ?></option>
          <?php endforeach; ?>
        </select>
      </div>
      <div class="col-md-8"><label for="news-media" class="form-label fw-bold">Kép vagy videó feltöltése</label>
        <input id="news-media" name="newsMedia" type="file" class="form-control" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm">
        <div class="form-text">Kép: javasolt 1200 × 675 px (16:9), JPG/PNG/WebP, legfeljebb 5 MB és 4096 × 4096 px. Videó: 16:9, MP4/WebM, legfeljebb 25 MB; rövid, webre tömörített felvétel ajánlott. A szerver korlátja alacsonyabb is lehet (egyszerre egy fájl: <?= h(ini_get('upload_max_filesize')) ?>, teljes kérés: <?= h(ini_get('post_max_size')) ?>); mindig a kisebb határ érvényes. A média a kártyán belül, legfeljebb 150 px magas sávban jelenik meg. Új fájl választása lecseréli a meglévőt; a „Nincs” választás eltávolítja a bejegyzésből.</div>
        <?php if (!empty($editNews['mediaPath']) && preg_match('~^/images/news/[a-f0-9]{32}\.(?:jpg|png|webp|mp4|webm)$~', $editNews['mediaPath'])): ?>
          <div class="form-text fw-bold">Jelenlegi fájl: <?= h(basename($editNews['mediaPath'])) ?></div>
          <?php if (($editNews['mediaType'] ?? '') === 'video'): ?>
            <video src="<?= h($editNews['mediaPath']) ?>" controls preload="metadata" style="display:block;width:100%;max-width:360px;max-height:150px;margin-top:8px;background:#f1f5f9"></video>
          <?php elseif (($editNews['mediaType'] ?? '') === 'image'): ?>
            <img src="<?= h($editNews['mediaPath']) ?>" alt="A bejegyzés jelenlegi képe" style="display:block;width:100%;max-width:360px;height:150px;object-fit:cover;margin-top:8px;border-radius:8px">
          <?php endif; ?>
        <?php endif; ?>
      </div>
      <div class="col-md-6"><label for="news-link-label" class="form-label fw-bold">Gomb felirata (opcionális)</label>
        <input id="news-link-label" name="linkLabel" class="form-control" maxlength="60" placeholder="Részletek" value="<?= h($editNews['linkLabel'] ?? '') ?>">
      </div>
      <div class="col-md-6"><label for="news-link-url" class="form-label fw-bold">Gomb hivatkozása (opcionális)</label>
        <input id="news-link-url" name="linkUrl" class="form-control" maxlength="500" placeholder="/arjegyzek vagy https://..." value="<?= h($editNews['linkUrl'] ?? '') ?>">
      </div>
      <div class="col-md-6"><label for="news-expiry" class="form-label fw-bold">Lejárat (opcionális)</label>
        <input id="news-expiry" type="datetime-local" name="expiresAt" class="form-control" value="<?= h($expiresDisplay) ?>">
        <div class="form-text">Magyarországi idő szerint. Lejárat után automatikusan eltűnik.</div>
      </div>
      <div class="col-md-6 d-flex align-items-center"><label class="form-check mt-3">
        <input type="checkbox" name="published" class="form-check-input" <?= !empty($editNews['published']) ? 'checked' : '' ?>>
        <span class="form-check-label fw-bold">Közzététel mentéskor</span>
      </label></div>
    </div>
    <div class="mt-4 d-flex gap-2">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=news" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>
<?php endif; ?>
<div class="tbl-card">
  <div class="table-responsive">
    <table class="table table-hover align-middle">
      <thead class="table-light"><tr><th>Típus</th><th>Cím</th><th>Állapot</th><th>Lejárat</th><th>Létrehozva</th><th>Műveletek</th></tr></thead>
      <tbody>
        <?php foreach (array_reverse($newsItems) as $entry):
          $entryId = (int)($entry['id'] ?? 0);
          $typeLabel = ['news'=>'Hír', 'offer'=>'Ajánlat', 'notice'=>'Értesítés'][$entry['type'] ?? 'news'] ?? 'Hír';
          $expired = !empty($entry['expiresAt']) && strtotime($entry['expiresAt']) < time();
        ?>
        <tr>
          <td><?= h($typeLabel) ?></td>
          <td class="fw-bold"><?= h($entry['title'] ?? '') ?><br><small class="text-muted"><?= h(mb_strimwidth($entry['body'] ?? '', 0, 90, '…')) ?></small></td>
          <td><?= $expired ? '<span class="bc bc-pend">Lejárt</span>' : (!empty($entry['published']) ? '<span class="bc bc-ok">Publikált</span>' : '<span class="bc bc-pend">Vázlat</span>') ?></td>
          <td class="small"><?= h($entry['expiresAt'] ? (new DateTimeImmutable($entry['expiresAt']))->setTimezone(new DateTimeZone('Europe/Budapest'))->format('Y.m.d. H:i') : 'Nincs') ?></td>
          <td class="small"><?= h(substr($entry['createdAt'] ?? '', 0, 10)) ?></td>
          <td class="text-nowrap">
            <a href="?tab=news&action=edit&id=<?= $entryId ?>" class="btn btn-sm btn-outline-primary me-1">✏️ Szerkesztés</a>
            <form method="post" action="?tab=news" class="d-inline">
              <input type="hidden" name="csrf_token" value="<?= h($newsCsrf) ?>">
              <input type="hidden" name="news_action" value="toggle">
              <input type="hidden" name="news_id" value="<?= $entryId ?>">
              <button class="btn btn-sm btn-outline-secondary me-1"><?= !empty($entry['published']) ? 'Elrejt' : 'Közzétesz' ?></button>
            </form>
            <form method="post" action="?tab=news" class="d-inline" onsubmit="return confirm('Biztosan törli ezt a bejegyzést?')">
              <input type="hidden" name="csrf_token" value="<?= h($newsCsrf) ?>">
              <input type="hidden" name="news_action" value="delete">
              <input type="hidden" name="news_id" value="<?= $entryId ?>">
              <button class="btn btn-sm btn-outline-danger">🗑️ Törlés</button>
            </form>
          </td>
        </tr>
        <?php endforeach; ?>
        <?php if (!$newsItems): ?><tr><td colspan="6" class="text-center text-muted py-4">Még nincs bejegyzés. Hozza létre az első hírt vagy ajánlatot!</td></tr><?php endif; ?>
      </tbody>
    </table>
  </div>
</div>
<?php elseif ($tab === 'pricing' && isAdmin()):
  $pricing = readJson(is_file(PRICING_FILE) ? PRICING_FILE : PRICING_DEFAULT_FILE);
  $planRows = array_merge($pricing['plans'] ?? [], [$pricing['lucky'] ?? []]);
?>
<div class="topbar"><h5 class="mb-0 fw-black" style="color:var(--navy)">🏷️ Árjegyzék szerkesztése</h5></div>
<div class="alert alert-info">A csomagok ára csak itt, az adminban látható; a nyilvános oldalon nem jelenik meg. Az első három csomag egymás mellett jelenik meg, a negyedik, Szerencsés csomag külön vízszintes blokkban.</div>
<form method="post" action="?tab=pricing">
  <input type="hidden" name="csrf_token" value="<?= h(hash_hmac('sha256', 'szakmester-pricing', (string)($_COOKIE[AUTH_COOKIE] ?? ''))) ?>">
  <?php foreach (range(0, 3) as $i):
    $plan = $planRows[$i] ?? [];
  ?>
  <div class="form-card mb-4">
    <h6 class="fw-black mb-3" style="color:var(--navy)">Csomag <?= $i + 1 ?><?= $i === 3 ? ' · Szerencsés (vízszintes)' : '' ?></h6>
    <div class="row g-3">
      <div class="col-md-6"><label class="form-label fw-bold">Név</label><input class="form-control" required maxlength="80" name="plans[<?= $i ?>][name]" value="<?= h($plan['name'] ?? '') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Meta slug (egyedi, kisbetűs)</label><input class="form-control" required maxlength="80" pattern="[a-z0-9]+(-[a-z0-9]+)*" name="plans[<?= $i ?>][slug]" value="<?= h($plan['slug'] ?? '') ?>"></div>
      <div class="col-12"><label class="form-label fw-bold">Rövid leírás</label><textarea class="form-control" required maxlength="400" name="plans[<?= $i ?>][description]"><?= h($plan['description'] ?? '') ?></textarea></div>
      <div class="col-md-6"><label class="form-label fw-bold">Havidíj (nyilvánosan megjelenik)</label><input class="form-control" maxlength="80" name="plans[<?= $i ?>][price]" value="<?= h($plan['price'] ?? '') ?>" placeholder="Például: 1 100 Ft/hó"></div>
      <div class="col-12"><label class="form-label fw-bold">Mit tartalmaz? (funkciónként egy sor)</label><textarea class="form-control" required name="plans[<?= $i ?>][features]"><?= h(implode("\n", $plan['features'] ?? [])) ?></textarea></div>
      <div class="col-md-6"><label class="form-label fw-bold">Meta cím (csomagadat)</label><input class="form-control" maxlength="150" name="plans[<?= $i ?>][metaTitle]" value="<?= h($plan['metaTitle'] ?? '') ?>"></div>
      <div class="col-md-6"><label class="form-label fw-bold">Meta leírás</label><input class="form-control" maxlength="300" name="plans[<?= $i ?>][metaDescription]" value="<?= h($plan['metaDescription'] ?? '') ?>"></div>
    </div>
  </div>
  <?php endforeach; ?>
  <button type="submit" name="save_pricing" value="1" class="btn btn-orange px-5">💾 Árjegyzék mentése</button>
</form>
<?php elseif ($tab === 'info-strip' && isAdmin()):
  $privateInfo = readJson(SITECONFIG_FILE);
  $publicInfo = readJson(DATA_DIR . 'site-settings.json');
  $currentMessages = $publicInfo['info_messages'] ?? $privateInfo['info_messages'] ?? [
    '🔨 Szakmakategóriák és a Magyarország-térkép egy helyen.',
    '💡 Tippek és trükkök otthoni felújításhoz – nézze meg cikkeinket!',
    '📋 A nyilvános hirdetések és regisztrációk átmenetileg szünetelnek.',
  ];
?>
<div class="topbar"><h5 class="mb-0 fw-black" style="color:var(--navy)">📣 Infósáv szerkesztése</h5></div>
<div class="form-card mb-4">
  <h5 class="fw-black mb-2" style="color:var(--navy)">Felső narancssárga infósáv</h5>
  <p class="text-muted">Az üzenetek felváltva jelennek meg a fejléc alatt. Soronként egy szöveget írjon be (1–12 üzenet, legfeljebb 200 karakter/üzenet).</p>
  <form method="post" action="?tab=info-strip">
    <input type="hidden" name="csrf_token" value="<?= h(hash_hmac('sha256', 'szakmester-info-strip', (string)($_COOKIE[AUTH_COOKIE] ?? ''))) ?>">
    <label for="info-strip-messages" class="form-label fw-bold">Infósáv üzenetei</label>
    <textarea id="info-strip-messages" name="info_messages" class="form-control" rows="8" required><?= h($msgType === 'danger' && isset($_POST['info_messages']) && is_string($_POST['info_messages']) ? $_POST['info_messages'] : implode("\n", $currentMessages)) ?></textarea>
    <p class="form-text">Mentés után frissítse újra a nyilvános oldalt az üzenetek ellenőrzéséhez.</p>
    <button type="submit" name="save_info_strip" value="1" class="btn btn-orange px-5">💾 Infósáv mentése</button>
  </form>
</div>
<?php elseif ($tab === 'content' && isAdmin()):
  $siteConfig = readJson(SITECONFIG_FILE);
  $heroDefaultData = readJson(DATA_DIR . 'home-hero-defaults.json');
  $heroDefaultEntries = $heroDefaultData['entries'] ?? [];
  $heroStoredEntries = $siteConfig['homeHero']['entries'] ?? [];
  $heroStoredById = [];
  if (is_array($heroStoredEntries)) {
      foreach ($heroStoredEntries as $heroStoredEntry) {
          if (is_array($heroStoredEntry) && is_string($heroStoredEntry['id'] ?? null)) $heroStoredById[$heroStoredEntry['id']] = $heroStoredEntry;
      }
  }
  $heroSubmittedEntries = isset($_POST['save_home_hero']) && is_array($_POST['hero'] ?? null) ? $_POST['hero'] : [];
  $heroDestinations = [
      'master' => '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester',
      'jobs' => '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok',
      'worker' => '/allasborze-allashirdetesek-allas-kereses',
      'ads' => '/mesterek-hirdetesei',
      'shop' => '/webshop',
  ];
?>
<div class="topbar"><h5 class="mb-0 fw-black" style="color:var(--navy)">✏️ Oldaltartalom szerkesztése</h5></div>

<div class="form-card mb-4">
  <h6 class="fw-black mb-3" style="color:var(--navy)">Főoldal és biztosítás</h6>
  <p class="text-muted">Az infósáv üzeneteit a külön <a href="?tab=info-strip">Infósáv</a> menüpontban találja.</p>
  <form method="post">
    <div class="row g-2 mb-3">
      <div class="col-md-6">
        <label class="form-label fw-bold">Telefonszám (megjelenítés)</label>
        <input type="text" name="phone" class="form-control" value="<?= h($siteConfig['phone']??'+36 30 654 7123') ?>" placeholder="+36 30 654 7123">
        <div class="form-text">A +36-os formátumot hagyja, automatikusan generálódik a tel: href.</div>
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">E-mail cím (általános)</label>
        <input type="email" name="email" class="form-control" value="<?= h($siteConfig['email']??'info@szakmester.hu') ?>">
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Biztosítási ajánlatkérések címzettje</label>
        <input type="email" name="insurance_email" class="form-control" value="<?= h($siteConfig['insurance_email']??'info@szakmester.hu') ?>">
        <div class="form-text">Az ajánlatkérő űrlap erre az e-mail címre továbbítja a kéréseket.</div>
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Székhely cím</label>
        <input type="text" name="address" class="form-control" value="<?= h($siteConfig['address']??'1111 Budapest, Szakmester utca 1.') ?>">
      </div>
    </div>
    <div class="row g-2 mb-3">
      <div class="col-12">
        <label class="form-label fw-bold">Szlogen a fejlécben</label>
        <input type="text" name="slogan" maxlength="120" class="form-control" value="<?= h($siteConfig['slogan']??'Ide egy szakmester kell!') ?>">
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Biztosítós blokk címe</label>
        <input type="text" name="insurance_title" maxlength="160" class="form-control" value="<?= h($siteConfig['insurance_title']??'Védett szakember = sikeres vállalkozás') ?>">
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Biztosítós blokk leírása</label>
        <textarea name="insurance_description" class="form-control" rows="3" maxlength="600"><?= h($siteConfig['insurance_description']??'Felelősségbiztosítás nélkül minden munkánál kockázatot vállal. Kérjen tájékoztatást az elérhető biztosítási lehetőségekről.') ?></textarea>
      </div>
    </div>
    <div class="alert alert-info small rounded-3">
      A módosítások mentés után a nyilvános oldalon, újratöltéskor megjelennek. A hirdetési és profilbeküldések ettől nem nyílnak meg.
    </div>
    <button type="submit" name="save_contact" class="btn btn-orange px-5">💾 Oldaltartalom mentése</button>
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

<div class="form-card" id="home-hero">
  <h6 class="fw-black mb-2" style="color:var(--navy)">Főoldali hősáv — öt szerkeszthető irány</h6>
  <p class="text-muted">Mindegyik panel saját menüfeliratot, címet, leírást, képet vagy videót kap. A céloldalak kötöttek, így a hirdetési és regisztrációs útvonalak nem változnak.</p>
  <?php if (!empty($homeHeroSaveError)): ?>
    <div class="alert alert-danger rounded-3" role="alert"><?= h($homeHeroSaveError) ?></div>
  <?php elseif (!empty($msgType) && $msgType === 'success' && isset($_POST['save_home_hero'])): ?>
    <div class="alert alert-success rounded-3" role="status"><?= h($msg ?? 'A főoldali menük mentése sikerült.') ?></div>
  <?php endif; ?>
  <form method="post" enctype="multipart/form-data" action="?tab=content#home-hero">
    <input type="hidden" name="csrf_token" value="<?= h(hash_hmac('sha256', 'szakmester-home-hero', (string)($_COOKIE[AUTH_COOKIE] ?? ''))) ?>">
    <?php foreach ($heroDefaultEntries as $heroIndex => $defaultEntry): ?>
    <?php
      $heroId = is_string($defaultEntry['id'] ?? null) ? $defaultEntry['id'] : '';
      if ($heroId === '' || !isset($heroDestinations[$heroId])) continue;
      $heroEntry = array_merge($defaultEntry, $heroStoredById[$heroId] ?? []);
      foreach (['tileZoom', 'mediaZoom'] as $heroZoomField) {
          if (!is_int($heroEntry[$heroZoomField] ?? null) || $heroEntry[$heroZoomField] < 50 || $heroEntry[$heroZoomField] > 200) {
              $heroEntry[$heroZoomField] = 100;
          }
      }
      foreach (['label', 'eyebrow', 'heading', 'description', 'cta'] as $heroTextField) {
          if (!is_string($heroEntry[$heroTextField] ?? null)) $heroEntry[$heroTextField] = (string)($defaultEntry[$heroTextField] ?? '');
      }
      if (!empty($heroSubmittedEntries[$heroId]) && is_array($heroSubmittedEntries[$heroId])) {
          foreach (['label', 'eyebrow', 'heading', 'description', 'cta'] as $heroTextField) {
              if (is_string($heroSubmittedEntries[$heroId][$heroTextField] ?? null)) $heroEntry[$heroTextField] = $heroSubmittedEntries[$heroId][$heroTextField];
          }
          if (is_array($heroSubmittedEntries[$heroId]['compactLabel'] ?? null)) {
              $heroEntry['compactLabel'] = array_values(array_filter($heroSubmittedEntries[$heroId]['compactLabel'], 'is_string'));
          }
      }
      if (!isset($heroEntry['compactLabel']) || !is_array($heroEntry['compactLabel'])) $heroEntry['compactLabel'] = $defaultEntry['compactLabel'] ?? [$defaultEntry['label']];
      $heroEntry['compactLabel'] = array_values(array_filter($heroEntry['compactLabel'], 'is_string'));
      if (empty($heroEntry['compactLabel'])) $heroEntry['compactLabel'] = $defaultEntry['compactLabel'] ?? [$defaultEntry['label']];
      $heroEntry['tileImage'] = homeHeroSafeMediaPath($heroEntry['tileImage'] ?? null, 'image')
          ? $heroEntry['tileImage'] : $defaultEntry['tileImage'];
      $heroMediaType = in_array($heroEntry['mediaType'] ?? null, ['image', 'video'], true) ? $heroEntry['mediaType'] : 'image';
      if (!homeHeroSafeMediaPath($heroEntry['mediaUrl'] ?? null, $heroMediaType)) {
          $heroMediaType = $defaultEntry['mediaType'];
          $heroEntry['mediaUrl'] = $defaultEntry['mediaUrl'];
      }
    ?>
    <div class="card mb-4 border-0 bg-light rounded-3">
      <div class="card-body p-3 p-md-4">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
          <div>
            <h6 class="fw-bold mb-1" style="color:var(--navy)">0<?= (int)$heroIndex + 1 ?> · <?= h($defaultEntry['label']) ?></h6>
            <span class="small text-muted">Rögzített céloldal: <?= h($heroDestinations[$heroId]) ?></span>
          </div>
        </div>
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label fw-bold small">Menünév</label>
            <input type="text" name="hero[<?= h($heroId) ?>][label]" class="form-control" maxlength="45" required value="<?= h($heroEntry['label'] ?? '') ?>">
          </div>
          <div class="col-md-6">
            <label class="form-label fw-bold small">Rövid felirat a keskeny oszlopon (legfeljebb két sor)</label>
            <?php for ($compactLine = 0; $compactLine < 2; $compactLine++): ?>
              <input type="text" name="hero[<?= h($heroId) ?>][compactLabel][]" class="form-control form-control-sm mb-1" maxlength="24" <?= $compactLine === 0 ? 'required' : '' ?> aria-label="<?= h($defaultEntry['label']) ?> rövid felirat <?= $compactLine + 1 ?>. sora" placeholder="<?= $compactLine === 0 ? 'Első sor' : 'Második sor, opcionális' ?>" value="<?= h($heroEntry['compactLabel'][$compactLine] ?? '') ?>">
            <?php endfor; ?>
          </div>
          <div class="col-12 col-lg-5">
            <label class="form-label fw-bold small">Menü képe</label>
            <div class="hero-zoom-preview rounded-3 mb-2" style="height:140px;overflow:hidden;background:#e2e8f0">
              <img data-zoom-preview="tile" src="<?= h('../' . $heroEntry['tileImage']) ?>" alt="" loading="lazy" class="d-block" style="width:100%;height:100%;object-fit:cover;transform:scale(<?= h((string)($heroEntry['tileZoom'] / 100)) ?>);transition:transform .12s ease">
            </div>
            <label class="form-label small mb-1" for="hero-tile-zoom-<?= h($heroId) ?>">Menükép nagyítása</label>
            <div class="d-flex align-items-center gap-2 mb-2">
              <input id="hero-tile-zoom-<?= h($heroId) ?>" type="range" name="hero[<?= h($heroId) ?>][tileZoom]" class="form-range mb-0" min="50" max="200" step="1" value="<?= h((string)$heroEntry['tileZoom']) ?>" data-zoom-control="tile">
              <output class="small fw-bold text-nowrap" data-zoom-value><?= h((string)$heroEntry['tileZoom']) ?>%</output>
            </div>
            <input type="file" name="hero_tile[<?= h($heroId) ?>]" class="form-control form-control-sm" accept="image/jpeg,image/png,image/webp">
            <div class="form-text">JPG, PNG vagy WebP · legfeljebb 8 MB. Ha nem választ új fájlt, marad a jelenlegi.</div>
          </div>
          <div class="col-12 col-lg-7">
            <label class="form-label fw-bold small">A kiválasztott tartalom — <?= h($heroMediaType === 'video' ? 'videó' : 'kép') ?></label>
            <div class="hero-zoom-preview rounded-3 mb-2" style="height:140px;overflow:hidden;background:#111827">
              <?php if ($heroMediaType === 'video'): ?>
                <video data-zoom-preview="media" src="<?= h('../' . $heroEntry['mediaUrl']) ?>" controls preload="metadata" class="d-block" style="width:100%;height:100%;object-fit:cover;transform:scale(<?= h((string)($heroEntry['mediaZoom'] / 100)) ?>);transition:transform .12s ease"></video>
              <?php else: ?>
                <img data-zoom-preview="media" src="<?= h('../' . $heroEntry['mediaUrl']) ?>" alt="" loading="lazy" class="d-block" style="width:100%;height:100%;object-fit:cover;transform:scale(<?= h((string)($heroEntry['mediaZoom'] / 100)) ?>);transition:transform .12s ease">
              <?php endif; ?>
            </div>
            <label class="form-label small mb-1" for="hero-media-zoom-<?= h($heroId) ?>">Tartalom nagyítása</label>
            <div class="d-flex align-items-center gap-2 mb-2">
              <input id="hero-media-zoom-<?= h($heroId) ?>" type="range" name="hero[<?= h($heroId) ?>][mediaZoom]" class="form-range mb-0" min="50" max="200" step="1" value="<?= h((string)$heroEntry['mediaZoom']) ?>" data-zoom-control="media">
              <output class="small fw-bold text-nowrap" data-zoom-value><?= h((string)$heroEntry['mediaZoom']) ?>%</output>
            </div>
            <input type="file" name="hero_media[<?= h($heroId) ?>]" class="form-control form-control-sm" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm">
            <div class="form-text">JPG / PNG / WebP legfeljebb 8 MB · MP4 / WebM legfeljebb 25 MB. Az új fájl típusa dönti el, kép vagy videó jelenik meg.</div>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-bold small">Kis címsor</label>
            <input type="text" name="hero[<?= h($heroId) ?>][eyebrow]" class="form-control" maxlength="80" value="<?= h($heroEntry['eyebrow'] ?? '') ?>">
          </div>
          <div class="col-md-6">
            <label class="form-label fw-bold small">Főcím</label>
            <input type="text" name="hero[<?= h($heroId) ?>][heading]" class="form-control" maxlength="110" required value="<?= h($heroEntry['heading'] ?? '') ?>">
          </div>
          <div class="col-12">
            <label class="form-label fw-bold small">Leírás</label>
            <textarea name="hero[<?= h($heroId) ?>][description]" class="form-control" rows="3" maxlength="600"><?= h($heroEntry['description'] ?? '') ?></textarea>
          </div>
          <div class="col-md-6">
            <label class="form-label fw-bold small">Gomb felirata</label>
            <input type="text" name="hero[<?= h($heroId) ?>][cta]" class="form-control" maxlength="55" required value="<?= h($heroEntry['cta'] ?? '') ?>">
          </div>
        </div>
      </div>
    </div>
    <?php endforeach; ?>
    <div class="alert alert-info small rounded-3">A mentés megőrzi a védett admin-adatokat, és nem írja át a régi sliderbeállításokat.</div>
    <button type="submit" name="save_home_hero" value="1" class="btn btn-orange px-5">Főoldali menük mentése</button>
  </form>
  <script>
    document.querySelectorAll('#home-hero [data-zoom-control]').forEach(function (control) {
      var card = control.closest('.card');
      var output = control.parentElement.querySelector('[data-zoom-value]');
      function updateZoom() {
        var percentage = Number(control.value);
        if (output) output.value = percentage + '%';
        var preview = card && card.querySelector('[data-zoom-preview="' + control.dataset.zoomControl + '"]');
        if (preview) preview.style.transform = 'scale(' + (percentage / 100) + ')';
      }
      control.addEventListener('input', updateZoom);
      control.addEventListener('change', updateZoom);
      updateZoom();
    });
    document.querySelectorAll('#home-hero input[type="file"]').forEach(function (fileInput) {
      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file || !/^image\/(jpeg|png|webp)$/i.test(file.type)) return;
        var kind = fileInput.name.indexOf('hero_tile[') === 0 ? 'tile' : 'media';
        var card = fileInput.closest('.card');
        var preview = card && card.querySelector('[data-zoom-preview="' + kind + '"]');
        if (!preview) return;
        if (preview.tagName !== 'IMG') {
          var imagePreview = document.createElement('img');
          imagePreview.className = preview.className;
          imagePreview.style.cssText = preview.style.cssText;
          imagePreview.alt = '';
          imagePreview.dataset.zoomPreview = kind;
          preview.replaceWith(imagePreview);
          preview = imagePreview;
        }
        preview.src = URL.createObjectURL(file);
      });
    });
  </script>
</div>
<?php elseif ($tab === 'analytics' && isAdmin()):
// ── Analytics adatok betöltése és aggregálása ──────────────────────────────
$analyticsFile = ADM_DIR . 'analytics.json';
require_once __DIR__ . '/../php/analytics-storage.php';
$analyticsHistory = szAnalyticsReadHistory(ADM_DIR);
$events = $analyticsHistory['events'];

// Összesítések
$today       = date('Y-m-d');
$firstDay    = date('Y-m-d', strtotime('-29 days'));
$events     = array_values(array_filter($events, static fn($e) =>
    is_array($e) && ($e['date'] ?? '') >= $firstDay && ($e['date'] ?? '') <= $today
));
$yesterday   = date('Y-m-d', strtotime('-1 day'));
$last7days   = [];
for ($i = 6; $i >= 0; $i--) $last7days[] = date('Y-m-d', strtotime("-{$i} days"));
$last30days  = [];
for ($i = 29; $i >= 0; $i--) $last30days[] = date('Y-m-d', strtotime("-{$i} days"));

// Napi bontás
$byDay     = [];
$byCountry = [];
$byDevice  = [];
$byPlatform = [
    'windows' => ['views'=>0, 'sessions'=>[]],
    'linux'   => ['views'=>0, 'sessions'=>[]],
    'apple'   => ['views'=>0, 'sessions'=>[]],
    'android' => ['views'=>0, 'sessions'=>[]],
    'other'   => ['views'=>0, 'sessions'=>[]],
    'unknown' => ['views'=>0, 'sessions'=>[]],
];
$byBrowser = [
    'chrome'  => ['views'=>0, 'sessions'=>[]],
    'safari'  => ['views'=>0, 'sessions'=>[]],
    'opera'   => ['views'=>0, 'sessions'=>[]],
    'firefox' => ['views'=>0, 'sessions'=>[]],
    'edge'    => ['views'=>0, 'sessions'=>[]],
    'samsung' => ['views'=>0, 'sessions'=>[]],
    'other'   => ['views'=>0, 'sessions'=>[]],
    'unknown' => ['views'=>0, 'sessions'=>[]],
];
$byPage    = [];
$pagesByCountry = [];
$byRefCat  = [];
$sessions  = [];

$ownerSeenAnalyticsEvents=[];
foreach ($events as $e) {
    if(($e['type']??'')==='duration' && (int)($e['duration']??0)===0)continue;
    $ownerEventId=(string)($e['eventId']??'');
    if($ownerEventId!=='' && isset($ownerSeenAnalyticsEvents[$ownerEventId]))continue;
    if($ownerEventId!=='')$ownerSeenAnalyticsEvents[$ownerEventId]=true;
    $d  = $e['date'] ?? '';
    $s  = $e['session'] ?? '';
    $dur = (int)($e['duration'] ?? 0);
    $cc  = $e['country'] ?? 'unknown';
    $cn  = $e['country_name'] ?? $cc;
    $dev = $e['device'] ?? 'desktop';
    $pg  = $e['page'] ?? '/';
    $rc  = $e['ref_cat'] ?? 'direct';

    if (!isset($byDay[$d])) $byDay[$d] = ['visits'=>0,'sessions'=>[],'duration_sum'=>0,'duration_cnt'=>0];
    if ($dur > 0) { $byDay[$d]['duration_sum'] += $dur; $byDay[$d]['duration_cnt']++; }

    // A tracker egy belépési és egy időtartam-eseményt küldhet oldalanként.
    // A látogatásokat, oldalak és eszközök megtekintéseit csak belépéskor számoljuk.
    if ($dur === 0) {
        $byDay[$d]['visits']++;
        if ($s !== '') $byDay[$d]['sessions'][$s] = true;
        if (!isset($byCountry[$cc])) $byCountry[$cc] = ['name'=>$cn,'count'=>0];
        $byCountry[$cc]['count']++;
        $byDevice[$dev] = ($byDevice[$dev] ?? 0) + 1;
        $platform = $e['platform'] ?? 'unknown';
        if (!is_string($platform) || !isset($byPlatform[$platform])) $platform = 'unknown';
        $byPlatform[$platform]['views']++;
        if ($s !== '') $byPlatform[$platform]['sessions'][$s] = true;
        $browser = $e['browser'] ?? 'unknown';
        if (!is_string($browser) || !isset($byBrowser[$browser])) $browser = 'unknown';
        $byBrowser[$browser]['views']++;
        if ($s !== '') $byBrowser[$browser]['sessions'][$s] = true;
        // A statikus oldal belső útvonalai /#/oldal formájúak.
        $hashRoute = strpos($pg, '#/');
        $pgKey = $hashRoute === false ? (preg_split('/[?#]/', $pg)[0] ?: '/') : substr($pg, $hashRoute + 1);
        $pgKey = preg_split('/[?#]/', $pgKey)[0] ?: '/';
        $byPage[$pgKey] = ($byPage[$pgKey] ?? 0) + 1;
        $pagesByCountry[$cc][$pgKey] = ($pagesByCountry[$cc][$pgKey] ?? 0) + 1;
        $byRefCat[$rc] = ($byRefCat[$rc] ?? 0) + 1;
    }

}

uasort($byCountry,static fn($a,$b)=>$b['count']<=>$a['count']);
arsort($byPage);
$selectedCountry = is_string($_GET['country'] ?? null) ? $_GET['country'] : '';
if (!isset($byCountry[$selectedCountry])) $selectedCountry = '';
$selectedCountryName = $selectedCountry !== ''
    ? (['CZ'=>'Csehország','PL'=>'Lengyelország','unknown'=>'Ismeretlen'][$selectedCountry] ?? $byCountry[$selectedCountry]['name'])
    : 'Összes ország';
$countryPages = $selectedCountry !== '' ? ($pagesByCountry[$selectedCountry] ?? []) : $byPage;
arsort($countryPages);

$todayData = $byDay[$today] ?? ['visits'=>0,'sessions'=>[],'duration_sum'=>0,'duration_cnt'=>0];
$yesterData = $byDay[$yesterday] ?? ['visits'=>0,'sessions'=>[],'duration_sum'=>0,'duration_cnt'=>0];
$todayVisits   = $todayData['visits'];
$todaySessions = count($todayData['sessions']);
$todayAvgDur   = $todayData['duration_cnt'] > 0 ? round($todayData['duration_sum'] / $todayData['duration_cnt']) : 0;

$totalVisits = array_sum(array_column($byDay, 'visits'));
$totalSessions = count(array_unique(array_filter(array_column(array_filter($events, static fn($e)=>(int)($e['duration']??0)===0 && ($e['type']??'')!=='duration'), 'session'), static fn($s)=>is_string($s)&&$s!=='')));

// Legutóbbi 15 látogató
$recent = array_slice(array_reverse($events), 0, 15);

// Heti max (bar chart skálázáshoz)
$weekMax = 1;
foreach ($last7days as $d) { if (($byDay[$d]['visits'] ?? 0) > $weekMax) $weekMax = $byDay[$d]['visits']; }
$chartMax = 1;
$chartTotal = 0;
foreach ($last30days as $d) {
    $count = $byDay[$d]['visits'] ?? 0;
    $chartMax = max($chartMax, $count);
    $chartTotal += $count;
}

$refLabels = ['direct'=>'Közvetlen','search'=>'Keresőből','social'=>'Közösségi','referral'=>'Más oldalról'];
$platformLabels = [
    'windows' => 'Windows', 'linux' => 'Linux', 'apple' => 'Apple (macOS / iOS)',
    'android' => 'Android', 'other' => 'Egyéb', 'unknown' => 'Korábbi / ismeretlen',
];
$platformIcons = ['windows'=>'🪟','linux'=>'🐧','apple'=>'🍎','android'=>'🤖','other'=>'💻','unknown'=>'❔'];
$platformColors = ['windows'=>'#1e3a8a','linux'=>'#475569','apple'=>'#7c3aed','android'=>'#16a34a','other'=>'#0284c7','unknown'=>'#94a3b8'];
$platformTotal = array_sum(array_column($byPlatform, 'views'));
$browserLabels = [
    'chrome'=>'Google Chrome', 'safari'=>'Safari', 'opera'=>'Opera',
    'firefox'=>'Firefox', 'edge'=>'Microsoft Edge', 'samsung'=>'Samsung Internet',
    'other'=>'Egyéb', 'unknown'=>'Korábbi / ismeretlen',
];
$browserColors = [
    'chrome'=>'#4285f4', 'safari'=>'#0ea5e9', 'opera'=>'#dc2626',
    'firefox'=>'#f97316', 'edge'=>'#0d9488', 'samsung'=>'#7c3aed',
    'other'=>'#64748b', 'unknown'=>'#94a3b8',
];
$browserTotal = array_sum(array_column($byBrowser, 'views'));
?>
<div class="topbar" style="justify-content:space-between;align-items:center">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">📈 Analitika</h5>
  <span class="text-muted small">Utolsó 30 nap — <?= count($events) ?> esemény</span>
</div>

<?php require __DIR__ . '/../php/analytics-history-panel.php'; ?>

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

<!-- ── NAPI OLDALMEGTEKINTÉSEK ───────────────────────────────────────────── -->
<div class="form-card mb-3" style="max-width:none">
  <h6 class="fw-black mb-1" style="color:var(--navy)">📊 Napi látogatások – utolsó 30 nap</h6>
  <p class="text-muted small mb-3"><?= number_format($chartTotal,0,',',' ') ?> oldalmegnyitás · egy megnyitás egyszer számít, az időmérési események nélkül. Az ábra a megőrzött analitikai adatokból készül.</p>
  <?php if ($chartTotal): ?>
  <div style="overflow-x:auto">
    <svg viewBox="0 0 960 225" aria-hidden="true" focusable="false" style="display:block;min-width:620px;width:100%;height:auto">
      <line x1="42" y1="40" x2="950" y2="40" stroke="#e2e8f0" stroke-dasharray="4 4"/>
      <line x1="42" y1="185" x2="950" y2="185" stroke="#94a3b8"/>
      <text x="36" y="45" text-anchor="end" fill="#64748b" font-size="12"><?= $chartMax ?></text>
      <text x="36" y="189" text-anchor="end" fill="#64748b" font-size="12">0</text>
      <?php foreach ($last30days as $index => $date):
        $visits = $byDay[$date]['visits'] ?? 0;
        $height = round($visits / $chartMax * 145, 2);
        $x = 46 + $index * 30;
        $y = 185 - $height;
      ?>
      <rect x="<?= $x ?>" y="<?= $y ?>" width="20" height="<?= $height ?>" rx="3" fill="#1e3a8a">
        <title><?= h($date) ?>: <?= $visits ?> oldalmegnyitás</title>
      </rect>
      <?php if ($index % 5 === 0 || $index === 29): ?>
      <text x="<?= $x + 10 ?>" y="210" text-anchor="middle" fill="#64748b" font-size="12"><?= h(date('m.d.', strtotime($date))) ?></text>
      <?php endif; ?>
      <?php endforeach; ?>
    </svg>
  </div>
  <table class="visually-hidden">
    <caption>Napi oldalmegtekintések az utolsó 30 napban</caption>
    <thead><tr><th>Dátum</th><th>Oldalmegtekintések</th></tr></thead>
    <tbody>
      <?php foreach ($last30days as $date): ?>
      <tr><td><?= h($date) ?></td><td><?= (int)($byDay[$date]['visits'] ?? 0) ?></td></tr>
      <?php endforeach; ?>
    </tbody>
  </table>
  <?php else: ?>
  <p class="text-muted mb-0">Még nincs oldalmegnyitás az elmúlt 30 napban.</p>
  <?php endif; ?>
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

<!-- ── PLATFORMOK ────────────────────────────────────────────────────────── -->
<div class="form-card mb-3">
  <h6 class="fw-black mb-2" style="color:var(--navy)">💻 Milyen platformról nézik az oldalt?</h6>
  <p class="text-muted small mb-3">Az utolsó 30 nap oldalmegtekintései a böngésző által jelzett operációs rendszer alapján. Apple = macOS, iPhone és iPad. Egy oldalmegtekintést egyszer számolunk; a régebbi, platformadat nélküli megtekintések „Korábbi / ismeretlen” kategóriába kerülnek.</p>
  <div class="row g-3">
    <?php foreach ($byPlatform as $key => $info):
      $count = $info['views'];
      if (!$count && in_array($key, ['other', 'unknown'], true)) continue;
      $pct = $platformTotal > 0 ? round($count / $platformTotal * 100) : 0;
    ?>
    <div class="col-12 col-md-6">
      <div class="d-flex justify-content-between gap-2 mb-1">
        <span class="fw-bold small"><?= $platformIcons[$key] ?> <?= h($platformLabels[$key]) ?></span>
        <span class="small text-muted"><?= number_format($count,0,',',' ') ?> megtekintés · <?= count($info['sessions']) ?> munkamenet · <?= $pct ?>%</span>
      </div>
      <div style="background:#e2e8f0;border-radius:5px;height:12px;overflow:hidden">
        <div style="background:<?= $platformColors[$key] ?>;height:100%;width:<?= $pct ?>%;border-radius:5px"></div>
      </div>
    </div>
    <?php endforeach; ?>
  </div>
  <?php if (!$platformTotal): ?><p class="small text-muted mb-0 mt-3">Még nincs platform szerint mérhető oldalmegtekintés.</p><?php endif; ?>
</div>

<!-- ── BÖNGÉSZŐK ─────────────────────────────────────────────────────────── -->
<div class="form-card mb-3">
  <h6 class="fw-black mb-2" style="color:var(--navy)">🌐 Melyik böngészőből nézik az oldalt?</h6>
  <p class="text-muted small mb-3">Az utolsó 30 nap oldalmegtekintései a böngésző által jelzett típus alapján. A régebbi, böngészőadat nélküli megtekintések külön „Korábbi / ismeretlen” kategóriában láthatók. Egy oldalmegtekintést csak egyszer számolunk.</p>
  <div class="row g-3">
    <?php foreach ($byBrowser as $key => $info):
      $count = $info['views'];
      if (!$count && in_array($key, ['other', 'unknown'], true)) continue;
      $pct = $browserTotal > 0 ? round($count / $browserTotal * 100) : 0;
    ?>
    <div class="col-12 col-md-6">
      <div class="d-flex justify-content-between gap-2 mb-1">
        <span class="fw-bold small"><?= h($browserLabels[$key]) ?></span>
        <span class="small text-muted"><?= number_format($count,0,',',' ') ?> megtekintés · <?= count($info['sessions']) ?> munkamenet · <?= $pct ?>%</span>
      </div>
      <div style="background:#e2e8f0;border-radius:5px;height:12px;overflow:hidden">
        <div style="background:<?= $browserColors[$key] ?>;height:100%;width:<?= $pct ?>%;border-radius:5px"></div>
      </div>
    </div>
    <?php endforeach; ?>
  </div>
  <?php if (!$browserTotal): ?><p class="small text-muted mb-0 mt-3">Még nincs böngésző szerint mérhető oldalmegtekintés.</p><?php endif; ?>
</div>

<div class="row g-3 mb-3">

  <!-- ── ORSZÁGOK ──────────────────────────────────────────────────────── -->
  <div class="col-12 col-md-6">
    <div class="form-card h-100">
      <h6 class="fw-black mb-3" style="color:var(--navy)">🌍 Látogatók országa — minden ország</h6>
      <p class="small">Kattints egy országra: jobb oldalon megjelennek az onnan látogatott oldalak.</p>
      <a class="btn btn-sm <?= $selectedCountry === '' ? 'btn-orange' : 'btn-outline-secondary' ?> mb-3" href="?tab=analytics#analytics-pages"<?= $selectedCountry === '' ? ' aria-current="true"' : '' ?>>Összes ország</a>
      <p class="text-muted small">Az utolsó 30 nap összes rögzített országa, oldalmegnyitások szerint. Az IP-címhez tartozó hálózat országát mutatja; VPN vagy mobilhálózat esetén ez eltérhet a tartózkodási helytől. Csehország (CZ) és Lengyelország (PL) külön ország.</p>
      <p class="text-muted small">Az „Ismeretlen” azt jelenti, hogy az IP alapján nem sikerült országot meghatározni. Ezeket a megnyitásokat is beleszámítjuk, de nem rendeljük találomra országhoz.</p>
      <?php
        $topCountries = $byCountry;
        $maxCountry   = max(array_column($topCountries, 'count') ?: [1]);
        $flags = ['HU'=>'🇭🇺','DE'=>'🇩🇪','AT'=>'🇦🇹','US'=>'🇺🇸','SK'=>'🇸🇰','RO'=>'🇷🇴','GB'=>'🇬🇧','FR'=>'🇫🇷','CZ'=>'🇨🇿','PL'=>'🇵🇱','UA'=>'🇺🇦','HR'=>'🇭🇷','RS'=>'🇷🇸','IT'=>'🇮🇹','NL'=>'🇳🇱','CH'=>'🇨🇭','SE'=>'🇸🇪','CA'=>'🇨🇦','AU'=>'🇦🇺'];
        foreach ($topCountries as $cc => $info):
          $pct = $maxCountry > 0 ? round($info['count']/$maxCountry*100) : 0;
          $flag = $flags[$cc] ?? '🏳️';
      ?>
      <a class="d-flex align-items-center gap-2 mb-2 text-decoration-none rounded p-2" href="?tab=analytics&amp;country=<?= rawurlencode((string)$cc) ?>#analytics-pages" aria-controls="analytics-pages"<?= $selectedCountry === (string)$cc ? ' aria-current="true" style="background:#fff7ed;outline:2px solid #f97316"' : '' ?>>
        <span style="font-size:1.1rem"><?= $flag ?></span>
        <span style="min-width:110px;max-width:55%;overflow-wrap:anywhere;font-size:.82rem;color:#374151"><?= h(['CZ'=>'Csehország','PL'=>'Lengyelország','unknown'=>'Ismeretlen'][$cc] ?? $info['name']) ?><?= $cc !== 'unknown' ? ' (' . h($cc) . ')' : '' ?></span>
        <div style="flex:1;background:#e2e8f0;border-radius:4px;height:12px;overflow:hidden">
          <div style="background:#1e3a8a;height:100%;width:<?= $pct ?>%;border-radius:4px"></div>
        </div>
        <span style="font-size:.8rem;min-width:36px;text-align:right;color:#64748b"><?= $info['count'] ?></span>
      </a>
      <?php endforeach; ?>
    </div>
  </div>

  <!-- ── TOP OLDALAK ──────────────────────────────────────────────────── -->
  <div class="col-12 col-md-6">
    <div class="form-card h-100" id="analytics-pages" style="scroll-margin-top:20px">
      <h6 class="fw-black mb-1" style="color:var(--navy)">📄 Oldalak látogatása — <?= h($selectedCountryName) ?><?= $selectedCountry === '' ? ' (top 10)' : '' ?></h6>
      <p class="text-muted small mb-3">Utolsó 30 nap · <?= number_format(array_sum($countryPages),0,',',' ') ?> oldalmegnyitás<?= $selectedCountry !== '' ? ' ebből az országból. Az összes látogatott oldal látható.' : '. Oldalankénti megnyitások, a legnézettebbhez viszonyított oszlopokkal.' ?></p>
      <?php
        $topPages = $selectedCountry !== '' ? $countryPages : array_slice($countryPages, 0, 10, true);
        $maxPg    = max(array_values($topPages) ?: [1]);
        foreach ($topPages as $pg => $cnt):
          $pct = $maxPg > 0 ? round($cnt/$maxPg*100, 1) : 0;
          $pgLabel = $pg === '/' ? '🏠 Főoldal' : ($pg ?: '🏠 Főoldal');
      ?>
      <div class="mb-3">
        <div class="d-flex justify-content-between gap-2 mb-1">
          <span style="font-size:.82rem;color:#374151;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="<?= h($pg) ?>"><?= h($pgLabel) ?></span>
          <strong class="small text-nowrap"><?= number_format($cnt,0,',',' ') ?></strong>
        </div>
        <div role="img" aria-label="<?= h($pgLabel) ?>: <?= $cnt ?> oldalmegnyitás" style="background:#e2e8f0;border-radius:5px;height:18px;overflow:hidden">
          <div style="background:#f97316;height:100%;width:<?= $pct ?>%;border-radius:5px"></div>
        </div>
      </div>
      <?php endforeach; ?>
      <?php if (!$topPages): ?><p class="text-muted small mb-0">Még nincs oldalmegnyitás.</p><?php endif; ?>
    </div>
  </div>

</div>

<!-- ── LEGUTÓBBI LÁTOGATÓK ────────────────────────────────────────────────── -->
<div class="form-card">
  <h6 class="fw-black mb-3" style="color:var(--navy)">🕐 Legutóbbi látogatók</h6>
  <div class="table-responsive">
    <table class="table table-sm table-hover" style="font-size:.8rem">
      <thead class="table-light">
        <tr><th>Időpont</th><th>Ország / Város</th><th>Oldal</th><th>Idő az oldalon</th><th>Eszköz</th><th>Platform</th><th>Böngésző</th><th>Forrás</th></tr>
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
          $platformKey = $e['platform'] ?? 'unknown';
          if (!is_string($platformKey) || !isset($platformLabels[$platformKey])) $platformKey = 'unknown';
          $browserKey = $e['browser'] ?? 'unknown';
          if (!is_string($browserKey) || !isset($browserLabels[$browserKey])) $browserKey = 'unknown';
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
          <td><?= h($platformLabels[$platformKey]) ?></td>
          <td><?= h($browserLabels[$browserKey]) ?></td>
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
elseif ($tab === 'categories' && canDo('categories')):
$cats = readJson(CATEGORIES_DATA_FILE);
$editCat = $action === 'edit' && $id ? (current(array_filter($cats, fn($c) => $c['id'] === $id)) ?: null) : null;
$editSeo = $editCat ? (current(array_filter(readCategoryPages(), fn($p) => ($p['slug'] ?? '') === $editCat['slug'])) ?: []) : [];
$categoryDraft = $_SERVER['REQUEST_METHOD'] === 'POST' && $msgType !== 'success' ? $_POST : [];
$categoryValue = fn($key, $default = '') => h($categoryDraft[$key] ?? $editSeo[$key] ?? $default);
$groups = ['haz'=>'🏠 Ház & Lakás','auto'=>'🚗 Autó & Jármű','egyeb'=>'⭐ Egyéb szolgáltatások'];
$iconFiles = glob(__DIR__ . '/../icons/categories/[0-9]*.svg') ?: [];
natsort($iconFiles);
$occupiedIcons = [];
foreach ($cats as $categoryRow) {
    if (!empty($categoryRow['isActive']) && (int)($categoryRow['id'] ?? 0) !== (int)($editCat['id'] ?? 0)) {
        $occupiedIcons[$categoryRow['icon'] ?? ''] = $categoryRow['name'] ?? '';
    }
}
?>
<div class="d-flex justify-content-between align-items-center mb-4">
  <div>
    <h4 class="mb-0">📂 Kategóriák</h4>
    <small class="text-muted"><?= count($cats) ?> kategória — a nyilvános oldalon az aktív kategóriák csoportonként ABC-rendben jelennek meg, új feltöltés nélkül</small>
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
          <input name="name" class="form-control" value="<?= h($categoryDraft['name'] ?? $editCat['name'] ?? '') ?>" required placeholder="pl. Villanyszerelő">
        </div>
        <div class="col-md-2">
          <label class="form-label fw-semibold">Ikon (egyszínű SVG)</label>
          <input name="icon" id="category-icon-input" class="form-control" value="<?= h($categoryDraft['icon_choice'] ?? $categoryDraft['icon'] ?? $editCat['icon'] ?? '') ?>" placeholder="icons/categories/895.svg" oninput="document.querySelectorAll('input[name=icon_choice]').forEach(input => input.checked = false)">
          <?php $draftIcon = $categoryDraft['icon_choice'] ?? $categoryDraft['icon'] ?? $editCat['icon'] ?? ''; ?>
          <?php if (preg_match('~^icons/categories/[0-9]+\.svg$~', $draftIcon)): ?>
            <img src="/<?= h($draftIcon) ?>" width="40" height="40" alt="" class="border rounded bg-white p-1 mt-2">
          <?php endif; ?>
          <div class="form-text">Aktív kategóriához egyedi ikon szükséges; másik aktív kategória ikonját nem használhatja.</div>
        </div>
        <div class="col-md-3">
          <label class="form-label fw-semibold">Főkategória *</label>
          <select name="group" class="form-select">
            <?php foreach ($groups as $k => $v): ?>
            <option value="<?= $k ?>" <?= ($categoryDraft['group'] ?? $editCat['group'] ?? 'haz') === $k ? 'selected' : '' ?>><?= $v ?></option>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="col-md-3">
          <label class="form-label fw-semibold">Slug (URL) *</label>
          <input name="slug" class="form-control font-monospace" value="<?= h($categoryDraft['slug'] ?? $editCat['slug'] ?? '') ?>" required placeholder="pl. villanyszerelo">
          <div class="form-text">A slug módosításakor a régi URL automatikusan az újra irányít; a leírás és az alkategóriák megmaradnak.</div>
        </div>
        <div class="col-md-2">
          <label class="form-label fw-semibold">Sorrend</label>
          <input type="number" name="sortOrder" class="form-control" value="<?= (int)($categoryDraft['sortOrder'] ?? $editCat['sortOrder'] ?? 0) ?>">
    <div class="form-text">Kisebb szám előrébb, azonos számnál a régebbi kategória előbb.</div>
        </div>
        <div class="col-md-2 d-flex align-items-end pb-1">
          <div class="form-check">
            <input type="checkbox" name="isActive" class="form-check-input" id="isActive" <?= ($categoryDraft ? isset($categoryDraft['isActive']) : ($editCat['isActive'] ?? true)) ? 'checked' : '' ?>>
            <label class="form-check-label fw-semibold" for="isActive">Aktív</label>
          </div>
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold">Ikon választása</label>
          <div class="form-text mb-2">Kattintson egy szabad ikonra. A foglalt ikonok láthatók, de másik aktív kategóriától nem vehetők el. <?= count($iconFiles) - count($occupiedIcons) ?> szabad ikon van.</div>
          <div class="category-icon-picker" role="group" aria-label="Választható kategóriaikonok">
            <?php foreach ($iconFiles as $iconFile):
              $iconPath = 'icons/categories/' . basename($iconFile);
              $occupiedBy = $occupiedIcons[$iconPath] ?? null;
            ?>
            <label class="category-icon-choice" title="<?= $occupiedBy !== null ? 'Használja: ' . h($occupiedBy) : 'Szabad ikon: ' . h(basename($iconFile)) ?>">
              <input type="radio" name="icon_choice" value="<?= h($iconPath) ?>" <?= $draftIcon === $iconPath ? 'checked' : '' ?> <?= $occupiedBy !== null ? 'disabled' : '' ?> onchange="document.getElementById('category-icon-input').value=this.value">
              <span><img src="/<?= h($iconPath) ?>" alt="" loading="lazy"><small><?= $occupiedBy !== null ? 'Foglalt: ' . h($occupiedBy) : 'Szabad: ' . h(basename($iconFile)) ?></small></span>
            </label>
            <?php endforeach; ?>
          </div>
        </div>
      </div>
      <hr class="my-4">
      <h5 class="fw-bold mb-1">📄 Leírás és Google-metaadatok</h5>
      <p class="text-muted small">A kategóriaoldal és a keresési találat itt szerkeszthető. A mezők mentése nem írja felül a többi kategória adatait.</p>
      <div class="row g-3">
        <div class="col-12"><label class="form-label fw-semibold">Rövid leírás (a kategóriakártyán)</label>
          <textarea name="shortDescription" class="form-control" rows="2"><?= $categoryValue('shortDescription') ?></textarea></div>
        <div class="col-12"><label class="form-label fw-semibold">Részletes leírás (a kategóriaoldalon)</label>
          <textarea name="description" class="form-control" rows="7"><?= $categoryValue('description') ?></textarea></div>
        <div class="col-md-6"><label class="form-label fw-semibold">Elvégzett munkák (soronként egy)</label>
          <textarea name="servicesOffered" class="form-control" rows="4"><?= $categoryValue('servicesOffered') ?></textarea></div>
        <div class="col-md-6"><label class="form-label fw-semibold">Átlagos díj</label>
          <input name="avgPrice" class="form-control" value="<?= $categoryValue('avgPrice') ?>">
          <label class="form-label fw-semibold mt-3">Kulcsszavak</label>
          <input name="keywords" class="form-control" value="<?= $categoryValue('keywords') ?>"></div>
        <div class="col-12"><label class="form-label fw-semibold">Meta Title (Google-találat címe)</label>
          <input name="metaTitle" class="form-control" maxlength="80" value="<?= $categoryValue('metaTitle') ?>"></div>
        <div class="col-12"><label class="form-label fw-semibold">Meta Description (Google-találat leírása)</label>
          <textarea name="metaDescription" class="form-control" rows="2" maxlength="200"><?= $categoryValue('metaDescription') ?></textarea></div>
      </div>
      <?php if ($editCat): ?><p class="mt-3 mb-0 small">Nyilvános URL: <a href="<?= SITE_URL ?>/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/<?= rawurlencode($editCat['slug']) ?>" target="_blank" rel="noopener noreferrer"><?= h(SITE_URL) ?>/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/<?= h($editCat['slug']) ?></a></p><?php endif; ?>
      <div class="mt-3 d-flex gap-2">
        <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
        <a href="?tab=categories" class="btn btn-outline-secondary px-4">Mégse</a>
      </div>
    </form>
  </div>
</div>
<?php endif; ?>

<?php foreach ($groups as $gk => $glabel): ?>
<?php
  $grpCats = array_values(array_filter($cats, fn($c) => ($c['group'] ?? 'haz') === $gk));
  usort($grpCats, fn($a, $b) => ((int)($a['sortOrder'] ?? 0) <=> (int)($b['sortOrder'] ?? 0))
      ?: ((int)($a['id'] ?? 0) <=> (int)($b['id'] ?? 0)));
?>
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
        <td class="fs-4 text-center">
          <?php if (preg_match('~^icons/categories/[0-9]+\.svg$~', (string)($c['icon'] ?? ''))): ?>
            <img src="/<?= h($c['icon']) ?>" width="40" height="40" alt="" class="border rounded bg-white p-1">
          <?php else: ?><?= h($c['icon'] ?? '') ?><?php endif; ?>
        </td>
        <td class="fw-semibold"><?= h($c['name']) ?></td>
        <td><code class="text-muted"><?= h($c['slug']) ?></code></td>
        <td><?= (int)($c['sortOrder'] ?? 0) ?></td>
        <td>
          <a href="?tab=categories&action=toggle&id=<?= $c['id'] ?>" class="badge <?= ($c['isActive'] ?? true) ? 'bg-success' : 'bg-secondary' ?> text-decoration-none">
            <?= ($c['isActive'] ?? true) ? '✓ Aktív' : '⏸ Inaktív' ?>
          </a>
        </td>
        <td>
           <a href="?tab=categories&action=edit&id=<?= $c['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️ Név, slug, URL</a>
             <?php if (isAdmin()): ?><a href="?tab=category-seo&action=edit&slug=<?= urlencode($c['slug']) ?>" class="btn btn-sm btn-outline-secondary me-1">📄 Leírás és meta</a><?php endif; ?>
            <a href="?tab=subcategories&action=edit&parent=<?= urlencode($c['slug']) ?>" class="btn btn-sm btn-outline-secondary me-1">↳ Alkategória</a>
          <form method="post" action="?tab=categories&action=delete&id=<?= (int)$c['id'] ?>" class="d-inline">
            <input type="hidden" name="csrf_token" value="<?= h(hash_hmac('sha256', 'szakmester-category-delete:' . (int)$c['id'], (string)($_COOKIE[AUTH_COOKIE] ?? ''))) ?>">
            <button type="submit" class="btn btn-sm btn-outline-danger" title="Törlés egy kattintással; a kapcsolódó leírás és alkategóriák biztonsági mentésben megmaradnak">🗑️ Törlés</button>
          </form>
        </td>
      </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endforeach; ?>
<?php

// ── ALKATEGÓRIÁK ──────────────────────────────────────────────────────────────
elseif ($tab === 'subcategories' && canDo('subcategories')):
$children = readSubcategories();
$catalogue = array_values(array_filter(readJson(CATEGORIES_DATA_FILE), fn($c) => !empty($c['slug'])));
$parents = array_column($catalogue, null, 'slug');
$editChild = $children !== null && $action === 'edit' && $id
    ? (current(array_filter($children, fn($s) => (int)($s['id'] ?? 0) === $id)) ?: null)
    : null;
$selectedParent = $editChild['parentSlug'] ?? (string)($_GET['parent'] ?? '');
$groupNames = ['haz' => 'Ház & Lakás', 'auto' => 'Autó & Jármű', 'egyeb' => 'Egyéb szolgáltatások'];
?>
<div class="d-flex justify-content-between align-items-center mb-4">
  <div><h4 class="mb-0">↳ Alkategóriák</h4><small class="text-muted">Az itt mentett alkategóriák azonnal nyilvánosan megjelennek az aktív szülőkategória alatt. A három főcsoport és a meglévő kategóriák változatlanok.</small></div>
  <a href="?tab=subcategories&action=edit" class="btn btn-orange btn-sm">+ Új alkategória</a>
</div>
<?php if ($children === null): ?>
  <div class="alert alert-danger">Az alkategória-adatfájl hibás vagy nem olvasható. A biztonság kedvéért a szerkesztés leállt.</div>
<?php else: ?>
<?php if ($msg): ?><div class="alert alert-<?= $msgType === 'success' ? 'success' : 'danger' ?>"><?= h($msg) ?></div><?php endif; ?>
<?php if ($action === 'edit'): ?>
<div class="card shadow-sm mb-4">
  <div class="card-header fw-bold"><?= $editChild ? 'Alkategória szerkesztése' : 'Új alkategória' ?></div>
  <div class="card-body">
    <form method="post" action="?tab=subcategories&action=save<?= $editChild ? '&id='.(int)$editChild['id'] : '' ?>">
      <div class="row g-3">
        <div class="col-md-6"><label class="form-label fw-semibold" for="subcategory-parent">Szülőkategória *</label>
          <select id="subcategory-parent" name="parentSlug" class="form-select" required <?= $editChild ? 'disabled' : '' ?>>
            <option value="">Válasszon meglévő kategóriát…</option>
            <?php foreach ($groupNames as $groupCode => $groupName): ?>
              <optgroup label="<?= h($groupName) ?>">
              <?php foreach ($catalogue as $cat): if (($cat['group'] ?? '') !== $groupCode) continue; ?>
                <option value="<?= h($cat['slug']) ?>" <?= $selectedParent === $cat['slug'] ? 'selected' : '' ?>><?= h($cat['name']) ?><?= ($cat['isActive'] ?? true) ? '' : ' (inaktív)' ?></option>
              <?php endforeach; ?>
              </optgroup>
            <?php endforeach; ?>
          </select>
          <?php if ($editChild): ?><input type="hidden" name="parentSlug" value="<?= h($editChild['parentSlug']) ?>"><?php endif; ?>
        </div>
        <div class="col-md-6"><label class="form-label fw-semibold" for="subcategory-name">Alkategória neve *</label><input id="subcategory-name" name="name" class="form-control" required maxlength="150" value="<?= h($editChild['name'] ?? '') ?>" placeholder="pl. Fa nyílászárók szigetelése"></div>
        <div class="col-md-6"><label class="form-label fw-semibold" for="subcategory-slug">Slug (URL-azonosító) *</label><input id="subcategory-slug" name="slug" class="form-control font-monospace" required pattern="[a-z0-9]+(-[a-z0-9]+)*" value="<?= h($editChild['slug'] ?? '') ?>" placeholder="fa-nyilaszarok-szigetelese" <?= $editChild ? 'readonly' : '' ?>><small class="text-muted">Kisbetű, szám és kötőjel. Mentés után az URL nem módosítható.</small></div>
        <div class="col-md-3"><label class="form-label fw-semibold" for="subcategory-order">Sorrend</label><input id="subcategory-order" name="sortOrder" type="number" class="form-control" value="<?= (int)($editChild['sortOrder'] ?? 0) ?>"></div>
        <div class="col-12"><label class="form-label fw-semibold" for="subcategory-short">Rövid leírás</label><textarea id="subcategory-short" name="shortDescription" rows="2" class="form-control"><?= h($editChild['shortDescription'] ?? '') ?></textarea></div>
        <div class="col-12"><label class="form-label fw-semibold" for="subcategory-description">Részletes leírás</label><textarea id="subcategory-description" name="description" rows="5" class="form-control"><?= h($editChild['description'] ?? '') ?></textarea></div>
        <div class="col-md-6"><label class="form-label fw-semibold" for="subcategory-title">SEO cím (meta title)</label><input id="subcategory-title" name="metaTitle" maxlength="160" class="form-control" value="<?= h($editChild['metaTitle'] ?? '') ?>"></div>
        <div class="col-md-6"><label class="form-label fw-semibold" for="subcategory-meta">SEO leírás (meta description)</label><textarea id="subcategory-meta" name="metaDescription" maxlength="320" rows="2" class="form-control"><?= h($editChild['metaDescription'] ?? '') ?></textarea></div>
        <div class="col-12"><label class="form-label fw-semibold" for="subcategory-keywords">Kulcsszavak (vesszővel elválasztva)</label><input id="subcategory-keywords" name="keywords" class="form-control" value="<?= h($editChild['keywords'] ?? '') ?>"></div>
      </div>
      <p class="small text-muted mt-3 mb-2">Mentés után az alkategória azonnal megjelenik az aktív szülőkategória oldalán. A hirdetések és regisztrációk továbbra is szünetelnek.</p>
      <button type="submit" class="btn btn-orange">Mentés</button>
      <a href="?tab=subcategories" class="btn btn-outline-secondary ms-2">Mégse</a>
    </form>
  </div>
</div>
<?php endif; ?>
<?php foreach ($groupNames as $groupCode => $groupName): ?>
  <?php $groupChildren = array_values(array_filter($children, fn($s) => ($parents[$s['parentSlug'] ?? '']['group'] ?? '') === $groupCode));
    usort($groupChildren, fn($a, $b) => strcmp($parents[$a['parentSlug']]['name'] ?? '', $parents[$b['parentSlug']]['name'] ?? '')
      ?: ((int)($a['sortOrder'] ?? 0) <=> (int)($b['sortOrder'] ?? 0))); ?>
  <?php if (!$groupChildren) continue; ?>
  <div class="card shadow-sm mb-4"><div class="card-header fw-bold"><?= h($groupName) ?> <span class="badge bg-secondary"><?= count($groupChildren) ?></span></div>
    <div class="table-responsive"><table class="table table-hover align-middle mb-0">
      <thead><tr><th>Szülőkategória</th><th>Alkategória</th><th>Slug</th><th>Sorrend</th><th>Állapot</th><th>Műveletek</th></tr></thead>
      <tbody><?php foreach ($groupChildren as $child): ?>
        <tr><td><?= h($parents[$child['parentSlug']]['name'] ?? $child['parentSlug']) ?></td><td class="fw-semibold"><?= h($child['name']) ?></td><td><code><?= h($child['slug']) ?></code></td><td><?= (int)($child['sortOrder'] ?? 0) ?></td><td><?= empty($parents[$child['parentSlug']]['isActive']) ? 'Inaktív szülő' : 'Nyilvános' ?></td>
          <td>
            <a href="?tab=subcategories&action=edit&id=<?= (int)$child['id'] ?>" class="btn btn-sm btn-outline-primary">Szerkesztés</a>
            <form method="post" action="?tab=subcategories&action=delete" class="d-inline" onsubmit="return confirm('Biztosan törli az alkategóriát? A régi URL megszűnik.')">
              <input type="hidden" name="id" value="<?= (int)$child['id'] ?>"><button type="submit" class="btn btn-sm btn-outline-danger">Törlés</button>
            </form>
          </td>
        </tr>
      <?php endforeach; ?></tbody>
    </table></div>
  </div>
<?php endforeach; ?>
<?php endif; ?>
<?php

// ── KATEGÓRIA LEÍRÁSOK (SEO) ──────────────────────────────────────────────────
elseif ($tab === 'category-seo' && isAdmin()):
$catPages = readCategoryPages();
$catalogue = array_values(array_filter(readJson(CATEGORIES_DATA_FILE), fn($c) => ($c['isActive'] ?? true) && !empty($c['slug'])));
$requestedSlug = (string)($_GET['slug'] ?? $_POST['slug'] ?? '');
$editPage = ($action === 'edit' && $id) ? (current(array_filter($catPages, fn($p) => (int)$p['id'] === $id)) ?: null)
    : (($action === 'edit' && $requestedSlug) ? (current(array_filter($catPages, fn($p) => ($p['slug'] ?? '') === $requestedSlug)) ?: null) : null);
$selectedSlug = $editPage['slug'] ?? $requestedSlug;
$selectedCat = current(array_filter($catalogue, fn($c) => $c['slug'] === $selectedSlug)) ?: null;
$seoDraft = $_SERVER['REQUEST_METHOD'] === 'POST' && $msgType !== 'success' ? $_POST : [];
$seoValue = fn($field) => h($seoDraft[$field] ?? $editPage[$field] ?? '');
?>
<div class="d-flex justify-content-between align-items-center mb-4">
  <div>
    <h4 class="mb-0">📄 Kategória leírások és Google-metaadatok</h4>
    <small class="text-muted"><?= count($catPages) ?> leírás — a név és a csoport a meglévő kategóriákból származik</small>
  </div>
  <a href="?tab=category-seo&action=edit" class="btn btn-orange btn-sm">+ Új leírás</a>
</div>
<?php if ($msg): ?><div class="alert alert-<?= $msgType === 'success' ? 'success' : 'danger' ?> py-2"><?= h($msg) ?></div><?php endif; ?>

<?php if ($action === 'edit'): ?>
<div class="card shadow-sm mb-4">
  <div class="card-header fw-bold"><?= $editPage ? '✏️ Leírás szerkesztése: '.h($selectedCat['name'] ?? $selectedSlug) : '➕ Kategória leírása' ?></div>
  <div class="card-body">
    <form method="post" action="?tab=category-seo&action=save<?= $editPage ? '&id='.$editPage['id'] : '' ?>">
      <div class="row g-3">
        <div class="col-12">
          <label class="form-label fw-semibold" for="category-slug">Meglévő kategória *</label>
          <select id="category-slug" name="slug" class="form-select" required <?= $editPage ? 'disabled' : '' ?>>
            <option value="">Válasszon kategóriát…</option>
            <?php foreach ($catalogue as $c): ?>
            <option value="<?= h($c['slug']) ?>" <?= $selectedSlug === $c['slug'] ? 'selected' : '' ?>><?= h($c['name']) ?> (<?= h($c['slug']) ?>)</option>
            <?php endforeach; ?>
          </select>
          <?php if ($editPage): ?><input type="hidden" name="slug" value="<?= h($selectedSlug) ?>"><?php endif; ?>
          <small class="text-muted">A kategória nevét és URL-azonosítóját a <a href="?tab=categories">Kategóriák</a> fülön lehet módosítani. Itt a leírások és a keresési metaadatok szerkeszthetők.</small>
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold">Rövid leírás (kártyán jelenik meg)</label>
           <textarea name="shortDescription" class="form-control" rows="2" placeholder="Egy mondatos összefoglaló a szakmáról..."><?= $seoValue('shortDescription') ?></textarea>
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold">Részletes leírás (SEO szöveg)</label>
           <textarea name="description" class="form-control" rows="6" placeholder="Mikor érdemes hívni? Mire számítson? Részletes szöveg..."><?= $seoValue('description') ?></textarea>
        </div>
        <div class="col-md-6">
          <label class="form-label fw-semibold">Elvégzett munkák (soronként 1)</label>
           <textarea name="servicesOffered" class="form-control" rows="4" placeholder="Konnektor csere&#10;Biztosítéktábla csere&#10;Új hálózat kiépítése"><?= $seoValue('servicesOffered') ?></textarea>
        </div>
        <div class="col-md-6">
          <label class="form-label fw-semibold">Átlagos díj</label>
           <input name="avgPrice" class="form-control mb-3" value="<?= $seoValue('avgPrice') ?>" placeholder="pl. 5 000 – 12 000 Ft/óra">
          <label class="form-label fw-semibold">Kulcsszavak (vesszővel)</label>
           <input name="keywords" class="form-control" value="<?= $seoValue('keywords') ?>" placeholder="pl. villanyszerelő, konnektor csere">
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold">Meta Title <small class="text-muted fw-normal">(max 60 karakter, Google találati lista)</small></label>
           <input name="metaTitle" class="form-control" value="<?= $seoValue('metaTitle') ?>" placeholder="pl. Villanyszerelő szakemberek | szakmester.hu" maxlength="80">
        </div>
        <div class="col-12">
          <label class="form-label fw-semibold">Meta Description <small class="text-muted fw-normal">(max 160 karakter, Google keresési leírás)</small></label>
           <textarea name="metaDescription" class="form-control" rows="2" maxlength="200" placeholder="pl. Megbízható villanyszerelők Magyarország-szerte..."><?= $seoValue('metaDescription') ?></textarea>
        </div>
      </div>

      <?php if (!empty($editPage['metaTitle']) || !empty($editPage['metaDescription'])): ?>
      <div class="mt-3 p-3 rounded" style="background:#f8f5ff;border:1px solid #ddd6fe">
        <div class="fw-bold text-purple mb-1" style="color:#7c3aed;font-size:.75rem">🔍 GOOGLE ELŐNÉZET</div>
        <div style="color:#1a0dab;font-size:1rem;font-weight:600"><?= h($editPage['metaTitle'] ?? $selectedCat['name'] ?? '') ?></div>
        <div style="color:#188038;font-size:.8rem">https://szakmester.hu/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/<?= h($editPage['slug'] ?? '') ?></div>
        <div style="color:#4d5156;font-size:.85rem"><?= h($editPage['metaDescription'] ?? '') ?></div>
      </div>
      <?php endif; ?>

      <div class="mt-3 d-flex gap-2">
        <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
        <a href="?tab=category-seo" class="btn btn-outline-secondary px-4">Mégse</a>
        <?php if ($selectedCat): ?><a href="<?= SITE_URL ?>/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/<?= rawurlencode($selectedSlug) ?>" target="_blank" class="btn btn-outline-primary px-4 ms-auto">👁️ Oldal megtekintése →</a><?php endif; ?>
      </div>
    </form>
  </div>
</div>
<?php endif; ?>

<?php if (!empty($catalogue)): ?>
<div class="card shadow-sm">
  <div class="card-header fw-bold">Kategóriák és leírásaik</div>
  <div class="table-responsive">
    <table class="table table-hover align-middle mb-0">
      <thead class="table-light">
        <tr><th>Kategória</th><th>Csoport</th><th>Rövid leírás</th><th>Meta title</th><th>Frissítve</th><th>Műveletek</th></tr>
      </thead>
      <tbody>
      <?php foreach ($catalogue as $c): ?>
      <?php $p = current(array_filter($catPages, fn($page) => ($page['slug'] ?? '') === $c['slug'])) ?: null; ?>
      <tr>
        <td>
          <div class="fw-semibold"><?= h($c['name']) ?></div>
          <code class="text-muted small"><?= h($c['slug']) ?></code>
        </td>
        <td><small><?= h(['haz' => 'Ház & Lakás', 'auto' => 'Autó & Jármű', 'egyeb' => 'Egyéb szolgáltatások'][$c['group'] ?? ''] ?? '—') ?></small></td>
        <td style="max-width:200px"><small class="text-muted"><?= h(mb_substr($p['shortDescription'] ?? '—', 0, 80)) ?></small></td>
        <td style="max-width:180px"><small><?= !empty($p['metaTitle']) ? '✓ ' . h(mb_substr($p['metaTitle'], 0, 40)) . '…' : '<span class="text-warning">⚠️ Hiányzik</span>' ?></small></td>
        <td><small class="text-muted"><?= h(substr($p['updatedAt'] ?? '—', 0, 10)) ?></small></td>
        <td class="text-nowrap">
          <a href="?tab=category-seo&action=edit<?= $p ? '&id='.(int)$p['id'] : '&slug='.urlencode($c['slug']) ?>" class="btn btn-sm btn-outline-primary me-1"><?= $p ? '✏️ Szerkesztés' : '+ Leírás és meta' ?></a>
          <a href="<?= SITE_URL ?>/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/<?= rawurlencode($c['slug']) ?>" target="_blank" class="btn btn-sm btn-outline-secondary me-1">👁️</a>
          <?php if ($p): ?><a href="?tab=category-seo&action=delete&id=<?= (int)$p['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törlöd?')">🗑️</a><?php endif; ?>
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
    <p>Nincs aktív kategória. A Kategóriák fülön előbb hozzon létre egyet.</p>
  </div>
</div>
<?php endif; ?>
<?php

endif; // tab === analytics / categories / category-seo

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
  if (!['reject-mester','reject-munkas','reject-megrendelo'].includes(actionName)) return;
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
            <span style="color:#f97316;font-weight:900;font-size:.82rem;text-transform:uppercase">SZAK</span><span style="color:#fff;font-weight:900;font-size:.67rem;text-transform:uppercase">MESTER</span>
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
        <p style="color:#f97316;font-weight:900;font-size:.82rem;margin:.5rem 0 0">— szakmester.hu</p>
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
  const toggleForm = document.createElement('form');
  toggleForm.method = 'post';
  toggleForm.action = '?tab=articles&action=toggle&id=' + a.id;
  toggleForm.className = 'd-inline';
  const csrf = document.createElement('input');
  csrf.type = 'hidden';
  csrf.name = 'article_csrf';
  csrf.value = <?= json_encode($tab === 'articles' ? $articleCsrf : '', JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_APOS) ?>;
  toggleForm.appendChild(csrf);
  const btnToggle = document.createElement('button');
  btnToggle.type = 'submit';
  btnToggle.className = 'btn btn-outline-secondary';
  btnToggle.textContent = published ? '👁️ Elrejt' : '✅ Publikál';
  toggleForm.appendChild(btnToggle);
  actions.appendChild(toggleForm);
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

<script defer data-country="<?= defined('COUNTRY') ? htmlspecialchars((string)COUNTRY, ENT_QUOTES, 'UTF-8') : 'hu' ?>" src="/js/admin-network.js?v=2"></script></body>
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
<title>SZAKMESTER Admin – Belépés</title>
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
    <div><span class="szak">SZAK</span><span class="mester">MESTER</span></div>
    <div class="text-muted small mt-1 fw-bold">ADMIN PANEL</div>
  </div>
  <?php if ($err): ?><div class="alert alert-danger rounded-3 py-2 text-center small"><?= htmlspecialchars($err, ENT_QUOTES) ?></div><?php endif; ?>
  <form method="post" action="" id="loginForm">
    <div class="role-pills">
      <label><input type="radio" name="login_role" value="admin" checked id="roleAdmin"><span class="role-pill">🔑 Főadmin</span></label>
      <label><input type="radio" name="login_role" value="moderator" id="roleMod"><span class="role-pill">👤 Moderátor</span></label>
    </div>
    <div id="usernameField">
      <label class="form-label fw-bold">Felhasználónév</label>
      <input type="text" name="login_user" id="loginUser" class="form-control mb-3" placeholder="Felhasználónév" required autocomplete="username">
    </div>
    <label class="form-label fw-bold">Jelszó</label>
    <input type="password" name="login_pw" class="form-control form-control-lg mb-3" placeholder="Jelszó" autofocus required autocomplete="current-password">
    <button type="submit" class="btn btn-orange w-100 fs-6">🔐 Belépés</button>
  </form>
  <div class="text-center mt-3"><small class="text-muted">www.szakmester.hu admin</small></div>
</div>
<script>
document.querySelectorAll('input[name="login_role"]').forEach(r => {
  r.addEventListener('change', () => {
    document.getElementById('usernameField').style.display = 'block';
    document.getElementById('loginUser').required = true;
  });
});
</script>
<script defer data-country="<?= defined('COUNTRY') ? htmlspecialchars((string)COUNTRY, ENT_QUOTES, 'UTF-8') : 'hu' ?>" src="/js/admin-network.js?v=2"></script></body></html>
<?php }
