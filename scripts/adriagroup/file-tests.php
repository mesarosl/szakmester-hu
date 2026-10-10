<?php
declare(strict_types=1);
require __DIR__ . '/module/file-nexus.php';
$root=sys_get_temp_dir() . '/adr-files-' . bin2hex(random_bytes(10));
mkdir($root,0700); mkdir($root . '/admin-data',0700);
mkdir($root . '/admin-data/adriagroup-bridge',0700); mkdir($root . '/admin-data/adriagroup-nexus',0700);
$key=random_bytes(32); $count=0;
function test(bool $condition,string $label): void { global $count; if (!$condition) throw new RuntimeException($label); $count++; }
try {
    $n=new AdriaFileNexus($root,$root . '/admin-data/adriagroup-nexus',$key);
    test($n->settings('hu')['smtp_port']===465,'TLS defaults');
    $n->saveSettings('hu',['smtp_user'=>'owner@example.test','smtp_password'=>'fixture-secret','legal_disclaimer'=>'Approved test legal text']);
    test(!isset($n->settings('hu')['smtp_password']),'no password in DTO');
    test($n->settings('hu')['has_smtp_password']===true,'presence only');
    test($n->settings('hu',true)['smtp_password']==='fixture-secret','encrypted password readable');
    $bytes=file_get_contents($root . '/admin-data/adriagroup-nexus/state.php');
    test(!str_contains($bytes,'fixture-secret') && !str_contains($bytes,'owner@example.test'),'no secrets or identity plaintext');
    test((fileperms($root . '/admin-data/adriagroup-nexus/state.php')&0777)===0600,'private mode');
    $n->saveSettings('hu',['smtp_password'=>'','phone'=>'+431234567']);
    test($n->settings('hu',true)['smtp_password']==='fixture-secret','blank preserves password');
    test($n->settings('ro')['phone']==='','country isolation');
    $oldRevision=$n->revision('hu');
    $n->saveSettings('hu',['phone'=>'+4312345678','_expected_revision'=>$oldRevision]);
    try {$n->saveSettings('hu',['phone'=>'changed','_expected_revision'=>$oldRevision]);throw new LogicException('Stale settings accepted');}
    catch(InvalidArgumentException $e){$count++;}
    test($n->settings('hu')['phone']==='+4312345678','stale save cannot overwrite');
    foreach ([['smtp_host'=>'localhost'],['smtp_port'=>25],['from_email'=>"a@example.test\r\nBcc: x"],['messenger_url'=>'https://m.me.evil.test/x'],['smtp_password'=>"bad\npassword"]] as $bad) {
        $before=file_get_contents($root . '/admin-data/adriagroup-nexus/state.php');
        try { $n->saveSettings('hu',$bad); throw new RuntimeException('Bad settings accepted'); } catch (InvalidArgumentException $e) {}
        test(file_get_contents($root . '/admin-data/adriagroup-nexus/state.php')===$before,'failed save preserves file');
    }
    $wrong=new AdriaFileStore($root . '/admin-data/adriagroup-nexus',random_bytes(32));
    try { $wrong->read(); throw new LogicException('Wrong key accepted'); } catch (RuntimeException $e) {test(!$e instanceof LogicException,'integrity rejects wrong key');}
    $config=['key'=>base64_encode($key),'countries'=>['hu'],'regional'=>false];
    file_put_contents($root . '/admin-data/adriagroup-bridge/config.php','<?php return ' . var_export($config,true) . ';');
    file_put_contents($root . '/admin-data/admin-credentials.php','<?php return ' . var_export(['passwordHash'=>password_hash('native-fixture',PASSWORD_BCRYPT),'sessionKey'=>str_repeat('b',64)],true) . ';');
    file_put_contents($root . '/admin-data/moderators.json',json_encode([['id'=>1,'username'=>'test-mod','name'=>'Test moderator','active'=>true,'token'=>'never-expose-token','pw_hash'=>password_hash('mod-fixture',PASSWORD_BCRYPT),'permissions'=>['news']]]));
    $source=new AdriaNativeSource($root,$config);
    $a=$source->accounts('hu');
    test(count($a['admins'])===1 && count($a['moderators'])===1,'real source accounts');
    test(!str_contains(json_encode($a),'never-expose-token') && !str_contains(json_encode($a),'passwordHash'),'no credentials in account DTO');
    $id=$a['moderators'][0]['id'];$cred=file_get_contents($root . '/admin-data/admin-credentials.php');
    $source->email('hu','admin','primary','admin@example.test');
    test($source->accounts('hu')['admins'][0]['email']==='admin@example.test','email persisted');
    test(file_get_contents($root . '/admin-data/admin-credentials.php')===$cred,'email preserves native credentials');
    try {$source->delete('hu','moderator',$id,'wrong');throw new LogicException('Wrong confirmation accepted');}
    catch(InvalidArgumentException $e){$count++;}
    $source->delete('hu','moderator',$id,'test-mod');
    test($source->accounts('hu')['moderators']===[],'deleted disappears');
    test(!$source->allowed('hu','moderator','test-mod'),'existing moderator sessions revoked');
    test($source->allowed('hu','admin',''),'other role preserved');
    $again=new AdriaNativeSource($root,$config);
    test(!$again->allowed('hu','moderator','test-mod'),'revoke persists after reload');
    try {$source->accounts('ro');throw new LogicException('Country crossover');}
    catch(InvalidArgumentException $e){$count++;}
    $source->delete('hu','admin','primary','admin@example.test');
    test(!$source->allowed('hu','admin',''),'primary cookie revoked');
    test(file_get_contents($root . '/admin-data/admin-credentials.php')===$cred,'revocation does not erase passwords or site content');
    test($n->counter('ro')['count']===null,'no fictitious mailbox zero');
    test($n->campaignList('hu')===[],'no fictitious campaigns');
    echo "$count protected file-mode checks passed.\n";
} finally {
    $iterator=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);
    foreach($iterator as $file) {if($file->isDir())rmdir($file->getPathname());else unlink($file->getPathname());}rmdir($root);
}
