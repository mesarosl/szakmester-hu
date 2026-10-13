<?php
declare(strict_types=1);
require __DIR__.'/core.php';
function check(bool $value,string $message): void {if(!$value)throw new RuntimeException($message);}
function rejects(callable $fn): void {try{$fn();}catch(InvalidArgumentException){return;}throw new RuntimeException('Expected rejection');}
$input=['version'=>1,'languages'=>[
 ['code'=>'de','spoken'=>'C1','written'=>'A2','listening'=>'B2','reading'=>'','motherTongue'=>false],
 ['code'=>'hu','spoken'=>'','written'=>'none','motherTongue'=>true],
 ['code'=>'tr','spoken'=>'C2','written'=>'B1','motherTongue'=>true],
],'contacts'=>[
 ['country'=>'DE','email'=>'public@example.invalid','phone'=>'+49 (151) 2345-6789','whatsapp'=>'','viber'=>'','consent'=>true],
 ['country'=>'HU','email'=>'other@example.invalid','phone'=>'','consent'=>true],
 ['country'=>'AT','email'=>'private@example.invalid','consent'=>false],
]];
$clean=advertiserDetailsValidate($input);
check($clean['contacts'][0]['phone']==='+4915123456789','Normalize format, not country prefix');
check($clean['languages'][0]['spoken']==='C1'&&$clean['languages'][0]['written']==='A2','Separate speaking and writing');
check($clean['languages'][1]['written']==='none','Mother tongue cannot infer literacy');
check(count(array_filter($clean['languages'],fn($l)=>$l['motherTongue']))===2,'Multiple mother tongues');
check(count(advertiserDetailsPublic($clean,'DE')['contacts'])===1,'Only viewer-market contacts');
check(advertiserDetailsPublic($clean,'AT')['contacts']===[],'No consent no public contact');
check(advertiserDetailsPublic($clean,'HU')['contacts'][0]['phone']==='','Email without phone');
$unknown=$input;$unknown['languages'][0]['spoken']='native';rejects(fn()=>advertiserDetailsValidate($unknown));
$unknown=$input;$unknown['languages'][]=$unknown['languages'][0];rejects(fn()=>advertiserDetailsValidate($unknown));
$unknown=$input;$unknown['contacts'][0]['phone']='+49<script>';rejects(fn()=>advertiserDetailsValidate($unknown));
$unknown=$input;$unknown['contacts'][0]['email']="evil@example.invalid\nBcc:other@example.invalid";rejects(fn()=>advertiserDetailsValidate($unknown));
$unknown=$input;$unknown['approved']=true;rejects(fn()=>advertiserDetailsValidate($unknown));
$snapshot=$clean;$clean['contacts'][0]['email']='changed@example.invalid';
check(advertiserDetailsPublic($snapshot,'DE')['contacts'][0]['email']==='public@example.invalid','Approval snapshot does not follow private draft edits');
check(advertiserDetailsPublic(null,'DE')['age']===null && !isset(advertiserDetailsPublic(null,'DE')['birthDate']),'Legacy records cannot invent age or disclose date');
$forged=['email'=>'public@example.invalid','advertiserDetails'=>$input,'workerAccountId'=>'forged','masterAccountId'=>'forged'];
advertiserDetailsAttachSubmission($forged,'worker');
check(!isset($forged['advertiserDetails'],$forged['workerAccountId'],$forged['masterAccountId']),'Anonymous legacy submissions cannot forge owner metadata');
$adult=$input;
$adult['birthDate']='1994-05-17';$adult['publicName']='Szaki név nélkül';
$adult['timezone']='Europe/Budapest';
$adult['availability']=[['day'=>1,'slots'=>[['from'=>'09:00','to'=>'12:00'],['from'=>'14:00','to'=>'18:00']]]];
$adult['contacts'][0]['social']=['https://www.instagram.com/example/'];
$adult=advertiserDetailsValidate($adult);advertiserDetailsReady($adult);
$public=advertiserDetailsPublic($adult,'DE');
check(!array_key_exists('birthDate',$public)&&!str_contains(json_encode($public),'1994-05-17'),'Public DTO never contains private birth date');
check($public['age']===advertiserDetailsAge('1994-05-17')&&$public['publicName']==='Szaki név nélkül','Chosen name and mandatory years, not identity name');
check($public['contacts'][0]['social']===['https://www.instagram.com/example/'],'Opted-in personal social profile survives public projection');
check(advertiserDetailsPublic($adult,'AT')['availability']===[],'Private unsconsented schedule not published');
$anonymous=$adult;$anonymous['publicName']='';advertiserDetailsReady(advertiserDetailsValidate($anonymous));
check(advertiserDetailsPublic($anonymous,'DE')['publicName']==='','No invented or registration name when anonymous');
$bad=$adult;$bad['birthDate']='1994-02-31';rejects(fn()=>advertiserDetailsValidate($bad));
$bad=$adult;$bad['birthDate']='';rejects(fn()=>advertiserDetailsReady(advertiserDetailsValidate($bad)));
$bad=$adult;$bad['availability']=[];rejects(fn()=>advertiserDetailsReady(advertiserDetailsValidate($bad)));
$bad=$adult;$bad['availability'][0]['slots'][1]['from']='11:30';rejects(fn()=>advertiserDetailsValidate($bad));
$bad=$adult;$bad['contacts'][0]['social']=['javascript:alert(1)'];rejects(fn()=>advertiserDetailsValidate($bad));
$bad=$adult;$bad['contacts'][0]['social']=['https://user:password@example.com'];rejects(fn()=>advertiserDetailsValidate($bad));
$emailOnly=$adult;$emailOnly['contacts']=[$adult['contacts'][1]];$emailOnly['availability']=[];$emailOnly['timezone']='';
advertiserDetailsReady(advertiserDetailsValidate($emailOnly));
echo "Language/contact contracts: independent levels, multiple native languages, email-only, market/privacy filtering, snapshot isolation and malformed-input rejection passed.\n";
echo "Anonymous-name, private birth-date/mandatory public age, alternative contacts, personal social URLs and reachable weekly windows contracts passed.\n";
