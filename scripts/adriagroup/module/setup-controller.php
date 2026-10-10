<?php
declare(strict_types=1);
require_once __DIR__ . '/database-config.php';
ini_set('display_errors', '0');
header('Cache-Control: no-store, private');
header('Pragma: no-cache');
header('X-Robots-Tag: noindex, nofollow, noarchive');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");

if (!defined('ADRIAGROUP_PRIVATE_DIR')) { http_response_code(404); exit; }
$private = ADRIAGROUP_PRIVATE_DIR;
$setup = ['authenticated' => false, 'csrf' => '', 'status' => 'missing', 'message' => '',
    'saved' => false, 'values' => ['DB_HOST' => '', 'DB_NAME' => '', 'DB_USER' => '']];
$assetPrefix = '../services/adriagroup/';
try {
    if (!defined('ADRIAGROUP_INTERNAL')) define('ADRIAGROUP_INTERNAL', true);
    $owner = require $private . '/owner.php';
    if (!is_array($owner) || empty(password_get_info($owner['password_hash'] ?? '')['algo'])) {
        throw new RuntimeException('Tulajdonosi konfiguráció hiányzik.');
    }
    $key = base64_decode($owner['encryption_key'] ?? '', true);
    if ($key === false || strlen($key) !== 32) throw new RuntimeException('Konfigurációs kulcs hiányzik.');
    session_name('adr_nexus_owner');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/admin/', 'secure' => true,
        'httponly' => true, 'samesite' => 'Strict']);
    if (!session_start()) throw new RuntimeException('Munkamenet nem indítható.');
    $fingerprint = hash('sha256', $owner['password_hash']);
    $authenticated = ($_SESSION['owner_fingerprint'] ?? '') === $fingerprint
        && (int)($_SESSION['expires_at'] ?? 0) > time();
    if (!$authenticated) unset($_SESSION['owner_fingerprint'], $_SESSION['expires_at']);
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    $setup['csrf'] = $_SESSION['csrf'];
    $action = '';
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
        if (!is_string($_POST['csrf'] ?? null) || !hash_equals($_SESSION['csrf'], $_POST['csrf'])) {
            http_response_code(403);
            $setup['message'] = 'Érvénytelen vagy lejárt űrlap. Frissítsd az oldalt.';
        } else {
            $action = is_string($_POST['action'] ?? null) ? $_POST['action'] : '';
            if ($action === 'login') {
                // Server-side throttling also works before SQL exists, across sessions.
                $limit = fopen($private . '/login-limits.json', 'c+');
                if ($limit === false || !flock($limit, LOCK_EX)) throw new RuntimeException('A belépésvédelem nem érhető el.');
                @chmod($private . '/login-limits.json', 0600);
                try {
                    $entries = json_decode(stream_get_contents($limit), true) ?: [];
                    foreach ($entries as $id => $item) if (($item['until'] ?? 0) <= time()) unset($entries[$id]);
                    $id = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown', $key);
                    $attempts = (int)($entries[$id]['attempts'] ?? 0);
                    $pw = $_POST['owner_password'] ?? '';
                    if ($attempts >= 10) {
                        http_response_code(429);
                        header('Retry-After: 900');
                        $setup['message'] = 'Túl sok sikertelen belépés. Próbáld újra 15 perc múlva.';
                    } elseif (is_string($pw) && strlen($pw) <= 4096 && password_verify($pw, $owner['password_hash'])) {
                        session_regenerate_id(true);
                        $_SESSION['owner_fingerprint'] = $fingerprint;
                        $_SESSION['expires_at'] = time() + 3600;
                        $_SESSION['csrf'] = bin2hex(random_bytes(32));
                        unset($entries[$id]);
                        $authenticated = true;
                        $setup['csrf'] = $_SESSION['csrf'];
                    } else {
                        $entries[$id] = ['attempts' => $attempts + 1, 'until' => $entries[$id]['until'] ?? time() + 900];
                        $setup['message'] = 'A tulajdonosi jelszó nem megfelelő.';
                    }
                    rewind($limit);
                    ftruncate($limit, 0);
                    fwrite($limit, json_encode($entries, JSON_THROW_ON_ERROR));
                    fflush($limit);
                } finally { flock($limit, LOCK_UN); fclose($limit); }
            } elseif ($action === 'logout' && $authenticated) {
                $_SESSION = [];
                session_destroy();
                setcookie('adr_nexus_owner', '', ['expires' => time() - 3600, 'path' => '/admin/',
                    'secure' => true, 'httponly' => true, 'samesite' => 'Strict']);
                header('Location: adriagroup-nexus.php?view=database', true, 303);
                exit;
            } elseif (!$authenticated) {
                http_response_code(403);
                $setup['message'] = 'A beállításokhoz tulajdonosi belépés szükséges.';
                $action = '';
            }
        }
    }
    $setup['authenticated'] = $authenticated;
    if ($authenticated) {
        $config = new AdriaDatabaseConfig($private . '/config', $key);
        $setup['config_revision'] = $config->revision();
        $setup['saved'] = $config->exists();
        try {
            $prefill = $config->prefill();
            $setup['values'] = $prefill['values'];
            $setup['prefill_source'] = $prefill['source'];
        } catch (Throwable $e) {
            $setup['message'] = 'A korábbi adatok nem tölthetők vissza; az eredeti konfigurációt nem módosítottuk.';
        }
        if ($action === 'save-database') {
            try {
                if (!is_string($_POST['config_revision'] ?? null)) throw new AdriaConfigChanged('Lejárt beállítóűrlap. Frissítsd az oldalt a mentés előtt.');
                if (!is_string($_POST['DB_PASS'] ?? null) || $_POST['DB_PASS'] === '') {
                    throw new InvalidArgumentException('Mind a négy mezőt töltsd ki, az adatbázis jelszavát is.');
                }
                $config->save($_POST);
                $_SESSION['setup_last_check'] = $config->status() + [
                    'revision' => $config->revision(), 'checked_at' => gmdate('c'),
                ];
                $_SESSION['setup_flash'] = 'A beállítások mentve a védett config/database.php fájlba.';
                header('Location: adriagroup-nexus.php?view=database', true, 303);
                exit;
            } catch (InvalidArgumentException $e) {
                $setup['message'] = $e->getMessage();
            } catch (AdriaConfigChanged $e) {
                $setup['message'] = $e->getMessage();
            } catch (Throwable $e) {
                $setup['message'] = 'A védett fájl mentése nem sikerült. A korábbi konfigurációt nem cseréltük le.';
            }
            foreach (['DB_HOST', 'DB_NAME', 'DB_USER'] as $field) {
                if (is_string($_POST[$field] ?? null)) $setup['values'][$field] = substr($_POST[$field], 0, 512);
            }
        }
        // No DNS/PDO attempt on login or GET. Only explicit owner actions connect.
        if ($action === 'check-database') {
            $_SESSION['setup_last_check'] = $config->status() + [
                'revision' => $config->revision(), 'checked_at' => gmdate('c'),
            ];
        }
        $last = $_SESSION['setup_last_check'] ?? [];
        $state = ($last['revision'] ?? '') === $setup['config_revision'] ? $last : [
            'status' => $setup['saved'] ? 'configured' : 'missing',
            'message' => $setup['saved']
                ? 'A mentett konfiguráció megmaradt. Kapcsolódási próba csak az Ellenőrzés most gombra indul.'
                : 'Másold be a négy pontos adatot a Loopia felületéről, majd válaszd a Mentés és tesztelés gombot.',
        ];
        $setup['status'] = $state['status'];
        $setup['checked_at'] = $state['checked_at'] ?? '';
        $setup['message'] = ($setup['message'] !== '' ? $setup['message'] . ' ' : '')
            . (isset($_SESSION['setup_flash']) ? $_SESSION['setup_flash'] . ' ' : '') . $state['message'];
        unset($_SESSION['setup_flash']);
    }
    session_write_close();
} catch (Throwable $e) {
    http_response_code(503);
    $setup['status'] = 'config';
    $setup['message'] = 'A tulajdonosi hozzáférés védett beállításai nem érhetők el. Adatbázis nélkül is szükséges a hozzáférésvédelem.';
}
require __DIR__ . '/setup-view.php';
