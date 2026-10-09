<?php
declare(strict_types=1);
require __DIR__.'/core.php';
$n=0;
function check(bool $ok,string $name): void {global $n;if(!$ok)throw new RuntimeException($name);$n++;}
$a=['id'=>str_repeat('a',32),'role'=>'master','verified'=>true,'email'=>'a@example.invalid'];
$p=['accountId'=>$a['id'],'approved'=>true,'isActive'=>true,'country'=>'HU'];
check(sosApproved($a,[$p]),'approved owner');
check(!sosApproved($a,[$p+['x'=>true]] ,'RO'),'wrong country');
foreach (['active','isActive','approved','isApproved'] as $flag) check(!sosApproved($a,[array_merge($p,[$flag=>false])]),'revoked '.$flag);
check(!sosApproved(array_merge($a,['role'=>'worker']),[$p]),'wrong role');
check(!sosApproved(array_merge($a,['verified'=>false]),[$p]),'unverified');
check(!sosApproved(array_merge($a,['id'=>str_repeat('b',32)]),[$p]),'unowned profile');
$origin=['lat'=>47.5,'lng'=>19.04,'category'=>'csotores'];
$now=time();
$state=['standby'=>[$a['id']=>['lat'=>47.501,'lng'=>19.04,'enabled'=>true,'expiresAt'=>$now+60,'categories'=>['csotores']]]];
check(count(sosMatch($state,$origin,[$a],[$p],$now))===1,'near match');
$state['standby'][$a['id']]['lat']=46.0;
check(sosMatch($state,$origin,[$a],[$p],$now)===[],'outside 60km');
$state['standby'][$a['id']]['lat']=47.5;
$state['standby'][$a['id']]['expiresAt']=$now;
check(sosMatch($state,$origin,[$a],[$p],$now)===[],'expired standby');
$state['standby'][$a['id']]['expiresAt']=$now+60;
check(sosMatch($state,array_merge($origin,['category'=>'zarnyitas']),[$a],[$p],$now)===[],'wrong service');
check(abs(sosDistance($origin,$origin))<0.001,'same coordinate');
try {sosCoordinates(['lat'=>0,'lng'=>0]);check(false,'foreign coordinates');}catch(InvalidArgumentException $e){check(true,'foreign coordinates');}
echo "$n SOS eligibility and distance checks passed.\n";
