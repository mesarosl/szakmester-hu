<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/admin-moderation-core.php';
$dir=sys_get_temp_dir().'/hu-moderation-'.bin2hex(random_bytes(8));
mkdir($dir,0700);
$file=$dir.'/fixture.json';
function verify(bool $ok,string $name):void {if(!$ok)throw new RuntimeException($name);echo "PASS $name\n";}
try {
    file_put_contents($file,json_encode([['id'=>'1','name'=>'Fixture A'],['id'=>2,'name'=>'Fixture B','isApproved'=>true]]));
    $result=huAdminModerateFile($file,'1','reject','Javítandó szöveg',['szoveg']);
    $rows=json_decode(file_get_contents($file),true);
    verify($result['changed']&&$rows[0]['status']==='rejected'&&$rows[1]['isApproved']===true,'string ID rejection persists and preserves unrelated row');
    verify(huAdminModerateFile($file,'1','reject','Javítandó szöveg')['changed']===false,'repeat rejection is idempotent');
    huAdminModerateFile($file,'2','reject','Visszavonva');
    verify(json_decode(file_get_contents($file),true)[1]['isApproved']===false,'worker approval is actually revoked');
    huAdminModerateFile($file,'1','delete');
    verify(count(json_decode(file_get_contents($file),true))===1,'delete actually removes exactly selected row');
    $before=file_get_contents($file);
    try {huAdminModerateFile($file,'999','delete');throw new RuntimeException('Missing ID accepted');}
    catch(InvalidArgumentException) {verify(file_get_contents($file)===$before,'missing record never reports successful deletion');}
    try {huAdminModerateFile($file,'2','reject');throw new RuntimeException('Blank reason accepted');}
    catch(InvalidArgumentException) {verify(file_get_contents($file)===$before,'reason is required before any write');}
    file_put_contents($file,'{broken');
    try {huAdminModerateFile($file,'2','delete');throw new RuntimeException('Corrupt store overwritten');}
    catch(JsonException) {verify(file_get_contents($file)==='{broken','corrupt store is never overwritten');}
    verify(huAdminModerationToken('fixture-a')!==huAdminModerationToken('fixture-b'),'CSRF is bound to authenticated cookie');
} finally {foreach(glob($dir.'/*') as $path)unlink($path);foreach(glob($dir.'/.*') as $path)if(is_file($path))unlink($path);rmdir($dir);}
