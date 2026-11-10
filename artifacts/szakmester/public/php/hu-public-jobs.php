<?php
declare(strict_types=1);

/** Public projection: private owner/contact/consent fields never leave PHP. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huPublicJobProjection(array $rows, int $now, bool $master, ?string $ownerId, bool $includeRestricted=false): array {
    require_once __DIR__.'/hu-owner-rules.php';
    require_once __DIR__.'/hu-job-board-core.php';
    require_once __DIR__.'/hu-job-priority.php';
    $priorityExtensions=huJobState(static fn(array &$state):array=>[$state['priorityExtensions']??[],false]);
    $lifecycle=huOwnerLifecycleSnapshot();
    $known=[];
    foreach($rows as $row)if(is_array($row)&&isset($row['id']))$known[(string)$row['id']]=true;
    foreach($lifecycle as $key=>$saved){
        if(str_starts_with($key,'job:')&&($saved['completed']??false)===true&&is_array($saved['basicJob']??null)
            &&!isset($known[(string)($saved['basicJob']['id']??'')]))$rows[]=$saved['basicJob'];
    }
    $result=[];
    foreach($rows as $row) {
        if(!is_array($row) || ($row['approved']??false)!==true || !empty($row['submissionPending'])
            || !empty($row['rejected']) || in_array($row['status']??'', ['pending','rejected','deleted','draft'],true)) continue;
        $approved=strtotime((string)($row['approvedAt']??''));
        $expiry=strtotime((string)($row['expiresAt']??''));
        $deadline=strtotime((string)($row['deadline']??'').' 23:59:59');
        // Account-bound HU ads remain until their owner closes them.
        if(!$approved || (!isset($row['ownerAccountId']) && (!$expiry || !$deadline || $expiry<=$now || $deadline<$now))) continue;
        $own=$ownerId!==null && is_string($row['ownerAccountId']??null) && hash_equals($row['ownerAccountId'],$ownerId);
        // Newly received local jobs are not made nationwide without the poster's
        // separate decision. Their local notification workflow remains separate.
        $priorityHours=huJobPriorityHours($row);
        $priorityEnds=huJobPriorityEnd($row,$priorityExtensions);
        $restricted=(!$master&&!$own)&&($now<$priorityEnds
            ||(isset($row['ownerAccountId'])&&($row['nationalVisibility']??false)!==true));
        if($restricted&&!$includeRestricted)continue;
        if (($lifecycle['job:'.(string)($row['id']??'')]['completed']??false)===true) {
            if($restricted)continue;
            $result[]=huOwnerBasicJob($row);
            continue;
        }
        if($restricted){
            $result[]=['id'=>$row['id'],'title'=>$row['title']??'Munkafeladat',
                'description'=>$row['description']??'',
                'category'=>$row['category']??'','categoryLabel'=>$row['categoryLabel']??'',
                'startDate'=>$row['startDate']??'','createdAt'=>$row['createdAt']??'',
                'approvedAt'=>$row['approvedAt']??'','restricted'=>true,
                'priorityHours'=>$priorityHours,'priorityEndsAt'=>gmdate('c',$priorityEnds),'allowMessages'=>false];
            continue;
        }
        $public=[];
        foreach(['id','title','description','category','categoryLabel','city','county','startDate','deadline',
            'posterName','createdAt','approvedAt','expiresAt','approved','images','subcategories','workConstraints',
            'startTime','deadlineTime','budgetHuf','budgetMode'] as $key) {
            if(array_key_exists($key,$row)) $public[$key]=$row[$key];
        }
        // Explicitly empty for older bundles that expect these fields.
        $public['phone']='';$public['email']='';
        $public['contactPrivacy']='A kapcsolattartási adatok nem nyilvánosak.';
        require_once __DIR__.'/hu-job-board-core.php';
        $public['contact']=huJobContactProjection($row);
        $public['allowMessages']=($row['allowMessages']??false)===true;
        $public['priorityHours']=$priorityHours;
        $public['priorityEndsAt']=gmdate('c',$priorityEnds);
        $public['locationArea']=['county'=>$row['county']??'','city'=>$row['city']??'','radiusKm'=>60];
        $public['restricted']=false;
        $result[]=$public;
    }
    return $result;
}
if (realpath((string)($_SERVER['SCRIPT_FILENAME']??''))!==__FILE__) return;
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('Vary: Cookie');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
try {
    require_once __DIR__.'/hu-live-launch.php';
    require_once __DIR__.'/worker-account-core.php';
    if(!huLiveLaunchEnabled()){http_response_code(404);echo '{"error":"Not found"}';exit;}
    if(!workerAccountIsHttps()) throw new RuntimeException('HTTPS required');
    $account=huLiveLaunchAccount(['master','megrendelo','worker']);
    $rows=json_decode((string)file_get_contents(dirname(__DIR__).'/data/jobs-munkaborze.json'),true,512,JSON_THROW_ON_ERROR);
    if(!is_array($rows)) throw new RuntimeException('Invalid job data');
    $public=huPublicJobProjection($rows,time(),($account['role']??'')==='master',$account['id']??null,true);
    if(isset($_GET['id'])){
        foreach($public as $item)if((string)($item['id']??'')===(string)$_GET['id']){
            if(!empty($item['isCompleted'])){http_response_code(410);echo '{"error":"Elvégzett munka. A részletes hirdetés már nem nyitható meg."}';exit;}
            echo json_encode($item,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);exit;
        }
        http_response_code(404);echo '{"error":"A hirdetés nem található."}';exit;
    }
    echo json_encode($public,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
} catch(Throwable $e) {
    http_response_code(503);echo '{"error":"A munkahirdetések jelenleg nem kérhetők le biztonságosan."}';
}
