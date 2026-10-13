<?php
declare(strict_types=1);
define('PUBLIC_WORKERS_TEST_MODE', true);
require __DIR__.'/../../artifacts/szakmester/public/php/public-workers.php';
$base=['id'=>1,'displayName'=>'Anonim teszt','isApproved'=>true,'publicSearchConsent'=>true,
    'publicProfileVersion'=>2,'categorySlugs'=>['villanyszerelo'],'experienceCategorySlugs'=>['asztalos'],
    'workTypes'=>['part'],'workCountries'=>['HU'],'workCounties'=>['Pest'],'workerStatus'=>'other',
    'bio'=>'Jóváhagyott nyilvános bemutatkozás.','approvedAt'=>'2026-10-01T10:00:00Z',
    'email'=>'private@example.test','legalName'=>'Privát valódi név','dateOfBirth'=>'1980-01-01'];
$checks=0;
function pmp_assert(bool $ok,string $label):void{global $checks;if(!$ok)throw new RuntimeException($label);$checks++;}
$countries=['HU'=>true];
pmp_assert(filterPublicWorkers([$base],['category'=>'villanyszerelo','professionMode'=>'desired'],$countries)['total']===1,'desired profession match');
pmp_assert(filterPublicWorkers([$base],['category'=>'asztalos','professionMode'=>'desired'],$countries)['total']===0,'experience does not masquerade as desired');
pmp_assert(filterPublicWorkers([$base],['category'=>'asztalos','professionMode'=>'experience'],$countries)['total']===1,'experience match');
pmp_assert(filterPublicWorkers([$base],['category'=>'villanyszerelo','professionMode'=>'experience'],$countries)['total']===0,'desired does not masquerade as experience');
$later=array_replace($base,['id'=>2,'displayName'=>'Z teszt','approvedAt'=>'2026-10-12T10:00:00Z']);
$result=filterPublicWorkers([$base,$later],['sort'=>'latest','limit'=>1],$countries);
pmp_assert($result['total']===2&&$result['items'][0]['id']===2,'latest selected before limiting');
pmp_assert(filterPublicWorkers([$base,$later],['id'=>'2'],$countries)['items'][0]['id']===2,'safe public detail id');
foreach(['isApproved'=>false,'publicSearchConsent'=>false,'isActive'=>false,'rejected'=>true]as$key=>$value)
    pmp_assert(filterPublicWorkers([array_replace($base,[$key=>$value])],[],$countries)['total']===0,'withdrawn or private profile excluded');
$json=json_encode($result);
foreach(['private@example.test','Privát valódi név','1980-01-01']as$private)
    pmp_assert(!str_contains($json,$private),'private field excluded');
echo "PASS: $checks public member projection/filter assertions\n";
passthru(escapeshellarg(PHP_BINARY).' '.escapeshellarg(__DIR__.'/native-server-tests.php'),$status);
exit($status);
