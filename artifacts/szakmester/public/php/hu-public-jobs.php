<?php
declare(strict_types=1);

/** Public projection: private owner/contact/consent fields never leave PHP. */
function huPublicJobProjection(array $rows, int $now, bool $master, ?string $ownerId): array {
    require_once __DIR__.'/hu-owner-rules.php';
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
        if(isset($row['ownerAccountId']) && ($row['nationalVisibility']??false)!==true && !$own) continue;
        if($now<$approved+86400 && !$master && !$own) continue;
        if (($lifecycle['job:'.(string)($row['id']??'')]['completed']??false)===true) {
            $result[]=huOwnerBasicJob($row);
            continue;
        }
        $public=[];
        foreach(['id','title','description','category','categoryLabel','city','county','startDate','deadline',
            'posterName','createdAt','approvedAt','expiresAt','approved','images','subcategories','workConstraints'] as $key) {
            if(array_key_exists($key,$row)) $public[$key]=$row[$key];
        }
        // Explicitly empty for older bundles that expect these fields.
        $public['phone']='';$public['email']='';
        $public['contactPrivacy']='A kapcsolattartási adatok nem nyilvánosak.';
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
    $public=huPublicJobProjection($rows,time(),($account['role']??'')==='master',$account['id']??null);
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
