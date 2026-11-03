<?php
declare(strict_types=1);
$dir=sys_get_temp_dir().'/ibox-test-'.bin2hex(random_bytes(8));
putenv('IBOX_TEST_DIR='.$dir);
require __DIR__.'/../../artifacts/szakmester/public/php/ibox-store.php';
$checks=0;
function check(bool $ok,string $msg): void {global $checks;if(!$ok)throw new RuntimeException($msg);$checks++;}
function rejects(callable $f,string $msg): void {try{$f();}catch(Throwable $e){check(true,$msg);return;}check(false,$msg);}
try {
 $s=iboxState();check(count($s['items'])===8,'existing knowledge preserved');
 check(iboxPublic($s)['aiEnabled']===false,'AI inactive without key');
 $input=['revision'=>'0','ai_action'=>'save','question'=>'Privát próbafogalom?','answer'=>'Titkos piszkozat szövege.','keywords'=>'próbafogalom','who'=>'anna','label'=>'','path'=>''];
 $s=iboxSave($input);$id=end($s['items'])['id'];
 check(!str_contains(json_encode(iboxPublic($s)),'Titkos'),'draft is private');
 check(iboxRead('knowledge')['revision']===1,'durable save');
 rejects(fn()=>iboxSave($input),'stale writer rejected');
 check(iboxState()['revision']===1,'stale write did not overwrite');
 $input['revision']='1';$input['id']=$id;$input['active']='on';$input['answer']='Jóváhagyott válasz.';
 $s=iboxSave($input);check(str_contains(json_encode(iboxPublic($s),JSON_UNESCAPED_UNICODE),'Jóváhagyott válasz.'),'published edit visible');
 $invalid=$input;$invalid['revision']='2';$invalid['path']='https://evil.test';$invalid['label']='rossz';
 rejects(fn()=>iboxSave($invalid),'external URL rejected');
 $invalid=$input;$invalid['revision']='2';$invalid['question']='';
 rejects(fn()=>iboxSave($invalid),'empty question rejected');
 rejects(fn()=>iboxSave(['revision'=>'2','ai_action'=>'delete','id'=>$id]),'unconfirmed delete rejected');
 $s=iboxSave(['revision'=>'2','ai_action'=>'delete','id'=>$id,'confirm_delete'=>'yes']);
 check(count($s['items'])===8,'confirmed deletion removes only selected entry');
 $s=iboxSave(['revision'=>'3','ai_action'=>'settings','dailyLimit'=>'1','aiEnabled'=>'on']);
 check($s['settings']['dailyLimit']===1,'daily limit saved');
 iboxLocked(fn()=>iboxWrite('provider',['key'=>'test-not-a-real-key','salt'=>'test-salt']));
 check(iboxPublic($s)['aiEnabled']===true,'configured AI status');
 check(!str_contains(json_encode(iboxPublic($s)),'test-not-a-real-key'),'key never public');
 iboxQuota(1,'test-ip');
 rejects(fn()=>iboxQuota(1,'test-ip'),'daily limit enforced');
 $raw=file_get_contents($dir.'/quota.json');check(!str_contains($raw,'test-ip'),'raw IP not persisted');
 check(file_get_contents($dir.'/.htaccess')==="Require all denied\n",'private directory protected');
 check((fileperms($dir.'/knowledge.json')&0777)===0600,'private data permissions');
 $plain='A tudásanyag az adminban bővíthető.';
 check(iboxStyledAnswer($plain,0)!==iboxStyledAnswer($plain,1),'successive style choices differ');
 check(iboxStyledAnswer('Jó napot! '.$plain,0)==='No, lássuk csak! '.$plain,'no repeated greeting');
 check(iboxStyledAnswer('Huncut kérdés, de megadom a választ! '.$plain,0)==='No, lássuk csak! '.$plain,'model opening does not duplicate controlled opening');
 check(iboxStyledAnswer('Illés bátyja: Adjon az Isten jó napot! '.$plain,3)==='Nosza, vegyük sorra! '.$plain,'speaker and greeting stripped');
 echo "I-Box store: $checks checks passed.\n";
} finally {
 if(is_dir($dir)){foreach(scandir($dir) as $f)if($f!=='.'&&$f!=='..')unlink($dir.'/'.$f);rmdir($dir);}
}
