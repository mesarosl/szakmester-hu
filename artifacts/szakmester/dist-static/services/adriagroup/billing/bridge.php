<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
try {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(404); echo '{"ok":false}'; exit; }
    // The protected owner configuration requires this include guard. It is not
    // authentication: HMAC, country, freshness and replay checks still follow.
    define('ADRIAGROUP_INTERNAL', true);
    $root = dirname(__DIR__, 3);
    $owner = require $root.'/admin-data/adriagroup-nexus/owner.php';
    $key = base64_decode($owner['encryption_key'] ?? '', true);
    $raw = file_get_contents('php://input', false, null, 0, 1500001);
    $input = json_decode((string)$raw, true);
    $country = $input['country'] ?? '';
    $domains = ['hu'=>'szakmester.hu', 'ro'=>'masterbun.ro', 'de'=>'fachmeister.eu', 'at'=>'fachmeister.eu',
        'rs'=>'mojmajstor.eu', 'hr'=>'mojmajstor.eu', 'si'=>'mojmajstor.eu', 'me'=>'mojmajstor.eu',
        'ba'=>'mojmajstor.eu', 'mk'=>'mojmajstor.eu', 'pl'=>'dobrymistrz.pl', 'nl'=>'werkbijons.eu'];
    $signature = $_SERVER['HTTP_X_ADRIA_SIGNATURE'] ?? '';
    if ($key === false || !is_string($country) || !isset($domains[$country]) || strlen((string)$raw) > (($input['action']??'')==='platform-invoice-send'?1500000:12000)
        || !preg_match('/^[a-f0-9]{64}$/D', $signature)
        || !hash_equals(hash_hmac('sha256', (string)$raw, hash_hmac('sha256', 'ADRIA-BRIDGE:'.$domains[$country], $key, true)), $signature)) {
        http_response_code(404); echo '{"ok":false}'; exit;
    }
    if (!is_int($input['timestamp'] ?? null) || abs(time() - $input['timestamp']) > 60
        || !is_string($input['nonce'] ?? null) || !preg_match('/^[a-f0-9]{64}$/D', $input['nonce'])
        || !in_array($input['action'] ?? '', ['invoice-list', 'invoice-send', 'platform-invoice-send'], true)) {
        throw new InvalidArgumentException('Lejárt vagy érvénytelen kérés.');
    }
    require_once __DIR__.'/actions.php';
    $replays = new AdriaFileStore($root.'/admin-data/adriagroup-nexus', $key, 'billing-nonces');
    $replays->transaction(static function(array &$state) use ($input): void {
        $state['nonces'] = array_filter($state['nonces'] ?? [], static fn(int $at): bool => $at > time() - 120);
        if (isset($state['nonces'][$input['nonce']])) throw new InvalidArgumentException('Ismételt kérés.');
        $state['nonces'][$input['nonce']] = time();
    });
    if($input['action']==='platform-invoice-send'){
        require_once $root.'/php/platform-ad-invoices.php';
        $result=platformInvoiceCentralSend($root,$country,$input);
    }else $result=adr_invoice_action($root, $country, $input['action'], $input);
    echo json_encode($result, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
} catch (InvalidArgumentException $e) {
    http_response_code(400); echo json_encode(['ok'=>false, 'error'=>$e->getMessage(),'notSent'=>$e instanceof PlatformInvoiceNotSent]);
} catch (AdriaInvoiceNotSent $e) {
    http_response_code(503); echo json_encode(['ok'=>false,'error'=>$e->getMessage(),'notSent'=>true]);
} catch (Throwable) {
    http_response_code(503); echo '{"ok":false,"error":"A számlázási SQL-forrás, a regionális táblatérkép vagy a Loopia SMTP nem érhető el. A státuszt nem állítottuk zöldre."}';
}
