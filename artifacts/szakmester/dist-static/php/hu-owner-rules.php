<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huOwnerRulesEnabled(): bool {
    return in_array(strtolower((string)($_SERVER['HTTP_HOST'] ?? '')), ['szakmester.hu','www.szakmester.hu'], true);
}
function huOwnerInvitationKey(string $email, string $role): string {
    return $role.':'.hash('sha256',strtolower(trim($email)));
}
function huOwnerInvitation(array $state, string $email, string $role): ?array {
    $row=$state['ownerInvitations'][huOwnerInvitationKey($email,$role)]??null;
    return huOwnerRulesEnabled() && is_array($row) && ($row['active']??false)===true ? $row : null;
}
function huOwnerGiftEnd(DateTimeImmutable $start): string {
    $month=$start->modify('first day of this month')->modify('+12 months');
    return $month->setDate((int)$month->format('Y'),(int)$month->format('m'),
        min((int)$start->format('d'),(int)$month->format('t')))->format('Y-m-d');
}
/** Called only inside the existing, authenticated owner admin controller. */
function huOwnerInvitationRecord(array $input, string $actor): array {
    if (!huOwnerRulesEnabled()) throw new InvalidArgumentException('Ez a meghívó a magyar oldalhoz tartozik.');
    $email=strtolower(trim(is_string($input['invite_email']??null)?$input['invite_email']:''));
    $role=$input['invite_role']??'';
    $channel=$input['invite_channel']??'';
    if (!filter_var($email,FILTER_VALIDATE_EMAIL) || strlen($email)>254
        || !in_array($role,['master','worker','megrendelo'],true)
        || !in_array($channel,['owner-email','owner-phone'],true)) throw new InvalidArgumentException('Érvényes meghívotti e-mail, szerep és meghívási mód szükséges.');
    $record=registrationWithStore(static function(array &$state)use($email,$role,$channel,$actor):array {
        $key=huOwnerInvitationKey($email,$role);
        $row=$state['ownerInvitations'][$key]??['id'=>$key,'email'=>$email,'role'=>$role,'createdAt'=>gmdate('c')];
        $row['active']=true;$row['channel']=$channel;$row['actor']=$actor;$row['updatedAt']=gmdate('c');
        // Existing, approved free Profi trials may be extended, never shortened
        // or converted from a paid/higher-tier subscription.
        if($role==='master')foreach($state['applications'] as &$application){
            if(($application['country']??'')!=='HU'||strtolower((string)($application['email']??''))!==$email
                ||($application['status']??'')!=='approved'||($application['package']['tier']??'')!=='profi'
                ||($application['package']['gift']??false)!==true||!empty($application['package']['manual'])
                ||(isset($row['activatedFor'])&&$row['activatedFor']!==$application['ownerId']))continue;
            $end=huOwnerGiftEnd(registrationDate($application['package']['startsAt']));
            if($end>($application['package']['endsAt']??''))$application['package']['endsAt']=$end;
            $application['package']['source']='owner-invitation';$application['package']['trialMonths']=12;
            $application['updatedAt']=gmdate('c');
            $row['activatedFor']=$application['ownerId'];$row['activatedAt']=$row['activatedAt']??gmdate('c');
        }
        unset($application);
        $state['ownerInvitations'][$key]=$row;
        return [$row,true];
    });
    return $record;
}
function huOwnerLifecycleSnapshot(): array {
    if (!huOwnerRulesEnabled()) return [];
    // Public reads must not bootstrap registration media, mail or image uploads.
    require_once __DIR__.'/worker-account-core.php';
    $root=workerAccountStorageDirectory();
    if(!$root)throw new RuntimeException('Private lifecycle storage unavailable');
    $file=$root.'/master-registration.json';$path=$root.'/master-registration.lock';
    if(is_link($file)||is_link($path))throw new RuntimeException('Unsafe lifecycle store');
    $lock=fopen($path,'c+b');
    if(!$lock||!flock($lock,LOCK_SH))throw new RuntimeException('Lifecycle read unavailable');
    try{
        if(!is_file($file))return [];
        $state=json_decode((string)file_get_contents($file),true,512,JSON_THROW_ON_ERROR);
        if(!is_array($state)||($state['version']??null)!==1||!is_array($state['applications']??null)
            ||!is_array($state['giftUsed']??null)||!is_array($state['adLifecycle']??[]))throw new RuntimeException('Invalid lifecycle state');
        return $state['adLifecycle']??[];
    }finally{flock($lock,LOCK_UN);fclose($lock);}
}
function huOwnerWorkerHidden(array $row, array $lifecycle): bool {
    $id=$row['workerAccountId']??$row['ownerAccountId']??null;
    return is_string($id) && ($lifecycle['worker:'.$id]['hidden']??false)===true;
}
function huOwnerBasicJob(array $row): array {
    return array_intersect_key($row,array_flip(['id','title','category','categoryLabel','city','county','createdAt','approvedAt']))
        + ['status'=>'completed','isCompleted'=>true,'statusLabel'=>'Elvégzett munka','approved'=>true,
            'description'=>'Elvégzett munka','phone'=>'','email'=>'','images'=>[],'posterName'=>'','startDate'=>'','deadline'=>'','expiresAt'=>''];
}
/** Overlay only: approved job/profile stores and their moderation are not rewritten. */
function huOwnerLifecycleChange(array $account, string $action, string $id, int $revision, array $jobs): array {
    $owner=$account['id'];
    if ($action==='worker-visibility') {
        if (($account['role']??'')!=='worker' || $id!==$owner) throw new InvalidArgumentException('Csak a saját munkakeresői hirdetés kezelhető.');
        $key='worker:'.$owner;
    } else {
        if (!in_array($account['role']??'',['megrendelo','master'],true) || !in_array($action,['complete-job','reopen-job'],true)) throw new InvalidArgumentException('Ez a művelet nem engedélyezett.');
        $job=null;
        foreach($jobs as $candidate) if((string)($candidate['id']??'')===$id && ($candidate['ownerAccountId']??null)===$owner) {$job=$candidate;break;}
        if (!$job) throw new InvalidArgumentException('A saját munkahirdetés nem található.');
        if (!empty($job['rejected']) || in_array($job['status']??'',['deleted','rejected'],true)) throw new InvalidArgumentException('Ez a hirdetés nem nyitható újra vagy zárható le.');
        $key='job:'.$id;
    }
    $snapshot=isset($job)?array_replace(huOwnerBasicJob($job),[
        'ownerAccountId'=>$owner,'nationalVisibility'=>($job['nationalVisibility']??false)===true,
        'approved'=>($job['approved']??false)===true
    ]):null;
    return registrationWithStore(static function(array &$state)use($owner,$action,$key,$revision,$snapshot):array {
        $row=$state['adLifecycle'][$key]??['ownerId'=>$owner,'revision'=>0];
        if (($row['ownerId']??'')!==$owner) throw new InvalidArgumentException('Más hirdetését nem módosíthatja.');
        if ((int)$row['revision']!==$revision) throw new DomainException('A hirdetés közben változott. Töltse újra a saját hirdetéseit.');
        if($action==='worker-visibility') $row['hidden']=!($row['hidden']??false);
        else {
            $row['completed']=$action==='complete-job';$row['completedAt']=$row['completed']?gmdate('c'):null;
            if($row['completed'])$row['basicJob']=$snapshot;
        }
        $row['revision']++;$row['updatedAt']=gmdate('c');
        $state['adLifecycle'][$key]=$row;
        return [$row,true];
    });
}
