<?php
declare(strict_types=1);

// HU private basic registration. Existing account IDs, roles and public approvals
// are intentionally retained; no identity is inferred from a name or phone.
function huBasicProfile(array $row): array {
    $profile=is_array($row['registrationProfile']??null)?$row['registrationProfile']:[];
    foreach(['firstName','lastName','birthDate','phone','county','city'] as $key) {
        $profile[$key]=(string)($row[$key]??$profile[$key]??'');
    }
    foreach(['residenceCountry','street','houseNumber','avatarId'] as $key) {
        $profile[$key]=(string)($profile[$key]??'');
    }
    $profile['hasPhoto']=is_string($row['registrationPhoto']??null)&&$row['registrationPhoto']!=='';
    return $profile;
}

function huBasicValidate(array $input): ?array {
    $profile=[];
    foreach(['firstName','lastName'] as $key) {
        $value=workerAccountNormalizeName($input[$key]??null);
        if($value===null)return null;
        $profile[$key]=$value;
    }
    foreach(['county'=>100,'city'=>100,'street'=>120,'houseNumber'=>30] as $key=>$max) {
        $value=workerAccountNormalizeLocation($input[$key]??null,$max);
        if($value===null)return null;
        $profile[$key]=$value;
    }
    $profile['phone']=workerAccountNormalizePhone($input['phone']??null);
    if($profile['phone']===null)return null;
    $country=$input['residenceCountry']??null;
    // ISO 3166-1 countries, independent of the site's publication countries.
    $countries=explode(' ','AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW');
    if(!is_string($country)||(!in_array($country,$countries,true)&&$country!=='XK'))return null;
    $profile['residenceCountry']=$country;
    $date=$input['birthDate']??null;
    if(!is_string($date)||advertiserDetailsAge($date)===null)return null;
    $profile['birthDate']=$date;
    $avatar=$input['avatarId']??null;
    if(!is_string($avatar)||($avatar!=='photo'&&!preg_match('/^(?:icon|face)-(?:[1-9]|1[0-9]|20)$/D',$avatar)))return null;
    $profile['avatarId']=$avatar;
    return $profile;
}

function huBasicPhotoDirectory(): ?string {
    $root=workerAccountStorageDirectory();
    if($root===null)return null;
    return workerAccountResolvePrivateDirectory($root.'/registration-photos',
        (string)realpath(dirname(__DIR__)),(string)realpath(dirname(__DIR__,2)));
}

function huBasicEncodePhoto(mixed $data): ?string {
    if(!is_string($data)||strlen($data)>2_800_000
        ||!preg_match('~^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$~D',$data,$match))return null;
    $bytes=base64_decode($match[2],true);
    if(!is_string($bytes)||strlen($bytes)>2097152||strlen($bytes)<12)return null;
    $size=@getimagesizefromstring($bytes);
    if(!is_array($size)||!in_array($size[2],[IMAGETYPE_JPEG,IMAGETYPE_PNG,IMAGETYPE_WEBP],true)
        ||$size[0]<1||$size[1]<1||$size[0]*$size[1]>6000000
        ||!function_exists('imagecreatefromstring')||!function_exists('imagewebp'))return null;
    $image=@imagecreatefromstring($bytes);
    if($image===false)return null;
    $scale=min(1,512/max($size[0],$size[1]));
    $target=imagecreatetruecolor(max(1,(int)round($size[0]*$scale)),max(1,(int)round($size[1]*$scale)));
    imagealphablending($target,false);imagesavealpha($target,true);
    imagecopyresampled($target,$image,0,0,0,0,imagesx($target),imagesy($target),$size[0],$size[1]);
    ob_start();$ok=imagewebp($target,null,84);$webp=ob_get_clean();
    imagedestroy($image);imagedestroy($target);
    return $ok&&is_string($webp)&&$webp!==''?$webp:null;
}

function huBasicCurrentRow(array $context,string $role): ?array {
    $id=$_SESSION['worker_account_id']??null;
    $version=$_SESSION['worker_session_version']??null;
    if(!is_string($id)||!is_int($version))return null;
    $out=workerAccountWithStore(static function(array &$state)use($id,$version,$context,$role):array {
        foreach($state['accounts'] as $row) {
            if(is_array($row)&&($row['id']??null)===$id&&($row['sessionVersion']??null)===$version
                &&($row['verified']??false)===true&&emailRegistrationMatches($row,$context,$role))return [$row,false];
        }
        return [null,false];
    });
    return is_array($out[0]??null)?$out[0]:null;
}

