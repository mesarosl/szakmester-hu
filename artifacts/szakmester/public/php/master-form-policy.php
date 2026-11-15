<?php
declare(strict_types=1);

/** HU registration-sheet policy. A saved draft never grants a public entitlement. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/master-business-record.php';
require_once __DIR__.'/master-public-profile-fields.php';
function masterFormPolicy(string $tier): array {
    $policies = [
        'minimalista'=>['price'=>1100,'photos'=>8,'socials'=>1,'categories'=>3,'countries'=>1,'ads'=>0,'products'=>0,'rentals'=>false],
        'profi'=>['price'=>1700,'photos'=>8,'socials'=>5,'categories'=>6,'countries'=>4,'ads'=>3,'products'=>0,'rentals'=>false],
        'maximalista'=>['price'=>3200,'photos'=>8,'socials'=>5,'categories'=>12,'countries'=>13,'ads'=>15,'products'=>0,'rentals'=>false],
    ];
    if (!isset($policies[$tier])) throw new InvalidArgumentException('Válasszon érvényes csomagot.');
    return $policies[$tier];
}

function masterFormWeb(mixed $value): bool {
    return is_string($value) && filter_var($value,FILTER_VALIDATE_URL)
        && in_array(strtolower((string)parse_url($value,PHP_URL_SCHEME)),['https','http'],true)
        && !parse_url($value,PHP_URL_USER) && !preg_match('/[\r\n]/',$value);
}

function masterFormDistance(array $map): float {
    foreach (['lat','lng','baseLat','baseLng'] as $key)
        if (!isset($map[$key]) || !is_numeric($map[$key])) throw new InvalidArgumentException('A térképpont koordinátái hiányoznak.');
    foreach (['lat','baseLat'] as $key) if (abs((float)$map[$key])>90) throw new InvalidArgumentException('Hibás szélesség.');
    foreach (['lng','baseLng'] as $key) if (abs((float)$map[$key])>180) throw new InvalidArgumentException('Hibás hosszúság.');
    $a=sin(deg2rad((float)$map['lat']-(float)$map['baseLat'])/2)**2
        +cos(deg2rad((float)$map['lat']))*cos(deg2rad((float)$map['baseLat']))
        *sin(deg2rad((float)$map['lng']-(float)$map['baseLng'])/2)**2;
    return 6371000*2*asin(sqrt(min(1,max(0,$a))));
}

function masterFormMapProof(array $listing,array $map): string {
    $address=implode('|',array_map(static fn($key)=>trim((string)($listing[$key]??'')),
        ['country','street','houseNumber','zip','city']));
    $root=workerAccountStorageDirectory();
    if (!$root) throw new RuntimeException('A térképellenőrzés privát kulcstára nem érhető el.');
    $path=$root.'/master-map-signing.key';
    if (is_link($path)) throw new RuntimeException('Nem biztonságos kulcstár.');
    $file=fopen($path,'c+b');
    if (!$file||!flock($file,LOCK_EX)) throw new RuntimeException('A térképkulcs nem olvasható.');
    try {
        chmod($path,0600);
        $key=stream_get_contents($file);
        if ($key==='') {
            $key=bin2hex(random_bytes(32));
            rewind($file);
            if (fwrite($file,$key)!==64) throw new RuntimeException('A térképkulcs nem menthető.');
            fflush($file);
        }
        if (!preg_match('/^[a-f0-9]{64}$/D',$key)) throw new RuntimeException('Hibás térképkulcs.');
        return hash_hmac('sha256','master-map|'.$address.'|'.$map['baseLat'].'|'.$map['baseLng'],$key);
    } finally { flock($file,LOCK_UN);fclose($file); }
}

function masterFormValidate(array $draft,bool $complete=false): void {
    if ($complete) masterPublicProfileComplete($draft);
    $policy=masterFormPolicy($draft['plan']);
    foreach ($draft['listings']??[] as $listing) {
        if (!is_array($listing)) throw new InvalidArgumentException('Hibás hirdetési adatlap.');
        if (isset($listing['socialPreviewPlatform']) && !in_array($listing['socialPreviewPlatform'],['','facebook','instagram','tiktok','twitter'],true))
            throw new InvalidArgumentException('Érvénytelen közösségi előnézet-választás.');
        $screenshot=$listing['websiteScreenshotMediaId']??'';
        if(!is_string($screenshot)||($screenshot!==''&&(!preg_match('/^[a-f0-9]{16,64}$/D',$screenshot)
            ||!in_array($screenshot,$listing['mediaIds']??[],true))))
            throw new InvalidArgumentException('A weboldal képernyőképét a saját feltöltött képek közül válassza ki.');
        $socialImage=$listing['socialPreviewMediaId']??'';
        if (!is_string($socialImage)||($socialImage!==''&&(!preg_match('/^[a-f0-9]{16,64}$/D',$socialImage)
            ||!in_array($socialImage,$listing['mediaIds']??[],true))))
            throw new InvalidArgumentException('A közösségi állóképet a saját feltöltött képek közül válassza ki.');
        if ($complete && $socialImage!=='' && empty($listing['socialPreviewPlatform']))
            throw new InvalidArgumentException('Válassza ki, melyik közösségi oldalhoz tartozik az állókép.');
        $profiles=[];
        foreach (['socialContent','socials'] as $alias) {
            if (isset($listing[$alias])&&!is_array($listing[$alias])) throw new InvalidArgumentException('Hibás közösségi hivatkozások.');
            foreach ($listing[$alias]??[] as $name=>$value) {
                if (!is_string($value)) throw new InvalidArgumentException('Hibás közösségi hivatkozás.');
                if (trim($value)==='') continue;
                if ($draft['plan']==='minimalista'&&!in_array($name,['facebook','instagram','tiktok','twitter','youtube'],true))
                    throw new InvalidArgumentException('Minimalista csomagban Facebook, Instagram, TikTok, X vagy YouTube választható.');
                if (!masterFormWeb($value)) throw new InvalidArgumentException('Érvényes közösségi hivatkozás szükséges.');
                if (isset($profiles[$name])&&$profiles[$name]!==$value) throw new InvalidArgumentException('Eltérő közösségi hivatkozások ugyanahhoz a felülethez.');
                $profiles[$name]=$value;
            }
        }
        if (count($profiles)>$policy['socials']) throw new InvalidArgumentException('A csomag közösségiprofil-kerete túllépve.');
        $preferred=$listing['socialPreviewPlatform']??'';
        if ($complete && $preferred!=='' && trim((string)($profiles[$preferred]??''))==='')
            throw new InvalidArgumentException('Adja meg az elsőként választott közösségi oldal nyilvános hivatkozását.');
        if ($draft['plan']==='minimalista'&&trim((string)($listing['whatsapp']??''))!==''&&trim((string)($listing['viber']??''))!=='')
            throw new InvalidArgumentException('A Minimalista csomagban egy választott WhatsApp- vagy Viber-szám adható meg.');
        foreach (['shortBio','shortDescription','shortIntroduction'] as $key)
            if (isset($listing[$key])&&(!is_string($listing[$key])||mb_strlen($listing[$key])>500)) throw new InvalidArgumentException('A rövid bemutatkozás legfeljebb 500 karakter.');
        foreach (['longBio','longDescription','longIntroduction'] as $key)
            if (isset($listing[$key])&&(!is_string($listing[$key])||mb_strlen($listing[$key])>3000)) throw new InvalidArgumentException('A hosszú bemutatkozás legfeljebb 3000 karakter.');
        if (!is_array($listing['mediaIds']??[])||count($listing['mediaIds']??[])>$policy['photos'])
            throw new InvalidArgumentException('A csomag képkerete túllépve.');
    }
    if (($draft['formVersion']??0)!==2) return;
    $business=$draft['business'];
    if ($complete) {
        foreach (['companyName','address','zip','city','county','taxNumber','registeredAddress','officialPhone','email','contactName','contactEmail','contactPhone'] as $key)
            if (!is_string($business[$key]??null)||trim($business[$key])==='') throw new InvalidArgumentException('Hiányzó privát regisztrációs adat: '.$key);
        foreach (['email','contactEmail'] as $key)
            if (!filter_var($business[$key],FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Érvényes privát e-mail-cím szükséges.');
        if (($business['truthConfirmed']??false)!==true) throw new InvalidArgumentException('Erősítse meg a regisztrációs adatok valódiságát.');
    }
    foreach ($draft['listings'] as $listing) {
        if ($complete) {
            foreach (['displayName','street','houseNumber','zip','city','shortBio'] as $key)
                if (!is_string($listing[$key]??null)||trim($listing[$key])==='') throw new InvalidArgumentException('Hiányzó hirdetési adat ('.$listing['country'].'): '.$key);
            if (empty($listing['categorySlugs'])) throw new InvalidArgumentException('Minden országhoz válasszon kategóriát.');
        }
        foreach (['publicEmail','messageEmail'] as $key)
            if (!empty($listing[$key])&&!filter_var($listing[$key],FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Hibás hirdetési e-mail-cím.');
        if (isset($listing['visibility'])) {
            if (!is_array($listing['visibility'])) throw new InvalidArgumentException('Hibás láthatósági választás.');
            foreach ($listing['visibility'] as $value) if (!is_bool($value)) throw new InvalidArgumentException('A láthatóság Igen vagy Nem lehet.');
        }
        foreach ($listing['openingHours']??[] as $hours) {
            if (!is_array($hours)||!is_int($hours['day']??null)||$hours['day']<0||$hours['day']>6||!is_bool($hours['closed']??null))
                throw new InvalidArgumentException('Hibás nyitvatartási sor.');
            if (!$hours['closed']) foreach (['from','to'] as $key)
                if (!is_string($hours[$key]??null)||!preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/D',$hours[$key]))
                    throw new InvalidArgumentException('A nyitvatartáshoz óra és perc szükséges.');
        }
        if (count($listing['openingHours']??[])>7) throw new InvalidArgumentException('Legfeljebb hét nyitvatartási nap adható meg.');
        $videos=$listing['videos']??[];
        if (isset($videos['enabled'])&&!is_bool($videos['enabled'])) throw new InvalidArgumentException('Hibás videódöntés.');
        if (count($videos['urls']??[])>15) throw new InvalidArgumentException('Legfeljebb 15 videóhivatkozás adható meg.');
        foreach ($videos['urls']??[] as $url)
            if (!masterFormWeb($url)) throw new InvalidArgumentException('Érvényes videóhivatkozást adjon meg.');
        if (isset($listing['sos']['enabled'])&&!is_bool($listing['sos']['enabled'])) throw new InvalidArgumentException('Hibás SOS-döntés.');
        if (!empty($listing['sos']['email'])&&!filter_var($listing['sos']['email'],FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Hibás SOS-fogadó e-mail-cím.');
        $map=$listing['map']??[];
        if (array_filter($map,static fn($v)=>$v!==''&&$v!==null)) {
            if (masterFormDistance($map)>2000.01) throw new InvalidArgumentException('A térképpont legfeljebb 2 km-rel mozdítható el.');
            if (!is_string($map['proof']??null)||!hash_equals(masterFormMapProof($listing,$map),$map['proof']))
                throw new InvalidArgumentException('A cím térképes ellenőrzését ismételje meg.');
        }
    }
}

/** All decisions are applied before building any public JSON or admin-preview projection. */
function masterFormPublicListing(array $listing): array {
    if (function_exists('masterPublicProfileContacts')&&isset($listing['phoneContacts'])) {
        $listing['phoneContacts']=masterPublicProfileContacts($listing);
        foreach (['viber','whatsapp'] as $channel) {
            if (empty($listing[$channel])) foreach ($listing['phoneContacts'] as $contact)
                if ($contact[$channel]) { $listing[$channel]=$contact['number'];break; }
        }
    }
    $visibility=$listing['visibility']??[];
    if (isset($listing['visibility'])) {
        foreach (['phone'=>['phones','phone'],'email'=>['publicEmail'],'whatsapp'=>['whatsapp'],'viber'=>['viber']] as $key=>$fields)
            if (($visibility[$key]??false)!==true) foreach ($fields as $field) $listing[$field]=$field==='phones'?[]:'';
        if (($visibility['googleReviews']??false)!==true) $listing['googleConsent']=false;
    }
    if (($listing['videos']['enabled']??false)!==true) $listing['videos']=['enabled'=>false,'urls'=>[]];
    if (($listing['sos']['enabled']??false)===true) {
        $sos=$listing['sos'];
        foreach (['phone','email','whatsapp','viber'] as $key)
            if (($sos['visibility'][$key]??false)!==true) $sos[$key]='';
        $listing['sos']=$sos;
    } else $listing['sos']=['enabled'=>false];
    if (isset($listing['visibility'])&&($listing['visibility']['email']??false)!==true) $listing['publicEmailName']='';
    unset($listing['map']['proof'],$listing['messageEmail'],$listing['categorySuggestion'],$listing['foreignCompany'],
        $listing['businessRelationship'],$listing['consents'],$listing['translationConfirmed'],$listing['copiedFromCountry']);
    return $listing;
}

function registrationPublicId(array $row): string {
    return preg_match('/^[a-f0-9]{32}$/D',(string)$row['id']) ? $row['id'] : substr(hash('sha256','public-master|'.$row['id']),0,32);
}

function registrationFindPublic(array $applications,string $publicId): ?array {
    foreach ($applications as $row) if (is_array($row)&&hash_equals(registrationPublicId($row),$publicId)) return $row;
    return null;
}
