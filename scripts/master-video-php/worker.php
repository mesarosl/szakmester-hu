<?php
declare(strict_types=1);
require_once __DIR__.'/../../artifacts/szakmester/public/php/video/autoload.php';
use Szakmester\Video\DomainContext;
use Szakmester\Video\VideoJobService;
use Szakmester\Video\VideoGeneratorService;
use Szakmester\Video\BrandLogo;
try {
    if (PHP_SAPI!=='cli') throw new RuntimeException('CLI_ONLY');
    $payload=json_decode(file_get_contents($argv[2]??''),true,32,JSON_THROW_ON_ERROR);
    if (($argv[1]??'')==='validate') {
        $job=$payload['job'];
        $current=hash_equals($job['sourceHash'],VideoJobService::sourceHash($payload['state'],$job['country']))
            && ($payload['state']['draft']['video']['mediaConsent']??false)===true;
        echo json_encode(['current'=>$current]); exit;
    }
    $context=new DomainContext($payload['job']['domain'],$payload['job']['country']);
    $font=__DIR__.'/fonts/DejaVuSans-Bold.ttf';
    BrandLogo::write($context,$font,$payload['assetDirectory'].'/brand.png');
    $renderer=new VideoGeneratorService('ffmpeg', $payload['width']??1080,$payload['height']??1920,$payload['fps']??25,$font);
    $result=$renderer->render($payload['job'],$payload['assetDirectory'],$payload['catalogue'],$payload['musicDirectory'],$payload['outputDirectory']);
    echo json_encode(['ok'=>true,'video'=>$result]);
} catch (Throwable $error) {
    echo json_encode(['ok'=>false,'error'=>preg_match('/^[A-Z_]+$/D',$error->getMessage())?$error->getMessage():'VIDEO_WORKER_FAILED']);
    exit(1);
}