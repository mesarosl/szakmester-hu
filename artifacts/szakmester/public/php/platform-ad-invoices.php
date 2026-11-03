<?php
declare(strict_types=1);
// Actual, owner-supplied invoices. Never manufacture a legal invoice or debt for an own promotion.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
class PlatformInvoiceNotSent extends InvalidArgumentException {}
function platformInvoiceDir(string $root): string {
    $dir=$root.'/admin-data/platform-ad-invoices';
    if(is_link($dir))throw new RuntimeException('INVOICE_STORE_UNSAFE');
    if(!is_dir($dir)&&!mkdir($dir,0700,true)&&!is_dir($dir))throw new RuntimeException('INVOICE_STORE_UNAVAILABLE');
    return $dir;
}
function platformInvoiceMeta(string $root,string $id): array {
    $path=platformInvoiceDir($root).'/'.hash('sha256',$id).'.json';
    if(!is_file($path))return ['status'=>'missing'];
    if(is_link($path)||filesize($path)>8000)throw new RuntimeException('INVOICE_STORE_UNSAFE');
    return json_decode((string)file_get_contents($path),true,16,JSON_THROW_ON_ERROR);
}
function platformInvoiceWrite(string $path,array $value): void {
    $tmp=$path.'.'.bin2hex(random_bytes(8));$bytes=json_encode($value,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
    if(file_put_contents($tmp,$bytes,LOCK_EX)!==strlen($bytes))throw new RuntimeException('INVOICE_WRITE');
    chmod($tmp,0600);if(!rename($tmp,$path)){@unlink($tmp);throw new RuntimeException('INVOICE_WRITE');}
}
function platformInvoicePdf(string $encoded): string {
    if(strlen($encoded)>1400000)throw new InvalidArgumentException('A számla PDF legfeljebb 1 MB lehet.');
    $bytes=base64_decode($encoded,true);
    if($bytes===false||strlen($bytes)>1048576||!str_starts_with($bytes,'%PDF-')||!str_contains(substr($bytes,-2048),'%%EOF'))throw new InvalidArgumentException('Érvényes PDF-számla szükséges.');
    return $bytes;
}
function platformInvoiceCentralSend(string $root,string $country,array $spec): array {
    require_once $root.'/services/adriagroup/billing/actions.php';
    $owner=require $root.'/admin-data/adriagroup-nexus/owner.php';
    $key=base64_decode($owner['encryption_key']??'',true);if($key===false||strlen($key)!==32)throw new RuntimeException('OWNER_CONFIG');
    $nexus=new AdriaFileNexus($root,$root.'/admin-data/adriagroup-nexus',$key);
    $settings=$nexus->settings($country,true);
    if(!preg_match('/^PADS-'.strtoupper($country).'-[CS]-[0-9]+(?:-CYR)?$/D',$spec['id']??''))throw new InvalidArgumentException('INVOICE_COUNTRY_SCOPE');
    $pdf=platformInvoicePdf($spec['pdf']??'');$email=$spec['customerEmail']??'';
    if(!is_string($email)||!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($email)>254||preg_match('/[\r\n]/',$email))throw new InvalidArgumentException('Érvényes megrendelői e-mail szükséges.');
    $ownerEmail=$spec['ownerEmail']??'szamla@szakmester.hu';
    if(!is_string($ownerEmail)||!filter_var($ownerEmail,FILTER_VALIDATE_EMAIL)||strlen($ownerEmail)>254||preg_match('/[\r\n]/',$ownerEmail))throw new InvalidArgumentException('Érvényes tulajdonosi e-mail szükséges.');
    $requestKey=hash('sha256',$country."\0".$spec['id']."\0".hash('sha256',$pdf)."\0".$email."\0".$ownerEmail);
    $dir=platformInvoiceDir($root);$path=$dir.'/dispatch-'.$requestKey.'.json';
    $lock=fopen($path.'.lock','c+b');if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('INVOICE_BUSY');
    try{
        $prior=is_file($path)?json_decode((string)file_get_contents($path),true):[];
        if(($prior['status']??'')==='accepted')return ['ok'=>true,'status'=>'accepted','alreadySent'=>true,'sentAt'=>$prior['sentAt']];
        if(in_array($prior['status']??'',['sending','uncertain'],true))throw new InvalidArgumentException('A korábbi küldés bizonytalan. Ellenőrzés nélkül nem küldjük el újra.');
        $attachment=$dir.'/document-'.$requestKey.'.pdf';
        if(file_put_contents($attachment,$pdf,LOCK_EX)!==strlen($pdf))throw new RuntimeException('INVOICE_WRITE');chmod($attachment,0600);
        try{$sender=adr_invoice_sender($settings);}
        catch(Throwable $e){throw new PlatformInvoiceNotSent($e instanceof InvalidArgumentException?$e->getMessage():'A központi számlaküldő még nincs teljesen bekötve.');}
        platformInvoiceWrite($path,['status'=>'sending','country'=>$country,'id'=>$spec['id'],'at'=>gmdate('c')]);
        try{
            $sender(['to'=>$email,'cc'=>$ownerEmail,'subject'=>strtoupper($country).' – Számla / Invoice – '.$spec['id'],
                'body'=>"A csatolt számla / Attached invoice.\nHirdetés / Advertisement: ".$spec['id']."\nA csatolmány a főadmin által feltöltött eredeti dokumentum.\n",
                'attachments'=>[['path'=>$attachment,'name'=>'invoice-'.$spec['id'].'.pdf']]]);
        }catch(AdriaInvoiceNotSent $e){platformInvoiceWrite($path,['status'=>'failed','country'=>$country,'id'=>$spec['id']]);throw $e;}
        catch(Throwable $e){platformInvoiceWrite($path,['status'=>'uncertain','country'=>$country,'id'=>$spec['id']]);throw new RuntimeException('Az SMTP-átvétel bizonytalan. Ne küldd újra ellenőrzés nélkül.');}
        $result=['ok'=>true,'status'=>'accepted','sentAt'=>gmdate('c'),'alreadySent'=>false];
        platformInvoiceWrite($path,$result+['country'=>$country,'id'=>$spec['id']]);return $result;
    }finally{flock($lock,LOCK_UN);fclose($lock);}
}
function platformInvoiceAction(string $root,string $country,array $input,array $row): array {
    $operation=$input['invoiceOperation']??'';$id=$row['id'];
    if($operation==='send')set_time_limit(75);
    $dir=platformInvoiceDir($root);$path=$dir.'/'.hash('sha256',$id).'.json';
    $lock=fopen($path.'.lock','c+b');if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('INVOICE_BUSY');
    try{
        $meta=platformInvoiceMeta($root,$id);
        if($operation==='notify-owner'){
            if($country!=='hu')throw new InvalidArgumentException('COUNTRY_SCOPE');
            $email=$input['ownerEmail']??$meta['ownerEmail']??'szamla@szakmester.hu';
            if(!is_string($email)||!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($email)>254||preg_match('/[\r\n]/',$email))throw new InvalidArgumentException('Érvényes tulajdonosi e-mail szükséges.');
            require_once __DIR__.'/email-registration-mailer.php';
            $body="Számlázási/adminisztrációs összefoglaló – ez nem kiállított számla.\n".
                "Hirdetés: ".$id."\nCím: ".($row['title']??'')."\nSzakma: ".($row['categoryName']??'').
                "\nKezdet: ".($row['advertisingStartAt']??'Nincs beállítva')."\nVége: ".($row['advertisingEndAt']??'Nincs beállítva').
                "\nFizetés állapota: ".($row['paymentStatus']??'Nincs rögzítve')."\nSzámla állapota: ".($meta['status']??'Nincs feltöltött számla').
                "\nÜgyfél e-mail: ".($meta['customerEmail']??'Nincs megadva')."\n\nSaját céges platformhirdetés; ez az üzenet nem hoz létre fizetési kötelezettséget.";
            if(!emailRegistrationSend(['brand'=>'Szakmester.hu'],$email,'Szakmester.hu – számlázási adatok – '.$id,$body))throw new PlatformInvoiceNotSent('Az SMTP nem igazolta az adatküldést.');
            $meta['ownerEmail']=$email;$meta['ownerNotificationAt']=gmdate('c');
            platformInvoiceWrite($path,$meta);
            return ['ok'=>true,'country'=>$country,'id'=>$id,'ownerNotificationStatus'=>'accepted','invoice'=>$meta];
        }
        if($operation==='upload'){
            $pdf=platformInvoicePdf($input['pdf']??'');$email=trim($input['customerEmail']??'');
            $ownerEmail=$input['ownerEmail']??$meta['ownerEmail']??'szamla@szakmester.hu';
            if(!is_string($ownerEmail)||!filter_var($ownerEmail,FILTER_VALIDATE_EMAIL)||strlen($ownerEmail)>254||preg_match('/[\r\n]/',$ownerEmail))throw new InvalidArgumentException('Érvényes tulajdonosi e-mail szükséges.');
            if(!filter_var($email,FILTER_VALIDATE_EMAIL)||strlen($email)>254||preg_match('/[\r\n]/',$email))throw new InvalidArgumentException('Érvényes megrendelői e-mail szükséges.');
            if(in_array($meta['status']??'',['sending','uncertain'],true))throw new InvalidArgumentException('A korábbi számlaküldés még nem tisztázott.');
            $file=hash('sha256',$id."\0".$pdf).'.pdf';
            if(file_put_contents($dir.'/'.$file,$pdf,LOCK_EX)!==strlen($pdf))throw new RuntimeException('INVOICE_WRITE');chmod($dir.'/'.$file,0600);
            $same=($meta['file']??'')===$file&&($meta['customerEmail']??'')===$email&&($meta['ownerEmail']??'szamla@szakmester.hu')===$ownerEmail;
            if(!$same)$meta=['status'=>'ready','file'=>$file,'customerEmail'=>$email,'ownerEmail'=>$ownerEmail,'uploadedAt'=>gmdate('c'),'hash'=>hash('sha256',$pdf)];
            platformInvoiceWrite($path,$meta);return ['ok'=>true,'invoice'=>$meta];
        }
        if(!is_string($meta['file']??null)||!preg_match('/^[a-f0-9]{64}\.pdf$/D',$meta['file'])||is_link($dir.'/'.$meta['file'])||!is_file($dir.'/'.$meta['file']))throw new InvalidArgumentException('Még nincs feltöltött számla ehhez a hirdetéshez.');
        $pdf=(string)file_get_contents($dir.'/'.$meta['file']);
        if($operation==='download')return ['ok'=>true,'pdf'=>base64_encode($pdf),'filename'=>'invoice-'.$id.'.pdf','invoice'=>$meta];
        if($operation!=='send')throw new InvalidArgumentException('INVOICE_ACTION');
        if(($row['status']??'')!=='approved')throw new InvalidArgumentException('Csak elfogadott hirdetés számlája küldhető.');
        if(($meta['status']??'')==='accepted')return ['ok'=>true,'invoice'=>$meta,'alreadySent'=>true];
        if(in_array($meta['status']??'',['sending','uncertain'],true))throw new InvalidArgumentException('Bizonytalan korábbi küldés; kézi ellenőrzés szükséges.');
        $spec=['id'=>$id,'pdf'=>base64_encode($pdf),'customerEmail'=>$meta['customerEmail'],'ownerEmail'=>$meta['ownerEmail']??'szamla@szakmester.hu'];
        $meta['status']='sending';platformInvoiceWrite($path,$meta);
        try{
            if(is_file($root.'/admin-data/adriagroup-nexus/owner.php'))$result=platformInvoiceCentralSend($root,$country,$spec);
            else{
                $cfg=require $root.'/admin-data/adriagroup-bridge/config.php';
                $key=base64_decode($cfg['key']??'',true);if($key===false||strlen($key)!==32)throw new RuntimeException('INVOICE_BRIDGE_CONFIG');
                $body=json_encode($spec+['country'=>$country,'action'=>'platform-invoice-send','timestamp'=>time(),'nonce'=>bin2hex(random_bytes(32))],JSON_THROW_ON_ERROR);
                $ctx=stream_context_create(['http'=>['method'=>'POST','header'=>"Content-Type: application/json\r\nX-Adria-Signature: ".hash_hmac('sha256',$body,$key)."\r\n",'content'=>$body,'timeout'=>40,'ignore_errors'=>true,'follow_location'=>0],'ssl'=>['verify_peer'=>true,'verify_peer_name'=>true]]);
                $raw=file_get_contents('https://www.szakmester.hu/services/adriagroup/billing/bridge.php',false,$ctx,0,10001);
                $result=json_decode((string)$raw,true);
                if(is_array($result)&&empty($result['ok'])&&!empty($result['notSent']))throw new PlatformInvoiceNotSent($result['error']??'A levél nem került elküldésre.');
                if(!is_array($result)||empty($result['ok']))throw new RuntimeException($result['error']??'A számlaküldő kapcsolat nem igazolta az átvételt.');
            }
            $meta['status']=$result['status'];$meta['sentAt']=$result['sentAt'];platformInvoiceWrite($path,$meta);
            return ['ok'=>true,'invoice'=>$meta,'alreadySent'=>$result['alreadySent']??false];
        }catch(Throwable $e){$meta['status']=($e instanceof AdriaInvoiceNotSent||$e instanceof PlatformInvoiceNotSent)?'failed':'uncertain';platformInvoiceWrite($path,$meta);throw $e;}
    }finally{flock($lock,LOCK_UN);fclose($lock);}
}
