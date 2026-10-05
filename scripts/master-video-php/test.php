<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/video/autoload.php';
require __DIR__.'/../../artifacts/szakmester/public/php/master-onboarding-core.php';
use Szakmester\Video\DomainContext;
use Szakmester\Video\VideoRepository;
use Szakmester\Video\VideoJobService;
use Szakmester\Video\VideoGeneratorService;
use Szakmester\Video\BrandLogo;
function checkVideo(bool $ok,string $message): void { if (!$ok) throw new RuntimeException($message); }
function rejectedVideo(callable $fn,string $message): void { try{$fn();}catch(Throwable){return;}throw new RuntimeException($message); }
$root=sys_get_temp_dir().'/php-video-tests-'.bin2hex(random_bytes(8));mkdir($root,0700);
$private=$root.'/private';mkdir($private,0700);
putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR='.$private);
$owner=str_repeat('a',32);
try {
    foreach (\Szakmester\Video\MARKETS as $domain=>$market) foreach($market['countries'] as $country) {
        $context=new DomainContext('www.'.$domain.':443',$country);
        checkVideo($context->country===$country&&$context->domain===$domain,'Domain/country lookup');
        checkVideo(count($context->styles())===7&&count($context->labels())===18,'Localized dictionary');
        checkVideo($context->musicKey('traditional')==='traditional_'.$country,'Traditional mapping');
    }
    checkVideo((new DomainContext('mojmajstor.eu','SRB'))->country==='RS','Serbian alias');
    foreach(['evil.example','https://szakmester.hu','szakmester.hu.evil','szakmester.hu:8080',"szakmester.hu\r\nx"] as $bad)
        rejectedVideo(fn()=>new DomainContext($bad),'Untrusted hostname accepted');
    rejectedVideo(fn()=>new DomainContext('fachmeister.eu','HU'),'Foreign country accepted');
    rejectedVideo(fn()=>(new DomainContext('fachmeister.eu'))->musicKey('traditional'),'Ambiguous traditional country');
    $state=['draft'=>['version'=>1,'plan'=>'profi','business'=>['taxNumber'=>'PRIVATE-NEVER-RENDER'],
        'listings'=>[['country'=>'HU','displayName'=>'Minta Mester','street'=>'Minta utca','houseNumber'=>'1','zip'=>'1000','city'=>'Minta','phones'=>['+36000000000']],
            ['country'=>'IT','displayName'=>'Maestro esempio','street'=>'Via prova','houseNumber'=>'2','zip'=>'00100','city'=>'Roma','phones'=>['+39000000000']]],
        'video'=>['mediaConsent'=>false,'musicStyle'=>'traditional','commentConsent'=>false]],'media'=>[]];
    $dir=masterOnboardingDirectory($owner);
    for($i=1;$i<=6;$i++) {
        $id=str_repeat(dechex($i),32);$file=$id.'.webp';
        $image=imagecreatetruecolor(180,320);$color=imagecolorallocate($image,25*$i,30,130);imagefill($image,0,0,$color);imagewebp($image,$dir.'/'.$file);imagedestroy($image);
        $state['media'][]=['id'=>$id,'file'=>$file,'kind'=>'photo'];
    }
    masterOnboardingWithDraft($owner,static function(&$s)use($state){$s=$state;return[true,true];});
    $repository=new VideoRepository($private.'/video-jobs');$service=new VideoJobService($repository);
    $input=['country'=>'IT','profileMediaId'=>$state['media'][0]['id'],'referenceMediaIds'=>array_column(array_slice($state['media'],1,3),'id'),
        'selectedMusicStyle'=>'traditional','videoConsent'=>true,'commentConsent'=>false];
    rejectedVideo(fn()=>$service->create($owner,new DomainContext('szakmester.hu'),array_replace($input,['videoConsent'=>false])),'Consent required');
    rejectedVideo(fn()=>$service->create($owner,new DomainContext('szakmester.hu'),array_replace($input,['profileMediaId'=>str_repeat('f',32)])),'Ownership required');
    $job=$service->create($owner,new DomainContext('szakmester.hu'),$input);
    checkVideo($job['domain']==='mastrolavoro.it'&&$job['language']==='it'&&$job['musicKey']==='traditional_IT','Destination differs from origin');
    checkVideo(!str_contains(json_encode($job),'PRIVATE-NEVER-RENDER'),'Private billing leaked');
    $fresh=masterOnboardingWithDraft($owner,static fn(&$s)=>[$s,false]);
    checkVideo($service->visible($job,$fresh)['status']==='queued','Queued record');
    rejectedVideo(fn()=>$repository->owned($job['id'],str_repeat('b',32),'szakmester.hu'),'Non-owner accepted');
    rejectedVideo(fn()=>$service->approve($job['id'],$owner,new DomainContext('szakmester.hu'),$fresh),'Unfinished approval accepted');
    $font=__DIR__.'/fonts/DejaVuSans-Bold.ttf';
    $renderer=new VideoGeneratorService('ffmpeg',180,320,5,$font);
    rejectedVideo(fn()=>$renderer->render($job,$dir,[],$root,$repository->directory()),'Missing licensed music allowed');
    $music=$root.'/test-tone.wav';
    $proc=proc_open(['ffmpeg','-hide_banner','-loglevel','error','-f','lavfi','-i','sine=frequency=440:duration=45','-y',$music],
        [0=>['file','/dev/null','r'],1=>['file','/dev/null','w'],2=>['file','/dev/null','w']],$pipes);
    checkVideo(proc_close($proc)===0,'Synthetic test audio');
    $catalogue=['traditional_IT'=>['file'=>'test-tone.wav','commercialUse'=>true,'previewAllowed'=>true,'licenseEvidence'=>'Self-created synthetic CI tone; not production music']];
    BrandLogo::write(new DomainContext($job['domain'],$job['country']),$font,$dir.'/brand.png');
    $result=$renderer->render($job,$dir,$catalogue,$root,$repository->directory());
    $movie=$repository->directory().'/'.$job['id'].'.mp4';
    $probe=proc_open(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_name,width,height','-of','json',$movie],
        [0=>['file','/dev/null','r'],1=>['pipe','w'],2=>['file','/dev/null','w']],$pipes);
    $info=json_decode(stream_get_contents($pipes[1]),true);fclose($pipes[1]);checkVideo(proc_close($probe)===0,'ffprobe failed');
    checkVideo(abs((float)$info['format']['duration']-45)<.1,'Duration must be 45 seconds');
    checkVideo($info['streams'][0]['width']===180&&$info['streams'][0]['height']===320&&$info['streams'][1]['codec_name']==='aac','Portrait H264/AAC');
    $ready=$repository->update($job['id'],static function($r){$r['status']='ready';$r['generatedVideoPath']=$r['id'].'.mp4';return $r;});
    $approved=$service->approve($job['id'],$owner,new DomainContext('szakmester.hu'),$fresh);
    checkVideo($approved['approvedByOwner']===true&&$approved['autoPublishEnabled']===false,'Approval must not publish');
    $fresh['draft']['listings'][1]['displayName']='Changed';
    checkVideo($service->visible($ready,$fresh)['status']==='canceled','Changed source must hide old video');
    rejectedVideo(fn()=>$service->approve($job['id'],$owner,new DomainContext('szakmester.hu'),$fresh),'Stale video approval');
    $fresh=masterOnboardingWithDraft($owner,static fn(&$s)=>[$s,false]);$fresh['draft']['video']['mediaConsent']=false;
    checkVideo($service->visible($ready,$fresh)['videoUrl']===null,'Consent revocation must hide video');
    checkVideo($result['autoPublishEnabled']===false,'Social must stay off');
    echo "PASS: 13 national contexts; consent and ownership; private fields; 45-second 9:16 H264/AAC FFmpeg render; approval and revocation.\n";
} finally {
    $files=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);
    foreach($files as $file) $file->isDir()?rmdir($file->getPathname()):unlink($file->getPathname());
    rmdir($root);
}