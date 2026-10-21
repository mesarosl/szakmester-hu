<?php
declare(strict_types=1);
require_once __DIR__.'/../../public/php/listing-seo-core.php';
require_once __DIR__.'/../../public/services/PremiumShopMedia.php';
require_once __DIR__.'/../../../../services/ImageOptimizer.php';
$_SERVER['HTTP_HOST']='www.szakmester.hu';
function check(bool $value,string $message): void {if(!$value)throw new RuntimeException($message);}
function huJobMediaDirectory(): string {return $GLOBALS['jobTestDirectory'];}
function huJobState(callable $callback): mixed {
    $copy=$GLOBALS['jobTestState'];[$result,$changed]=$callback($copy);
    if($GLOBALS['jobTestFailCommit']??false)throw new RuntimeException('SIMULATED_COMMIT_FAILURE');
    if($changed)$GLOBALS['jobTestState']=$copy;
    return $result;
}
$record=['id'=>str_repeat('a',32),'title'=>'Akkus fúró','description'=>'Valódi nyilvános leírás.','city'=>'Szeged',
    'categoryName'=>'Szerszám','price'=>1200,'images'=>[['url'=>'/uploads/furo.webp']],
    'privateSecret'=>'DO_NOT_EXPORT','email'=>'PRIVATE_DO_NOT_EXPORT@example.invalid'];
foreach(['master','worker','job','sale','rental'] as $type){
    $meta=huListingMetadata($type,$record);$html=huListingHead($meta);
    foreach(['<title>','name="description"','rel="canonical"','property="og:image"','name="twitter:title"','application/ld+json','max-image-preview:large'] as $token)
        check(str_contains($html,$token),$type.': '.$token);
    check(!str_contains($html,'DO_NOT_EXPORT'),$type.': private fields leaked');
    check($meta['schema']['mainEntity']['@type']===match($type){'master'=>'Service','worker'=>'Person','job'=>'Demand',default=>'Product'},'Correct entity type');
    if($type==='rental')check($meta['schema']['mainEntity']['offers']['businessFunction']==='http://purl.org/goodrelations/v1#LeaseOut','Rental offer is not a sale');
}
foreach(['master','worker','job','sale','rental'] as $type){
    $demo=huListingMetadata($type,$record+['isTest'=>true]);
    check(str_starts_with($demo['robots'],'index, follow, max-image-preview:large'),'Public marketing listings are indexable');
    check(str_contains($demo['robots'],'max-snippet:-1'),'Public marketing listings allow search snippets');
    check($demo['schema']['mainEntity']['@type']==='CreativeWork','Marketing content must not invent real professionals or purchasable products');
    check($demo['schema']['mainEntity']['publisher']['name']==='szakmester.hu','The marketing publisher is the platform');
    check(!isset($demo['schema']['mainEntity']['offers']),'A demonstration price is not a real orderable offer');
}
$attack=$record;$attack['title']='</script><script>alert(1)</script>';
check(!str_contains(huListingHead(huListingMetadata('job',$attack)),'</script><script>'),'Metadata XSS');
check(huListingMetadata('master',['id'=>'master:1','title'=>'','name'=>'Nyilvános cégnév'])['name']==='Nyilvános cégnév','Empty legacy title fallback');
$dir=sys_get_temp_dir().'/listing-codec-'.bin2hex(random_bytes(8));mkdir($dir,0700);
try {
    $image=imagecreatetruecolor(48,24);
    foreach(['jpg','png','webp'] as $format){
        $path=$dir.'/upload.'.$format;
        match($format){'jpg'=>imagejpeg($image,$path),'png'=>imagepng($image,$path),default=>imagewebp($image,$path)};
        $destination=$dir.'/converted-'.$format.'.webp';
        $metadata=PremiumShopMedia::encode($path,$destination);
        $bytes=(string)file_get_contents($destination);
        check(substr($bytes,0,4)==='RIFF'&&substr($bytes,8,4)==='WEBP','Real '.$format.' to WebP conversion');
        check((new finfo(FILEINFO_MIME_TYPE))->file($destination)==='image/webp','Real MIME');
        check($metadata['width']===48&&$metadata['height']===24,'Never upscale');
        check(substr(ImageOptimizer::encode($path),8,4)==='WEBP','Master/worker shared codec');
    }
    foreach(['SALE','RENTAL'] as $type){
        $name=PremiumShopMedia::filename($type,'Ács szerszám','Ütvefúró');
        check(str_contains($name,'szakmester_hu_acs_szerszam_utvefuro_')&&str_ends_with($name,'.webp'),'Descriptive branded '.$type.' filename');
    }
    $GLOBALS['jobTestDirectory']=$dir;
    $token=str_repeat('b',32);$urls=['/php/hu-job-media.php?token='.$token];$account=['id'=>'owner'];
    $GLOBALS['jobTestState']=['media'=>[$token=>['ownerId'=>'owner','file'=>'opaque.webp']]];
    copy($dir.'/upload.webp',$dir.'/opaque.webp');
    $data=['county'=>'Csongrád-Csanád','city'=>'Szeged','categoryLabel'=>'Villanyszerelő'];
    $core=(string)file_get_contents(__DIR__.'/../../public/php/hu-job-board-core.php');
    $start=strpos($core,'    $staleMedia=[];');$end=strpos($core,"    \$data['locationArea']=\$place;",$start);
    $rename=substr($core,$start,$end-$start);
    eval($rename);
    $name=$GLOBALS['jobTestState']['media'][$token]['file'];
    check(str_starts_with($name,'mestert_keresek_erre_a_munkara_')&&str_contains($name,'szeged')&&str_ends_with($name,'.webp'),'Job photo gets validated descriptive metadata');
    check(is_file($dir.'/'.$name)&&!file_exists($dir.'/opaque.webp'),'Superseded original removed only after manifest commit');
    check($data['images']===$urls,'Existing image token references remain valid');
    copy($dir.'/upload.webp',$dir.'/uncommitted.webp');
    $GLOBALS['jobTestState']['media'][$token]['file']='uncommitted.webp';$GLOBALS['jobTestFailCommit']=true;
    try {eval($rename);throw new RuntimeException('COMMIT_SHOULD_FAIL');}
    catch(RuntimeException $error){check($error->getMessage()==='SIMULATED_COMMIT_FAILURE','Expected simulated persistence failure');}
    check(is_file($dir.'/uncommitted.webp')&&$GLOBALS['jobTestState']['media'][$token]['file']==='uncommitted.webp','Failed manifest commit preserves the previously stored image');
    file_put_contents($dir.'/fake.jpg','<svg><script>bad</script></svg>');
    try {PremiumShopMedia::encode($dir.'/fake.jpg',$dir.'/bad.webp');throw new RuntimeException('UNSAFE_ACCEPTED');}
    catch(InvalidArgumentException $expected){}
    imagedestroy($image);
} finally {foreach(glob($dir.'/*') as $file)unlink($file);rmdir($dir);}
echo "PASS five listing SEO contracts, private-field/XSS protection, indexable platform marketing, real JPEG/PNG/WebP codecs, descriptive names and invalid-image rejection.\n";
