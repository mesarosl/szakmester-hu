<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if ($action==='suggest-category') {
    $suggestion=trim((string)($request['suggestion']??''));
    $country=strtoupper((string)($request['country']??'HU'));
    if ($suggestion===''||mb_strlen($suggestion)>1000||!in_array($country,MASTER_ONBOARDING_COUNTRIES,true))
        masterOnboardingJson(422,['error'=>'Írja le a javasolt kategóriát, legfeljebb 1000 karakterben.']);
    $limit=workerAccountWithStore(static fn(array &$state):array=>[workerAccountConsumeLimit($state,'master-category-suggestion',$account['id'],3,3600),true]);
    if (($limit[0]??false)!==true) masterOnboardingJson(429,['error'=>'Óránként legfeljebb három javaslat küldhető.']);
    if (!workerAccountMail('info@szakmester.hu','Szakmester.hu – kategóriajavaslat',
        "Új, nem automatikusan elfogadott kategóriajavaslat.\nOrszág: ".$country."\nBeküldő fiók: ".$account['id']."\nVálaszcím: ".$account['email']."\n\n".$suggestion))
        masterOnboardingJson(503,['error'=>'A javaslatot nem sikerült átadni a levélküldőnek. Próbálja később.']);
    masterOnboardingJson(200,['message'=>'A kategóriajavaslatot átadtuk a levélküldőnek. A kategória csak külön jóváhagyással jöhet létre.']);
}

if ($action==='map-location') {
    $listing=is_array($request['listing']??null)?$request['listing']:[];
    foreach (['country','street','houseNumber','zip','city'] as $key)
        if (!is_string($listing[$key]??null)||trim($listing[$key])===''||mb_strlen($listing[$key])>200)
            masterOnboardingJson(422,['error'=>'Először adja meg a teljes nyilvános címet.']);
    if (!in_array($listing['country'],MASTER_ONBOARDING_COUNTRIES,true)) masterOnboardingJson(422,['error'=>'Ismeretlen ország.']);
    $limit=workerAccountWithStore(static fn(array &$state):array=>[workerAccountConsumeLimit($state,'master-map-location',$account['id'],15,3600),true]);
    if (($limit[0]??false)!==true) masterOnboardingJson(429,['error'=>'Túl sok térképes keresés. Próbálja később.']);
    $query=implode(' ',[$listing['street'],$listing['houseNumber'],$listing['zip'],$listing['city']]);
    $url='https://nominatim.openstreetmap.org/search?'.http_build_query(['format'=>'jsonv2','limit'=>1,'countrycodes'=>strtolower($listing['country']),'q'=>$query]);
    $curl=curl_init($url);
    curl_setopt_array($curl,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>10,CURLOPT_CONNECTTIMEOUT=>5,
        CURLOPT_USERAGENT=>'Szakmester.hu registration address verification (info@szakmester.hu)',CURLOPT_FOLLOWLOCATION=>false]);
    $body=curl_exec($curl);$status=curl_getinfo($curl,CURLINFO_HTTP_CODE);curl_close($curl);
    $found=is_string($body)?json_decode($body,true):null;
    if ($status!==200||!is_array($found)||!isset($found[0]['lat'],$found[0]['lon']))
        masterOnboardingJson(503,['error'=>'A címet most nem tudtuk térképen azonosítani. Ellenőrizze a címet, majd próbálja újra; nem jelöltük ellenőrzöttnek.']);
    $map=['lat'=>(string)$found[0]['lat'],'lng'=>(string)$found[0]['lon'],
        'baseLat'=>(string)$found[0]['lat'],'baseLng'=>(string)$found[0]['lon']];
    $map['proof']=masterFormMapProof($listing,$map);
    masterOnboardingJson(200,['map'=>$map,'attribution'=>'© OpenStreetMap közreműködők']);
}
