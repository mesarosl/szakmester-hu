<?php
declare(strict_types=1);



/* HU_AD_CARD_PRESENTATION_LOADER */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
ob_start(static function(string $html):string {
 if(stripos($html,'</body>')===false||str_contains($html,'data-hu-ad-card-presentation'))return $html;
 return str_ireplace('</body>',"<script defer data-hu-ad-card-presentation src=\"/js/ad-card-presentation.js?v=profile-3d6b34842128\"></script></body>",$html);
});
/* OWNER_SECTION_REVIEW */
ob_start(static function(string $html):string {
 if(stripos($html,"</body>")===false||str_contains($html,"data-section-review-loader"))return $html;
 $tag='<script defer data-section-review-loader src="/js/section-review.js?v=hu-labels-off-20261102"></script>';
 if(!str_contains($html,"data-proba-loader"))$tag.='';
 return str_ireplace("</body>",$tag."</body>",$html);
});
/* OWNER_PROBA_TEST_ADS */
ob_start(static function(string $html):string {
 if(stripos($html,'</body>')===false||str_contains($html,'data-proba-loader'))return $html;
 return str_ireplace('</body>', '</body>', $html);
});
// Preserve independently served native public entry pages and their existing
// pre-launch restrictions; add the same approved-own-ad module as the homepage.
$root=dirname(__DIR__);$path=rawurldecode(parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH)?:'/');
if(str_contains($path,"\0")||preg_match('~(?:^|/)\.\.(?:/|$)~',$path)){http_response_code(400);exit;}
$allowed='~^/(?:(?:hu|ro|pl|nl|at|de|hr|rs|si|ba|me|mk)/)?(?:szakmesterek[^/]*|mesterek[^/]*|mesteri|meseriasi|handwerker[^/]*|fachleute[^/]*|fachowcy[^/]*|mistrzowie[^/]*|vakmensen[^/]*|majstori[^/]*|mojstri[^/]*|maistori[^/]*|mestori[^/]*|kategoria[^/]*|categorie[^/]*|categorii[^/]*|category|categories|kategorie[^/]*|kategorien|categorieen|beroepen|kategorije|struke|zawody|fachbereiche|profesii|szakmak[^/]*)(?:/.*)?/?$~iu';
if(!preg_match($allowed,$path)){http_response_code(404);exit;}
$entry=realpath($root.'/'.trim($path,'/').'/index.html');
if(!$entry||!str_starts_with($entry,$root.'/')||!is_file($entry)){http_response_code(404);exit;}
$html=(string)file_get_contents($entry);
if(!str_contains($html,'platform-category-ads/ui/public.js'))$html=str_replace('</body>','<script src="/services/platform-category-ads/ui/public.js?v=8" defer></script></body>',$html);
$html=preg_replace('~platform-category-ads/ui/public\.js\?v=\d+~','platform-category-ads/ui/public.js?v=8',$html);
header('Content-Type: text/html; charset=utf-8');header('Cache-Control: no-cache, must-revalidate');
echo $html;
