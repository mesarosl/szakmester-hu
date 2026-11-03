<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/hu-live-launch.php';
require_once __DIR__.'/hu-job-board-core.php';
header('Cache-Control: no-store, private');header('Vary: Cookie');header('X-Content-Type-Options: nosniff');
function huJobMediaFail(string $message,int $status): never {
    http_response_code($status);header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error'=>$message],JSON_UNESCAPED_UNICODE);exit;
}
try{
    if(!huLiveLaunchEnabled()||!workerAccountIsHttps())huJobMediaFail('Nem elérhető.',404);
    $account=huLiveLaunchAccount(['megrendelo','master','worker']);
    if(($_SERVER['REQUEST_METHOD']??'GET')==='POST'){
        if(!$account||!in_array($account['role'],['master','megrendelo'],true))huJobMediaFail('Lépjen be munkafeladóként.',401);
        if(!workerAccountSameOriginRequest()||!workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN']??'')))huJobMediaFail('Érvénytelen munkamenet.',403);
        $file=$_FILES['image']??null;
        if(!is_array($file)||($file['error']??UPLOAD_ERR_NO_FILE)!==UPLOAD_ERR_OK||($file['size']??0)>8388608||!is_uploaded_file($file['tmp_name']))huJobMediaFail('Legfeljebb 8 MB-os képet válasszon.',422);
        $info=@getimagesize($file['tmp_name']);
        if(!$info||$info[0]*$info[1]>16000000||!in_array($info['mime'],['image/jpeg','image/png','image/webp'],true))huJobMediaFail('JPEG, PNG vagy WebP kép tölthető fel, legfeljebb 16 megapixel méretben.',422);
        if(!function_exists('imagewebp'))huJobMediaFail('A képfeldolgozás jelenleg nem érhető el.',503);
        $allowed=huJobState(static function(array &$s)use($account):array {
            $count=0;foreach($s['media']??[] as $r)if(($r['ownerId']??'')===$account['id']&&($r['createdAt']??0)>time()-3600)$count++;
            return[$count<25,false];
        });
        if(!$allowed)huJobMediaFail('Óránként legfeljebb 25 munkakép tölthető fel.',429);
        $image=@imagecreatefromstring((string)file_get_contents($file['tmp_name']));
        if(!$image)huJobMediaFail('A kép nem dolgozható fel.',422);
        if($info['mime']==='image/jpeg'&&function_exists('exif_read_data')){
            $exif=@exif_read_data($file['tmp_name']);$orientation=(int)($exif['Orientation']??1);
            if(in_array($orientation,[2,4,5,7],true))imageflip($image,IMG_FLIP_HORIZONTAL);
            $angle=match($orientation){3,4=>180,5,6=>-90,7,8=>90,default=>0};
            if($angle){$rotated=imagerotate($image,$angle,0);if($rotated){imagedestroy($image);$image=$rotated;}}
        }
        $w=imagesx($image);$h=imagesy($image);$scale=min(1,1920/max($w,$h));
        $output=imagecreatetruecolor(max(1,(int)round($w*$scale)),max(1,(int)round($h*$scale)));
        imagefill($output,0,0,imagecolorallocate($output,255,255,255));
        imagecopyresampled($output,$image,0,0,0,0,imagesx($output),imagesy($output),$w,$h);imagedestroy($image);
        $token=bin2hex(random_bytes(16));$filename='szakmester-magyarorszag-munkafeladat-'.$token.'.webp';$path=huJobMediaDirectory().'/'.$filename;
        try{
            if(!imagewebp($output,$path,82))throw new RuntimeException('Nem menthető a kép.');
            chmod($path,0600);
            huJobState(static function(array &$s)use($token,$filename,$account):array{$s['media'][$token]=['ownerId'=>$account['id'],'file'=>$filename,'createdAt'=>time()];return[true,true];});
        }catch(Throwable $e){if(is_file($path))unlink($path);throw $e;}finally{imagedestroy($output);}
        header('Content-Type: application/json; charset=utf-8');echo json_encode(['url'=>'/php/hu-job-media.php?token='.$token]);exit;
    }
    if(($_SERVER['REQUEST_METHOD']??'GET')!=='GET')huJobMediaFail('Nem támogatott kérés.',405);
    $token=$_GET['token']??'';
    if(!is_string($token)||!preg_match('/^[a-f0-9]{32}$/D',$token))huJobMediaFail('Nem található.',404);
    $row=huJobState(static fn(array &$s):array=>[$s['media'][$token]??null,false]);
    if(!is_array($row))huJobMediaFail('Nem található.',404);
    $allow=$account&&($row['ownerId']??'')===$account['id'];
    require_once __DIR__.'/hu-public-jobs.php';
    $publicImage=false;
    foreach(huPublicJobProjection(huJobRows(),time(),false,null) as $job)
        if(empty($job['isCompleted'])&&in_array('/php/hu-job-media.php?token='.$token,$job['images']??[],true)){$publicImage=true;break;}
    $allow=$allow||$publicImage;
    if(!$allow){
        require_once __DIR__.'/hu-public-jobs.php';
        foreach(huPublicJobProjection(huJobRows(),time(),($account['role']??'')==='master',$account['id']??null) as $job){
            if(empty($job['isCompleted'])&&in_array('/php/hu-job-media.php?token='.$token,$job['images']??[],true)){$allow=true;break;}
        }
    }
    if(!$allow)huJobMediaFail('Nem található.',404);
    $path=huJobMediaDirectory().'/'.basename((string)$row['file']);
    if(!is_file($path)||is_link($path))huJobMediaFail('Nem található.',404);
    header('X-Robots-Tag: '.($publicImage?'index, follow, max-image-preview:large':'noindex, nofollow'));
    header('Content-Type: image/webp');header('Content-Disposition: inline; filename="'.basename($path).'"');header('Content-Length: '.filesize($path));readfile($path);
}catch(Throwable $e){huJobMediaFail('A képszolgáltatás átmenetileg nem érhető el.',503);}
