<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/insurance-routing.php';
$root=sys_get_temp_dir().'/hu-insurance-test-'.bin2hex(random_bytes(8));
mkdir($root,0700);mkdir($root.'/admin-data',0700);$count=0;
function insuranceCheck(bool $ok,string $message):void{global $count;if(!$ok)throw new RuntimeException($message);$count++;}
try{
    file_put_contents($root.'/admin-data/settings.json',json_encode(['insurance_email'=>'legacy@example.test','contact_email'=>'contact@example.test']));
    file_put_contents($root.'/admin-data/site-config.json',json_encode(['insurance_email'=>'first@example.test','insurance_title'=>'Megőrzendő főcím','other'=>['keep'=>true]]));
    $first=huInsuranceRoutingState($root);
    insuranceCheck(huInsuranceRoutingRecipient($root)==='first@example.test','site-config is authoritative');
    $saved=huInsuranceRoutingSave($root,' second@example.test ',$first['revision']);
    insuranceCheck($saved['email']==='second@example.test','trimmed address persisted');
    insuranceCheck(huInsuranceRoutingRecipient($root)==='second@example.test','actual request sender reads saved recipient');
    insuranceCheck($saved['config']['insurance_title']==='Megőrzendő főcím'&&$saved['config']['other']['keep']===true,'unrelated settings preserved');
    insuranceCheck(json_decode(file_get_contents($root.'/admin-data/settings.json'),true)['contact_email']==='contact@example.test','contact destination unchanged');
    insuranceCheck((fileperms($root.'/admin-data/site-config.json')&0777)===0600,'recipient config stays private');
    $bytes=file_get_contents($root.'/admin-data/site-config.json');
    foreach(['','invalid',[], "first@example.test\r\nBcc: bad@example.test",str_repeat('a',260).'@example.test'] as $bad){
        try{huInsuranceRoutingSave($root,$bad,$saved['revision']);throw new RuntimeException('Invalid address accepted');}
        catch(InvalidArgumentException $exception){$count++;}
        insuranceCheck(file_get_contents($root.'/admin-data/site-config.json')===$bytes,'invalid input cannot modify destination');
    }
    foreach(['',$first['revision']] as $revision){
        try{huInsuranceRoutingSave($root,'stale@example.test',$revision);throw new RuntimeException('Stale form accepted');}
        catch(InvalidArgumentException $exception){$count++;}
        insuranceCheck(file_get_contents($root.'/admin-data/site-config.json')===$bytes,'stale/missing revision cannot overwrite');
    }
    huInsuranceRoutingSave($root,$saved['email'],$saved['revision']);
    insuranceCheck(file_get_contents($root.'/admin-data/site-config.json')===$bytes,'unchanged save is a no-op');
    file_put_contents($root.'/admin-data/site-config.json','{invalid');
    try{huInsuranceRoutingSave($root,'third@example.test',$saved['revision']);throw new RuntimeException('Corrupt settings overwritten');}
    catch(JsonException $exception){$count++;}
    insuranceCheck(file_get_contents($root.'/admin-data/site-config.json')==='{invalid','corrupt settings preserved for recovery');
    $controller=file_get_contents(__DIR__.'/module/file-controller.php');
    insuranceCheck(str_contains($controller,'if ($auth && !$json && ($_GET[\'view\']??\'\')===\'insurance\''),'owner authentication guards page and form');
    $view=file_get_contents(__DIR__.'/module/insurance-admin.php');
    insuranceCheck(str_contains($view,"hash_equals(\$csrf,\$_POST['csrf'])"),'server validates CSRF token');
    insuranceCheck(str_contains($view,'name="insurance_email" required'),'editable required email input exists');
    $sender=file_get_contents(__DIR__.'/../../artifacts/szakmester/public/php/submit.php');
    insuranceCheck(str_contains($sender,'huInsuranceRoutingRecipient(dirname(__DIR__))')&&str_contains($sender,'$to      = $insuranceEmail;'),'insurance send branch uses shared persisted setting');
    echo "PASS ".$count." insurance routing, preservation, validation, auth and CSRF checks\n";
}finally{foreach(glob($root.'/admin-data/*') as $file)unlink($file);rmdir($root.'/admin-data');rmdir($root);}
