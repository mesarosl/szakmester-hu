<?php
declare(strict_types=1);
$dir=sys_get_temp_dir().'/hu-tips-seo-'.bin2hex(random_bytes(5));
mkdir($dir.'/php',0700,true);mkdir($dir.'/admin-data',0700,true);
copy(__DIR__.'/../../artifacts/szakmester/public/php/hu-tips-public.php',$dir.'/php/hu-tips-public.php');
file_put_contents($dir.'/php/daily-tips-store.php','<?php function dt_all($country,$public){if($country!=="hu"||!$public)throw new Exception("Not public");return $GLOBALS["fixtureTips"];}');
$GLOBALS['fixtureTips']=[['id'=>'2026-11-03-extra-6','title'=>'Téli autózás és láthatóság','excerpt'=>'Biztonságos téli közlekedési tanácsok.','body'=>"## Téli folyadék\n\nHasználjon téli szélvédőmosót, és lassítson.",'image'=>'media/daily-tips/example.webp','date'=>'2026-11-03','createdAt'=>'2026-11-03T10:00:00+00:00','updatedAt'=>'2026-11-03T10:00:00+00:00']];
file_put_contents($dir.'/admin-data/articles.json',json_encode([
 ['id'=>23,'title'=>'Régi hír','content'=>'<p>Korábbi cikk szövege.</p>','published'=>true],
 ['id'=>24,'title'=>'Privát piszkozat','content'=>'Titkos','published'=>false],
 ['id'=>25,'title'=>'Törölt cikk','content'=>'Törölt','published'=>true,'deleted'=>true]]));
require $dir.'/php/hu-tips-public.php';
$count=0;
function check($ok,$message){global $count;$count++;if(!$ok)throw new RuntimeException($message);}
$input='<html><head><title>Régi</title><meta name="description" content="Régi"><link rel="canonical" href="https://www.szakmester.hu/"><link rel="alternate" hreflang="hu-HU" href="https://www.szakmester.hu/tippek-trukkok"><link href="https://example.test/tipps" HREFLANG="de-DE" rel="alternate"><meta property="og:title" content="Régi"></head><body><div id="root"></div><script>window.location.replace(\'/#\' + path + window.location.search);</script></body></html>';
try {
 $_SERVER['REQUEST_URI']='/tippek-trukkok';$_GET=[];
 $all=huTipsPublished();check(count($all)===2,'Only published non-deleted items');
 $index=huTipsDocument($input);
 check(str_contains($index,'?tip=2026-11-03-extra-6'),'Daily link crawlable');
 check(str_contains($index,'/tippek-trukkok/23'),'Legacy link crawlable');
 check(!str_contains($index,'Privát piszkozat'),'Draft absent');
 check(str_contains($index,'"CollectionPage"'),'Collection schema');
 check(substr_count(strtolower($index),'hreflang=')===2,'Collection language alternates preserved');
 check(substr_count($index,'<h1>')===1,'Single SSR heading');
 check(huTipsDocument($index)===$index,'Idempotent');
 $_GET=['tip'=>'2026-11-03-extra-6'];$_SERVER['REQUEST_URI']='/tippek-trukkok?tip=2026-11-03-extra-6';
 $page=huTipsDocument($input);
 check(http_response_code()===200,'Article 200');
 check(str_contains($page,'Használjon téli szélvédőmosót'),'Full article server rendered');
 check(str_contains($page,'"@type":"Article"'),'Article schema');
 check(str_contains($page,'name="robots" content="index, follow'),'Public indexability');
 check(str_contains($page,"'/' + window.location.search + '#' + path"),'Query survives hash initialization');
 check(substr_count($page,'rel="canonical"')===1,'One canonical');
 check(substr_count($page,'property="og:title"')===1,'No duplicate OG title');
 check(!str_contains(strtolower($page),'hreflang='),'Individual article has no collection language alternates');
 $_GET=['tip'=>'missing'];check(str_contains(huTipsDocument($input),'noindex, follow')&&http_response_code()===404,'Unknown article 404/noindex');
 $_GET=[];$_SERVER['REQUEST_URI']='/tippek-trukkok/23';
 $legacy=huTipsDocument($input);check(str_contains($legacy,'Korábbi cikk szövege.')&&http_response_code()===200,'Published legacy rendered');
 $_SERVER['REQUEST_URI']='/account';http_response_code(200);
 $private=str_replace('<head>','<head><meta name="robots" content="noindex, follow">',$input);
 check(huTipsDocument($private)===$private,'Private page untouched');
 echo "HU public tip SEO: $count checks passed\n";
} finally {
 foreach(glob($dir.'/php/*') as $f)unlink($f);foreach(glob($dir.'/admin-data/*') as $f)unlink($f);
 rmdir($dir.'/php');rmdir($dir.'/admin-data');rmdir($dir);
}
