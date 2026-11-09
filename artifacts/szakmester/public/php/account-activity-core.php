<?php
declare(strict_types=1);

/** Read-only, owner-ID-scoped projections. Never infer ownership from email/name. */
function huActivityRead(string $path, bool $optional=true): array {
    if(is_link($path))throw new RuntimeException('Unsafe activity store');
    if(!is_file($path)){if($optional)return [];throw new RuntimeException('Missing activity store');}
    $handle=fopen($path,'rb');if(!$handle)throw new RuntimeException('Activity store unavailable');
    try{
        if(!flock($handle,LOCK_SH))throw new RuntimeException('Activity store busy');
        $data=json_decode((string)stream_get_contents($handle),true,512,JSON_THROW_ON_ERROR);
        if(!is_array($data))throw new RuntimeException('Invalid activity store');
        return $data;
    }finally{flock($handle,LOCK_UN);fclose($handle);}
}
function huActivityOwned(array $row,string $owner,string $field): bool {
    return is_string($row[$field]??null)&&hash_equals($owner,$row[$field]);
}
function huActivityItem(array $row,string $kind,bool $published,string $bucket='approved'): array {
    $id=(string)($row['id']??'');
    $title=$kind==='master'?(string)($row['draft']['business']['companyName']??$row['draft']['business']['name']??'Szakember / Cég hirdetése')
        :($kind==='worker'?(string)($row['displayName']??'Álláskeresői hirdetés'):(string)($row['title']??'Feladott feladat'));
    $status=(string)($row['status']??($published?'approved':'pending'));
    if(!empty($row['rejected']))$status='rejected';
    if(in_array($status,['deleted','rejected','suspended','excluded','draft'],true))$published=false;
    $path=match($kind){
        'master'=>'/?master='.rawurlencode(preg_match('/^[a-f0-9]{32}$/D',$id)?$id:substr(hash('sha256','public-master|'.$id),0,32)),
        'worker'=>'/?worker='.rawurlencode($id),
        default=>'/#/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok?job='.rawurlencode($id),
    };
    return ['id'=>$id,'title'=>mb_substr(strip_tags($title),0,180),'status'=>$status,
        'editUrl'=>'/hirdetes-szerkesztes.php?'.http_build_query(['kind'=>$kind,'id'=>$id,'bucket'=>$bucket]),
        'published'=>$published,'url'=>$published?$path:null,'onBehalf'=>($row['onBehalf']??false)===true,
        'placements'=>$published?[['label'=>'Magyarország · Szakmester.hu','url'=>$path]]:[]];
}
function huActivityProject(string $owner,string $kind,array $pending,array $approved): array {
    $field=$kind==='worker'?'workerAccountId':($kind==='master'?'ownerId':'ownerAccountId');
    $items=[];$publishedPending=[];
    foreach($approved as $row){
        if(!is_array($row)||!huActivityOwned($row,$owner,$field))continue;
        if(isset($row['sourcePendingId']))$publishedPending[(string)$row['sourcePendingId']]=true;
        $published=$kind==='worker'?($row['isApproved']??false)===true:($row['approved']??false)===true;
        if($kind==='master')$published=($row['status']??'')==='approved'
            &&($row['package']['active']??true)!==false
            &&(!isset($row['package']['endsAt'])||strtotime($row['package']['endsAt'])>time());
        if(array_key_exists('_activityPublished',$row))$published=$row['_activityPublished']===true;
        $items['approved:'.(string)($row['id']??'')]=huActivityItem($row,$kind,$published,$kind==='master'&&($row['status']??'')!=='approved'?'pending':'approved');
    }
    foreach($pending as $row){
        if(!is_array($row)||!huActivityOwned($row,$owner,$field)||isset($publishedPending[(string)($row['id']??'')]))continue;
        if(($row['status']??'pending')==='approved')continue;
        $items['pending:'.(string)($row['id']??'')]=huActivityItem($row,$kind,false,'pending');
    }
    $items=array_values($items);
    return ['kind'=>$kind,'count'=>count($items),'publishedCount'=>count(array_filter($items,static fn($r)=>$r['published'])),
        'placementCount'=>array_sum(array_map(static fn($r)=>count($r['placements']),$items)),'items'=>$items];
}
function huActivityForAccount(array $account): array {
    $root=dirname(__DIR__);$owner=$account['id'];$groups=[];
    foreach(['master','job','worker'] as $kind){
        try{
            if($kind==='master'){
                if(!defined('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP'))define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
                require_once __DIR__.'/master-registration-core.php';
                $applications=registrationWithStore(static fn(array &$s):array=>[array_values($s['applications']),false]);
                // This HU dashboard does not claim publication on other countries.
                $applications=array_values(array_filter($applications,static fn($r)=>is_array($r)&&strtoupper((string)($r['country']??''))==='HU'));
                require_once __DIR__.'/public-member-registrations.php';
                require_once __DIR__.'/profile-read-guard.php';
                $publicIds=array_fill_keys(array_column(pmp_registered_masters('HU'),'id'),true);
                foreach($applications as &$application){
                    $id=(string)($application['id']??'');
                    $publicId=preg_match('/^[a-f0-9]{32}$/D',$id)?$id:substr(hash('sha256','public-master|'.$id),0,32);
                    $application['_activityPublished']=isset($publicIds[$publicId]);
                }unset($application);
                $groups[]=huActivityProject($owner,$kind,[], $applications);
            }elseif($kind==='job'){
                $pending=huActivityRead($root.'/admin-data/pending-job.json');
                $approved=huActivityRead($root.'/data/jobs-munkaborze.json',false);
                foreach($approved as &$row)if(is_array($row))$row['_activityPublished']=($row['approved']??false)===true;unset($row);
                foreach(huActivityRead($root.'/admin-data/approved-jobs.json') as $row){
                    if(!is_array($row))continue;
                    $found=false;foreach($approved as $other)if((string)($other['id']??'')===(string)($row['id']??'')){$found=true;break;}
                    if(!$found){$row['_activityPublished']=false;$approved[]=$row;}
                }
                $groups[]=huActivityProject($owner,$kind,$pending,$approved);
            }else{
                require_once __DIR__.'/hu-owner-rules.php';
                $lifecycle=huOwnerLifecycleSnapshot();
                $workers=huActivityRead($root.'/admin-data/approved-workers.json');
                foreach($workers as &$worker)if(is_array($worker)){
                    $worker['_activityPublished']=($worker['isApproved']??false)===true
                        &&($lifecycle['worker:'.($worker['workerAccountId']??'')]['hidden']??false)!==true;
                }unset($worker);
                $groups[]=huActivityProject($owner,$kind,huActivityRead($root.'/admin-data/pending-munkas.json'),$workers);
            }
        }catch(Throwable $error){$groups[]=['kind'=>$kind,'error'=>'A hirdetések most nem olvashatók. Próbálja újra; ez nem jelent nulla hirdetést.'];}
    }
    return $groups;
}
