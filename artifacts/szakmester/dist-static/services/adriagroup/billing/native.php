<?php
declare(strict_types=1);

/** Included after the real country admin authentication; never accepts a client role. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function adr_native_invoice_api(string $root, string $country): void
{
    if (!isset($_GET['billing_api'])) return;
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, private');
    header('X-Robots-Tag: noindex, nofollow');
    try {
        if (!function_exists('isAdmin') || !isAdmin()) { http_response_code(403); throw new InvalidArgumentException('Csak a főadmin kezelheti a számlázást.'); }
        $country = strtolower($country);
        if (isset($_GET['invoice_country'])) {
            $bridgeConfig = require $root.'/admin-data/adriagroup-bridge/config.php';
            if (!is_string($_GET['invoice_country']) || !in_array($_GET['invoice_country'], $bridgeConfig['countries'] ?? [], true)) {
                http_response_code(403); throw new InvalidArgumentException('Tiltott ország.');
            }
            $country = $_GET['invoice_country'];
        }
        session_name('adr_native_invoice');
        session_set_cookie_params(['lifetime'=>0, 'path'=>'/admin/', 'secure'=>true, 'httponly'=>true, 'samesite'=>'Strict']);
        ini_set('session.use_strict_mode', '1'); ini_set('session.use_only_cookies', '1');
        if (!session_start()) throw new RuntimeException('Munkamenet nem érhető el.');
        $_SESSION['invoice_csrf'] ??= bin2hex(random_bytes(32));
        $csrf = $_SESSION['invoice_csrf'];
        $input = [];
        $api = $_GET['billing_api'];
        $method = $_SERVER['REQUEST_METHOD'] ?? '';
        if ($api === 'send') {
            if ($method !== 'POST' || strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
                http_response_code(405); throw new InvalidArgumentException('JSON POST szükséges.');
            }
            $host = strtolower(parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST) ?? '');
            if ($host === '' || $host !== strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '')[0])
                || parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_SCHEME) !== 'https') {
                http_response_code(403); throw new InvalidArgumentException('Tiltott kérési eredet.');
            }
            if (!hash_equals($csrf, $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) { http_response_code(403); throw new InvalidArgumentException('Lejárt biztonsági token.'); }
            $raw = file_get_contents('php://input', false, null, 0, 1001);
            if (!is_string($raw) || strlen($raw) > 1000) throw new InvalidArgumentException('A kérés túl nagy.');
            $input = json_decode($raw, true, 8, JSON_THROW_ON_ERROR);
            if (!is_array($input) || !is_string($input['id'] ?? null)) throw new InvalidArgumentException('Érvénytelen adatlapazonosító.');
        } elseif ($api !== 'list' || $method !== 'GET') {
            http_response_code(405); throw new InvalidArgumentException('Nem támogatott kérés.');
        }
        session_write_close();
        $action = $api === 'send' ? 'invoice-send' : 'invoice-list';
        if ($country === 'hu' && is_file($root.'/admin-data/adriagroup-nexus/owner.php')) {
            define('ADRIAGROUP_INTERNAL', true);
            require_once __DIR__.'/actions.php';
            $data = adr_invoice_action($root, $country, $action, $input);
        } else {
            $config = require $root.'/admin-data/adriagroup-bridge/config.php';
            if (!in_array($country, $config['countries'] ?? [], true)) throw new InvalidArgumentException('Tiltott ország.');
            $key = base64_decode($config['key'] ?? '', true);
            if ($key === false || strlen($key) !== 32) throw new RuntimeException('Hiányzó országkapcsolat.');
            $body = json_encode(['action'=>$action, 'country'=>$country, 'id'=>$input['id'] ?? '',
                'timestamp'=>time(), 'nonce'=>bin2hex(random_bytes(32))], JSON_THROW_ON_ERROR);
            $context = stream_context_create(['http'=>['method'=>'POST', 'content'=>$body, 'timeout'=>30,
                'ignore_errors'=>true, 'follow_location'=>0,
                'header'=>"Content-Type: application/json\r\nX-Adria-Signature: ".hash_hmac('sha256', $body, $key)."\r\n"],
                'ssl'=>['verify_peer'=>true, 'verify_peer_name'=>true]]);
            $raw = @file_get_contents('https://www.szakmester.hu/services/adriagroup/billing/bridge.php', false, $context, 0, 1000001);
            if (!is_string($raw) || strlen($raw) > 1000000) throw new RuntimeException('A központi számlázási vezérlő nem érhető el.');
            $data = json_decode($raw, true, 32, JSON_THROW_ON_ERROR);
            if (!is_array($data) || empty($data['ok'])) throw new RuntimeException('A központi számlázási vezérlő elutasította a kérést.');
        }
        echo json_encode($data + ['csrf'=>$csrf], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    } catch (InvalidArgumentException|JsonException $e) {
        if (http_response_code() < 400) http_response_code(400);
        echo json_encode(['ok'=>false, 'error'=>$e instanceof JsonException ? 'Érvénytelen kérés.' : $e->getMessage()]);
    } catch (Throwable) {
        http_response_code(503); echo '{"ok":false,"error":"A számlázási SQL-forrás, a regionális táblatérkép vagy a Loopia SMTP nem érhető el. A státuszt nem állítottuk zöldre."}';
    }
    exit;
}
