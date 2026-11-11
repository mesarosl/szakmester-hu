<?php
declare(strict_types=1);
// Temporary operator-only maintenance entry. The unrendered source always denies access.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
function trialReply(int $status,array $body): never {
    http_response_code($status);echo json_encode($body);exit;
}
$key=$_SERVER['HTTP_X_OWNER_PROVISION']??'';
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'
    ||strtolower($_SERVER['HTTP_HOST']??'')!=='www.szakmester.hu'
    ||empty($_SERVER['HTTPS'])||strtolower((string)$_SERVER['HTTPS'])==='off'
    ||time()>(int)'__CAP_EXPIRY__'
    ||!is_string($key)||!preg_match('/^[a-f0-9]{64}$/D',$key)
    ||!hash_equals('__CAP_HASH__',hash('sha256',$key)))trialReply(404,['ok'=>false]);
require_once __DIR__.'/worker-account-core.php';
$raw=file_get_contents('php://input',false,null,0,4097);
$input=is_string($raw)&&strlen($raw)<=4096?json_decode($raw,true):null;
if(!is_array($input))trialReply(422,['ok'=>false,'code'=>'INPUT']);
$owner=workerAccountNormalizeEmail($input['ownerEmail']??null);
$email=workerAccountNormalizeEmail($input['testEmail']??null);
$hash=$input['passwordHash']??null;
if(!$owner||!$email||$email!==str_replace('@','+regisztracioteszt@',$owner)
    ||!is_string($hash)||(password_get_info($hash)['algoName']??'')!=='bcrypt')
    trialReply(422,['ok'=>false,'code'=>'INPUT']);
$out=workerAccountWithStore(static function(array &$state)use($owner,$email,$hash,$key):array {
    $owners=[];
    foreach($state['accounts'] as $row) {
        if(!is_array($row))continue;
        if(($row['email']??'')===$email)return [['code'=>'EXISTS'],false];
        if(($row['email']??'')===$owner&&workerAccountRole($row)==='master'
            &&($row['verified']??false)===true
            &&($row['country']??'hu')==='hu'
            &&($row['originDomain']??'szakmester.hu')==='szakmester.hu'
            &&empty($row['disabled']))$owners[]=$row;
    }
    if(count($owners)!==1)return [['code'=>'OWNER'],false];
    $dir=workerAccountStorageDirectory();
    if(!$dir)return [['code'=>'STORAGE'],false];
    $backups=$dir.'/owner-trial-backups';
    if(is_link($backups)||(!is_dir($backups)&&!mkdir($backups,0700)))
        return [['code'=>'BACKUP'],false];
    $run=hash('sha256',$key);
    $backup=$backups.'/'.$run.'.json';
    $handle=@fopen($backup,'x+b');
    if(!$handle)return [['code'=>'REPLAY'],false];
    chmod($backup,0600);
    $bytes=json_encode($state,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
    $written=fwrite($handle,$bytes);fflush($handle);fclose($handle);
    if($written!==strlen($bytes)||!hash_equals(hash('sha256',$bytes),hash_file('sha256',$backup)))
        return [['code'=>'BACKUP'],false];
    foreach(['master','megrendelo','worker'] as $role) {
        do{$id=bin2hex(random_bytes(16));}while(isset($state['accounts'][$id]));
        $state['accounts'][$id]=[
            'id'=>$id,'role'=>$role,'email'=>$email,
            'passwordHash'=>$hash,'verified'=>true,'sessionVersion'=>1,
            'country'=>'hu','originDomain'=>'szakmester.hu',
            // No invented identity, date of birth, address, phone or public profile.
            'firstName'=>'','lastName'=>'','phone'=>'','birthDate'=>'',
            'county'=>'','city'=>'','registrationProfile'=>[],
            'onboardingPending'=>false,'createdAt'=>gmdate('c'),
            'ownerTrial'=>true,'ownerTrialFor'=>$owners[0]['id'],
            'verificationMethod'=>'owner-authorized-trial',
        ];
    }
    return [['ok'=>true,'createdRoles'=>['master','megrendelo','worker']],true];
});
if($out===null)trialReply(503,['ok'=>false,'code'=>'STORAGE']);
$result=$out[0];
if(($result['ok']??false)!==true)trialReply(409,['ok'=>false,'code'=>$result['code']??'STORE']);
trialReply(201,$result);
