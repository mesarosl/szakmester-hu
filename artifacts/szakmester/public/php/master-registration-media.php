<?php
declare(strict_types=1);

/** A fallback uses only the separately supplied PUBLIC name, never the official company name. */
function masterRegistrationMonogram(array &$state,string $directory,array $draft): void {
    foreach ($state['media']??[] as $item) if (($item['kind']??'')==='logo') return;
    $name=trim((string)($draft['listings'][0]['displayName']??''));
    if ($name==='') return;
    foreach ($state['media']??[] as $item)
        if (($item['kind']??'')==='monogram'&&($item['publicName']??'')===$name) return;
    if (!function_exists('imagewebp')) throw new RuntimeException('A monogramkép feldolgozása nem érhető el.');
    $words=preg_split('/[\s\p{Pd}]+/u',$name,-1,PREG_SPLIT_NO_EMPTY)?:[];
    $initials='';
    foreach (array_slice($words,0,2) as $word) $initials.=mb_strtoupper(mb_substr($word,0,1));
    $ascii=iconv('UTF-8','ASCII//TRANSLIT//IGNORE',$initials);
    $initials=is_string($ascii)&&$ascii!==''?substr($ascii,0,2):'SZ';
    $im=imagecreatetruecolor(480,480);
    if (!$im instanceof GdImage) throw new RuntimeException('A monogram nem hozható létre.');
    try {
        imagefill($im,0,0,imagecolorallocate($im,30,74,56));
        $ink=imagecolorallocate($im,247,248,232);
        $small=imagecreatetruecolor(40,20);
        if (!$small instanceof GdImage) throw new RuntimeException('A monogram nem hozható létre.');
        imagefill($small,0,0,imagecolorallocate($small,30,74,56));
        imagestring($small,5,(40-imagefontwidth(5)*strlen($initials))/2,2,$initials,imagecolorallocate($small,247,248,232));
        imagecopyresized($im,$small,40,140,0,0,400,200,40,20);
        imagedestroy($small);
        imagerectangle($im,22,22,457,457,$ink);
        ob_start();
        try { $ok=imagewebp($im,null,80);$bytes=ob_get_contents(); }
        finally { ob_end_clean(); }
        if (!$ok||!is_string($bytes)||substr($bytes,0,4)!=='RIFF') throw new RuntimeException('A monogram nem menthető.');
        $id=bin2hex(random_bytes(16));
        $file=$id.'.webp';
        if (file_put_contents($directory.'/'.$file,$bytes,LOCK_EX)!==strlen($bytes))
            throw new RuntimeException('A monogram mentése sikertelen.');
        chmod($directory.'/'.$file,0600);
        // Old approved snapshots retain their original bytes; a changed draft gets its own image.
        $state['media']=array_values(array_filter($state['media']??[],static fn($item)=>($item['kind']??'')!=='monogram'));
        $state['media'][]=['id'=>$id,'kind'=>'monogram','file'=>$file,'publicName'=>$name];
    } finally { imagedestroy($im); }
}
