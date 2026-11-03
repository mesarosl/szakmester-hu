<?php
declare(strict_types=1);
// This console neither uploads nor renders private registration media.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if(!defined('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP'))define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
require_once __DIR__.'/master-registration-core.php';

/** Shared, authenticated callers only. Never return passwords, tokens or raw drafts. */
function ownerCountryAllowed(string $country): void {
    if (!in_array(strtoupper($country), MASTER_ONBOARDING_COUNTRIES,true)) throw new InvalidArgumentException('Ismeretlen ország.');
}
function ownerOverviewDomainCountries(): array {
    $host=preg_replace('/^www\./','',strtolower(explode(':',(string)($_SERVER['HTTP_HOST']??''))[0]));
    return match($host){'fachmeister.eu'=>['at','de'],'mojmajstor.eu'=>['rs','hr','si','ba','mk','me'],
        'masterbun.ro'=>['ro'],'dobrymistrz.pl'=>['pl'],'werkbijons.eu'=>['nl'],'mastrolavoro.it'=>['it'],default=>['hu']};
}
function ownerOverviewRole(array $account): string {
    $role=workerAccountRole($account);
    return in_array($role,['worker','master'],true)?$role:(in_array($role,['employer','advertiser','customer'],true)?'customer':'');
}
function ownerOverviewAccountCountry(array $account): string {
    if(!empty($account['country']))return strtolower((string)$account['country']);
    $countries=ownerOverviewDomainCountries();
    return count($countries)===1?$countries[0]:'unknown';
}
function ownerOverviewRead(string $file): ?array {
    if (!is_file($file)) return null;
    if (is_link($file) || filesize($file)>30000000) throw new RuntimeException('Az adatforrás nem biztonságos vagy túl nagy.');
    $data=json_decode((string)file_get_contents($file),true,64,JSON_THROW_ON_ERROR);
    if (!is_array($data)) throw new RuntimeException('Hibás adatforrás.');
    return $data;
}
function ownerOverviewAnalytics(string $file,int $days,?array $source=null): array {
    $events=$source??ownerOverviewRead($file);
    if ($events===null) return ['status'=>'missing','pageViews'=>null,'sessions'=>null,'daily'=>[],'countries'=>[],'pages'=>[],'devices'=>[],'browsers'=>[],'referrers'=>[]];
    $first=date('Y-m-d',strtotime('-'.($days-1).' days'));
    $daily=[];$sessions=[];$seen=[];$groups=['countries'=>[],'pages'=>[],'devices'=>[],'browsers'=>[],'referrers'=>[]];$views=0;
    for($i=$days-1;$i>=0;$i--) $daily[date('Y-m-d',strtotime("-$i days"))]=['pageViews'=>0,'sessions'=>[]];
    foreach($events as $e) {
        if(!is_array($e)) continue;
        $date=(string)($e['date']??substr((string)($e['ts']??''),0,10));
        if($date<$first || $date>date('Y-m-d') || !isset($daily[$date])) continue;
        // Duration/heartbeat events are not additional page views or sessions.
        if((int)($e['duration']??0)>0 || in_array($e['type']??'',['duration','heartbeat'],true)) continue;
        $eventId=(string)($e['eventId']??'');
        if($eventId!=='' && isset($seen[$eventId])) continue;
        if($eventId!=='') $seen[$eventId]=true;
        $session=trim((string)($e['session']??''));
        $views++;$daily[$date]['pageViews']++;
        if($session!=='') {$sessions[$session]=true;$daily[$date]['sessions'][$session]=true;}
        $page=(string)($e['page']??'/');$hash=strpos($page,'#/');
        $page=$hash===false?$page:substr($page,$hash+1);
        $page=preg_split('/[?#]/',$page)[0]?:'/';
        foreach(['countries'=>(string)($e['country']??'unknown'),'pages'=>$page,
            'devices'=>(string)($e['device']??'unknown'),'browsers'=>(string)($e['browser']??'unknown'),
            'referrers'=>(string)($e['ref_cat']??'unknown')] as $key=>$label) {
            $label=$label?:'unknown';$groups[$key][$label]=($groups[$key][$label]??0)+1;
        }
    }
    foreach($groups as &$group){arsort($group);$group=array_map(static fn($key,$value)=>['label'=>$key,'count'=>$value],array_keys($group),array_values($group));}unset($group);
    $rows=[];foreach($daily as $date=>$row)$rows[]=['date'=>$date,'pageViews'=>$row['pageViews'],'sessions'=>count($row['sessions'])];
    return ['status'=>'measured','pageViews'=>$views,'sessions'=>count($sessions),'daily'=>$rows,'periodDays'=>$days,
        'sessionDefinition'=>'Böngészős munkamenetek; nem igazolt egyedi személyek.','geoDefinition'=>'A látogató országa, nem az oldal célországa.']+$groups;
}
function ownerCountryOverview(string $root,string $country,int $days=30): array {
    ownerCountryAllowed($country);$country=strtolower($country);$days=in_array($days,[1,7,30,90],true)?$days:30;
    $regional=is_dir($root.'/admin-data-'.$country);$shared=!$regional&&count(ownerOverviewDomainCountries())>1;
    $admin=$root.'/admin-data'.($regional?'-'.$country:'');
    $accountsResult=workerAccountWithStore(static fn(&$state)=>[$state['accounts'],false]);
    if($accountsResult===null)throw new RuntimeException('Az e-mailes fiókforrás nem olvasható.');
    $applications=registrationWithStore(static fn(&$state)=>[array_values($state['applications']),false]);
    $rows=[];$byAccount=[];
    foreach($applications as $a)if(strtolower((string)($a['country']??''))===$country)$byAccount[(string)($a['ownerId']??'')]=$a;
    foreach($accountsResult[0] as $id=>$a) {
        if(!is_array($a) || ownerOverviewAccountCountry($a)!==$country) continue;
        $role=ownerOverviewRole($a);if(!in_array($role,['master','worker','customer'],true)) continue;
        $application=$byAccount[(string)$id]??null;
        $email=(string)($a['email']??'');
        $key=$role.':'.strtolower($email?:('id-'.$id));
        $rows[$key]=['country'=>$country,'role'=>$role,'name'=>(string)($a['name']??$a['displayName']??$a['username']??trim(($a['firstName']??'').' '.($a['lastName']??''))),
            'email'=>$email,'emailVerified'=>($a['verified']??false)===true,'accountId'=>(string)$id,
            'applicationId'=>(string)($application['id']??''),'status'=>(string)($application['status']??(empty($a['verified'])?'email_pending':'draft')),
            'createdAt'=>(string)($a['createdAt']??''),'origin'=>'email',
            'detailUrl'=>$application?'/admin/?tab=master-registration&mr-id='.rawurlencode((string)$application['id']).'&country='.$country:''];
    }
    $storage=workerAccountStorageDirectory();
    $coverage=['emailAccounts'=>is_file($storage.'/worker-accounts.json'),'masterApplications'=>is_file($storage.'/master-registration.json'),'legacy'=>[],
        'trafficScope'=>$shared?'Közös országcsoport-domain; a forgalom nem osztható fel hitelesen célországonként.':'Az országos oldal forgalma.'];
    foreach(['master'=>'pending-mester.json','worker'=>'pending-munkas.json','customer'=>'pending-megrendelo.json'] as $role=>$name) {
        $legacy=ownerOverviewRead($admin.'/'.$name);$coverage['legacy'][$role]=$legacy!==null;
        foreach($legacy??[] as $a) {
            if(!is_array($a))continue;
            if($shared&&!isset($a['country']))continue;
            if(isset($a['country'])&&strtolower((string)$a['country'])!==$country)continue;
            $email=(string)($a['email']??'');$key=$role.':'.strtolower($email?:('legacy-'.$a['id']));
            $new=['country'=>$country,'role'=>$role,'name'=>(string)($a['name']??$a['displayName']??$a['companyName']??''),
                'email'=>$email,'emailVerified'=>null,'accountId'=>'','applicationId'=>(string)($a['id']??''),
                'status'=>(string)($a['status']??'pending'),'createdAt'=>(string)($a['createdAt']??$a['submittedAt']??''),
                'origin'=>'legacy','detailUrl'=>'/admin/?tab=pending&country='.$country];
            if(isset($rows[$key])) {
                // One person/role/country is not counted twice because of a legacy mirror.
                if($rows[$key]['applicationId']==='' && $role==='worker')$rows[$key]=array_replace($rows[$key],['applicationId'=>$new['applicationId'],'status'=>$new['status'],'detailUrl'=>$new['detailUrl']]);
            } else $rows[$key]=$new;
        }
    }
    $totals=['master'=>0,'worker'=>0,'customer'=>0,'unverified'=>0,'pending'=>0];
    foreach($rows as $row){$totals[$row['role']]++;if($row['emailVerified']===false)$totals['unverified']++;if($row['status']==='pending')$totals['pending']++;}
    $analyticsFile=$admin.'/analytics.json';$source=ownerOverviewRead($analyticsFile);
    $analytics=ownerOverviewAnalytics($analyticsFile,$days,$source);
    $coverage['summary']=['today'=>ownerOverviewAnalytics($analyticsFile,1,$source),'last7d'=>ownerOverviewAnalytics($analyticsFile,7,$source),'last30d'=>ownerOverviewAnalytics($analyticsFile,30,$source)];
    $base='https://www.'.match($country){'ro'=>'masterbun.ro','pl'=>'dobrymistrz.pl','nl'=>'werkbijons.eu','at','de'=>'fachmeister.eu','rs','hr','si','ba','mk','me'=>'mojmajstor.eu','it'=>'mastrolavoro.it',default=>'szakmester.hu'};
    foreach($rows as &$row)if($row['detailUrl']!=='')$row['detailUrl']=$base.$row['detailUrl'];unset($row);
    return ['country'=>$country,'registrations'=>array_values($rows),'totals'=>$totals,'analytics'=>$analytics,'coverage'=>$coverage,'updatedAt'=>gmdate('c')];
}
function ownerVerifyEmail(string $country,array $input,string $actor): array {
    ownerCountryAllowed($country);$id=(string)($input['accountId']??'');$note=trim((string)($input['note']??''));
    if(mb_strlen($note)<10 || mb_strlen($note)>1500)throw new InvalidArgumentException('Írd le az e-mail tulajdonosi ellenőrzésének módját, legalább 10 karakterrel.');
    $result=workerAccountWithStore(static function(&$state)use($country,$input,$id,$note,$actor){
        $a=&$state['accounts'][$id];
        if(!is_array($a) || ownerOverviewAccountCountry($a)!==strtolower($country) || ownerOverviewRole($a)!==($input['role']??''))return [['ok'=>false,'error'=>'A fiók nem ehhez az országhoz és szerepkörhöz tartozik.'],false];
        if(!empty($a['disabled']) || !empty($a['blockedAt']))return [['ok'=>false,'error'=>'Tiltott fiók nem igazolható így.'],false];
        if(($a['verified']??false)===true)return [['ok'=>true,'alreadyVerified'=>true],false];
        $a['verified']=true;$a['verifiedAt']=gmdate('c');$a['onboardingPending']=false;
        $a['sessionVersion']=(int)($a['sessionVersion']??1)+1;
        foreach(['verificationTokenHash','verificationExpiresAt','emailRegistrationTokenHash','emailRegistrationExpiresAt']as $key)unset($a[$key]);
        $a['manualVerification']=['actor'=>$actor,'at'=>gmdate('c'),'note'=>$note];
        return [['ok'=>true,'notice'=>'Az e-mail kézi ellenőrzését elmentettük. Ez nem profilközzététel és nem automatikus belépés.'],true];
    });
    if($result===null)throw new RuntimeException('Az ellenőrzés nem menthető.');
    if(empty($result[0]['ok']))throw new InvalidArgumentException($result[0]['error']);
    return $result[0];
}
function ownerCountryReview(string $root,string $country,array $input,string $actor): array {
    ownerCountryAllowed($country);
    if(strtolower($country)==='it')throw new InvalidArgumentException('Az olasz piac indulási korlátja megmarad.');
    $id=(string)($input['applicationId']??'');$role=(string)($input['role']??'');
    if($role==='worker')return ownerWorkerReview($root,$country,$input,$actor);
    if($role!=='master' || ($input['origin']??'')==='legacy')throw new InvalidArgumentException('Ehhez a jelentkezéshez a meglévő országos szerkesztőt használd.');
    $row=registrationWithStore(static fn(&$s)=>[$s['applications'][$id]??null,false]);
    if(!$row || strtolower($row['country'])!==strtolower($country) || $row['status']!=='pending')throw new InvalidArgumentException('Nem függő, vagy más országhoz tartozó kérelem.');
    $account=workerAccountWithStore(static fn(&$s)=>[$s['accounts'][$row['ownerId']]??null,false]);
    $decision=(string)($input['decision']??'');
    if(!in_array($decision,['approve-gift','grant','reject'],true))throw new InvalidArgumentException('Ismeretlen döntés.');
    if($decision!=='reject'&&(!$account || empty($account[0]['verified'])))throw new InvalidArgumentException('Előbb az e-mail tulajdonosát kell ellenőrizni.');
    registrationReview($id,$decision,array_replace($input,['_expectedStatus'=>'pending']),$actor);
    return ['ok'=>true,'notice'=>'A döntést elmentettük; az értesítés a meglévő regisztrációs küldési sorba került.'];
}
function ownerOverviewWrite(string $file,array $rows): void {
    $bytes=json_encode($rows,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
    $tmp=$file.'.owner-'.bin2hex(random_bytes(8));
    if(file_put_contents($tmp,$bytes,LOCK_EX)!==strlen($bytes))throw new RuntimeException('A döntés nem menthető.');
    chmod($tmp,0600);
    if(!rename($tmp,$file)){@unlink($tmp);throw new RuntimeException('A döntés nem menthető.');}
}
function ownerWorkerReview(string $root,string $country,array $input,string $actor): array {
    $admin=$root.'/admin-data'.(is_dir($root.'/admin-data-'.strtolower($country))?'-'.strtolower($country):'');
    $id=(string)($input['applicationId']??'');$decision=(string)($input['decision']??'');
    if(!in_array($decision,['approve','reject'],true))throw new InvalidArgumentException('Ismeretlen munkakeresői döntés.');
    $lockPath=$admin.'/pending-munkas.lock';
    if(is_link($lockPath))throw new RuntimeException('Nem biztonságos jóváhagyási tár.');
    $lock=fopen($lockPath,'c+b');
    if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('A jóváhagyási tár foglalt.');
    try{
        $file=$admin.'/pending-munkas.json';$rows=ownerOverviewRead($file);
        if($rows===null)throw new InvalidArgumentException('A munkakeresői forrás nem található.');
        $index=null;foreach($rows as $i=>$row)if((string)($row['id']??'')===$id)$index=$i;
        if($index===null)throw new InvalidArgumentException('A jelentkezés nem található.');
        $row=$rows[$index];
        if(($row['status']??'')!=='pending'||(isset($row['country'])&&strtolower($row['country'])!==strtolower($country)))throw new InvalidArgumentException('Nem függő vagy más országhoz tartozó jelentkezés.');
        $note=trim((string)($input['note']??''));
        if($decision==='reject'&&$note==='')throw new InvalidArgumentException('Az elutasítás indoklása kötelező.');
        if($decision==='approve'){
            if(($row['publicSearchConsent']??false)!==true||empty($row['displayName'])||empty($row['categorySlugs'])||empty($row['workTypes'])||empty($row['workCountries'])||!in_array($row['workerStatus']??'',['other','student','retired'],true))throw new InvalidArgumentException('Hiányzik a nyilvános megjelenés hozzájárulása vagy kötelező adata.');
            if(!empty($input['accountId'])){
                $account=workerAccountWithStore(static fn(&$s)=>[$s['accounts'][$input['accountId']]??null,false]);
                if(!$account || empty($account[0]['verified']) || strtolower((string)($account[0]['country']??'hu'))!==strtolower($country) || strcasecmp((string)($account[0]['email']??''),(string)($row['email']??''))!==0)throw new InvalidArgumentException('A munkakereső e-mailjét előbb ellenőrizni kell.');
            }
            require_once __DIR__.'/master-specialties.php';
            $checked=validatedWorkerSpecialties(['categorySlugs'=>$row['categorySlugs'],'subcategories'=>$row['subcategories']??[]]);
            $approvedFile=$admin.'/approved-workers.json';$approved=ownerOverviewRead($approvedFile)??[];
            $existing=null;$maximum=0;foreach($approved as $i=>$a){$maximum=max($maximum,(int)($a['id']??0));if((string)($a['sourcePendingId']??'')===$id)$existing=$i;}
            $profile=['id'=>$existing===null?$maximum+1:$approved[$existing]['id'],'displayName'=>$row['displayName'],
                'county'=>in_array('HU',$row['workCountries'],true)?(string)($row['workCounties'][0]??''):'',
                'isApproved'=>true,'publicSearchConsent'=>true,'publicProfileVersion'=>2,'source'=>'php-admin',
                'sourcePendingId'=>$row['id'],'approvedAt'=>gmdate('c'),'createdAt'=>$row['createdAt']??gmdate('c')];
            foreach(['specialty','experienceCategorySlugs','workType','workTypes','workerStatus','workCountries','workCounties','bio','experienceDescription']as $field)if(isset($row[$field]))$profile[$field]=$row[$field];
            $profile['categorySlugs']=$checked['categorySlugs'];$profile['subcategories']=$checked['subcategories'];
            if($existing===null)$approved[]=$profile;else$approved[$existing]=$profile;
            ownerOverviewWrite($approvedFile,$approved);
        }
        $rows[$index]['status']=$decision==='approve'?'approved':'rejected';
        $rows[$index]['reviewedAt']=gmdate('c');$rows[$index]['reviewedBy']=$actor;$rows[$index]['reviewNote']=$note;
        if($decision==='approve'){$rows[$index]['approvedAt']=gmdate('c');$rows[$index]['publicProfileVersion']=2;}
        ownerOverviewWrite($file,$rows);
        return ['ok'=>true,'notice'=>'A munkakeresői döntést elmentettük.'];
    }finally{flock($lock,LOCK_UN);fclose($lock);}
}
