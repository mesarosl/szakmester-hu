<?php
declare(strict_types=1);
define('HU_PUBLIC_MASTERS_LIBRARY_ONLY',true);
define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
require __DIR__.'/../../artifacts/szakmester/public/php/hu-public-masters.php';
function check(bool $condition,string $name):void {if(!$condition)throw new RuntimeException($name);echo "PASS ".$name."\n";}
$categories=[];for($i=1;$i<=20;$i++)$categories[]=['name'=>'Nyilvános szakma '.$i,'slug'=>'szakma-'.$i];
$row=['id'=>'test','name'=>'TESZT – nem publikált','category'=>'Szakma','description'=>str_repeat('Teljes bemutatkozás. ',100),
    'categories'=>$categories,'phones'=>['+36123456789','+36234567890'],'whatsapp'=>'+36123456789','viber'=>'+36234567890',
    'messenger'=>'https://m.me/SzakMesterOnline','workingHours'=>'Hétfő–péntek 9–16',
    'billingEmail'=>'private@example.invalid','accountEmail'=>'private@example.invalid','birthDate'=>'1980-01-01',
    'googleConsent'=>false,'googlePlaceUrl'=>'https://www.google.com/maps?query=Budapest','publicAddress'=>'PRIVÁT CÍM',
    'googleRating'=>5];
$safe=huPublicMasterRows([$row],[])[0];
check(count($safe['categories'])===20,'all twenty declared public categories');
check(count($safe['phones'])===2,'all public telephone numbers');
check($safe['description']===trim($row['description']),'complete long description');
$aliases=$row;
$aliases['socialContent']=['tiktok'=>'https://www.tiktok.com/@fixture','facebook'=>'https://facebook.com/fixture','privateNote'=>'DO NOT PUBLISH'];
$aliases['socials']=['instagram'=>'https://instagram.com/fixture'];
$projected=huPublicMasterRows([$aliases],[])[0];
check(count($projected['socials'])===3&&isset($projected['socials']['tiktok'],$projected['socials']['facebook'],$projected['socials']['instagram']),'both approved public social profile aliases survive projection');
check(!str_contains(json_encode($projected),'DO NOT PUBLISH'),'unknown social fields are not public');
check($safe['google']['mapQuery']===''&&$safe['google']['placeUrl']===''&&$safe['google']['rating']===null,'Google opt-out suppresses location and unverified rating');
check(!str_contains(json_encode($safe),'private@example')&&!array_key_exists('birthDate',$safe),'no private billing/email/birth data');
$row['advertiserDetails']=['contacts'=>[['country'=>'HU','consent'=>true,'email'=>'ad-public@example.invalid']]];
$separate=huPublicMasterRows([$row],[])[0];
check($separate['email']==='ad-public@example.invalid','advertisement email is used, never registration or billing email');
huAdValidateGoogleListing(['googleConsent'=>true,'googlePlaceUrl'=>'https://maps.app.goo.gl/test','publicAddress'=>'Publikus hely']);
try{huAdValidateGoogleListing(['googleConsent'=>'true']);throw new RuntimeException('invalid consent accepted');}catch(InvalidArgumentException){echo "PASS strict Google consent\n";}
try{huAdValidateGoogleListing(['googleRating'=>5]);throw new RuntimeException('unverified rating accepted');}catch(InvalidArgumentException){echo "PASS user-supplied Google rating rejected\n";}
$demo=huPublicMasterRows([],[['id'=>'EXAMPLE','country'=>'hu','publicStatus'=>'published','brand'=>'szakmester.hu','categoryName'=>'Példakategória']])[0];
check($demo['whatsapp']===$demo['phone']&&$demo['viber']===$demo['phone'],'owner-authorized shared telephone/Viber/WhatsApp');
check(count($demo['gallery'])===3&&!in_array(false,array_column($demo['gallery'],'isDemo'),true),'gallery pictures explicitly marked demo, not real references');
check($demo['google']['rating']===null,'no invented company Google rating');
check($demo['socials']['instagram']==='https://www.instagram.com/szakmester/','own Instagram profile is public and active');
check(!isset($safe['socials']['instagram']),'own Instagram never fills an unrelated member profile');
check(count($demo['openingHours'])===7,'own ads publish all seven opening days');
foreach(array_slice($demo['openingHours'],0,5) as $day)
    check($day['sessions']===[['from'=>'09:00','to'=>'12:00'],['from'=>'14:00','to'=>'18:00']],'own weekday split schedule '.$day['day']);
check($demo['openingHours'][5]['sessions']===[['from'=>'09:00','to'=>'11:00']]&&$demo['openingHours'][6]['closed']===true,'Saturday morning and Sunday closed');
check($demo['customerService']['channels']===['phone','email'],'own customer service only telephone and email');
check(!isset($safe['customerService'])&&!isset($safe['openingHours']),'own schedule never fills missing member hours');
check($demo['sampleLocation']['address']==='1051 Budapest, Széchenyi István tér','owner-authorized Budapest sample location');
check($demo['google']['isSample']===true&&$demo['google']['consent']===true&&$demo['google']['mapQuery']===$demo['sampleLocation']['address'],'sample location permits the map only');
check($demo['google']['rating']===null&&$demo['google']['placeUrl']==='','sample map never claims a Google business or review');
check($demo['publicAddress']!==$demo['sampleLocation']['address']&&!isset($safe['sampleLocation']),'sample address is not a registered company address or a member default');
require_once __DIR__.'/../../artifacts/szakmester/public/php/master-onboarding-core.php';
$draft=['version'=>1,'plan'=>'minimalista','business'=>[],'listings'=>[['country'=>'HU','categorySlugs'=>['szakma'],'googleConsent'=>true,'googlePlaceUrl'=>'https://www.google.com/maps?query=Budapest','publicAddress'=>'Publikus hely']],'video'=>[],'terms'=>[]];
$validated=masterOnboardingValidateDraft($draft);
check($validated['listings'][0]['googleConsent']===true&&$validated['listings'][0]['publicAddress']==='Publikus hely','Google consent and explicit public address survive draft validation');
$draft['listings'][0]['googleConsent']=false;
check(masterOnboardingValidateDraft($draft)['listings'][0]['googleConsent']===false,'Google approval can be withdrawn in new submitted snapshot');