function huBasicToken(mixed $value): ?string {
    return is_string($value)&&preg_match('/^[a-f0-9]{64}$/D',$value)?$value:null;
}

function huBasicDispatch(array $context,string $role,string $action): void {
    if($context['country']!=='hu'||!in_array($role,['master','worker','megrendelo'],true))return;
    require_once __DIR__.'/account-profile-settings.php';
    huAccountSettingsDispatch($context,$role,$action);
    if(($_SERVER['REQUEST_METHOD']??'')==='GET') {
        if($action==='status') {
            $row=huBasicCurrentRow($context,$role);
            registrationOwnerNoticeDeliver();
            emailRegistrationReply(200,['ok'=>true,'csrfToken'=>$_SESSION['worker_csrf'],
                'registrationEnabled'=>emailRegistrationEnabled(),'country'=>'hu',
                'account'=>$row?workerAccountPublicIdentity($row):null,
                'profile'=>$row?huBasicProfile($row):null]);
        }
        if(in_array($action,['photo','results'],true)) {
            $row=huBasicCurrentRow($context,$role);
            if(!$row)emailRegistrationReply(401,['ok'=>false,'code'=>'LOGIN']);
            if($action==='photo') {
                $name=$row['registrationPhoto']??'';
                $dir=huBasicPhotoDirectory();
                if(!$dir||!is_string($name)||!preg_match('/^szakmester-profil-[a-f0-9]{48}\.webp$/D',$name)
                    ||is_link($dir.'/'.$name)||!is_file($dir.'/'.$name))emailRegistrationReply(404,['ok'=>false,'code'=>'PHOTO']);
                header('Content-Type: image/webp');header('X-Robots-Tag: noindex, nofollow');
                readfile($dir.'/'.$name);exit;
            }
            // Only the authenticated ID's own locked result store is read.
            require_once __DIR__.'/worker-quiz-core.php';
            $out=workerQuizStore($row['id'],static function(array &$state):array {
                $results=[];
                foreach($state['attempts'] as $attempt) {
                    $r=workerQuizResult($attempt);
                    if($r)$results[]=array_merge($r,['attemptId'=>$r['id'],'score'=>$r['correct'],'total'=>$r['count'],'percentage'=>$r['percent']]);
                }
                usort($results,static fn($a,$b)=>strcmp($b['completedAt'],$a['completedAt']));
                return [$results,false];
            });
            if($out===null)emailRegistrationReply(503,['ok'=>false,'code'=>'STORAGE']);
            emailRegistrationReply(200,['ok'=>true,'results'=>$out[0]]);
        }
        return;
    }
    $handled=['complete','profile','reset-request','reset-confirm','reset','email-change','email-confirm'];
    if(!in_array($action,$handled,true))return;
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
    $current=huBasicCurrentRow($context,$role);
    $token=huBasicToken($input['token']??null);
    $profile=null;$photo=null;$hash=null;
    if($action==='complete') {
        $profile=huBasicValidate($input);
        if(!$profile)emailRegistrationReply(422,['ok'=>false,'code'=>'INPUT']);
        if($profile['avatarId']==='photo') {
            $photo=huBasicEncodePhoto($input['photoData']??null);
            if($photo===null)emailRegistrationReply(422,['ok'=>false,'code'=>'PHOTO']);
        }
    }
    if(in_array($action,['complete','reset'],true)) {
        $password=workerAccountValidatePassword($input['password']??null);
        if(!$password||!$token)emailRegistrationReply(422,['ok'=>false,'code'=>'INPUT']);
        $hash=password_hash($password,PASSWORD_DEFAULT);
        if(!is_string($hash))emailRegistrationReply(503,['ok'=>false,'code'=>'STORAGE']);
    }
    if(in_array($action,['profile','email-change'],true)&&!$current)
        emailRegistrationReply(401,['ok'=>false,'code'=>'LOGIN']);
    $next=workerAccountNewOpaqueToken();
    $out=workerAccountWithStore(static function(array &$state)use($context,$role,$action,$input,$ip,$current,$token,$profile,$photo,$hash,$next):array {
        if(!workerAccountConsumeLimit($state,'hu-basic-'.$action.'-ip',$ip,20,900))return [['code'=>'LIMIT'],true];
        $key=null;
        foreach($state['accounts'] as $k=>$row) {
            if(!is_array($row)||!emailRegistrationMatches($row,$context,$role))continue;
            if($action==='complete') {
                if(empty($row['verified'])&&(int)($row['emailRegistrationExpiresAt']??0)>=time()
                    &&is_string($row['emailRegistrationTokenHash']??null)&&$token
                    &&hash_equals($row['emailRegistrationTokenHash'],workerAccountTokenHash($token))) {$key=$k;break;}
            } elseif(in_array($action,['profile','email-change'],true)) {
                if($current&&($row['id']??null)===$current['id']&&($row['sessionVersion']??null)===$current['sessionVersion']) {$key=$k;break;}
            } elseif($action==='reset-request') {
                if(($row['email']??null)===workerAccountNormalizeEmail($input['email']??null)&&($row['verified']??false)===true) {$key=$k;break;}
            } else {
                $kind=$action==='email-confirm'?'emailChange':($action==='reset-confirm'?'basicResetConfirm':'basicReset');
                if(($row['verified']??false)===true&&$token&&(int)($row[$kind.'Expires']??0)>=time()
                    &&is_string($row[$kind.'Hash']??null)&&hash_equals($row[$kind.'Hash'],workerAccountTokenHash($token))) {$key=$k;break;}
            }
        }
        if($key===null)return [$action==='reset-request'?['ok'=>true]:['code'=>'TOKEN'],true];
        $row=&$state['accounts'][$key];
        if($action==='complete') {
            if($photo!==null) {
                $dir=huBasicPhotoDirectory();
                if($dir===null)return [['code'=>'STORAGE'],true];
                $name='szakmester-profil-'.bin2hex(random_bytes(24)).'.webp';
                if(file_put_contents($dir.'/'.$name,$photo,LOCK_EX)!==strlen($photo))return [['code'=>'STORAGE'],true];
                chmod($dir.'/'.$name,0600);$row['registrationPhoto']=$name;
            }
            $row['registrationProfile']=$profile;
            foreach(['firstName','lastName','birthDate','phone','county','city'] as $f)$row[$f]=$profile[$f];
            $row['passwordHash']=$hash;$row['verified']=true;$row['onboardingPending']=false;
            $row['emailRegistrationTokenHash']=null;$row['emailRegistrationExpiresAt']=null;
            registrationOwnerNoticeQueue($row);
        } elseif($action==='profile') {
            $phone=workerAccountNormalizePhone($input['phone']??null);
            if($phone===null)return [['code'=>'INPUT'],true];
            if(!huAccountPhoneAvailable($state,$context,$role,$row['id'],$phone))return [['code'=>'PHONE_IN_USE'],true];
            $row['phone']=$phone;
            if(is_array($row['registrationProfile']??null))$row['registrationProfile']['phone']=$phone;
        } elseif($action==='reset-request') {
            if(!workerAccountConsumeLimit($state,'hu-basic-reset-address',$row['email'],4,3600))return [['ok'=>true],true];
            $confirm=$role==='master';
            $kind=$confirm?'basicResetConfirm':'basicReset';
            $row[$kind.'Hash']=workerAccountTokenHash($next);$row[$kind.'Expires']=time()+3600;
            $row['basicResetNotBefore']=0;
            $row['updatedAt']=gmdate('c');
            return [['recipient'=>$row['email'],'mailKind'=>$confirm?'password_confirm':'password_reset','token'=>$next],true];
        } elseif($action==='reset-confirm') {
            $row['basicResetConfirmHash']=null;$row['basicResetConfirmExpires']=null;
            $row['basicResetHash']=workerAccountTokenHash($next);
            $row['basicResetNotBefore']=time()+35*60;$row['basicResetExpires']=$row['basicResetNotBefore']+3600;
            return [['recipient'=>$row['email'],'mailKind'=>'password_reset','token'=>$next,'notBefore'=>gmdate('c',$row['basicResetNotBefore'])],true];
        } elseif($action==='reset') {
            if(($row['basicResetNotBefore']??0)>time())return [['code'=>'TOO_EARLY','notBefore'=>gmdate('c',$row['basicResetNotBefore'])],false];
            $row['passwordHash']=$hash;
            $row['basicResetHash']=null;$row['basicResetExpires']=null;
            $row['resetTokenHash']=null;$row['resetConfirmTokenHash']=null;$row['resetConfirmHash']=null;
            $row['basicResetConfirmHash']=null;
            $row['sessionVersion']=(int)$row['sessionVersion']+1;
        } elseif($action==='email-change') {
            $email=workerAccountNormalizeEmail($input['email']??null);
            if(!$email||!is_string($input['password']??null)||strlen($input['password'])>128
                ||!password_verify($input['password'],$row['passwordHash']))return [['code'=>'LOGIN'],true];
            // Never merge or reassign another existing account, even across roles.
            foreach($state['accounts'] as $other)if(($other['email']??null)===$email&&($other['id']??null)!==$row['id'])
                return [['code'=>'INPUT'],true];
            if(!workerAccountConsumeLimit($state,'hu-basic-email-change-id',$row['id'],4,3600))return [['code'=>'LIMIT'],true];
            $row['emailChangeHash']=workerAccountTokenHash($next);$row['emailChangeExpires']=time()+3600;
            $row['emailChangePending']=$email;
            return [['recipient'=>$email,'mailKind'=>'email_change','token'=>$next],true];
        } elseif($action==='email-confirm') {
            $email=workerAccountNormalizeEmail($row['emailChangePending']??null);
            if(!$email)return [['code'=>'TOKEN'],true];
            foreach($state['accounts'] as $other)if(($other['email']??null)===$email&&($other['id']??null)!==$row['id'])
                return [['code'=>'INPUT'],true];
            $old=$row['email'];$row['email']=$email;
            $row['emailChangeHash']=null;$row['emailChangePending']=null;$row['emailChangeExpires']=null;
            // Revoke all outstanding password/signup links sent to the former address.
            foreach(['basicResetHash','basicResetConfirmHash','resetTokenHash','resetConfirmTokenHash','resetConfirmHash','emailRegistrationTokenHash'] as $field)$row[$field]=null;
            $row['sessionVersion']=(int)$row['sessionVersion']+1;
            $row['updatedAt']=gmdate('c');
            return [['id'=>$row['id'],'version'=>$row['sessionVersion'],'oldEmail'=>$old],true];
        }
        $row['updatedAt']=gmdate('c');
        return [['id'=>$row['id'],'version'=>(int)$row['sessionVersion']],true];
    });
    if(!$out)emailRegistrationReply(503,['ok'=>false,'code'=>'STORAGE']);
    $result=$out[0];
    if(isset($result['code']))emailRegistrationReply($result['code']==='LIMIT'?429:422,['ok'=>false]+$result);
    if(isset($result['recipient'])) {
        $url='https://'.$context['host'].'/registration.php?'.http_build_query(['role'=>$role,$result['mailKind']=>$result['token']]);
        $body="Szakmester.hu – privát fiókművelet\n\n".$url."\n\nA hivatkozás egyszer használható. Ha nem Ön kérte, hagyja figyelmen kívül.";
        if(isset($result['notBefore']))$body.="\nA jelszó a megerősítéstől számított 35 perc után változtatható: ".$result['notBefore'];
        if(!emailRegistrationSend($context,$result['recipient'],'Szakmester.hu – fiókművelet megerősítése',$body))
            emailRegistrationReply(503,['ok'=>false,'code'=>'MAIL']);
        emailRegistrationReply(200,['ok'=>true]+(isset($result['notBefore'])?['notBefore'=>$result['notBefore']]:[]));
    }
    if(in_array($action,['complete','reset','email-confirm'],true)&&isset($result['id'])) {
        if(!workerAccountRotateSession($result['id'],$result['version']))emailRegistrationReply(503,['ok'=>false,'code'=>'SESSION']);
    }
    if(isset($result['oldEmail']))emailRegistrationSend($context,$result['oldEmail'],'Szakmester.hu – e-mail-cím megváltozott',
        "A Szakmester.hu fiókjának e-mail-címét megerősített új címre változtatták. Ha nem Ön kezdeményezte, vegye fel velünk a kapcsolatot.");
    if($action==='complete')registrationOwnerNoticeDeliver();
    emailRegistrationReply(200,['ok'=>true]);
}
