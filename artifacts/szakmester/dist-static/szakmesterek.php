<?php
declare(strict_types=1);
// Compatibility entry for /szakmesterek/{category}; renders the existing live search.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
$base='/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester';
$requested=parse_url($_SERVER['REQUEST_URI']??'/',PHP_URL_PATH)?:'/';
$slug=preg_match('~^/szakmesterek/([a-zA-Z0-9-]+)/?$~D',$requested,$match)
    ? strtolower($match[1]):(is_string($_GET['kategoria']??null)?strtolower($_GET['kategoria']):'');
if(!preg_match('~^[a-z0-9-]+$~D',$slug)){
    http_response_code(400);header('X-Robots-Tag: noindex');exit('Érvénytelen szakmakategória.');
}
$normalize=static function(string $text):string {
    $ascii=iconv('UTF-8','ASCII//TRANSLIT//IGNORE',$text);
    return trim((string)preg_replace('/[^a-z0-9]+/','-',strtolower($ascii===false?$text:$ascii)),'-');
};
$rows=json_decode((string)file_get_contents(__DIR__.'/data/categories.json'),true);
if(!is_array($rows)){http_response_code(503);header('Cache-Control: no-store');exit('A szakmakatalógus átmenetileg nem elérhető.');}
$exact=[];$aliases=[];
foreach($rows as $row){
    if(!is_array($row)||($row['isActive']??true)===false||empty($row['slug'])||empty($row['name']))continue;
    $name=$normalize((string)$row['name']);$categorySlug=strtolower((string)$row['slug']);
    if($slug===$categorySlug||$slug===$name)$exact[]=$row;
    elseif(str_starts_with($categorySlug,$slug.'-')||str_starts_with($name,$slug.'-'))$aliases[]=$row;
}
$matches=$exact?:$aliases;
if(count($matches)!==1){
    http_response_code(404);header('X-Robots-Tag: noindex');
    exit('A szakmakategória nem található. <a href="'.$base.'">Szakemberkereső megnyitása</a>');
}
$category=$matches[0];
$extra=$_GET;unset($extra['kategoria'],$extra['category']);
$publicPath='/szakmesterek/'.$slug;
if($requested==='/szakmesterek.php'||$requested!==$publicPath){
    header('Location: '.$publicPath.($extra?'?'.http_build_query($extra):''),true,301);exit;
}
$query=array_merge($extra,['kategoria'=>$slug,'category'=>(string)$category['slug']]);
$canonical='https://www.szakmester.hu'.$publicPath.($extra?'?'.http_build_query($extra):'');
$name=(string)$category['name'];
$configuration=json_decode((string)file_get_contents(__DIR__.'/php/master-category-route-assets.json'),true);
if(!is_array($configuration)||empty($configuration['original'])||empty($configuration['variant'])){
    http_response_code(503);header('Cache-Control: no-store');exit('A szakemberkereső átmenetileg nem elérhető.');
}
$bootstrap=['path'=>$base,'search'=>'?'.http_build_query($query),'canonical'=>$canonical,
    'title'=>'Megbízható '.$name.' szakemberek | Szakmester.hu','description'=>'Böngésszen az ellenőrzött '.$name.' profilok és hirdetések között. Találja meg a legjobb mestert!'];
$bootstrap['scripts']=$configuration['scripts']??[];
$runtimeVersion=substr(hash_file('sha256',__DIR__.'/js/master-category-route.js'),0,16);
$escape=static fn(string $s):string=>htmlspecialchars($s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
ob_start(static function(string $html)use($configuration,$bootstrap,$escape,$runtimeVersion):string {
    if(stripos($html,'</head>')===false)return $html;
    $html=str_replace($configuration['original'],$configuration['variant'],$html);
    $html=preg_replace_callback('~(<script\b[^>]*\bsrc=)(["\'])([^"\']+)\2~i',
        static function(array $m)use($configuration):string {
            $url=html_entity_decode($m[3],ENT_QUOTES);
            if(preg_match('~^https?://~i',$url)&&!preg_match('~^https://(?:www\.)?szakmester\.hu/~i',$url))return $m[0];
            $path=parse_url($url,PHP_URL_PATH)?:'';
            if(str_starts_with($path,'./'))$path=substr($path,1);
            if(!str_starts_with($path,'/'))$path='/'.$path;
            $variant=$configuration['scripts'][$path]??null;
            if(!$variant)return $m[0];
            $query=parse_url($url,PHP_URL_QUERY);
            return $m[1].$m[2].$variant.($query!==null?'?'.$query:'').$m[2];
        },$html);
    // This entry is already routed. Do not let the legacy generic hash redirect run.
    $html=preg_replace_callback('~<script\b([^>]*)>([\s\S]*?)</script>~i',static function(array $m):string{
        return !preg_match('~\bsrc=~i',$m[1])&&str_contains($m[2],"window.location.replace('/#'")?'':$m[0];
    },$html);
    $html=preg_replace('~<title\b[^>]*>[\s\S]*?</title>~i','<title>'.$escape($bootstrap['title']).'</title>',$html,1);
    $html=preg_replace_callback('~<link\b[^>]*\brel=["\']canonical["\'][^>]*>~i',
        static fn():string=>'<link rel="canonical" href="'.$escape($bootstrap['canonical']).'">',$html);
    $html=preg_replace_callback('~<meta\b[^>]*\bname=["\']description["\'][^>]*>~i',
        static fn():string=>'<meta name="description" content="'.$escape($bootstrap['description']).'">',$html);
    if(function_exists('huAuditHead'))$html=huAuditHead($html,['title'=>$bootstrap['title'],'description'=>$bootstrap['description'],
        'canonical'=>$bootstrap['canonical'],'robots'=>'index, follow']);
    $script='<script data-master-category-route type="application/json" id="master-category-route">'.
        json_encode($bootstrap,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE).
        '</script><script src="/js/master-category-route.js?v='.$runtimeVersion.'"></script>';
    return preg_replace('~<head\b[^>]*>~i','$0'.$script,$html,1);
});
// Only the internal view is mapped; the visitor retains the requested clean address.
$_GET=$query;
$_SERVER['REQUEST_URI']=$base.'?'.http_build_query($query);
$_SERVER['QUERY_STRING']=http_build_query($query);
require __DIR__.'/index.php';
