<?php
declare(strict_types=1);
require_once __DIR__.'/module/file-nexus.php';
function check(bool $ok,string $why):void {if(!$ok)throw new RuntimeException($why);}
$root=sys_get_temp_dir().'/adr-team-'.bin2hex(random_bytes(8));
mkdir($root.'/admin-data/adriagroup-bridge',0700,true);
mkdir($root.'/admin-data/adriagroup-nexus',0700,true);
mkdir($root.'/admin',0700,true);
$key=random_bytes(32);
$config=['key'=>base64_encode($key),'countries'=>['hu','ro'],'regional'=>false];
file_put_contents($root.'/admin/index.php',"<?php function canDo(string \$p):bool{return true;} canDo('news');canDo('articles');");
$source=new AdriaNativeSource($root,$config);
$nexus=new AdriaFileNexus($root,$root.'/admin-data/adriagroup-nexus',$key);
try {
    $nexus->saveCountry(['code'=>'pt','label'=>'Portugália','brand'=>'TESZT']);
    check(count($nexus->countries())===16,'new private country registry');
    $nexus->saveSettings('pt',['phone'=>'+351000000']);
    check($nexus->settings('pt')['phone']==='+351000000','future country settings persisted');
    $created=$source->saveAccount('hu',['account'=>['name'=>'Teszt munkatárs','login_name'=>'fixture','role'=>'moderator','active'=>true,'permissions'=>['news'],
        'email'=>'fixture@example.test','nickname'=>'Teszt','birthday'=>'1990-04-12','whatsapp'=>'+360000000','messenger_url'=>'https://m.me/example'],'password'=>'Fixture-initial-123!']);
    $r=$created['moderators'][0];$id=$r['id'];
    check(!isset($r['password_hash'])&&$r['must_change_password']===true,'private DTO and initial password requirement');
    $token=$source->staffLogin('hu','fixture','Fixture-initial-123!');
    check(is_string($token),'new staff login');
    check($source->staffSession('ro',$token)===null,'country-bound sessions');
    check($source->staffSession('hu',$token)['perms']===['news'],'individual capability list');
    $source->sendBoss('hu',['recipient_id'=>$id,'subject'=>'Feladat','body'=>"Első sor\nMásodik sor"]);
    $m=$source->messages('hu',$id)[0];
    check($source->messages('ro',$id)===[],'message country isolation');
    try{$source->acknowledge('hu','someone-else',$m['id']);throw new LogicException('cross-recipient read');}catch(InvalidArgumentException $e){}
    $source->acknowledge('hu',$id,$m['id']);
    check($source->messages('hu',$id)[0]['read_at']!==null,'recipient read receipt');
    $source->changeOwnPassword('hu',$id,'Fixture-changed-123!');
    check($source->staffSession('hu',$token)===null,'password rotation invalidates session');
    check($source->staffLogin('hu','fixture','Fixture-initial-123!')===null,'old password rejected');
    check($source->staffLogin('hu','fixture','Fixture-changed-123!')!==null,'new password works');
    $r=$source->accounts('hu')['moderators'][0];
    $promoted=$source->saveAccount('hu',['id'=>$id,'revision'=>$r['revision'],'account'=>array_replace($r,['role'=>'admin','permissions'=>['articles']])]);
    check($promoted['admins'][0]['id']===$id&&count($promoted['moderators'])===0,'stable identity on promotion');
    try{$source->saveAccount('hu',['id'=>$id,'revision'=>$r['revision'],'account'=>$r]);throw new LogicException('stale overwrite');}catch(InvalidArgumentException $e){}
    $r=$promoted['admins'][0];
    $paused=$source->setActive('hu',['id'=>$id,'revision'=>$r['revision'],'active'=>false]);
    check($source->staffLogin('hu','fixture','Fixture-changed-123!')===null,'disabled staff cannot sign in');
    $r=$paused['admins'][0];
    $source->setActive('hu',['id'=>$id,'revision'=>$r['revision'],'active'=>true]);
    $source->delete('hu','admin',$id,'fixture@example.test');
    check($source->accounts('hu')['admins']===[],'deleted admin removed');
    check($source->staffLogin('hu','fixture','Fixture-changed-123!')===null,'deleted account stays revoked');
    for($i=0;$i<5;$i++) $source->saveAccount('hu',['account'=>['name'=>'Quota '.$i,'login_name'=>'quota'.$i,'role'=>'admin','permissions'=>[],'active'=>true],'password'=>'Fixture-quota-123!']);
    try{$source->saveAccount('hu',['account'=>['name'=>'Over quota','login_name'=>'overflow','role'=>'admin','permissions'=>[],'active'=>true],'password'=>'Fixture-quota-123!']);throw new LogicException('quota overflow');}catch(InvalidArgumentException $e){}
    check(count($source->accounts('hu')['admins'])===5,'admin quota enforced atomically');
    for($i=0;$i<15;$i++) $source->saveAccount('ro',['account'=>['name'=>'Moderator quota '.$i,'login_name'=>'mod'.$i,'role'=>'moderator','permissions'=>[],'active'=>true],'password'=>'Fixture-quota-123!']);
    try{$source->saveAccount('ro',['account'=>['name'=>'Over quota','login_name'=>'overflow-mod','role'=>'moderator','permissions'=>[],'active'=>true],'password'=>'Fixture-quota-123!']);throw new LogicException('moderator quota overflow');}catch(InvalidArgumentException $e){}
    check(count($source->accounts('ro')['moderators'])===15,'moderator quota enforced');
    // Existing native credentials remain untouched; demotion/revocation applies to old cookies too.
    file_put_contents($root.'/admin-data/admin-credentials.php','<?php return '.var_export(['passwordHash'=>password_hash('Fixture-native-123!',PASSWORD_DEFAULT)],true).';');
    $r=$source->accounts('ro')['admins'][0];
    try{$source->saveAccount('ro',['id'=>'primary','revision'=>$r['revision'],'account'=>array_replace($r,['role'=>'moderator','permissions'=>['news']])]);throw new LogicException('demotion quota overflow');}catch(InvalidArgumentException $e){}
    $mod=$source->accounts('ro')['moderators'][0];
    $source->delete('ro','moderator',$mod['id'],$mod['confirmation']);
    $source->saveAccount('ro',['id'=>'primary','revision'=>$r['revision'],'account'=>array_replace($r,['role'=>'moderator','permissions'=>['news']])]);
    $filtered=$source->filterUser('ro',['role'=>'admin','perms'=>['all'],'name'=>'Főadmin']);
    check($filtered['role']==='moderator'&&$filtered['perms']===['news'],'existing primary session honors demotion and fine-grained permissions');
    $r=current(array_filter($source->accounts('ro')['moderators'],fn(array $p):bool=>$p['id']==='primary'));
    $source->setActive('ro',['id'=>'primary','revision'=>$r['revision'],'active'=>false]);
    check($source->filterUser('ro',['role'=>'admin','perms'=>['all'],'name'=>'Főadmin'])===null,'legacy primary cookie revoked immediately');
    echo "Team CRUD, roles, quotas, stale revisions, staff login, rotation, revocation, registry and Boss message isolation passed.\n";
} finally {
    $it=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);
    foreach($it as $f) $f->isDir()?rmdir($f->getPathname()):unlink($f->getPathname());rmdir($root);
}
