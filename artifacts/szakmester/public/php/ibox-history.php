<?php
declare(strict_types=1);
require_once __DIR__.'/ibox-store.php';

function iboxHistoryKey(string $question): string {
    return hash('sha256', trim((string)preg_replace('/[^\p{L}\p{N}]+/u',' ',iboxNorm($question))));
}
function iboxHistorySafe(string $text, int $limit): string {
    $text = strip_tags($text);
    $text = (string)preg_replace('/[\w.+-]+@[\w.-]+\.[a-z]{2,}/iu','[e-mail kitakarva]',$text);
    $text = (string)preg_replace('/(?:\+?\d[\d ()-]{7,}\d)/u','[telefonszám kitakarva]',$text);
    $text = (string)preg_replace('/(?:jelszó|jelszo|password|api[_ -]?key|token)\s*[:=]\s*\S+|Bearer\s+\S+|\b(?:sk|gsk)[_-][A-Za-z0-9_-]{10,}/iu','[titok kitakarva]',$text);
    $text = trim(substr($text,0,$limit));
    while ($text !== '' && !preg_match('//u',$text)) $text=substr($text,0,-1);
    return $text;
}
function iboxHistory(): array {
    return iboxRead('question-history',['recent'=>[],'frequent'=>[]]);
}
function iboxRecordQuestion(array $input, string $ip): void {
    $question=iboxHistorySafe(iboxText($input['question'] ?? '',2400),500);
    $answer=iboxHistorySafe(iboxText($input['answer'] ?? '',12000),8000);
    $request=iboxText($input['requestId'] ?? '',80);
    if (!preg_match('/^[a-zA-Z0-9_-]{8,80}$/D',$request) || $question==='' || $answer==='') throw new InvalidArgumentException('Hibás kérdésnapló.');
    iboxLocked(function() use ($question,$answer,$request,$input,$ip) {
        $history=iboxHistory();
        foreach ($history['recent'] as $row) if ($row['id']===$request) return;
        // Rate protection is separate from AI quota and never records a raw IP.
        $rate=iboxRead('learning-rate',['salt'=>bin2hex(random_bytes(32)),'minute'=>0,'ips'=>[],'count'=>0]);
        $minute=intdiv(time(),60);
        if ($rate['minute']!==$minute) {$rate['minute']=$minute;$rate['ips']=[];$rate['count']=0;}
        $hash=hash_hmac('sha256',$ip,$rate['salt']);
        if ($rate['count']>=100 || ($rate['ips'][$hash] ?? 0)>=12) throw new OverflowException('A kérdésnapló átmenetileg túlterhelt.');
        $rate['count']++;$rate['ips'][$hash]=($rate['ips'][$hash] ?? 0)+1;
        iboxWrite('learning-rate',$rate);
        $key=iboxHistoryKey($question);$now=gmdate('c');
        $source=in_array($input['source'] ?? '',['approved','groq','context','social','fallback'],true)?$input['source']:'fallback';
        $history['recent'][]=['id'=>$request,'group'=>$key,'at'=>$now,'question'=>$question,'answer'=>$answer,'source'=>$source];
        $history['recent']=array_slice($history['recent'],-100);
        $group=$history['frequent'][$key] ?? ['id'=>$key,'question'=>$question,'count'=>0,'firstAt'=>$now,'revision'=>0];
        $group['count']++;$group['lastAt']=$now;$group['answer']=$answer;$group['source']=$source;
        $history['frequent'][$key]=$group;
        if (count($history['frequent'])>500) {
            // Every one of the last 100 questions must remain editable.
            $recentGroups=array_fill_keys(array_column($history['recent'],'group'),true);
            uasort($history['frequent'],static fn($a,$b)=>
                (isset($recentGroups[$b['id']])<=>isset($recentGroups[$a['id']])) ?:
                ((!empty($b['correctedAnswer']))<=> (!empty($a['correctedAnswer']))) ?: ($b['count']<=>$a['count']) ?: strcmp($b['lastAt'],$a['lastAt']));
            $history['frequent']=array_slice($history['frequent'],0,500,true);
        }
        iboxWrite('question-history',$history);
    });
}

function iboxReviewQuestion(array $post, bool $publish): array {
    return iboxLocked(function() use ($post,$publish) {
        $history=iboxHistory();$id=(string)($post['history_id'] ?? '');
        $group=$history['frequent'][$id] ?? null;
        if (!$group) throw new InvalidArgumentException('A kérdés már nem található.');
        if ((string)($post['history_revision'] ?? '')!==(string)$group['revision'])
            throw new RuntimeException('Ezt a javítást közben másik ablakban módosították. Frissítsen a mentés előtt.');
        $review=iboxKnowledgeItem($post,'review');
        $question=$review['question'];
        $answer=$review['answer'];
        $state=iboxState();
        if ($publish) {
            if ((string)($post['revision'] ?? '')!==(string)$state['revision'])
                throw new RuntimeException('Közben módosult a tudástár. A beírt szöveget másolja ki, majd frissítsen.');
            $index=false;
            foreach ($state['items'] as $i=>$item) {
                if ($item['id']===($group['knowledgeId'] ?? '') || iboxHistoryKey($item['question'])===iboxHistoryKey($question)) {$index=$i;break;}
            }
            if ($index===false && count($state['items'])>=200) throw new InvalidArgumentException('A tudástár 200 kérdéses kerete betelt.');
            $item=iboxKnowledgeItem($post,$index===false?'':$state['items'][$index]['id']);
            if ($index===false) $state['items'][]=$item; else $state['items'][$index]=$item;
            $state['revision']++;
            iboxWrite('knowledge',$state);
            $group['knowledgeId']=$item['id'];
            $group['publishedAt']=gmdate('c');
        }
        $group['correctedQuestion']=$question;$group['correctedAnswer']=$answer;
        unset($review['id']);
        $group['reviewFields']=$review;
        $group['reviewedAt']=gmdate('c');$group['revision']++;
        $history['frequent'][$id]=$group;
        iboxWrite('question-history',$history);
        return $state;
    });
}
