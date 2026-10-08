<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/fachmeister/public/php/country-public-listings.php';
$root=sys_get_temp_dir().'/country-cache-'.bin2hex(random_bytes(5));
mkdir($root);mkdir($root.'/admin-data-de');mkdir($root.'/data-de');
$admin=$root.'/admin-data-de';$data=$root.'/data-de';
file_put_contents($admin.'/.htaccess',"Require all denied\nDeny from all\n");
$rows=[['id'=>11,'name'=>'Fixture','title'=>'Fixture','countryCode'=>'DE','isApproved'=>true,'status'=>'approved',
 'category'=>'plumber','city'=>'Berlin','phone'=>'+493012345678','description'=>'Fixture description']];
file_put_contents($admin.'/approved-masters.json',json_encode($rows));
function ck(bool $v,string $label):void{if(!$v)throw new RuntimeException($label);echo"PASS: $label\n";}
try {
 $read=fn()=>cpl_public_listings_response('DE','GET',['type'=>'masters','id'=>'11'],$root);
 $first=$read();ck($first['status']===200&&count($first['body']['items'])===1,'original country projection accepted: '.json_encode($first));
 $second=$read();$third=$read();
 ck($first===$second&&$second===$third,'cold and cached profile response identical');
 ck(count(glob($admin.'/profile-public-*.json'))===1,'bounded full-country sanitized cache created');
 $lock=cpl_profile_lock($admin,LOCK_EX);
 $busy=$read();ck($busy['status']===429&&($busy['body']['code']??null)==='SYSTEM_BUSY','writer contention refuses cached profile immediately');
 flock($lock,LOCK_UN);fclose($lock);
 cpl_save_admin_profiles('de',$admin,$data,'masters',[]);
 $hidden=$read();ck($hidden['status']===200&&$hidden['body']['items']===[],'withdrawal invalidates earlier approval without stale fallback');
 ck(cpl_public_listings_response('DE','GET',['type'=>'masters','id'=>'xyz'],$root)['status']===400,'existing invalid-ID contract retained');
 ck(cpl_public_listings_response('DE','POST',['type'=>'masters'],$root)['status']===405,'existing method contract retained');
} finally {
 foreach([$admin,$data]as$dir){foreach(glob($dir.'/{*,.*}',GLOB_BRACE)as$p)if(is_file($p))unlink($p);rmdir($dir);}rmdir($root);
}
