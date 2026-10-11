<?php
declare(strict_types=1);
require __DIR__.'/../../public/php/master-registration-admin-core.php';
$dir=sys_get_temp_dir().'/registration-admin-test-'.bin2hex(random_bytes(8));
mkdir($dir,0700);
putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR='.$dir);
function assertAdminDraft(bool $condition,string $message): void { if (!$condition) throw new RuntimeException($message); }
try {
    $account=['id'=>str_repeat('a',32),'email'=>'test@example.invalid'];
    $draft=['version'=>1,'plan'=>'profi','business'=>['companyName'=>'Original company','taxNumber'=>'123','registeredAddress'=>'Address','phones'=>['+3612345678']],
        'listings'=>[['country'=>'HU','displayName'=>'Original public name','longBio'=>'Original advertisement','categorySlugs'=>['villanyszerelo']]],
        'video'=>['mediaConsent'=>false],'terms'=>['accepted'=>true,'version'=>MASTER_REGISTRATION_TERMS]];
    $row=registrationSubmit($account,masterOnboardingValidateDraft($draft),'HU');
    $token=registrationEditVersion($row);
    $edited=$row['draft'];
    $edited['business']['companyName']='Corrected company';
    $edited['listings'][0]['longBio']='Corrected advertisement';
    $edited['plan']='maximalista'; $edited['terms']['accepted']=false; $edited['video']['mediaConsent']=true;
    $saved=registrationAdminSaveDraft($row['id'],$edited,$token,'Corrected company and text','owner');
    assertAdminDraft($saved['draft']['business']['companyName']==='Corrected company','Company must persist');
    assertAdminDraft($saved['draft']['listings'][0]['longBio']==='Corrected advertisement','Ad text must persist');
    assertAdminDraft($saved['submittedDraft']['listings'][0]['longBio']==='Original advertisement','Original submission must remain intact');
    assertAdminDraft($saved['draft']['plan']==='profi' && $saved['draft']['terms']['accepted']===true
        && $saved['draft']['video']['mediaConsent']===false,'Protected fields must remain intact');
    assertAdminDraft($saved['status']==='pending' && registrationCampaign('HU')['remaining']===600,'Editing must not activate or consume quota');
    try { registrationAdminSaveDraft($row['id'],$edited,$token,'Stale overwrite','owner'); throw new RuntimeException('Stale overwrite accepted'); }
    catch (InvalidArgumentException) {}
    $reloaded=registrationApplication($account['id'],'HU');
    assertAdminDraft($reloaded['draft']['listings'][0]['longBio']==='Corrected advertisement','Reload must show saved text');
    echo "Admin correction, preservation and conflict checks passed\n";
} finally {
    foreach(glob($dir.'/*') ?: [] as $file) unlink($file);
    rmdir($dir); putenv('WORKER_ACCOUNT_TEST_STORAGE_DIR');
}
