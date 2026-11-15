<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
try{
    $host=strtolower(explode(':',$_SERVER['HTTP_HOST']??'')[0]);
    if(!in_array($host,['szakmester.hu','www.szakmester.hu'],true)||($_SERVER['REQUEST_METHOD']??'GET')!=='GET')throw new RuntimeException('NOT_FOUND');
    $adId=$_GET['adId']??'';$mediaId=$_GET['mediaId']??'';
    if(!is_string($adId)||!preg_match('/^master:([a-f0-9]{32})$/D',$adId,$match)||!is_string($mediaId)||!preg_match('/^[a-f0-9]{16,64}$/D',$mediaId))throw new RuntimeException('NOT_FOUND');
    define('HU_PUBLIC_MASTERS_LIBRARY_ONLY',true);require_once __DIR__.'/hu-public-masters.php';
    $url='https://www.szakmester.hu/php/hu-master-media.php?adId='.rawurlencode($adId).'&mediaId='.$mediaId;
    $allowed=false;
    foreach(huPublicPublishedRecords()as$row)if($row['id']===$adId){$allowed=$row['imageUrl']===$url||in_array($url,array_column($row['gallery'],'url'),true)||($row['socialPreviewImageUrl']??'')===$url;break;}
    if(!$allowed)throw new RuntimeException('NOT_FOUND');
    $file=registrationWithStore(static function(array &$state)use($match,$mediaId):array{
        $row=registrationFindPublic($state['applications'],$match[1]);
        if(!is_array($row)||($row['status']??'')!=='approved')return [null,false];
        $base=realpath(masterOnboardingDirectory($row['ownerId']));
        foreach($row['mediaSnapshot']??[]as$item)if(($item['id']??null)===$mediaId){
            if(($item['kind']??'')==='logo'&&!pmp_registration_logo_allowed($row))return [null,false];
            $path=realpath($base.'/'.$item['file']);
            if($base&&$path&&str_starts_with($path,$base.DIRECTORY_SEPARATOR)&&!is_link($path)&&is_file($path))return [$path,false];
        }
        return [null,false];
    });
    if(!is_string($file))throw new RuntimeException('NOT_FOUND');
    $mime=(new finfo(FILEINFO_MIME_TYPE))->file($file);
    if(!in_array($mime,['image/webp','image/png','image/jpeg'],true))throw new RuntimeException('NOT_FOUND');
    header('X-Robots-Tag: index, follow, max-image-preview:large');
    header('Content-Disposition: inline; filename="'.basename($file).'"');
    header('Content-Type: '.$mime);header('Content-Length: '.filesize($file));readfile($file);
}catch(Throwable $error){http_response_code(404);header('Content-Type: text/plain; charset=utf-8');echo 'A kép nem nyilvános vagy nem található.';}
