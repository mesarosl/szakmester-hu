<?php
declare(strict_types=1);
// Dedicated native-form entry point. Existing legacy submit.php remains untouched.
require_once __DIR__.'/hu-live-launch.php';
header('Cache-Control: no-store, private');
if(($_SERVER['REQUEST_METHOD']??'')!=='POST'){http_response_code(405);exit;}
huLiveLaunchWorkerAuthorize();
if(!huLiveLaunchWorkerWithinLimit()){http_response_code(429);header('Content-Type: application/json; charset=utf-8');echo '{"error":"Túl sok hirdetés. Próbálja meg később."}';exit;}
require_once __DIR__.'/worker-photo-core.php';
require __DIR__.'/worker-profile-submit-v1.php';
