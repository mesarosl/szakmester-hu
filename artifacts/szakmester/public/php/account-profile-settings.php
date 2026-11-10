<?php
declare(strict_types=1);

/** HU-only private account settings. IDs, adverts, approvals and legal company records are untouched. */
function huAccountPhoneKey(mixed $value): string {
    $phone=workerAccountNormalizePhone($value);
    if($phone===null)return '';
    $digits=(string)preg_replace('/\D/','',$phone);
    if(str_starts_with($digits,'00'))$digits=substr($digits,2);
    if(strlen($digits)===11&&str_starts_with($digits,'06'))$digits='36'.substr($digits,2);
    return $digits;
}

function huAccountPhoneAvailable(array $state,array $context,string $role,string $owner,string $phone): bool {
    $key=huAccountPhoneKey($phone);
    if($key==='')return false;
    foreach($state['accounts']??[] as $row) {
        if(!is_array($row)||($row['id']??'')===$owner||($row['verified']??false)!==true
            ||!emailRegistrationMatches($row,$context,$role))continue;
        if(huAccountPhoneKey($row['phone']??$row['registrationProfile']['phone']??'')===$key)return false;
    }
    return true;
}

function huAccountSavePhoto(string $bytes): ?string {
    $dir=huBasicPhotoDirectory();
    if($dir===null)return null;
    $name='szakmester-profil-'.bin2hex(random_bytes(24)).'.webp';
    if(file_put_contents($dir.'/'.$name,$bytes,LOCK_EX)!==strlen($bytes))return null;
    chmod($dir.'/'.$name,0600);
    return $name;
}

function huAccountRemovePhoto(mixed $name): void {
    if(!is_string($name)||!preg_match('/^szakmester-profil-[a-f0-9]{48}\.webp$/D',$name))return;
    $dir=huBasicPhotoDirectory();
    if($dir!==null&&!is_link($dir.'/'.$name)&&is_file($dir.'/'.$name))unlink($dir.'/'.$name);
}

