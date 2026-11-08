<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/worker-account-core.php';
require_once __DIR__.'/sos-core.php';
require_once __DIR__.'/../services/PremiumShopCatalog.php';
require_once __DIR__.'/../services/PremiumShopMedia.php';
require_once __DIR__.'/../services/PlatformShop.php';

function suiteMediaDirectory(): string {
    $root=workerAccountStorageDirectory();
    if (!$root) throw new RuntimeException('A privát képtár nem elérhető.');
    $dir=workerAccountResolvePrivateDirectory(dirname($root).'/master-suite-data/media');
    if(!$dir)throw new RuntimeException('A privát képtár nem biztonságos.');
    return $dir;
}
function suiteMediaRollback(): void {
    if(!empty($GLOBALS['suiteNewMedia'])) {
        try {PremiumShopMedia::remove(suiteMediaDirectory(),$GLOBALS['suiteNewMedia']);}catch(Throwable $error){}
        unset($GLOBALS['suiteNewMedia']);
    }
}
function suitePublicMedia(array $product): array {
    $base=rtrim((string)($GLOBALS['sosPreviewBase'] ?? ''),'/');
    return array_map(static fn($image,$index)=>[
        'url'=>$base.'/premium-shop/image.php?id='.$product['id'].'&n='.$index.'&name='.rawurlencode($image['name']),
        'name'=>$image['name'],'width'=>$image['width'],'height'=>$image['height'],
        'color'=>(string)($image['color']??''),'view'=>(string)($image['view']??''),
        'alt'=>(string)($image['alt']??($product['title']??'Termékkép')),
    ],$product['images'] ?? [],array_keys($product['images'] ?? []));
}

