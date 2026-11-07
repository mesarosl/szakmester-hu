<?php
declare(strict_types=1);

function iboxDir(): string {
    return getenv('IBOX_TEST_DIR') ?: dirname(__DIR__).'/admin-data/ibox-private';
}
function iboxRead(string $name, ?array $default = null): array {
    $path = iboxDir().'/'.$name.'.json';
    if (!is_file($path)) {
        if ($default !== null) return $default;
        throw new RuntimeException('A szükséges AI-adat nem érhető el.');
    }
    $value = json_decode((string)file_get_contents($path), true, 64, JSON_THROW_ON_ERROR);
    if (!is_array($value)) throw new RuntimeException('Hibás AI-adatfájl.');
    return $value;
}
function iboxState(): array {
    return iboxRead('knowledge', ['revision'=>0, 'settings'=>['aiEnabled'=>true,'dailyLimit'=>80],
        'items'=>json_decode((string)file_get_contents(__DIR__.'/ibox-seed.json'), true, 64, JSON_THROW_ON_ERROR)]);
}
function iboxLocked(callable $callback): mixed {
    $dir = iboxDir();
    if (!is_dir($dir) && !mkdir($dir, 0700, true) && !is_dir($dir)) throw new RuntimeException('Az AI-adattár nem hozható létre.');
    if (!is_file($dir.'/.htaccess') && file_put_contents($dir.'/.htaccess',"Require all denied\n",LOCK_EX) === false)
        throw new RuntimeException('Az AI-adattár védelme nem állítható be.');
    $lock = fopen($dir.'/write.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('Az AI-adattár zárolása sikertelen.');
    try { return $callback(); } finally { flock($lock, LOCK_UN); fclose($lock); }
}
function iboxWrite(string $name, array $value): void {
    $bytes = json_encode($value, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR);
    $tmp = tempnam(iboxDir(), '.ibox-');
    if ($tmp === false) throw new RuntimeException('Az AI-mentés nem indítható.');
    try {
        if (file_put_contents($tmp, $bytes) !== strlen($bytes) || !chmod($tmp,0600)
            || !rename($tmp, iboxDir().'/'.$name.'.json')) throw new RuntimeException('Az AI-mentés sikertelen.');
    } finally { if (is_file($tmp)) unlink($tmp); }
}
function iboxNorm(string $s): string {
    return strtolower(strtr($s, ['á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ö'=>'o','ő'=>'o','ú'=>'u','ü'=>'u','ű'=>'u',
        'Á'=>'a','É'=>'e','Í'=>'i','Ó'=>'o','Ö'=>'o','Ő'=>'o','Ú'=>'u','Ü'=>'u','Ű'=>'u']));
}
function iboxText(mixed $input, int $max, bool $required = true): string {
    if (!is_string($input)) throw new InvalidArgumentException('Szöveges mező szükséges.');
    $s = trim($input);
    if (($required && $s === '') || !preg_match('//u',$s) || strlen($s)>$max) throw new InvalidArgumentException('Üres vagy túl hosszú mező.');
    return $s;
}
function iboxKnowledgeItem(array $post, string $id): array {
    $keys = array_values(array_unique(array_filter(array_map(fn($s)=>iboxNorm(trim($s)),
        explode(',',iboxText($post['keywords'] ?? '',500))))));
    if (!$keys || count($keys)>30) throw new InvalidArgumentException('Adjon meg 1–30 keresőkifejezést.');
    foreach ($keys as $k) if (strlen($k)<3) throw new InvalidArgumentException('A keresőkifejezések legalább 3 karakteresek legyenek.');
    $path = iboxText($post['path'] ?? '',180,false);
    if ($path !== '' && !preg_match('~^[a-z0-9][a-z0-9/_-]*$~D',$path)) throw new InvalidArgumentException('Csak belső útvonal adható meg, például: tippek-trukkok.');
    $item = ['id'=>$id ?: bin2hex(random_bytes(12)), 'question'=>iboxText($post['question'] ?? '',500),
        'answer'=>iboxText($post['answer'] ?? '',8000), 'keys'=>$keys,
        'who'=>($post['who'] ?? '')==='illes'?'illes':'anna',
        'label'=>iboxText($post['label'] ?? '',120,false),'path'=>$path,'active'=>isset($post['active'])];
    if (($item['path']==='') !== ($item['label']==='')) throw new InvalidArgumentException('A link feliratát és útvonalát együtt töltse ki, vagy mindkettőt hagyja üresen.');
    return $item;
}
function iboxSave(array $post): array {
    return iboxLocked(function() use ($post) {
        $state = iboxState();
        if (!isset($post['revision']) || (string)$state['revision'] !== (string)$post['revision'])
            throw new RuntimeException('Közben másik ablakban módosult a tudásanyag. Frissítse az oldalt, mielőtt újra ment.');
        $action = $post['ai_action'] ?? '';
        if ($action === 'settings') {
            $limit = filter_var($post['dailyLimit'] ?? null,FILTER_VALIDATE_INT,['options'=>['min_range'=>1,'max_range'=>200]]);
            if ($limit === false) throw new InvalidArgumentException('A napi keret 1 és 200 közötti egész szám legyen.');
            $state['settings'] = ['aiEnabled'=>isset($post['aiEnabled']),'dailyLimit'=>$limit];
        } elseif (in_array($action,['save','delete'],true)) {
            $id = is_string($post['id'] ?? null) ? $post['id'] : '';
            $index = array_search($id,array_column($state['items'],'id'),true);
            if ($id !== '' && $index === false) throw new InvalidArgumentException('A kérdés már nem található.');
            if ($action === 'delete') {
                if ($id === '' || ($post['confirm_delete'] ?? '') !== 'yes') throw new InvalidArgumentException('A törlést külön meg kell erősíteni.');
                array_splice($state['items'], $index, 1);
            } else {
                if ($index === false && count($state['items']) >= 200) throw new InvalidArgumentException('Legfeljebb 200 kérdés tárolható.');
                $item = iboxKnowledgeItem($post, $id);
                if ($index === false) $state['items'][]=$item; else $state['items'][$index]=$item;
            }
        } else throw new InvalidArgumentException('Ismeretlen AI-művelet.');
        $state['revision']++;
        iboxWrite('knowledge',$state);
        return $state;
    });
}
function iboxPublic(array $state): array {
    $rules = [];
    foreach ($state['items'] as $item) if (!empty($item['active'])) {
        $rules[] = ['id'=>$item['id'],'question'=>$item['question'],'keys'=>$item['keys'],'who'=>$item['who'],
            'text'=>$item['answer'],'label'=>$item['label'],'path'=>$item['path']];
    }
    $configured = !empty(iboxRead('provider',[])['key']);
    return ['revision'=>$state['revision'],'rules'=>$rules,'aiEnabled'=>$configured&&!empty($state['settings']['aiEnabled']),
        'provider'=>'Groq','model'=>'openai/gpt-oss-20b'];
}
function iboxStyledAnswer(string $answer, int $style): string {
    $openings=['No, lássuk csak!','Huncut kérdés, de megadom a választ!','Bizony ám, ezt érdemes tudni!','Nosza, vegyük sorra!','Ezt jól kifundálta!'];
    $answer=trim($answer);
    $prefixes=implode('|',array_map(fn($s)=>preg_quote($s,'/'),$openings));
    for($i=0;$i<3;$i++) {
        $before=$answer;
        $answer=trim((string)preg_replace('/^(?:(?:Illés bátyja|Anna néne):\s*)?(?:(?:Adjon az Isten|Békességes|Jó napot|Üdvözlöm|Szerencsés jó napot|Szervusz|Szia|Helló|Hello)[^.!?\n]*[.!?]\s*)?/iu','',$answer));
        $answer=trim((string)preg_replace('/^(?:'.$prefixes.')\s*/iu','',$answer));
        if($answer===$before)break;
    }
    if($answer==='')throw new RuntimeException('Nem érkezett érdemi AI-válasz.');
    return $openings[max(0,min(4,$style))].' '.$answer;
}
function iboxQuota(int $dailyLimit, string $ip): void {
    iboxLocked(function() use ($dailyLimit,$ip) {
        $now=time();$day=gmdate('Y-m-d');$minute=intdiv($now,60);
        $salt=iboxRead('provider',[])['salt'] ?? '';
        if ($salt === '') throw new RuntimeException('AI-biztonsági beállítás hiányzik.');
        $hash=hash_hmac('sha256',$ip,$salt);
        $q=iboxRead('quota',['day'=>$day,'count'=>0,'minute'=>$minute,'minuteCount'=>0,'ips'=>[]]);
        if ($q['day']!==$day) $q=['day'=>$day,'count'=>0,'minute'=>$minute,'minuteCount'=>0,'ips'=>[]];
        if ($q['minute']!==$minute) {$q['minute']=$minute;$q['minuteCount']=0;$q['ips']=[];}
        if ($q['count']>=$dailyLimit || $q['minuteCount']>=8 || ($q['ips'][$hash] ?? 0)>=3) throw new OverflowException('Az AI ingyenes használati kerete átmenetileg elfogyott.');
        $q['count']++;$q['minuteCount']++;$q['ips'][$hash]=($q['ips'][$hash] ?? 0)+1;
        iboxWrite('quota',$q);
    });
}
