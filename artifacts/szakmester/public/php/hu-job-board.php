<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/hu-live-launch.php';
require_once __DIR__.'/hu-job-board-core.php';
require_once __DIR__.'/hu-public-jobs.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('Vary: Cookie');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
function huJobReply(array $payload,int $status=200): never {
    http_response_code($status);echo json_encode($payload,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);exit;
}
try {
    if(!huLiveLaunchEnabled()||!workerAccountIsHttps())huJobReply(['error'=>'Nem elérhető.'],404);
    $account=huLiveLaunchAccount(['master','worker','megrendelo']);
    $viewer=['authenticated'=>$account!==null,'master'=>($account['role']??'')==='master','ownerId'=>$account['id']??null];
    $csrf=$account?(string)($_SESSION['worker_csrf']??''):'';
    $method=$_SERVER['REQUEST_METHOD']??'GET';
    if($method==='GET'&&isset($_GET['settlements'])){
        $county=(string)($_GET['county']??'');
        huJobReply(['settlements'=>array_values(array_filter(huJobSettlements(),static fn($r)=>$county===''||huJobNormalize($r['county'])===huJobNormalize($county)))]);
    }
    if($method==='GET'&&isset($_GET['location'])){
        $place=huJobPlace((string)($_GET['county']??''),(string)($_GET['city']??''));
        $key=hash('sha256',$place['county'].'|'.$place['city']);
        $cached=huJobState(static fn(array &$s):array=>[$s['geocodes'][$key]??null,false]);
        if(!$cached){
            $actor=$account['id']??hash('sha256',(string)(workerAccountRequestIp()??'anonymous'));
            $allowed=huJobState(static function(array &$s)use($actor):array{
                if(($s['lastGeocodeAt']??0)>=time())return[false,false];
                $hits=array_filter($s['geocodeLimits'][$actor]??[],static fn($t)=>$t>time()-3600);
                if(count($hits)>=30)return[false,false];
                $hits[]=time();$s['geocodeLimits'][$actor]=array_values($hits);$s['lastGeocodeAt']=time();
                return[true,true];
            });
            if(!$allowed){header('Retry-After: 2');huJobReply(['error'=>'A körzettérkép szolgáltatója rövid szünetet kér. Próbálja újra néhány másodperc múlva.'],429);}
            $query=http_build_query(['format'=>'jsonv2','countrycodes'=>'hu','q'=>$place['city'].', '.$place['county'].', Hungary','limit'=>1]);
            $context=stream_context_create(['http'=>['timeout'=>6,'header'=>"User-Agent: Szakmester.hu Munkaborze location preview\r\nAccept: application/json\r\n"]]);
            $response=@file_get_contents('https://nominatim.openstreetmap.org/search?'.$query,false,$context);
            $hits=$response?json_decode($response,true):null;
            $lat=(float)($hits[0]['lat']??0);$lon=(float)($hits[0]['lon']??0);
            if($lat<45.7||$lat>48.7||$lon<16||$lon>23)huJobReply(['error'=>'A körzettérkép most nem tölthető be. A megye és település megadása ettől még használható.'],503);
            $cached=['lat'=>round($lat/0.02)*0.02,'lon'=>round($lon/0.02)*0.02];
            huJobState(static function(array &$s)use($key,$cached):array{$s['geocodes'][$key]=$cached;return[true,true];});
        }
        huJobReply(['locationArea'=>array_merge($place,$cached),'attribution'=>'© OpenStreetMap közreműködők; településközpont, nem pontos lakcím.']);
    }
    $rows=huJobRows();
    $jobs=huPublicJobProjection($rows,time(),$viewer['master'],$account['id']??null,true);
    foreach($jobs as &$job){
        $job['canApply']=huJobMayMessage($job,$account);
        foreach($rows as $raw)if((string)($raw['id']??'')===(string)$job['id']&&($raw['ownerAccountId']??null)===($account['id']??null))$job['canApply']=false;
    }unset($job);
    if($method==='GET'){
        if(isset($_GET['id'])){
            foreach($jobs as $job)if((string)$job['id']===(string)$_GET['id']){
                if(!empty($job['isCompleted']))huJobReply(['error'=>'Elvégzett munka. A részletes adatlap már nem érhető el.'],410);
                huJobReply(['job'=>$job,'viewer'=>$viewer,'csrf'=>$csrf]);
            }
            huJobReply(['error'=>'A munkahirdetés nem található vagy nem hozzáférhető.'],404);
        }
        $filters=[];
        foreach(['county','city','category','subcategory','newOnly','order'] as $key){
            if(isset($_GET[$key])&&(!is_string($_GET[$key])||strlen($_GET[$key])>200))throw new InvalidArgumentException('Érvénytelen keresési feltétel.');
            $filters[$key]=(string)($_GET[$key]??'');
        }
        $filtered=huJobFilter($jobs,$filters,time());
        $page=filter_var($_GET['page']??'1',FILTER_VALIDATE_INT,['options'=>['min_range'=>1,'max_range'=>1000000]]);
        if($page===false)throw new InvalidArgumentException('Érvénytelen oldalszám.');
        huJobReply(array_merge(huJobPage($filtered,$page),['map'=>huJobMap($filtered),'viewer'=>$viewer,'csrf'=>$csrf,'filters'=>$filters,
            'privacyNote'=>'A feladó 24, 48 vagy 72 órás szakmesteri elsőbbséget választhat és hosszabbíthat. Ezalatt mások csak a munka ismertetését látják, kontaktadatokat nem. Később is a feladó engedélye szabja meg a nyilvános kapcsolatokat és az üzenetküldést. A térkép csak a hozzáférhető aktív munkákat számolja.']));
    }
    if($method!=='POST')huJobReply(['error'=>'Nem támogatott kérés.'],405);
    if(!$account)huJobReply(['error'=>'A jelentkezéshez lépjen be igazolt fiókjába.'],401);
    if(!workerAccountSameOriginRequest()||!workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN']??'')))huJobReply(['error'=>'Lejárt vagy érvénytelen munkamenet.'],403);
    $rawInput=(string)file_get_contents('php://input');
    if(strlen($rawInput)>12000)huJobReply(['error'=>'Túl hosszú üzenet.'],413);
    $input=json_decode($rawInput,true,32,JSON_THROW_ON_ERROR);
    if(($input['action']??'')!=='apply')huJobReply(['error'=>'Ismeretlen művelet.'],422);
    $id=(string)($input['jobId']??'');$message=$input['message']??'';
    if(!is_string($message)||mb_strlen(trim($message))<10||mb_strlen($message)>4000||preg_match('/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/',$message))
        throw new InvalidArgumentException('A jelentkezés 10–4000 karakterből álljon.');
    $selected=null;
    foreach($jobs as $job)if((string)$job['id']===$id)$selected=$job;
    if(!$selected||!$selected['canApply'])huJobReply(['error'=>'Erre a munkára jelenleg nem jelentkezhet.'],403);
    $rawJob=null;foreach($rows as $row)if((string)($row['id']??'')===$id)$rawJob=$row;
    $recipient=workerAccountWithStore(static function(array &$s)use($rawJob):array {
        foreach($s['accounts'] as $a)if(($a['id']??'')===($rawJob['ownerAccountId']??null)&&($a['verified']??false)===true)return[$a['email']??null,false];
        return[null,false];
    });
    $to=is_array($recipient)?($recipient[0]??null):null;
    if(!is_string($to)||!filter_var($to,FILTER_VALIDATE_EMAIL))huJobReply(['error'=>'A feladóhoz jelenleg nem küldhető biztonságos e-mail. Válasszon másik engedélyezett kapcsolatot.'],503);
    $key=hash('sha256',$account['id'].'|'.$id.'|'.trim($message).'|'.gmdate('Y-m-d-H'));
    $ready=huJobState(static function(array &$s)use($key,$id,$account):array {
        $previous=$s['applications'][$key]??null;
        if(($previous['status']??'')==='sent')return['already',false];
        if(($previous['status']??'')==='sending'&&($previous['at']??0)>time()-120)return['sending',false];
        $recent=array_filter($s['applications']??[],static fn($r)=>($r['accountId']??'')===$account['id']&&($r['at']??0)>time()-3600);
        if(count($recent)>=10)return['limit',false];
        $s['applications'][$key]=['jobId'=>$id,'accountId'=>$account['id'],'at'=>time(),'status'=>'sending'];
        return['send',true];
    });
    if($ready==='already')huJobReply(['ok'=>true,'message'=>'Ezt a jelentkezést már átvette a levelezőszerver.']);
    if($ready==='sending')huJobReply(['error'=>'Ugyanez a küldés még folyamatban van.'],409);
    if($ready==='limit'){header('Retry-After: 3600');huJobReply(['error'=>'Óránként legfeljebb tíz jelentkezést küldhet.'],429);}
    $body="Új jelentkezés a munkájára: ".$selected['title']."\n\n".trim($message)."\n\nVálasz e-mail-címe: ".$account['email']."\nA jelentkező ezt az igazolt fiókjából küldte.\nhttps://www.szakmester.hu/#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok?job=".rawurlencode($id);
    $sent=workerAccountMail($to,'Jelentkezés munkára – Szakmester.hu',$body);
    huJobState(static function(array &$s)use($key,$sent):array{$s['applications'][$key]['status']=$sent?'sent':'failed';return[true,true];});
    if(!$sent)huJobReply(['error'=>'A levelezőszerver nem vette át a jelentkezést. Az üzenetét őrizze meg és próbálja újra később.'],503);
    huJobReply(['ok'=>true,'message'=>'A jelentkezést átvette a levelezőszerver. Ez nem jelent olvasási vagy válaszadási visszaigazolást.']);
}catch(InvalidArgumentException|JsonException $e){huJobReply(['error'=>$e instanceof JsonException?'Érvénytelen adatformátum.':$e->getMessage()],422);}
catch(Throwable $e){huJobReply(['error'=>'A munkabörze szolgáltatása átmenetileg nem érhető el. Nem jeleztünk sikeres műveletet.'],503);}
