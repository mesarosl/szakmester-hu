<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huAdText(mixed $value,int $limit=3000): string {
    return is_string($value) ? mb_substr(trim(strip_tags($value)),0,$limit,'UTF-8') : '';
}
function huAdWeb(mixed $value): string {
    $url=huAdText($value,2000);
    return filter_var($url,FILTER_VALIDATE_URL) && in_array(strtolower(parse_url($url,PHP_URL_SCHEME) ?? ''),['http','https'],true) ? $url : '';
}
function huAdGoogleUrl(mixed $value): string {
    $url=huAdWeb($value);
    $host=strtolower(parse_url($url,PHP_URL_HOST) ?? '');
    return preg_match('/^(?:maps\.app\.goo\.gl|goo\.gl|(?:www\.|maps\.)?google\.(?:com|hu|nl|at|de|ro|pl))$/D',$host) ? $url : '';
}
/** Only explicitly public fields, never billing address/account email or an unapproved current draft. */
function huAdEnrich(array $safe,array $row,array $categoryNames=[]): array {
    // Theme may only come from this already-approved public listing, never a current private draft.
    $safe['colors'] = [];
    foreach (['primaryColor','secondaryColor'] as $colorKey) {
        $color = $row[$colorKey] ?? $row['colors'][$colorKey] ?? null;
        if (is_string($color) && preg_match('/^#[0-9a-fA-F]{6}$/D', $color)) $safe['colors'][$colorKey] = $color;
    }
    $contacts=$row['advertiserDetails']['contacts'] ?? [];
    $contact=[];
    foreach($contacts as $entry) if(is_array($entry) && ($entry['consent']??false)===true && ($entry['country']??'')==='HU') {$contact=$entry;break;}
    $safe['phones']=array_values(array_unique(array_filter(array_map(static fn($v)=>huAdText($v,50),is_array($row['phones']??null)?$row['phones']:[]))));
    $phone=huAdText($contact['phone']??$safe['phone']??'',50);
    if($phone!=='' && !in_array($phone,$safe['phones'],true))array_unshift($safe['phones'],$phone);
    $safe['phone']=$phone ?: ($safe['phones'][0]??'');
    $safe['email']=huAdText($contact['email']??$safe['email']??'',254);
    $safe['inquiryAvailable']=($row['inquiryAvailable']??false)===true||filter_var($safe['email'],FILTER_VALIDATE_EMAIL)!==false;
    $safe['whatsapp']=huAdText($contact['whatsapp']??$row['whatsapp']??'',50);
    $safe['viber']=huAdText($contact['viber']??$row['viber']??'',50);
    if (isset($row['visibility'])) {
        foreach (['phone'=>['phone','phones'],'email'=>['email'],'whatsapp'=>['whatsapp'],'viber'=>['viber']] as $key=>$fields)
            if (($row['visibility'][$key]??false)!==true) foreach ($fields as $field) $safe[$field]=$field==='phones'?[]:'';
        if (($row['visibility']['email']??false)===true) $safe['email']=huAdText($row['email']??$row['publicEmail']??'',254);
    }
    if (isset($row['phoneContacts'])&&function_exists('masterPublicProfileContacts'))
        $safe['phoneContacts']=masterPublicProfileContacts($row);
    $safe['publicEmailName']=$safe['email']!==''?huAdText($row['publicEmailName']??'',100):'';
    $safe['extras']=[];
    foreach (['cardPayment','guarantee','freeSurvey'] as $key)
        if (($row['extras'][$key]??false)===true) $safe['extras'][$key]=true;
    $safe['embeddedVideoUrl']=huAdWeb($row['embeddedVideoUrl']??'');
    foreach (['openingHours','sos','videos','socials','map','foundedYear','registrationNumber'] as $key)
        if (isset($row[$key])) $safe[$key]=$row[$key];
    $safe['socials']=[];
    $safe['socialPreviewPlatform']=in_array($row['socialPreviewPlatform']??'',['facebook','instagram','tiktok','twitter'],true)
        ? $row['socialPreviewPlatform'] : '';
    foreach (['socialContent','social','socials'] as $alias) {
        foreach (is_array($row[$alias]??null)?$row[$alias]:[] as $key=>$value) {
            if (!in_array($key,['facebook','instagram','tiktok','twitter','x','youtube','linkedin','messenger'],true)) continue;
            $url=huAdWeb($value);
            if ($url!=='') $safe['socials'][$key]=$url;
        }
    }
    $safe['messenger']=huAdWeb($row['messenger']??'');
    $safe['publicAddress']=huAdText($row['publicAddress']??'',300);
    $safe['address']=$safe['publicAddress'];
    $safe['websiteScreenshotUrl']=huAdWeb($row['websiteScreenshotUrl']??'');
    $safe['socialPreviewImageUrl']=huAdWeb($row['socialPreviewImageUrl']??'');
    // Advertisement approval, not a professional qualification. Own company ads
    // have a separate server-owned publication status, never a registered-master identity.
    $adApproved=($safe['kind']==='master' && ($row['approved']??false)===true)
        || ($safe['kind']==='platform' && ($row['publicStatus']??'')==='published' && !empty($row['approvedAt']));
    $safe['verification']=['approved'=>$adApproved
        && ($row['isTest']??false)!==true && ($row['isFictional']??false)!==true
        && ($row['isDemo']??false)!==true && ($row['demo']??false)!==true];
    if (($safe['videos']['enabled']??false)!==true && is_array($safe['socials']??null)) unset($safe['socials']['youtube']);
    $safe['workingHours']=['weekday'=>huAdText($row['workingHoursWeekday']??$row['workingHours']??'',300),'weekend'=>huAdText($row['workingHoursWeekend']??'',300)];
    $safe['categories']=[];
    $raw=$row['categories']??$row['categorySlugs']??[];
    if(!is_array($raw))$raw=[];
    foreach($raw as $item){
        $slug=is_string($item)?$item:huAdText($item['slug']??'',120);
        $name=is_array($item)?huAdText($item['name']??$item['label']??'',160):'';
        $name=$name ?: ($categoryNames[$slug]??'');
        if($name==='')$name=str_replace('-',' ',$slug);
        if($name!=='')$safe['categories'][]=['name'=>$name,'slug'=>$slug];
    }
    if(!$safe['categories'] && $safe['category']!=='')$safe['categories'][]=['name'=>$safe['category'],'slug'=>$safe['categorySlug']];
    if($safe['category']==='' && $safe['categories']){
        $safe['category']=$safe['categories'][0]['name'];$safe['categorySlug']=$safe['categories'][0]['slug'];
    }
    $safe['aliases']=array_values(array_unique(array_merge($safe['aliases'],array_column($safe['categories'],'slug'))));
    if($safe['description']==='')$safe['description']=huAdText($row['shortDescription']??'',16000);
    $safe['subcategories']=array_values(array_map(static function($item)use($categoryNames){
        if(is_array($item)&&!isset($item['name'])){
            $slug=huAdText($item['slug']??'',120);
            $item['name']=$categoryNames[$slug]??str_replace('-',' ',$slug);
        }
        return $item;
    },$safe['subcategories']));
    $safe['countryCode']='HU';
    $safe['platform']=['name'=>'Szakmester.hu','countryName'=>'Magyarország','logoUrl'=>'https://www.szakmester.hu/images/category-scenes/szakmester-magyarorszag-logo.webp'];
    $safe['google']=['consent'=>($row['googleConsent']??false)===true,'placeUrl'=>'','mapQuery'=>'','rating'=>null,'ratingCount'=>null];
    if($safe['google']['consent']){
        $safe['google']['placeUrl']=huAdGoogleUrl($row['googlePlaceUrl']??'');
        $safe['google']['mapQuery']=huAdText($row['publicAddress']??'',300);
        if(defined('HU_AD_GOOGLE_PROVIDER_ENABLED')){
            require_once __DIR__.'/hu-ad-google.php';
            $safe['google']=array_merge($safe['google'],huAdGoogleRating($safe['google']['placeUrl']));
        }
    }
    $safe['gallery']=[];
    foreach(is_array($row['gallery']??null)?$row['gallery']:[] as $image){
        if(!is_array($image))continue;
        $url=huAdWeb($image['url']??'');
        if($url!=='')$safe['gallery'][]=['url'=>$url,'alt'=>huAdText($image['alt']??'Referenciamunka',300),'isDemo'=>false];
    }
    if($safe['kind']==='platform'){
        $safe['phone']='+436677855141';$safe['phones']=[$safe['phone']];
        $safe['whatsapp']=$safe['phone'];$safe['viber']=$safe['phone'];
        $safe['phoneContacts']=[['number'=>$safe['phone'],'name'=>'Szakmester','whatsapp'=>true,'viber'=>true]];
        $safe['messenger']='https://m.me/SzakMesterOnline';
        // Existing public Szakmester channels; never apply these to member listings.
        $safe['socials']['facebook']='https://www.facebook.com/SzakMesterOnline';
        $safe['socials']['instagram']='https://www.instagram.com/szakmester/';
        $safe['socials']['tiktok']='https://www.tiktok.com/@szakmester';
        $safe['socialPreviewPlatform']='tiktok';
        $safe['socialPreviewImageUrl']='https://www.szakmester.hu/images/social/szakmester-tiktok-profil-allokep-20261116.webp';
        $safe['websiteScreenshotUrl']='https://www.szakmester.hu/images/social/szakmester-magyarorszag-weboldal-fooldal-20261117.webp';
        $safe['openingHours']=[];
        for($day=0;$day<7;$day++){
            if($day===6){$safe['openingHours'][]=['day'=>$day,'closed'=>true];continue;}
            $sessions=$day===5?[['from'=>'09:00','to'=>'11:00']]:[['from'=>'09:00','to'=>'12:00'],['from'=>'14:00','to'=>'18:00']];
            $safe['openingHours'][]=['day'=>$day,'closed'=>false,'from'=>$sessions[0]['from'],'to'=>$sessions[0]['to'],'sessions'=>$sessions];
        }
        $safe['workingHours']=['weekday'=>'Hétfő–péntek: 09:00–12:00 és 14:00–18:00.','weekend'=>'Szombat: 09:00–11:00. Vasárnap: zárva.'];
        $safe['customerService']=['channels'=>['phone','email'],'note'=>'Ügyfélfogadás kizárólag telefonon és e-mailben.','timeZone'=>'Europe/Budapest'];
        // Owner-authorized public-square example, never a claimed company address.
        $safe['sampleLocation']=['address'=>'1051 Budapest, Széchenyi István tér',
            'note'=>'Mintahelyszín a térkép bemutatásához – nem a Szakmester valódi központja vagy ügyfélfogadási címe.'];
        $safe['google']=['consent'=>true,'placeUrl'=>'','mapQuery'=>$safe['sampleLocation']['address'],
            'rating'=>null,'ratingCount'=>null,'isSample'=>true];
        foreach(['badogos'=>'Bádogos munkajelenet','burkolo'=>'Burkoló munkajelenet','festo'=>'Festő munkajelenet'] as $slug=>$caption)
            $safe['gallery'][]=['url'=>'https://www.szakmester.hu/images/category-scenes/szakmester-magyarorszag-'.$slug.'-640.webp','alt'=>$caption.' – a platform bemutatóképe','isDemo'=>true];
    }
    return $safe;
}

function huAdValidateGoogleListing(array $listing): void {
    if(isset($listing['googleConsent']) && !is_bool($listing['googleConsent']))throw new InvalidArgumentException('A Google-hozzájárulás jelölőnégyzete hibás.');
    foreach(['publicAddress','googlePlaceUrl','messenger'] as $key)
        if(isset($listing[$key]) && (!is_string($listing[$key])||mb_strlen($listing[$key])>2000))throw new InvalidArgumentException('Hibás nyilvános hirdetési adat.');
    if(!empty($listing['googlePlaceUrl']) && huAdGoogleUrl($listing['googlePlaceUrl'])==='')throw new InvalidArgumentException('Érvényes Google Maps-adatlap hivatkozását adja meg.');
    foreach(['googleRating','googleRatingCount','ratingSource','verifiedRating'] as $key)
        if(array_key_exists($key,$listing))throw new InvalidArgumentException('Google-értékelés nem adható meg kézzel.');
}
