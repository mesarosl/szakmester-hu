<?php
declare(strict_types=1);
$dir=sys_get_temp_dir().'/ibox-history-'.bin2hex(random_bytes(6));
putenv('IBOX_TEST_DIR='.$dir);
require __DIR__.'/../../artifacts/szakmester/public/php/ibox-history.php';
$checks=0;
function check(bool $ok,string $why): void {global $checks;if(!$ok)throw new RuntimeException($why);$checks++;}
function rejects(callable $fn): void {try{$fn();}catch(RuntimeException|InvalidArgumentException $e){check(true,'rejected');return;}throw new RuntimeException('Expected rejection');}
function resetRate(): void {iboxLocked(function(){if(is_file(iboxDir().'/learning-rate.json'))unlink(iboxDir().'/learning-rate.json');});}
try {
    check(iboxHistory()===['recent'=>[],'frequent'=>[]],'no invented old questions');
    for($i=0;$i<120;$i++) {
        if($i%50===0)resetRate();
        iboxRecordQuestion(['requestId'=>'record-'.str_pad((string)$i,8,'0',STR_PAD_LEFT),'question'=>'Kérdés sorszáma '.$i.'?','answer'=>'Eredeti válasz '.$i,'source'=>'fallback'],'test-ip-'.$i);
    }
    $history=iboxHistory();
    check(count($history['recent'])===100,'exactly last 100 retained');
    check($history['recent'][0]['question']==='Kérdés sorszáma 20?','oldest discarded');
    $q='Hogyan regisztrálhatok tesztelés közben?';
    $data=['requestId'=>'repeated-0001','question'=>$q,'answer'=>'Eredeti, nem javított válasz.','source'=>'context'];
    resetRate();iboxRecordQuestion($data,'test-ip');
    iboxRecordQuestion($data,'test-ip');
    $key=iboxHistoryKey($q);
    check(iboxHistory()['frequent'][$key]['count']===1,'retry does not inflate frequency');
    $data['requestId']='repeated-0002';$data['question']='hogyan REGISZTRALHATOK teszteles kozben!!!';
    iboxRecordQuestion($data,'test-ip');
    check(iboxHistory()['frequent'][$key]['count']===2,'case accents punctuation grouped');
    $post=['ai_action'=>'history_save','history_id'=>$key,'history_revision'=>'0','revision'=>'0',
        'question'=>$q,'answer'=>'A javított, ellenőrzött válasz.','keywords'=>'regisztralhatok, teszteles','who'=>'anna','label'=>'','path'=>'','active'=>'on'];
    unset($post['active']);
    iboxReviewQuestion($post,false);
    check(iboxState()['revision']===0,'private correction does not publish');
    check(iboxHistory()['frequent'][$key]['correctedAnswer']===$post['answer'],'correction persists');
    check(iboxHistory()['frequent'][$key]['reviewFields']['active']===false,'unchecked active persists in private review');
    check(iboxHistory()['frequent'][$key]['reviewFields']['keys']===['regisztralhatok','teszteles'],'custom keywords persist in private review');
    function isAdmin(): bool {return true;}
    function h($text): string {return htmlspecialchars((string)$text,ENT_QUOTES,'UTF-8');}
    $aiState=iboxState();$aiHistory=iboxHistory();$aiCsrf='test';$aiError='';$aiMessage='';$aiConfigured=false;
    $_GET=['review'=>$key];$_POST=[];
    ob_start();require __DIR__.'/../../artifacts/szakmester/public/admin/ai-panel.php';$html=ob_get_clean();
    preg_match('/data-ai-review>(.*?)<\/section>/s',$html,$rendered);
    check(!empty($rendered[1]),'review form renders');
    preg_match('/name="active"([^>]*)>/',$rendered[1],$checkbox);
    check(!str_contains($checkbox[1],'checked'),'reload does not activate private correction');
    check(str_contains($rendered[1],'regisztralhatok, teszteles'),'reload keeps selected keywords');
    check(iboxHistory()['recent'][98]['answer']==='Eredeti, nem javított válasz.','original shown answer preserved');
    rejects(fn()=>iboxReviewQuestion($post,false));
    $post['history_revision']='1';
    $post['active']='on';
    $state=iboxReviewQuestion($post,true);
    check(count($state['items'])===9,'approved question added');
    check(str_contains(json_encode(iboxPublic($state),JSON_UNESCAPED_UNICODE),$post['answer']),'published answer exposed in approved knowledge');
    $id=iboxHistory()['frequent'][$key]['knowledgeId'];
    $post['history_revision']='2';$post['revision']='1';$post['answer']='Második javítás.';
    $state=iboxReviewQuestion($post,true);
    check(count($state['items'])===9,'repeated approval updates instead of duplicates');
    check(iboxHistory()['frequent'][$key]['knowledgeId']===$id,'stable knowledge relationship');
    rejects(fn()=>iboxReviewQuestion($post,true));
    check(!str_contains(json_encode(iboxPublic($state)),'recent'),'history not exposed in public knowledge');
    $safe=iboxHistorySafe('Cím: test@example.test, tel: +36 30 123 4567 jelszó: topsecret gsk_abcdefghijklmno',8000);
    check(!str_contains($safe,'test@example')&&!str_contains($safe,'123 4567')&&!str_contains($safe,'topsecret')&&!str_contains($safe,'abcdefghijk'),'obvious personal data and secrets redacted');
    check(!str_contains(file_get_contents($dir.'/learning-rate.json'),'test-ip'),'rate limiter never stores raw IP');
    // Fill the frequency cache; all retained recent records must still be editable.
    $h=iboxHistory();
    for($i=0;$i<500;$i++) {
        $id2=hash('sha256','old-'.$i);
        $h['frequent'][$id2]=['id'=>$id2,'question'=>'Régi '.$i,'count'=>500,'lastAt'=>gmdate('c'),'correctedAnswer'=>'Régi javítás','revision'=>0];
    }
    iboxLocked(fn()=>iboxWrite('question-history',$h));
    resetRate();iboxRecordQuestion(['requestId'=>'new-over-cap','question'=>'Új szerkeszthető kérdés?','answer'=>'Új válasz.'],'test-ip');
    $h=iboxHistory();check(count($h['frequent'])===500,'frequency storage bounded');
    foreach($h['recent'] as $r)check(isset($h['frequent'][$r['group']]),'every recent question editable');
    echo "I-Box question history: $checks checks passed.\n";
} finally {
    if(is_dir($dir)){foreach(scandir($dir) as $file)if($file!=='.'&&$file!=='..')unlink($dir.'/'.$file);rmdir($dir);}
}
