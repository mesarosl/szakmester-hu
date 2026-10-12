<?php
declare(strict_types=1);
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
