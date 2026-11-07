<?php
declare(strict_types=1);
/** Official Places data only. Consent and current publication are checked before this is called. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huAdGoogleRating(string $url): array {
    $empty=['rating'=>null,'ratingCount'=>null,'ratingState'=>'listing-required'];
    if($url==='')return $empty;
    $decoded=rawurldecode($url);
    if(!preg_match('/(?:place_id[=:]|!1s|query_place_id=)(ChI[a-zA-Z0-9_-]{10,200})/',$decoded,$match))
        return array_merge($empty,['ratingState'=>'place-id-required']);
    $key=getenv('GOOGLE_PLACES_API_KEY');
    if(!is_string($key)||$key===''){
        require_once __DIR__.'/email-registration-mailer.php';
        $key=emailRegistrationConfiguration()['googlePlaces']['apiKey']??'';
    }
    if(!is_string($key)||$key==='')return array_merge($empty,['ratingState'=>'provider-not-configured']);
    if(!function_exists('curl_init'))return array_merge($empty,['ratingState'=>'provider-unavailable']);
    $root=workerAccountStorageDirectory();
    if(!$root)return array_merge($empty,['ratingState'=>'provider-unavailable']);
    $cache=$root.'/google-rating-'.hash('sha256',$match[1]).'.json';
    if(is_file($cache)&&!is_link($cache)&&filemtime($cache)>time()-1800){
        $stored=json_decode((string)file_get_contents($cache),true);
        if(is_array($stored)&&($stored['ratingState']??'')==='verified')return $stored;
    }
    $client=curl_init('https://places.googleapis.com/v1/places/'.rawurlencode($match[1]));
    curl_setopt_array($client,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>2,CURLOPT_TIMEOUT=>4,
        CURLOPT_SSL_VERIFYPEER=>true,CURLOPT_SSL_VERIFYHOST=>2,CURLOPT_FOLLOWLOCATION=>false,
        CURLOPT_HTTPHEADER=>['X-Goog-Api-Key: '.$key,'X-Goog-FieldMask: id,rating,userRatingCount,googleMapsUri']]);
    $raw=curl_exec($client);$status=curl_getinfo($client,CURLINFO_HTTP_CODE);curl_close($client);
    if($status!==200||!is_string($raw))return array_merge($empty,['ratingState'=>'provider-unavailable']);
    $data=json_decode($raw,true);
    if(!is_array($data)||($data['id']??'')!==$match[1]||!is_numeric($data['rating']??null)||$data['rating']<1||$data['rating']>5)
        return array_merge($empty,['ratingState'=>'no-rating']);
    $result=['rating'=>(float)$data['rating'],'ratingCount'=>max(0,(int)($data['userRatingCount']??0)),'ratingState'=>'verified'];
    $temporary=$cache.'.'.bin2hex(random_bytes(6));
    if(file_put_contents($temporary,json_encode($result),LOCK_EX)!==false){chmod($temporary,0600);rename($temporary,$cache);}
    return $result;
}
