<?php
declare(strict_types=1);
$_SERVER['HTTP_HOST']='www.szakmester.hu';
require_once __DIR__.'/../../public/services/HuSliderSeo.php';
require_once __DIR__.'/../../public/api/banners.php';
function check(bool $value,string $message):void{if(!$value)throw new RuntimeException($message);}
$fixture=['active'=>true,'page'=>'/','slot'=>'top','imageUrl'=>'/images/example.webp','title'=>'Nyilvános kép'];
$banners=huPublicBannerRecords([$fixture,$fixture+['private'=>'SECRET'],
    array_merge($fixture,['active'=>false]),array_merge($fixture,['startsAt'=>'2099-01-01']),
    array_merge($fixture,['expiresAt'=>'2000-01-01']),array_merge($fixture,['page'=>'/admin'])]);
check(count($banners)===2,'The UI producer excludes inactive, future, expired and private-page advertisements');
foreach(['/admin','/regisztracio/mester','/belepés','/fiok','/account'] as $path)
    check(!HuSliderSeo::publicPath($path),'Private route excluded: '.$path);
foreach(['javascript:alert(1)','//other.invalid/image.jpg','https://user:pass@host.invalid/a.jpg','/admin-data/private.jpg','/images/%2e%2e/private.jpg'] as $url)
    check(HuSliderSeo::url($url)==='','Unsafe/private image rejected');
$paths=['/'=>5,'/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester'=>48,
 '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai'=>16,
 '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok'=>10,'/munkat-keresok'=>4,'/kontakt'=>2];
foreach($paths as $path=>$minimum){
    $images=HuSliderSeo::images($path);check(count($images)>=$minimum,'Existing slider artwork coverage: '.$path);
    foreach($images as $image){
        check(array_keys($image)===['url','caption','href'],'Only public image fields leave the projection');
        check(str_starts_with($image['url'],'https://')&&$image['caption']!=='','Indexable image has a factual caption');
    }
    $html=HuSliderSeo::document('<html><head><title>KEEP</title></head><body><main>KEEP_BODY</main></body></html>',$path,'https://www.szakmester.hu'.$path,false);
    check(str_contains($html,'hu-slider-image-schema')&&str_contains($html,'data-hu-slider-fallback'),'Raw HTTP has image schema and a real no-JavaScript alternative');
    check(str_contains($html,'<title>KEEP</title>')&&str_contains($html,'<main>KEEP_BODY</main>'),'Existing title/body are preserved');
    preg_match('~id="hu-slider-image-schema">(.*?)</script>~s',$html,$match);
    $schema=json_decode($match[1],true,64,JSON_THROW_ON_ERROR);
    check(count($schema['@graph'])===count($images),'All published slider images have ImageObject metadata');
    foreach($schema['@graph'] as $image)check(!empty($image['keywords']),'Every slider image has factual search terms');
}
$private='<html><head></head><body>PRIVATE</body></html>';
check(HuSliderSeo::document($private,'/admin','https://www.szakmester.hu/admin',true)===$private,'No schema or fallback for private content');
echo "PASS slider artwork, public schedule, privacy, metadata, noscript content and unchanged page content.\n";
