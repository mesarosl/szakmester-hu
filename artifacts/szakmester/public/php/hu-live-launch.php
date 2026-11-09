<?php
declare(strict_types=1);

// Owner-approved HU launch. Publication remains a separate moderated transition.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huLiveLaunchEnabled(): bool {
    return in_array(strtolower((string)($_SERVER['HTTP_HOST'] ?? '')), ['szakmester.hu','www.szakmester.hu'], true);
}
function huLiveLaunchAccount(array $roles): ?array {
    require_once __DIR__.'/worker-account-core.php';
    if (!huLiveLaunchEnabled() || !workerAccountIsHttps() || !workerAccountStartSession()) return null;
    $id=$_SESSION['worker_account_id']??null;
    $version=$_SESSION['worker_session_version']??null;
    if(!is_string($id)||!is_int($version))return null;
    $result=workerAccountWithStore(static function(array &$state) use($id,$version,$roles):array {
        foreach($state['accounts'] as $row) {
            if(is_array($row) && ($row['id']??null)===$id && ($row['sessionVersion']??null)===$version
                && ($row['verified']??false)===true && in_array(workerAccountRole($row),$roles,true)
                && strtolower((string)($row['country']??''))==='hu'
                && ($row['originDomain']??'')==='szakmester.hu') return [workerAccountPublicIdentity($row),false];
        }
        return [null,false];
    });
    return is_array($result)&&is_array($result[0]??null)?$result[0]:null;
}
function huLiveLaunchJobAuthorize(): array {
    $account = huLiveLaunchAccount(['megrendelo','master','worker']);
    if (!$account) {
        http_response_code(401);
        echo json_encode(['error'=>'Munkahirdetéshez lépjen be az igazolt munkát feladó vagy mesterfiókjába.'], JSON_UNESCAPED_UNICODE); exit;
    }
    if (!workerAccountSameOriginRequest() || !workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
        http_response_code(403); echo '{"error":"Érvénytelen küldési munkamenet."}'; exit;
    }
    return $account;
}
function huLiveLaunchWorkerAuthorize(): array {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, private');
    $account=huLiveLaunchAccount(['worker','master','megrendelo']);
    if(!$account){http_response_code(401);echo '{"error":"Lépjen be az igazolt munkakeresői fiókjába."}';exit;}
    if(!workerAccountSameOriginRequest()||!workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN']??''))){
        http_response_code(403);echo '{"error":"A beküldési munkamenet lejárt. Frissítse az oldalt; a fiókadatai megmaradtak."}';exit;
    }
    static $guarded=false;
    if(!$guarded){
        $guarded=true;
        $record=static function(string $kind,string $file,int $line):void {
            $directory=dirname(__DIR__).'/admin-data';
            // No input, addresses, exception messages, cookies or credentials.
            @file_put_contents($directory.'/hu-launch-error.json',json_encode(['at'=>gmdate('c'),'kind'=>$kind,'file'=>basename($file),'line'=>$line]),LOCK_EX);
            if(!headers_sent()){http_response_code(503);header('Content-Type: application/json; charset=utf-8');}
            echo '{"error":"A jelentkezés feldolgozása nem fejeződött be. A beírt adatokat őrizze meg; nem jeleztünk sikeres beküldést."}';
        };
        set_exception_handler(static function(Throwable $error)use($record):void{$record(get_class($error),$error->getFile(),$error->getLine());});
        register_shutdown_function(static function()use($record):void{
            $error=error_get_last();
            if($error&&in_array($error['type'],[E_ERROR,E_PARSE,E_CORE_ERROR,E_COMPILE_ERROR],true))$record('fatal',(string)$error['file'],(int)$error['line']);
        });
    }
    return $account;
}
function huLiveLaunchWorkerInput(array $data,array $account): array {
    // The legacy dispatcher validates before reaching its later require lines.
    // Load the private date helper before its first runtime use.
    require_once __DIR__.'/advertiser-details-core.php';
    if(trim((string)($account['firstName']??''))===''||trim((string)($account['lastName']??''))==='')throw new InvalidArgumentException('Előbb mentse el privát névadatait a saját munkakeresői fiókjában.');
    if(($data['firstName']??null)!==$account['firstName']||($data['lastName']??null)!==$account['lastName'])throw new InvalidArgumentException('A névnek a saját fiók privát névadataival kell egyeznie.');
    $data['email']=$account['email'];
    $data['workerAccountId']=$account['id'];$data['originCountry']='HU';$data['originDomain']='szakmester.hu';
    unset($data['approved'],$data['approvedAt'],$data['status'],$data['published']);
    return $data;
}
function huLiveLaunchWorkerWithinLimit(): bool {
    $account=huLiveLaunchWorkerAuthorize();
    $result=workerAccountWithStore(static function(array &$state)use($account):array {
        return [workerAccountConsumeLimit($state,'hu-worker-intake',$account['id'],5,3600),true];
    });
    if(!is_array($result))throw new RuntimeException('Worker rate-limit storage unavailable');
    return ($result[0]??false)===true;
}
function huLiveLaunchJobInput(array $input, array $account, array $categories): array {
    if (($input['consent'] ?? false) !== true) throw new InvalidArgumentException('A közzétételi és adatkezelési hozzájárulás szükséges.');
    // The posting account is always the contact, even when arranging work for someone else.
    $input['email']=$account['email'];
    $input['phone']=$account['phone'];
    $input['posterName']=trim($account['lastName'].' '.$account['firstName']);
    foreach(['whatsapp','viber'] as $contactKey)if(!empty($input[$contactKey]))$input[$contactKey]=$account['phone'];
    $data=[];
    foreach (['title'=>180,'description'=>8000,'category'=>180,'city'=>120,'county'=>120,
        'startDate'=>10,'deadline'=>10,'posterName'=>120,'phone'=>40,'email'=>254,'workConstraints'=>1000] as $key=>$limit) {
        $value=$input[$key] ?? '';
        if (!is_string($value) || mb_strlen(trim($value))>$limit || preg_match('/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/',$value)) throw new InvalidArgumentException('Ellenőrizze az űrlap mezőit.');
        $data[$key]=trim($value);
    }
    if (mb_strlen($data['title'])<5 || mb_strlen($data['description'])<10
        || mb_strlen($data['posterName'])<2 || $data['city']==='' || $data['county']===''
        || !preg_match('/^\+?[0-9 ()\/.-]{7,40}$/D',$data['phone'])
        || strlen(preg_replace('/\D/','',$data['phone']))<7 || strlen(preg_replace('/\D/','',$data['phone']))>15
        || ($data['email']!==''&&!filter_var($data['email'],FILTER_VALIDATE_EMAIL))) throw new InvalidArgumentException('Adjon meg teljes munkaleírást, helyszínt és érvényes nyilvános elérhetőséget.');
    foreach (['startDate','deadline'] as $key) {
        $date=DateTimeImmutable::createFromFormat('!Y-m-d',$data[$key],new DateTimeZone('Europe/Vienna'));
        if (!$date || $date->format('Y-m-d')!==$data[$key]) throw new InvalidArgumentException('Adjon meg érvényes dátumokat.');
    }
    $today=(new DateTimeImmutable('today',new DateTimeZone('Europe/Vienna')))->format('Y-m-d');
    if ($data['deadline']<$today || $data['startDate']<$today || $data['deadline']<$data['startDate']) throw new InvalidArgumentException('A dátumok nem lehetnek múltbeliek, a határidő nem előzheti meg a kezdést.');
    $category=null;
    foreach ($categories as $row) if (($row['isActive']??true) && (($row['slug']??null)===$data['category'] || ($row['name']??null)===$data['category'])) { $category=$row; break; }
    if (!$category) throw new InvalidArgumentException('Válasszon érvényes szakmakategóriát.');
    $data['category']=$category['slug']; $data['categorySlug']=$category['slug'];
    $data['categoryLabel']=$category['name'];
    if (!is_array($input['subcategories'] ?? []) || count($input['subcategories'] ?? [])>50) throw new InvalidArgumentException('Érvénytelen alkategória-választás.');
    $data['subcategories']=$input['subcategories'] ?? [];
    $data['ownerAccountId']=$account['id'];
    $data['country']='hu'; $data['originDomain']='szakmester.hu';
    $data['consentAt']=gmdate('c'); $data['approved']=false;
    $data['contactPublicationConsent']=false;
    $data['nationalVisibility']=($input['nationalVisibility']??false)===true;
    require_once __DIR__.'/hu-job-board-core.php';
    return huJobExtendedInput($input,$data,$account);
}