function suiteMaximalista(array $account): bool {
    require_once __DIR__.'/master-registration-core.php';
    $registration = registrationPackageForEmail((string)($account['email'] ?? ''));
    if ($registration['managed']) return ($registration['package']['tier'] ?? '') === 'maximalista';
    $file=__DIR__.'/../admin-data/master-packages.json';
    if (PHP_SAPI==='cli-server' && defined('SUITE_PREVIEW_PACKAGES')) $file=SUITE_PREVIEW_PACKAGES;
    if (!is_file($file) || is_link($file)) return false;
    $rows=json_decode((string)file_get_contents($file),true);
    if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException('A csomagadatok nem olvashatók.');
    foreach ($rows as $p) {
        if (!is_array($p) || !is_string($p['email'] ?? null) || strcasecmp($p['email'],(string)($account['email'] ?? ''))!==0) continue;
        $start=$p['startsAt'] ?? ''; $end=$p['endsAt'] ?? '';
        return ($p['tier'] ?? '')==='maximalista' && !in_array($p['active'] ?? true,[false,0,'0','false','inactive','no'],true)
            && is_string($start) && is_string($end) && preg_match('/^\d{4}-\d{2}-\d{2}$/D',$start)
            && preg_match('/^\d{4}-\d{2}-\d{2}$/D',$end) && $start<=gmdate('Y-m-d') && $end>=gmdate('Y-m-d');
    }
    return false;
}
function suiteWithStore(callable $callback,bool $write=false): mixed {
    $root=workerAccountStorageDirectory();
    if (!$root) throw new RuntimeException('A privát tároló nem elérhető.');
    $dir=workerAccountResolvePrivateDirectory(dirname($root).'/master-suite-data');
    if (!$dir) throw new RuntimeException('A privát tároló nem biztonságos.');
    $file=$dir.'/suite.json';$lockFile=$dir.'/suite.lock';
    if (is_link($file) || is_link($lockFile)) throw new RuntimeException('Hibás privát tároló.');
    $lock=fopen($lockFile,'c+b');
    if (!$lock || !flock($lock,$write?LOCK_EX:LOCK_SH)) throw new RuntimeException('A tároló foglalt.');
    chmod($lockFile,0600);
    try {
        $state=['version'=>1,'brigades'=>[],'invitations'=>[],'products'=>[]];
        if (is_file($file)) {
            $raw=file_get_contents($file);
            if (!is_string($raw) || strlen($raw)>20000000) throw new RuntimeException('A tároló nem olvasható.');
            $state=json_decode($raw,true,512,JSON_THROW_ON_ERROR);
            if (!is_array($state) || ($state['version'] ?? null)!==1) throw new RuntimeException('Hibás tárolóverzió.');
            foreach (['brigades','invitations','products'] as $key) if (!is_array($state[$key] ?? null)) throw new RuntimeException('Sérült privát adat.');
        }
        foreach(['sellerGrants','marketOrders','marketRequests'] as $key){
            if(!isset($state[$key]))$state[$key]=[];
            if(!is_array($state[$key]))throw new RuntimeException('Sérült piactéri adat.');
        }
        $result=$callback($state);
        if ($write) {
            $json=json_encode($state,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
            if (strlen($json)>19000000) throw new RuntimeException('A tároló megtelt.');
            $tmp=$dir.'/.suite-'.bin2hex(random_bytes(12)).'.tmp';
            try {
                if (file_put_contents($tmp,$json)!==strlen($json)) throw new RuntimeException('A mentés sikertelen.');
                chmod($tmp,0600);
                if (!rename($tmp,$file)) throw new RuntimeException('A mentés sikertelen.');
                chmod($file,0600);
            } finally {if(is_file($tmp))unlink($tmp);}
        }
        return $result;
    } finally {flock($lock,LOCK_UN);fclose($lock);}
}
function suiteId(array $in,string $key='id'): string {
    $id=$in[$key] ?? '';
    if (!is_string($id) || !preg_match('/^[a-f0-9]{32}$/D',$id)) throw new InvalidArgumentException('Hibás azonosító.');
    return $id;
}
function suiteAccountMap(): array {
    $map=[];
    foreach (sosAccounts() as $a) if (is_array($a) && is_string($a['id'] ?? null)) $map[$a['id']]=$a;
    $merchant=\Szakmester\PlatformShop\merchant();
    if ($merchant) $map[$merchant['id']]=$merchant;
    return $map;
}
function suiteName(array $a): string {return trim((string)($a['firstName'] ?? '').' '.($a['lastName'] ?? '')) ?: 'Jóváhagyott mester';}
function suiteOwnedProduct(array $s,string $id,string $owner): array {
    $p=$s['products'][$id] ?? null;
    if (!is_array($p) || $p['ownerId']!==$owner) throw new DomainException('Ez nem a saját terméke.');
    return $p;
}
function suitePublicProducts(array $s,array $accounts,array $profiles,string $type,string $query): array {
    require_once __DIR__.'/market-commerce-core.php';
    $out=[];
    foreach ($s['products'] as $p) {
        $a=$accounts[$p['ownerId']] ?? null;
        $platform=\Szakmester\PlatformShop\owns($p);
        if (!$a || !$p['published'] || !$p['available']
            || (!$platform && (!sosApproved($a,$profiles) || !marketSellerAllowed($s,$a,$p)))) continue;
        if ($type!=='all' && $p['trade_type']!==$type) continue;
        if ($query!=='' && mb_stripos($p['title'].' '.$p['description'],$query)===false) continue;
        $p['sellerKey']=hash('sha256','market-seller|'.$p['ownerId']);
        $p['madeToOrder']=\Szakmester\PlatformShop\onRequest($p);
        if ($platform) $p['publicEmail']=$a['email'];
        if ($p['madeToOrder']) {
            $p['stock']=null;
            foreach ($p['variants'] as &$variant) $variant['stock']=null;
            unset($variant);
        }
        if (!empty($p['images']) && !empty($p['categoryName'])) {
            $p['images']=suitePublicMedia($p);
            $p['productUrl']=rtrim((string)($GLOBALS['sosPreviewBase'] ?? ''),'/').'/premium-shop/product.php?id='.$p['id'];
        }
        unset($p['ownerId']);
        $out[]=$p;
    }
    return array_reverse($out);
}
