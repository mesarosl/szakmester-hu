<?php
declare(strict_types=1);
require_once __DIR__.'/hu-live-launch.php';
require_once __DIR__.'/hu-job-priority.php';
require_once __DIR__.'/account-activity-core.php';
require_once __DIR__.'/hu-owner-rules.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('Vary: Cookie');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex,nofollow');
function employerJobReply(array $body,int $code=200): never {
    http_response_code($code);echo json_encode($body,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);exit;
}
try {
    $account=huLiveLaunchAccount(['megrendelo']);
    if(!$account)employerJobReply(['ok'=>false,'error'=>'Lépjen be a munkafeladói fiókjába.'],401);
    $method=$_SERVER['REQUEST_METHOD']??'';
    if($method==='GET') {
        if(isset($_GET['catalog'])) {
            require_once __DIR__.'/hu-employment-core.php';
            employerJobReply(['ok'=>true,'catalog'=>employmentCatalog(),'counties'=>employmentCounties()]);
        }
        $pending=huActivityRead(dirname(__DIR__).'/admin-data/pending-job.json');
        $approved=huActivityRead(dirname(__DIR__).'/data/jobs-munkaborze.json',false);
        $approvedIds=array_fill_keys(array_map(static fn($r)=>(string)($r['id']??''),$approved),true);
        foreach(huActivityRead(dirname(__DIR__).'/admin-data/approved-jobs.json') as $row) {
            if(is_array($row)&&!isset($approvedIds[(string)($row['id']??'')])) {
                $row['_activityPublished']=false;$approved[]=$row;
            }
        }
        $group=huActivityProject($account['id'],'job',$pending,$approved);
        $extensions=huJobState(static fn(array &$state):array=>[$state['priorityExtensions']??[],false]);
        $lifecycle=huOwnerLifecycleSnapshot();
        $owned=[];
        foreach($approved as $row)if(is_array($row)&&($row['ownerAccountId']??null)===$account['id'])$owned[(string)$row['id']]=$row;
        foreach($group['items'] as &$item) {
            $item['editUrl'].='&role=megrendelo';
            $row=$item['published']?($owned[$item['id']]??null):null;
            $item['completed']=($lifecycle['job:'.$item['id']]['completed']??false)===true;
            if($item['completed']) {
                $item['published']=false;$item['url']=null;$item['placements']=[];$item['status']='completed';
            }
            $item['canExtend']=is_array($row)&&!$item['completed'];
            $item['priorityHours']=$row?huJobPriorityHours($row):null;
            $item['priorityEndsAt']=$row?huJobPriorityEnd($row,$extensions):null;
        }unset($item);
        $group['publishedCount']=count(array_filter($group['items'],static fn($item)=>$item['published']));
        $group['placementCount']=array_sum(array_map(static fn($item)=>count($item['placements']),$group['items']));
        employerJobReply(['ok'=>true,'csrfToken'=>$_SESSION['worker_csrf'],'jobs'=>$group]);
    }
    if($method!=='POST')employerJobReply(['ok'=>false,'error'=>'Nem támogatott művelet.'],405);
    if(!workerAccountSameOriginRequest()||!workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN']??'')))
        employerJobReply(['ok'=>false,'error'=>'A biztonsági ellenőrzés sikertelen. Frissítse az oldalt.'],403);
    if(!str_starts_with(strtolower((string)($_SERVER['CONTENT_TYPE']??'')),'application/json'))
        employerJobReply(['ok'=>false,'error'=>'JSON-adat szükséges.'],415);
    $raw=file_get_contents('php://input',false,null,0,4097);
    if(!is_string($raw)||strlen($raw)>4096)throw new InvalidArgumentException('Túl nagy kérés.');
    $input=json_decode($raw,true,16,JSON_THROW_ON_ERROR);
    if(!is_array($input)||($input['action']??'')!=='extend')throw new InvalidArgumentException('Ismeretlen művelet.');
    $id=$input['jobId']??null;$hours=$input['hours']??null;$expected=$input['expectedEndAt']??null;$key=$input['requestKey']??null;
    if(!is_string($id)||!preg_match('/^[a-zA-Z0-9:_-]{1,100}$/D',$id)||!is_int($hours)||!is_int($expected)||!is_string($key))
        throw new InvalidArgumentException('Hiányzó vagy hibás hosszabbítási adatok.');
    require_once __DIR__.'/ad-revision-storage.php';
    // Do not hold a public-document lock while acquiring the lifecycle lock.
    // A concurrent owner closure still wins in every public projection.
    $lifecycle=huOwnerLifecycleSnapshot();
    if(($lifecycle['job:'.$id]['completed']??false)===true)
        throw new DomainException('A lezárt munka nem hosszabbítható.');
    $result=adRevTarget(['kind'=>'job','id'=>$id,'bucket'=>'approved'],$account['id'],
        static function(array $row)use($account,$hours,$expected,$key):array {
            $out=huJobState(static function(array &$state)use($row,$account,$hours,$expected,$key):array {
                return [huJobExtendPriority($state,$row,$account['id'],$hours,$expected,$key,time()),true];
            });
            return [$out,null];
        });
    employerJobReply($result);
} catch(OutOfBoundsException $e) {employerJobReply(['ok'=>false,'error'=>$e->getMessage()],404);}
catch(InvalidArgumentException|JsonException $e) {employerJobReply(['ok'=>false,'error'=>$e instanceof JsonException?'Hibás adatformátum.':$e->getMessage()],422);}
catch(DomainException $e) {employerJobReply(['ok'=>false,'error'=>$e->getMessage()],403);}
catch(LogicException $e) {employerJobReply(['ok'=>false,'error'=>$e->getMessage()],409);}
catch(Throwable $e) {employerJobReply(['ok'=>false,'error'=>'A művelet most nem igazolható. Próbálja újra; nem jeleztünk sikeres mentést.'],503);}
