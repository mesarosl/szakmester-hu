<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/hu-ad-profile-extras.php';
require __DIR__.'/../../artifacts/szakmester/public/php/master-form-policy.php';
function check(bool $value,string $name):void{if(!$value)throw new RuntimeException($name);echo "PASS $name\n";}
$root=sys_get_temp_dir().'/hu-ad-profile-'.bin2hex(random_bytes(6));
mkdir($root,0700);mkdir($root.'/accounts',0700);mkdir($root.'/master-suite-data',0700);
function registrationWithStore(callable $callback):mixed{$state=$GLOBALS['fixtureRegistrations'];return $callback($state)[0];}
try{
    $directory=$root.'/accounts';
    foreach(['a'=>['master:one'=>'2026-10-01'],'b'=>['master:one'=>'2026-10-02','master:two'=>'2026-10-02'],'c'=>[]] as $key=>$ids)
        file_put_contents($directory.'/master-favorites-'.$key.'.json',json_encode(['version'=>1,'ids'=>$ids]));
    check(huAdFavoriteCount($directory,'master:one')===2,'hearts count distinct server stores');
    check(huAdFavoriteCount($directory,'master:unknown')===0,'zero only when actually counted');
    file_put_contents($directory.'/master-favorites-b.json','invalid');
    check(huAdFavoriteCount($directory,'master:one')===null,'corrupt store never becomes fabricated count');
    $GLOBALS['fixtureRegistrations']=['applications'=>[
        ['id'=>'one','ownerId'=>'private-a','country'=>'HU','status'=>'approved'],
        ['id'=>'two','ownerId'=>'private-b','country'=>'HU','status'=>'approved'],
        ['id'=>'hidden','ownerId'=>'private-hidden','country'=>'HU','status'=>'approved'],
    ]];
    $records=[
        ['id'=>'master:one','name'=>'Fixture one','imageType'=>'logo','imageUrl'=>'https://example.test/1.webp','publicUrl'=>'https://example.test/one'],
        ['id'=>'master:two','name'=>'Fixture two','imageType'=>'logo','imageUrl'=>'https://example.test/2.webp','publicUrl'=>'https://example.test/two'],
    ];
    $records[0]['id']='master:'.registrationPublicId(['id'=>'one']);
    $records[1]['id']='master:'.registrationPublicId(['id'=>'two']);
    $oneId=$records[0]['id'];$twoId=$records[1]['id'];
    $suite=['brigades'=>[['id'=>'team','active'=>true,'leaderId'=>'private-a','memberIds'=>['private-a','private-b','private-hidden']]],
        'invitations'=>[['brigadeId'=>'team','toId'=>'private-b','status'=>'pending'],['brigadeId'=>'team','toId'=>'private-hidden','status'=>'accepted']]];
    file_put_contents($root.'/master-suite-data/suite.json',json_encode($suite));
    check(huAdTeamPartners($oneId,$records,$directory)===[],'pending and nonpublic partners are absent');
    $suite['invitations'][0]['status']='accepted';
    file_put_contents($root.'/master-suite-data/suite.json',json_encode($suite));
    $partners=huAdTeamPartners($oneId,$records,$directory);
    check(count($partners)===1&&$partners[0]['name']==='Fixture two','only accepted current public logo is projected');
    check(!str_contains(json_encode($partners),'private-'),'public team projection contains no account identifiers');
    check(count(huAdTeamPartners($twoId,$records,$directory))===1,'accepted relationship works from either side');
    $suite['brigades'][0]['active']=false;
    file_put_contents($root.'/master-suite-data/suite.json',json_encode($suite));
    check(huAdTeamPartners($oneId,$records,$directory)===[],'closed team immediately disappears');
    $id=str_repeat('a',32);
    masterFormValidate(['plan'=>'minimalista','listings'=>[['country'=>'HU','mediaIds'=>[$id],'websiteScreenshotMediaId'=>$id]]]);
    check(true,'owned selected screenshot survives normal draft policy');
    try{masterFormValidate(['plan'=>'minimalista','listings'=>[['websiteScreenshotMediaId'=>$id,'mediaIds'=>[]]]]);check(false,'foreign screenshot rejected');}
    catch(InvalidArgumentException){check(true,'foreign screenshot rejected');}
}finally{
    $iterator=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);
    foreach($iterator as $entry){if($entry->isDir())rmdir($entry->getPathname());else unlink($entry->getPathname());}rmdir($root);
}
