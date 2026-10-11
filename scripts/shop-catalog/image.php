<?php
declare(strict_types=1);
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
require_once __DIR__.'/../php/master-suite-core.php';
try {
    sosContext();
    $id=suiteId($_GET);$index=$_GET['n'] ?? '';
    if(!is_string($index)||!preg_match('/^[0-2]$/D',$index))throw new DomainException('BAD_INDEX');
    if(!workerAccountStartSession())throw new DomainException('BAD_SESSION');
    $account=workerCurrentAccount('master');
    $product=suiteWithStore(static function(array &$state)use($id,$account):array {
        $row=$state['products'][$id] ?? null;
        if(!is_array($row))throw new DomainException('NOT_FOUND');
        if(!$account || $account['id']!==$row['ownerId']) {
            $found=false;
            foreach(suitePublicProducts($state,suiteAccountMap(),sosLoadProfiles(),'all','') as $public)if($public['id']===$id){$found=true;break;}
            if(!$found)throw new DomainException('NOT_PUBLIC');
        }
        return $row;
    });
    $image=$product['images'][(int)$index] ?? null;
    if(!is_array($image)||!preg_match('/^[a-f0-9]{32}$/D',$image['mediaKey'] ?? '')
        ||!preg_match('/^(?:berles_|webshop_elado_)[a-z0-9_]+\.webp$/D',$image['name'] ?? ''))throw new DomainException('BAD_IMAGE');
    $directory=suiteMediaDirectory().'/'.$image['mediaKey'];
    $path=$directory.'/'.$image['name'];
    if(is_link($directory)||is_link($path)||!is_file($path))throw new DomainException('NOT_FOUND');
    header('Content-Type: image/webp');
    header('Content-Length: '.filesize($path));
    header('Content-Disposition: inline; filename="'.$image['name'].'"');
    readfile($path);
} catch(Throwable $error) {http_response_code(404);}
