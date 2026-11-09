<?php
declare(strict_types=1);
require_once __DIR__.'/ad-revision-core.php';
function adRevUpload(array $ref,string $owner,mixed $image): array {
    // Verify ownership before decoding or allocating image memory.
    adRevTarget($ref,$owner,static fn($r,$v)=>[null,null]);
    if(!is_string($image)||strlen($image)>2900000
        ||!preg_match('~^data:image/(?:jpeg|png|webp);base64,([a-zA-Z0-9+/=\r\n]+)$~D',$image,$match))
        throw new InvalidArgumentException('Legfeljebb 2 MB-os JPG, PNG vagy WebP kép tölthető fel.');
    $bytes=base64_decode($match[1],true);
    if(!is_string($bytes)||strlen($bytes)>2097152)throw new InvalidArgumentException('A kép legfeljebb 2 MB lehet.');
    $info=@getimagesizefromstring($bytes);
    if(!$info||$info[0]<1||$info[1]<1||$info[0]*$info[1]>24000000
        ||!in_array($info['mime']??'',['image/jpeg','image/png','image/webp'],true))
        throw new InvalidArgumentException('A fájl nem támogatott kép vagy túl nagy felbontású.');
    if(!function_exists('imagecreatefromstring')||!function_exists('imagewebp'))
        throw new RuntimeException('A képfeldolgozó jelenleg nem érhető el.');
    $src=@imagecreatefromstring($bytes);if(!$src)throw new InvalidArgumentException('A kép nem olvasható.');
    $scale=min(1,1600/max($info[0],$info[1]));$w=max(1,(int)round($info[0]*$scale));$h=max(1,(int)round($info[1]*$scale));
    $dst=imagecreatetruecolor($w,$h);imagealphablending($dst,false);imagesavealpha($dst,true);
    imagecopyresampled($dst,$src,0,0,0,0,$w,$h,$info[0],$info[1]);
    ob_start();$ok=imagewebp($dst,null,84);$webp=ob_get_clean();imagedestroy($src);imagedestroy($dst);
    if(!$ok||!is_string($webp)||$webp==='')throw new RuntimeException('A kép átalakítása sikertelen.');
    return adRevStore(static function(array &$s)use($ref,$owner,$webp):array{
        $owned=0;foreach($s['media'] as $m)if(($m['ownerId']??null)===$owner)$owned++;
        if($owned>=150)throw new InvalidArgumentException('A fiók képfeltöltési kerete megtelt. Kérje az admin segítségét.');
        $id=bin2hex(random_bytes(16));$file='szakmester-hirdetes-'.$ref['kind'].'-'.$id.'.webp';
        $dir=adRevRoot().'/ad-revision-media';
        if(is_link($dir)||(!is_dir($dir)&&!mkdir($dir,0700,true)))throw new RuntimeException('A képtár nem érhető el.');
        if(file_put_contents($dir.'/'.$file,$webp,LOCK_EX)!==strlen($webp))throw new RuntimeException('A képet nem sikerült menteni.');
        chmod($dir.'/'.$file,0600);
        $s['media'][$id]=['ownerId'=>$owner,'ref'=>$ref,'file'=>$file,'createdAt'=>gmdate('c')];
        return [['id'=>$id,'url'=>'/php/ad-revision-media.php?id='.$id],true];
    });
}
function adRevStreamImage(string $id,?string $owner,bool $admin=false): never {
    if(!preg_match('/^[a-f0-9]{32}$/D',$id))throw new OutOfBoundsException('Kép nem található.');
    $media=adRevStore(static fn(array &$s)=>[$s['media'][$id]??null,false]);
    if(!is_array($media))throw new OutOfBoundsException('Kép nem található.');
    $allowed=$admin||($owner!==null&&hash_equals($media['ownerId'],$owner));
    if(!$allowed){
        $url='/php/ad-revision-media.php?id='.$id;
        // A later initial approval may give the submitted ad a new public ID.
        if($media['ref']['bucket']==='pending'&&$media['ref']['kind']!=='master'){
            $name=$media['ref']['kind']==='worker'?'admin-data/approved-workers.json':'data/jobs-munkaborze.json';
            foreach(huActivityRead(dirname(__DIR__).'/'.$name) as $candidate){
                if(!is_array($candidate)||(string)($candidate['sourcePendingId']??'')!==$media['ref']['id'])continue;
                $field=$media['ref']['kind']==='worker'?'workerAccountId':'ownerAccountId';
                if(($candidate[$field]??null)!==$media['ownerId'])continue;
                if(!in_array($url,adRevImageUrls($candidate,$media['ref']['kind']),true))continue;
                $media['ref']['bucket']='approved';$media['ref']['id']=(string)$candidate['id'];break;
            }
        }
        $allowed=adRevTarget($media['ref'],$media['ownerId'],static function(array $row)use($media,$url):array{
            $published=match($media['ref']['kind']){
                'master'=>($row['status']??'')==='approved'&&($row['package']['active']??true)!==false
                    &&strtotime((string)($row['package']['endsAt']??''))>=strtotime('today'),
                'worker'=>($row['isApproved']??false)===true&&($row['publicSearchConsent']??false)===true,
                default=>($row['approved']??false)===true,
            };
            require_once __DIR__.'/hu-owner-rules.php';$life=huOwnerLifecycleSnapshot();
            if(!empty($row['rejected'])||!empty($row['isHidden'])
                ||in_array($row['status']??'',['deleted','rejected','suspended','excluded','draft'],true))$published=false;
            if(($life['worker:'.$media['ownerId']]['hidden']??false)===true&&$media['ref']['kind']==='worker')$published=false;
            if(($life['job:'.$media['ref']['id']]['completed']??false)===true&&$media['ref']['kind']==='job')$published=false;
            if($media['ref']['bucket']!=='approved'&&$media['ref']['kind']!=='master')$published=false;
            return [$published&&in_array($url,adRevImageUrls($row,$media['ref']['kind']),true),null];
        });
    }
    if(!$allowed)throw new OutOfBoundsException('Kép nem található.');
    $file=adRevRoot().'/ad-revision-media/'.$media['file'];
    if(is_link($file)||!is_file($file))throw new OutOfBoundsException('Kép nem található.');
    header('Content-Type: image/webp');header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store, private');header('Vary: Cookie');header('X-Robots-Tag: noindex');
    readfile($file);exit;
}
