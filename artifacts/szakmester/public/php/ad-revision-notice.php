<?php
declare(strict_types=1);
require_once __DIR__.'/ad-revision-core.php';
function adRevDeliverNotice(string $id): string {
    $file=dirname(__DIR__,2).'/private-data/registration-owner-notice.php';
    if(!is_file($file)||is_link($file))return 'not_configured';
    if(!defined('REGISTRATION_OWNER_NOTICE_INTERNAL'))define('REGISTRATION_OWNER_NOTICE_INTERNAL',true);
    $config=require $file;$recipient=is_array($config)?($config['recipient']??''):'';
    if(!is_string($recipient)||!filter_var($recipient,FILTER_VALIDATE_EMAIL))return 'not_configured';
    $claim=bin2hex(random_bytes(16));
    $r=adRevStore(static function(array &$s)use($id,$claim):array{
        $r=$s['requests'][$id]??null;
        if(!is_array($r)||!in_array($r['notice']['state']??'',['pending','retry'],true))return [null,false];
        $s['requests'][$id]['notice']=['state'=>'sending','claim'=>$claim,
            'attempts'=>($r['notice']['attempts']??0)+1,'at'=>gmdate('c')];
        return [$r,true];
    });
    if(!$r)return 'unchanged';
    $labels=[];foreach($r['fields'] as $f)if(($r['before'][$f['key']]??'')!==($r['values'][$f['key']]??''))$labels[]=$f['label'];
    if($r['images']!==$r['beforeImages'])$labels[]='Képek (új, lecserélt vagy eltávolított kép)';
    $link='https://www.szakmester.hu/admin/?tab=ad-changes&request='.rawurlencode($id);
    $sent=false;
    try{
        require_once __DIR__.'/email-registration-mailer.php';
        $sent=emailRegistrationSend(['brand'=>'Szakmester.hu'],$recipient,'Hirdetésjavítás ellenőrzésre vár – Szakmester.hu',
            "A fióktulajdonos javítást küldött be.\n\nÉrintett részek:\n".implode("\n",$labels)
            ."\n\nA régi hirdetés maradt nyilvános. A régi és az új változat összehasonlítása, javítása és elbírálása:\n"
            .$link."\n\nA link csak főadmin-belépés után használható. Önmagában nem ad hozzáférést.\n");
    }catch(Throwable $e){$sent=false;}
    return adRevStore(static function(array &$s)use($id,$claim,$sent):array{
        if(($s['requests'][$id]['notice']['claim']??'')!==$claim)return ['uncertain',false];
        unset($s['requests'][$id]['notice']['claim']);
        $state=$sent?'smtp_accepted':'retry';$s['requests'][$id]['notice']['state']=$state;
        return [$state,true];
    });
}
