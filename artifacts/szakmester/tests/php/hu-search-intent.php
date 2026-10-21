<?php
declare(strict_types=1);
require_once __DIR__.'/../../public/services/HuSearchIntent.php';
require_once __DIR__.'/../../public/php/listing-seo-core.php';
require_once __DIR__.'/../../public/services/PremiumShopSeo.php';
require_once __DIR__.'/../../public/php/hu-route-integrity.php';
function expect(bool $value,string $why):void{if(!$value)throw new RuntimeException($why);}
$pack=HuSearchIntent::pack();
expect(count($pack['roles'])===5&&count($pack['families'])>=18,'A full five-role vocabulary is loaded');
foreach(['asztalos','ASZTALOS','asztalo','bútorasztalos','egyedi butor'] as $q)
    expect(in_array('asztalos',HuSearchIntent::resolve($q)['families'],true),'Carpentry variant: '.$q);
foreach(['autójavítás','auto szerviz','autószerelő','auto javito'] as $q)
    expect(in_array('autoszereles',HuSearchIntent::resolve($q)['families'],true),'Car repair variant: '.$q);
foreach(['autóvillamosság','auto elektromos','auto elktromos','autóelektronika'] as $q){
    $families=HuSearchIntent::resolve($q)['families'];
    expect(in_array('autovillamossag',$families,true),'Auto electrical variant: '.$q);
    expect(!in_array('autoszereles',$families,true),'Do not conflate vehicle electrics and general repair');
}
foreach(['álláskereső','munkakereső','munka kereso','munkát keresek'] as $q)
    expect(in_array('worker',HuSearchIntent::resolve($q)['roles'],true),'Worker intent: '.$q);
expect(in_array('job',HuSearchIntent::resolve('allaskereses lehetosege')['roles'],true),'Opportunity intent');
expect(HuSearchIntent::resolve('')===['roles'=>[],'families'=>[]],'Empty input has no invented match');
$row=['id'=>'master:carpentry','name'=>'Nyilvános bemutatkozás','category'=>'Asztalos','city'=>'Szeged','county'=>'Csongrád-Csanád',
    'description'=>'Nyilvános leírás.','privateEmail'=>'PRIVATE_DO_NOT_EXPORT@example.invalid','phone'=>'PRIVATE_DO_NOT_EXPORT'];
$original=$row;
foreach(['master','worker','job','sale','rental'] as $type){
    $intent=HuSearchIntent::listing($type,$row);$meta=huListingMetadata($type,$row);$html=HuSearchIntent::visibleHtml($type,$row);
    expect($intent['families'][0]['id']==='asztalos','Category association');
    expect(str_contains($html,'Szeged')&&str_contains($html,'Asztalosmunka'),'Visible factual context');
    expect(!str_contains($html,'PRIVATE_DO_NOT_EXPORT')&&!str_contains(json_encode($meta),'PRIVATE_DO_NOT_EXPORT'),'No private field export');
    expect(isset($meta['schema']['about'][0])&&$meta['schema']['inLanguage']==='hu-HU','Machine-readable Hungarian topics');
}
expect($row===$original,'The engine does not mutate categories or advertisement data');
$uncatalogued=$row;$uncatalogued['category']='Hangszerjavítás';$uncatalogued['description']='Az asztalos szó említése önmagában nem vállalási kategória.';
$result=HuSearchIntent::listing('master',$uncatalogued);
expect($result['families']===[]&&in_array('Hangszerjavítás',$result['terms'],true),'Any existing category works without guessing new specialties from biography');
$malicious=$row;$malicious['category']='<script>alert(1)</script>'; $malicious['city']='<img src=x onerror=alert(1)>';
expect(!str_contains(HuSearchIntent::visibleHtml('master',$malicious),'<script>')&&!str_contains(HuSearchIntent::visibleHtml('master',$malicious),'<img '),'Visible context escapes untrusted fields');
expect(HuSearchIntent::routeMetadata('/admin',[])===null,'No admin SEO injection');
expect(HuSearchIntent::routeMetadata('/',['token'=>'private'])===null,'Do not index private or faceted states');
expect(HuSearchIntent::routeMetadata('/munkat-keresok',[])!==null,'Known worker route has native metadata');
$config=['site'=>'szakmester','rows'=>[['site'=>'szakmester','path'=>'/','title'=>'STALE_TITLE','description'=>'STALE_DESCRIPTION']]];
$document='<html><head><title>STALE_TITLE</title><script type="application/json" id="international-seo-config">'.json_encode($config).'</script></head><body>Existing content</body></html>';
$rendered=HuSearchIntent::document($document,'/',[],'https://www.szakmester.hu/','index, follow',200);
expect(!str_contains($rendered,'STALE_TITLE')&&!str_contains($rendered,'STALE_DESCRIPTION'),'Final server metadata and browser route pack share intent values');
expect(str_contains($rendered,'Existing content'),'No body redesign or content removal');
$protected=HuSearchIntent::document($document,'/',['token'=>'private'],'https://www.szakmester.hu/','noindex, follow',200);
expect(str_contains($protected,'<title>STALE_TITLE</title>'),'A token/private state must not gain indexable public metadata');
$product=['id'=>str_repeat('a',32),'title'=>'Bérelhető fúró','description'=>'Nyilvános termékadat.',
    'categoryName'=>'Szerszám','price'=>1200,'trade_type'=>'rental','images'=>[]];
$html=PremiumShopSeo::tags($product,'www.szakmester.hu');
expect(str_contains($html,'LeaseOut')&&str_contains($html,'twitter:title'),'Canonical rental metadata stays complete');
expect(str_contains(PremiumShopSeo::contextHtml($product,'www.szakmester.hu'),'Gép- és eszközbérlés'),'Canonical product page uses visible engine content');
expect(PremiumShopSeo::contextHtml($product,'www.masterbun.ro')==='','No silent foreign rollout');
echo "PASS Hungarian vocabulary, typos/accents, five roles, category preservation, truthful public-only content, structured topics and canonical product integration.\n";
