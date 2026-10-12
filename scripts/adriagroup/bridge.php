<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: private, no-store');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
try {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(404); echo '{"ok":false}'; exit; }
    define('ADRIAGROUP_INTERNAL',true);
    $root = dirname(__DIR__,2);
    $config = require $root . '/admin-data/adriagroup-bridge/config.php';
    $key = base64_decode($config['key'] ?? '',true);
    $body = file_get_contents('php://input',false,null,0,1500001);
    $signature = $_SERVER['HTTP_X_ADRIA_SIGNATURE'] ?? '';
    if ($key === false || strlen($body)>1500000 || !preg_match('/^[a-f0-9]{64}$/D',$signature)
        || !hash_equals(hash_hmac('sha256',$body,$key),$signature)) {
        http_response_code(404); echo '{"ok":false}'; exit;
    }
    $request = json_decode($body,true,32,JSON_THROW_ON_ERROR);
    if (!is_array($request) || abs(time()-(int)($request['timestamp'] ?? 0))>60
        || !preg_match('/^[a-f0-9]{64}$/D',$request['nonce'] ?? '')) throw new InvalidArgumentException('Lejárt kérés.');
    require_once __DIR__ . '/module/native-source.php';
    $replays = new AdriaFileStore($root . '/admin-data/adriagroup-bridge',$key,'nonces');
    $replays->transaction(function(array &$state) use($request): void {
        $state['nonces'] = array_filter($state['nonces'] ?? [],static fn(int $at): bool => $at > time()-120);
        if (isset($state['nonces'][$request['nonce']])) throw new InvalidArgumentException('Ismételt kérés.');
        $state['nonces'][$request['nonce']] = time();
    });
    $source = new AdriaNativeSource($root,$config);
    $country = (string)($request['country'] ?? '');
    $p = $request['payload'] ?? [];
    $result = match($request['action'] ?? '') {
        'owner-overview','owner-verify-email','owner-review','platform-state','platform-save'=>$source->ownerOverview($country,(string)$request['action'],$p),
        'accounts' => $source->accounts($country),
        'save-account-email' => $source->email($country,(string)($p['role']??''),(string)($p['id']??''),(string)($p['email']??'')),
        'delete-account' => $source->delete($country,(string)($p['role']??''),(string)($p['id']??''),(string)($p['confirmation']??'')),
        'save-account' => $source->saveAccount($country,$p),
        'set-account-active' => $source->setActive($country,$p),
        'boss-message' => $source->sendBoss($country,$p),
        default => throw new InvalidArgumentException('Ismeretlen művelet.')
    };
    echo json_encode(['ok'=>true]+$result,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
} catch (InvalidArgumentException $e) {
    http_response_code(400); echo json_encode(['ok'=>false,'error'=>$e->getMessage()]);
} catch (Throwable $e) {
    http_response_code(503); echo '{"ok":false,"error":"Az ország védett fiókforrása nem érhető el."}';
}
