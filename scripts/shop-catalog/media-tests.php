<?php
declare(strict_types=1);
require_once __DIR__.'/PremiumShopMedia.php';
require_once __DIR__.'/PremiumShopSeo.php';
require_once __DIR__.'/PremiumShopCatalog.php';
function mediaAssert(bool $condition,string $reason): void {if(!$condition)throw new RuntimeException($reason);}
$dir=sys_get_temp_dir().'/shop-media-test-'.bin2hex(random_bytes(8));
mkdir($dir,0700);
try {
    $png=$dir.'/source.png';$jpg=$dir.'/source.jpg';
    $image=imagecreatetruecolor(2400,1200);
    imagealphablending($image,false);imagesavealpha($image,true);
    imagefill($image,0,0,imagecolorallocatealpha($image,30,80,120,70));
    imagepng($image,$png);imagejpeg($image,$jpg,90);imagedestroy($image);
    $name=PremiumShopMedia::filename('SALE','MUNKAVÉDELEM','Acélbetétes munkavédelmi cipő');
    mediaAssert((bool)preg_match('/^webshop_elado_munkavedelem_acelbetetes_munkavedelmi_cipo_[a-f0-9]{24}\.webp$/D',$name),'SALE_FILENAME');
    $rental=PremiumShopMedia::filename('RENTAL','EMELŐK','Hidraulikus emelőbéka');
    mediaAssert((bool)preg_match('/^berles_emelok_hidraulikus_emelobeka_[a-f0-9]{24}\.webp$/D',$rental),'RENTAL_FILENAME');
    $metadata=PremiumShopMedia::encode($png,$dir.'/'.$name);
    mediaAssert($metadata['width']===1600 && $metadata['height']===800,'RESIZE');
    mediaAssert((new finfo(FILEINFO_MIME_TYPE))->file($dir.'/'.$name)==='image/webp','MIME');
    mediaAssert(PremiumShopMedia::QUALITY===80,'LOCKED_QUALITY');
    $decoded=imagecreatefromwebp($dir.'/'.$name);$color=imagecolorsforindex($decoded,imagecolorat($decoded,0,0));imagedestroy($decoded);
    mediaAssert($color['alpha']>0,'TRANSPARENCY');
    PremiumShopMedia::encode($jpg,$dir.'/'.$rental);
    file_put_contents($dir.'/bad.jpg','<?php echo "NOT AN IMAGE";');
    try{PremiumShopMedia::encode($dir.'/bad.jpg',$dir.'/bad.webp');throw new LogicException('BAD_ACCEPTED');}
    catch(InvalidArgumentException $expected){}
    try{PremiumShopMedia::uploads(['tmp_name'=>[$png,$png,$png,$png],'error'=>[0,0,0,0]],$dir,'SALE','TEST','TEST');throw new LogicException('FOUR_ACCEPTED');}
    catch(InvalidArgumentException $expected){}
    try{PremiumShopMedia::uploads(['tmp_name'=>[$png,$png,$png],'error'=>[0,0,0]],$dir,'SALE','TEST','TEST');throw new LogicException('NON_HTTP_ACCEPTED');}
    catch(InvalidArgumentException $expected){}
    $id=str_repeat('a',32);
    $product=['id'=>$id,'title'=>'acélbetétes cipő <img src=x onerror=alert(1)>',
        'categoryName'=>'MUNKAVÉDELEM','description'=>str_repeat('Á',170).'<script>alert(1)</script>',
        'images'=>[['width'=>1600,'height'=>800]]];
    $html=PremiumShopSeo::tags($product,'www.szakmester.hu');
    mediaAssert(str_contains($html,'ACÉLBETÉTES CIPŐ - MUNKAVÉDELEM | SZAKMESTER Marketplace'),'TITLE');
    mediaAssert(str_contains($html,str_repeat('Á',150).'.. Vásároljon'),'UTF8_SUMMARY');
    mediaAssert(!str_contains($html,'<script>')&&!str_contains($html,'onerror'),'ESCAPING');
    mediaAssert(str_contains($html,'og:image')&&str_contains($html,'og:locale" content="hu_HU'),'OG');
    try{PremiumShopSeo::tags($product,'szakmester.hu.evil.example');throw new LogicException('HOST_ACCEPTED');}
    catch(InvalidArgumentException $expected){}
    foreach([1=>'scaffold',16=>'lift',36=>'trailer',56=>'excavator',76=>'mixer',101=>'flower',
        126=>'pipe',146=>'paint',166=>'helmet',186=>'tools'] as $order=>$icon)mediaAssert(PremiumShopCatalog::icon($order)===$icon,'ICON');
    echo "PASS: WebP80, JPEG/PNG, resize, alpha, unique ASCII filenames, invalid-byte/upload rejection, 150 Unicode characters, escaping, host validation, country OG and 10 category icons.\n";
} finally {
    foreach(glob($dir.'/*') ?: [] as $file)if(is_file($file))unlink($file);
    rmdir($dir);
}