function huAccountSettingsDispatch(array $context,string $role,string $action): void {
    if(!in_array($action,['profile-save','password-change','login'],true))return;
    if($_SERVER['REQUEST_METHOD']!=='POST')emailRegistrationReply(405,['ok'=>false,'code'=>'METHOD']);
    if(!emailRegistrationSameOrigin($context)||!workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN']??'')))
        emailRegistrationReply(403,['ok'=>false,'code'=>'CSRF']);
    if(!str_starts_with(strtolower($_SERVER['CONTENT_TYPE']??''),'application/json'))
        emailRegistrationReply(415,['ok'=>false,'code'=>'CONTENT']);
    $raw=file_get_contents('php://input',false,null,0,3_000_001);
    $input=is_string($raw)&&strlen($raw)<=3_000_000?json_decode($raw,true):null;
    if(!is_array($input))emailRegistrationReply(422,['ok'=>false,'code'=>'INPUT']);
    $ip=workerAccountRequestIp();
    if(!$ip)emailRegistrationReply(422,['ok'=>false,'code'=>'INPUT']);
    $current=$action==='login'?null:huBasicCurrentRow($context,$role);
    if($action!=='login'&&!$current)emailRegistrationReply(401,['ok'=>false,'code'=>'LOGIN']);
    $profile=null;$photoBytes=null;$newHash=null;$identifier='';$email=null;$phoneKey='';
    if($action==='profile-save') {
        $profile=huBasicValidate($input);
        if(!$profile)emailRegistrationReply(422,['ok'=>false,'code'=>'INPUT']);
        if($profile['avatarId']==='photo') {
            if(isset($input['photoData'])&&$input['photoData']!=='') {
                $photoBytes=huBasicEncodePhoto($input['photoData']);
                if($photoBytes===null)emailRegistrationReply(422,['ok'=>false,'code'=>'PHOTO']);
            } elseif(empty($current['registrationPhoto']))emailRegistrationReply(422,['ok'=>false,'code'=>'PHOTO']);
        }
    } elseif($action==='password-change') {
        $password=workerAccountValidatePassword($input['password']??null);
        if(!$password||!is_string($input['currentPassword']??null)||strlen($input['currentPassword'])>1024)
            emailRegistrationReply(422,['ok'=>false,'code'=>'INPUT']);
        $newHash=password_hash($password,PASSWORD_DEFAULT);
        if(!is_string($newHash))emailRegistrationReply(503,['ok'=>false,'code'=>'STORAGE']);
    } else {
        $identifier=$input['identifier']??$input['email']??'';
        if(!is_string($identifier)||strlen($identifier)>254||!is_string($input['password']??null)||strlen($input['password'])>1024)
            emailRegistrationReply(422,['ok'=>false,'code'=>'INPUT']);
        $identifier=trim($identifier);
        $email=workerAccountNormalizeEmail($identifier);
        $phoneKey=$email===null?huAccountPhoneKey($identifier):'';
        if($email===null&&$phoneKey==='')emailRegistrationReply(422,['ok'=>false,'code'=>'INPUT']);
    }
    $newPhoto=null;
    $out=workerAccountWithStore(static function(array &$state)use($context,$role,$action,$input,$ip,$current,$profile,$photoBytes,$newHash,$identifier,$email,$phoneKey,&$newPhoto):array {
        if(!workerAccountConsumeLimit($state,'hu-account-'.$action.'-ip',$ip,$action==='login'?30:20,900))
            return [['code'=>'LIMIT'],true];
        if($action==='login') {
            $limitKey=$email??$phoneKey;
            if(!workerAccountConsumeLimit($state,'hu-account-login-identifier',$limitKey,15,900))return [['code'=>'LIMIT'],true];
            $matches=[];
            foreach($state['accounts']??[] as $row) {
                if(!is_array($row)||($row['verified']??false)!==true||!emailRegistrationMatches($row,$context,$role))continue;
                if($email!==null?($row['email']??'')===$email:huAccountPhoneKey($row['phone']??$row['registrationProfile']['phone']??'')===$phoneKey)$matches[]=$row;
            }
            // Existing shared phone numbers never select or merge accounts by guessing.
            if(count($matches)!==1)return [['code'=>'LOGIN'],true];
            $row=$matches[0];
            if(!is_string($row['passwordHash']??null)||!password_verify($input['password'],$row['passwordHash']))
                return [['code'=>'LOGIN'],true];
            return [['id'=>$row['id'],'version'=>(int)($row['sessionVersion']??1)],true];
        }
        $key=null;
        foreach($state['accounts']??[] as $k=>$row)if(is_array($row)&&($row['id']??null)===$current['id']
            &&($row['sessionVersion']??null)===$current['sessionVersion']&&emailRegistrationMatches($row,$context,$role)){$key=$k;break;}
        if($key===null)return [['code'=>'LOGIN'],false];
        $row=&$state['accounts'][$key];
        if($action==='profile-save') {
            if(!huAccountPhoneAvailable($state,$context,$role,$row['id'],$profile['phone']))return [['code'=>'PHONE_IN_USE'],true];
            if($photoBytes!==null) {
                $newPhoto=huAccountSavePhoto($photoBytes);
                if($newPhoto===null)return [['code'=>'STORAGE'],false];
            }
            $retired=$row['registrationPhoto']??null;
            $row['registrationProfile']=$profile;
            foreach(['firstName','lastName','birthDate','phone','county','city'] as $field)$row[$field]=$profile[$field];
            if($profile['avatarId']==='photo') {
                if($newPhoto!==null)$row['registrationPhoto']=$newPhoto;
                else $retired=null;
            } else unset($row['registrationPhoto']);
            $row['updatedAt']=gmdate('c');
            return [['ok'=>true,'retiredPhoto'=>$retired],true];
        }
        if(!is_string($row['passwordHash']??null)||!password_verify($input['currentPassword'],$row['passwordHash']))
            return [['code'=>'PASSWORD'],true];
        $row['passwordHash']=$newHash;
        $row['sessionVersion']=(int)($row['sessionVersion']??1)+1;
        foreach(['basicResetHash','basicResetConfirmHash','resetTokenHash','resetConfirmTokenHash','resetConfirmHash'] as $field)$row[$field]=null;
        $row['updatedAt']=gmdate('c');
        return [['id'=>$row['id'],'version'=>$row['sessionVersion']],true];
    });
    if(!$out) {
        if($newPhoto!==null)huAccountRemovePhoto($newPhoto);
        emailRegistrationReply(503,['ok'=>false,'code'=>'STORAGE']);
    }
    $result=$out[0];
    if(isset($result['code']))emailRegistrationReply($result['code']==='LIMIT'?429:422,['ok'=>false,'code'=>$result['code']]);
    if(isset($result['id'])&&!workerAccountRotateSession($result['id'],$result['version']))
        emailRegistrationReply(503,['ok'=>false,'code'=>'SESSION']);
    if(isset($result['retiredPhoto'])&&$result['retiredPhoto']!==$newPhoto)huAccountRemovePhoto($result['retiredPhoto']);
    emailRegistrationReply(200,['ok'=>true]);
}
