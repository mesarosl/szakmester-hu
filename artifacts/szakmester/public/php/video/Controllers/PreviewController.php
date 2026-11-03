<?php
declare(strict_types=1);
namespace Szakmester\Video;


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
final class PreviewController
{
    private function json(array $data, int $status=200): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);
        exit;
    }

    public function handle(): never
    {
        header('Cache-Control: no-store, private');
        header('X-Content-Type-Options: nosniff');
        header('Referrer-Policy: no-referrer');
        header('X-Frame-Options: SAMEORIGIN');
        try {
            $context=DomainContext::request();
            $action=$_GET['action'] ?? 'view';
            if ($action==='config' && $_SERVER['REQUEST_METHOD']==='GET') {
                $selected=$_GET['country']??null;
                $context=DomainContext::request(is_string($selected)?$selected:null);
                $this->json(['context'=>get_object_vars($context),'labels'=>$context->labels(),'styles'=>$context->styles(),'autoPublishEnabled'=>false]);
            }
            $core=dirname(__DIR__,2).'/master-onboarding-core.php';
            if (!is_file($core)) $this->json(['error'=>'REGISTRATION_NOT_ACTIVE','autoPublishEnabled'=>false],503);
            require_once $core;
            if (!\workerAccountIsHttps() || !\workerAccountStartSession()) $this->json(['error'=>'SECURE_SESSION_REQUIRED'],503);
            // session_start's default cache limiter otherwise replaces the private media policy.
            header('Cache-Control: no-store, private');
            $account=\workerCurrentAccount('master');
            if (!$account) {
                if ($action==='view') {
                    http_response_code(401);
                    header('Content-Type: text/html; charset=utf-8');
                    echo '<!doctype html><meta charset="utf-8"><title>'.htmlspecialchars($context->brand).'</title><p>'.
                        htmlspecialchars($context->labels()['privateNotice']).'</p><a href="/regisztracio/mester">→ '.
                        htmlspecialchars($context->brand).'</a>';
                    exit;
                }
                $this->json(['error'=>'MASTER_LOGIN_REQUIRED'],401);
            }
            $storage=\workerAccountStorageDirectory();
            if ($storage===null) $this->json(['error'=>'VIDEO_STORE_UNAVAILABLE'],503);
            $repository=new VideoRepository($storage.'/video-jobs');
            $service=new VideoJobService($repository);
            $owner=$account['id'];
            $state=\masterOnboardingWithDraft($owner,static fn(&$state)=>[$state,false]);
            if ($action==='status' && $_SERVER['REQUEST_METHOD']==='GET') {
                $healthFile=$repository->directory().'/_worker-health.json';
                $health=is_file($healthFile)?json_decode(file_get_contents($healthFile),true):[];
                $online=is_array($health)&&isset($health['heartbeatAt'])&&time()-strtotime($health['heartbeatAt'])<120;
                $this->json(['videos'=>array_map(fn($row)=>$service->visible($row,$state),$repository->listOwned($owner,$context->domain)),
                    'autoPublishEnabled'=>false,'processorOnline'=>$online]);
            }
            if ($action==='media' && $_SERVER['REQUEST_METHOD']==='GET') {
                $record=$repository->owned((string)($_GET['id']??''),$owner,$context->domain);
                if ($service->visible($record,$state)['status']!=='ready') $this->json(['error'=>'CURRENT_VIDEO_REQUIRED'],404);
                $file=$repository->directory().'/'.$record['id'].'.mp4';
                if (!is_file($file) || is_link($file)) $this->json(['error'=>'VIDEO_NOT_FOUND'],404);
                $this->stream($file);
            }
            if ($action==='view' && $_SERVER['REQUEST_METHOD']==='GET') {
                $draft=$state['draft']??[];
                $videos=array_map(fn($row)=>$service->visible($row,$state),$repository->listOwned($owner,$context->domain));
                $media=array_map(static fn($row)=>['id'=>$row['id'],'kind'=>$row['kind'],'url'=>'/php/master-onboarding.php?action=media&id='.rawurlencode($row['id'])],$state['media']);
                $csrf=$_SESSION['worker_csrf'];
                $preferences=$draft['video']??[];
                $e=static fn($value)=>htmlspecialchars((string)$value,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
                header('Content-Type: text/html; charset=utf-8');
                require dirname(__DIR__).'/Views/preview.php';
                exit;
            }
            if ($_SERVER['REQUEST_METHOD']!=='POST') $this->json(['error'=>'POST_REQUIRED'],405);
            if (!\workerAccountSameOriginRequest()) $this->json(['error'=>'SAME_ORIGIN_REQUIRED'],403);
            if (!str_starts_with(strtolower($_SERVER['CONTENT_TYPE']??''),'application/json')) $this->json(['error'=>'JSON_REQUIRED'],415);
            $raw=file_get_contents('php://input',false,null,0,20001);
            if (!is_string($raw) || strlen($raw)>20000) $this->json(['error'=>'REQUEST_TOO_LARGE'],413);
            $input=json_decode($raw,true);
            if (!is_array($input) || !is_string($input['csrfToken']??null) || !\workerValidCsrf($input['csrfToken'])) $this->json(['error'=>'SESSION_EXPIRED'],403);
            $rate=\workerAccountWithStore(static function(&$data) use($owner) { return [\workerAccountConsumeLimit($data,'private-video-write',$owner,10,3600),true]; });
            if (($rate[0]??false)!==true) $this->json(['error'=>'VIDEO_RATE_LIMIT'],429);
            if ($action==='generate') $this->json(['video'=>$service->visible($service->create($owner,$context,$input),
                \masterOnboardingWithDraft($owner,static fn(&$s)=>[$s,false])),'autoPublishEnabled'=>false],202);
            if ($action==='approve') $this->json(['video'=>$service->visible($service->approve((string)($input['id']??''),$owner,$context,$state),$state),'autoPublishEnabled'=>false]);
            $this->json(['error'=>'UNKNOWN_VIDEO_ACTION'],404);
        } catch (\InvalidArgumentException $error) {
            $this->json(['error'=>$error->getMessage()],422);
        } catch (\Throwable $error) {
            error_log('Private video operation failed: '.get_class($error));
            $code=$error->getMessage();
            $this->json(['error'=>preg_match('/^[A-Z_]+$/D',$code)?$code:'VIDEO_SERVICE_UNAVAILABLE'],503);
        }
    }

    private function stream(string $file): never
    {
        $size=filesize($file); $start=0; $end=$size-1;
        header('Content-Type: video/mp4');
        header('Accept-Ranges: bytes');
        $range=$_SERVER['HTTP_RANGE']??'';
        if ($range!=='') {
            if (!preg_match('/^bytes=(\d*)-(\d*)$/D',$range,$m) || ($m[1]===''&&$m[2]==='')) {
                header("Content-Range: bytes */$size"); http_response_code(416); exit;
            }
            if ($m[1]==='') $start=max(0,$size-(int)$m[2]);
            else { $start=(int)$m[1]; if($m[2]!=='')$end=min($end,(int)$m[2]); }
            if ($start>$end || $start>=$size) { header("Content-Range: bytes */$size"); http_response_code(416); exit; }
            http_response_code(206); header("Content-Range: bytes $start-$end/$size");
        }
        header('Content-Length: '.($end-$start+1));
        session_write_close();
        $handle=fopen($file,'rb'); fseek($handle,$start); $remaining=$end-$start+1;
        while ($remaining>0 && !feof($handle)) { $bytes=fread($handle,min(65536,$remaining)); echo $bytes; $remaining-=strlen($bytes); }
        fclose($handle); exit;
    }
}