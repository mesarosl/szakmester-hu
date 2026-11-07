<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
function huInquiryReply(int $status,array $body): never {http_response_code($status);echo json_encode($body,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);exit;}
try {
    $host=strtolower(explode(':',$_SERVER['HTTP_HOST']??'')[0]);
    if(!in_array($host,['szakmester.hu','www.szakmester.hu'],true))huInquiryReply(404,['ok'=>false,'error'=>'Az üzenetküldés ezen az oldalon nem érhető el.']);
    $method=$_SERVER['REQUEST_METHOD']??'GET';
    if(!in_array($method,['GET','POST'],true))huInquiryReply(405,['ok'=>false,'error'=>'Nem támogatott kérés.']);
    if($method==='POST'){
        $origin=$_SERVER['HTTP_ORIGIN']??'';
        if($origin!=='' && !in_array($origin,['https://szakmester.hu','https://www.szakmester.hu'],true))huInquiryReply(403,['ok'=>false,'error'=>'Másik oldalról nem küldhető üzenet.']);
        if(($_SERVER['CONTENT_LENGTH']??0)>12000)huInquiryReply(413,['ok'=>false,'error'=>'Az üzenet túl hosszú.']);
        $input=json_decode((string)file_get_contents('php://input'),true,16,JSON_THROW_ON_ERROR);
    } else $input=$_GET;
    if(!is_array($input))huInquiryReply(422,['ok'=>false,'error'=>'Hibás űrlap.']);
    $adId=$input['adId']??'';
    if(!is_string($adId)||strlen($adId)>120||!preg_match('/^(?:master|platform):[a-zA-Z0-9_-]+$/D',$adId))huInquiryReply(422,['ok'=>false,'error'=>'Hibás hirdetésazonosító.']);
    define('HU_PUBLIC_MASTERS_LIBRARY_ONLY',true);
    require_once __DIR__.'/hu-public-masters.php';
    $record=null;
    foreach(huPublicPublishedRecords() as $row)if($row['id']===$adId){$record=$row;break;}
    header_remove('Access-Control-Allow-Origin');
    if(!$record)huInquiryReply(404,['ok'=>false,'error'=>'Ez a hirdetés már nem nyilvános.']);
    $recipient=$record['email']??'';
    if(str_starts_with($adId,'master:')&&preg_match('/^master:([a-f0-9]{32})$/D',$adId,$match)){
        $isSos=($input['sos']??false)===true;
        $privateRecipient=registrationWithStore(static function(array &$state)use($match,$isSos):array{
            $row=registrationFindPublic($state['applications'],$match[1]);
            if(is_array($row)&&($row['status']??'')==='approved')foreach($row['draft']['listings']??[]as$listing)
                if(($listing['country']??'')==='HU'){
                    if($isSos)return [($listing['sos']['enabled']??false)===true?($listing['sos']['email']??''):'',false];
                    if(filter_var($listing['messageEmail']??'',FILTER_VALIDATE_EMAIL))return [$listing['messageEmail'],false];
                    if(($listing['sos']['enabled']??false)===true&&filter_var($listing['sos']['email']??'',FILTER_VALIDATE_EMAIL))return [$listing['sos']['email'],false];
                }
            return ['',false];
        });
        if($privateRecipient!==''||$isSos)$recipient=$privateRecipient;
    }
    if(!filter_var($recipient,FILTER_VALIDATE_EMAIL))huInquiryReply(409,['ok'=>false,'error'=>'A hirdető nem adott meg üzenetfogadó e-mail-címet. Kérjük, keresse telefonon.']);
    require_once __DIR__.'/worker-account-core.php';
    $directory=workerAccountStorageDirectory();
    if(!$directory)throw new RuntimeException('PRIVATE_STORAGE');
    $directory.='/master-inquiries';
    if(is_link($directory)||(!is_dir($directory)&&!mkdir($directory,0700,true)))throw new RuntimeException('PRIVATE_STORAGE');
    $ip=hash('sha256',(string)($_SERVER['REMOTE_ADDR']??''));
    $rateFile=$directory.'/rate-'.$ip.'.json';
    $rate=fopen($rateFile,'c+');
    if(!$rate||!flock($rate,LOCK_EX))throw new RuntimeException('RATE_STORAGE');
    chmod($rateFile,0600);
    $rates=json_decode(stream_get_contents($rate),true)??[];
    $rates=array_filter($rates,static fn($time)=>is_int($time)&&$time>time()-3600);
    $limit=$method==='GET'?30:6;
    $scope=$method==='GET'?'get':'post';
    $count=count(array_filter($rates,static fn($time,$key)=>str_starts_with((string)$key,$scope.':'),ARRAY_FILTER_USE_BOTH));
    if($count>=$limit){flock($rate,LOCK_UN);fclose($rate);huInquiryReply(429,['ok'=>false,'error'=>'Túl sok kérés. Kérjük, próbálja később.']);}
    if($method==='GET'){
        $token=bin2hex(random_bytes(24));
        $path=$directory.'/token-'.hash('sha256',$token).'.json';
        if(file_put_contents($path,json_encode(['created'=>time(),'expires'=>time()+600,'adId'=>$adId,'ip'=>$ip,'status'=>'unused']),LOCK_EX)===false)throw new RuntimeException('TOKEN_STORAGE');
        chmod($path,0600);
        $rates[$scope.':'.bin2hex(random_bytes(8))]=time();
        rewind($rate);ftruncate($rate,0);fwrite($rate,json_encode($rates));fflush($rate);flock($rate,LOCK_UN);fclose($rate);
        // Bounded cleanup; no message bodies, visitor names or phone numbers are stored.
        $files=array_slice(glob($directory.'/*.json')?:[],0,300);
        foreach($files as $file)if(!is_link($file)&&filemtime($file)<time()-86400)@unlink($file);
        huInquiryReply(200,['ok'=>true,'token'=>$token,'expiresIn'=>600]);
    }
    $name=huAdText($input['name']??'',100);$phone=huAdText($input['phone']??'',60);$message=huAdText($input['message']??'',3001);
    if($name===''||mb_strlen($name)<2||preg_match('/[\r\n\x00-\x1f]/',$name)||!preg_match('/^\+?[0-9 ()\/.-]{7,60}$/D',$phone)||strlen(preg_replace('/\D/','',$phone))<7||mb_strlen($message)<10||mb_strlen($message)>3000||($input['consent']??false)!==true||!empty($input['website'])){
        flock($rate,LOCK_UN);fclose($rate);huInquiryReply(422,['ok'=>false,'error'=>'Adja meg a nevét, érvényes telefonszámát, legalább 10 karakteres üzenetét és az adatküldési hozzájárulást.']);
    }
    $token=$input['token']??'';
    if(!is_string($token)||!preg_match('/^[a-f0-9]{48}$/D',$token)){flock($rate,LOCK_UN);fclose($rate);huInquiryReply(403,['ok'=>false,'error'=>'Az űrlap lejárt. Kérjük, próbálja újra.']);}
    $path=$directory.'/token-'.hash('sha256',$token).'.json';
    if(!is_file($path)||is_link($path)){flock($rate,LOCK_UN);fclose($rate);huInquiryReply(403,['ok'=>false,'error'=>'Az űrlap lejárt. Kérjük, próbálja újra.']);}
    $handle=fopen($path,'r+');
    if(!$handle||!flock($handle,LOCK_EX))throw new RuntimeException('TOKEN_LOCK');
    $challenge=json_decode(stream_get_contents($handle),true);
    if(!is_array($challenge)||($challenge['adId']??'')!==$adId||($challenge['ip']??'')!==$ip||($challenge['expires']??0)<time()){flock($handle,LOCK_UN);fclose($handle);flock($rate,LOCK_UN);fclose($rate);huInquiryReply(403,['ok'=>false,'error'=>'Az űrlap lejárt. Kérjük, próbálja újra.']);}
    if(($challenge['status']??'')==='sent'){
        flock($handle,LOCK_UN);fclose($handle);flock($rate,LOCK_UN);fclose($rate);
        huInquiryReply(200,['ok'=>true,'message'=>'Ezt az üzenetet már átadtuk a levelezőszervernek.','receipt'=>$challenge['receipt']]);
    }
    if(($challenge['status']??'')!=='unused'){flock($handle,LOCK_UN);fclose($handle);flock($rate,LOCK_UN);fclose($rate);huInquiryReply(409,['ok'=>false,'error'=>'Az előző küldés eredménye még nem biztos. Kérjük, ne küldje el ismét ugyanazt az üzenetet.']);}
    $rates[$scope.':'.bin2hex(random_bytes(8))]=time();
    rewind($rate);ftruncate($rate,0);fwrite($rate,json_encode($rates));fflush($rate);flock($rate,LOCK_UN);fclose($rate);
    $challenge['status']='sending';
    rewind($handle);ftruncate($handle,0);fwrite($handle,json_encode($challenge));fflush($handle);
    require_once __DIR__.'/email-registration-mailer.php';
    $body="Érdeklődés a Szakmester.hu nyilvános hirdetésére\n\nHirdető: ".$record['name']."\nHirdetés: ".$record['publicUrl']."\n\nÉrdeklődő neve: ".$name."\nTelefonszáma: ".$phone."\n\nMiért keresi a mestert:\n".$message."\n\nAz érdeklődő hozzájárult adatainak továbbításához. A válaszhoz hívja a fenti telefonszámot.";
    $sent=emailRegistrationSend(['brand'=>'Szakmester.hu'],$recipient,'Szakmester.hu – érdeklődés a hirdetésére',$body);
    $challenge['status']=$sent?'sent':'failed';$challenge['receipt']=bin2hex(random_bytes(8));
    rewind($handle);ftruncate($handle,0);fwrite($handle,json_encode($challenge));fflush($handle);flock($handle,LOCK_UN);fclose($handle);
    if(!$sent)huInquiryReply(503,['ok'=>false,'error'=>'A levelezőszerver nem igazolta vissza a küldést. Az üzenetet nem jelöltük elküldöttnek; kérjük, keresse a hirdetőt telefonon.']);
    huInquiryReply(200,['ok'=>true,'message'=>'Az üzenetét átadtuk a hirdetőnek címzett levelezőszervernek. A válasz a megadott telefonszámán érkezhet.','receipt'=>$challenge['receipt']]);
} catch(Throwable $error) {
    error_log('Master inquiry failed; private contact data and credentials omitted.');
    huInquiryReply(503,['ok'=>false,'error'=>'Az üzenetküldés most nem érhető el. Kérjük, próbálja később vagy keresse a hirdetőt telefonon.']);
}
