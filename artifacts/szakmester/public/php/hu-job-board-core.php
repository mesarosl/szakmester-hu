<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/worker-account-core.php';

function huJobState(callable $callback): mixed {
    $dir=workerAccountStorageDirectory();
    if(!$dir)throw new RuntimeException('A munkabörze privát adattára nem érhető el.');
    $file=$dir.'/job-board-state.json';$lockFile=$dir.'/job-board-state.lock';
    if(is_link($file)||is_link($lockFile))throw new RuntimeException('Érvénytelen adattár.');
    $lock=fopen($lockFile,'c+b');if(!$lock)throw new RuntimeException('Nem nyitható az adattár.');
    chmod($lockFile,0600);
    try {
        if(!flock($lock,LOCK_EX))throw new RuntimeException('Az adattár foglalt.');
        $state=is_file($file)?json_decode((string)file_get_contents($file),true,512,JSON_THROW_ON_ERROR):[];
        if(!is_array($state))throw new RuntimeException('Sérült adattár.');
        [$result,$changed]=$callback($state);
        if($changed){
            $tmp=tempnam($dir,'job-state-');if(!$tmp)throw new RuntimeException('Nem menthető az adattár.');
            try{
                chmod($tmp,0600);$json=json_encode($state,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
                if(file_put_contents($tmp,$json)!==strlen($json)||!rename($tmp,$file))throw new RuntimeException('A mentés nem fejeződött be.');
            }finally{if(is_file($tmp))unlink($tmp);}
        }
        return $result;
    }finally{flock($lock,LOCK_UN);fclose($lock);}
}
function huJobNormalize(string $value): string {
    return str_replace('csongrád-csanád','csongrád',mb_strtolower(trim($value)));
}
function huJobSettlements(): array {
    static $rows;
    if($rows===null){
        $data=json_decode((string)file_get_contents(dirname(__DIR__).'/data/hu-settlements.json'),true,512,JSON_THROW_ON_ERROR);
        $rows=$data['settlements']??null;
        if(!is_array($rows))throw new RuntimeException('A településjegyzék nem érhető el.');
    }
    return $rows;
}
function huJobPlace(string $county,string $city): array {
    foreach(huJobSettlements() as $row){
        if(huJobNormalize($row['county'])===huJobNormalize($county)&&huJobNormalize($row['city'])===huJobNormalize($city))
            return ['county'=>$row['county'],'city'=>$row['city'],'radiusKm'=>60];
    }
    throw new InvalidArgumentException('Válasszon a megadott vármegyéhez tartozó, létező magyar települést.');
}
function huJobExtendedInput(array $input,array $data,array $account): array {
    $place=huJobPlace($data['county'],$data['city']);$data=array_merge($data,$place);
    $priority=$input['priorityHours']??null;
    if(!in_array($priority,[24,48,72,'24','48','72'],true))
        throw new InvalidArgumentException('Válasszon 24, 48 vagy 72 órás szakmesteri elsőbbséget.');
    $data['priorityHours']=(int)$priority;
    $messages=$input['allowMessages']??false;
    if(!is_bool($messages))throw new InvalidArgumentException('Érvénytelen üzenetküldési választás.');
    $data['allowMessages']=$messages;
    foreach(['startTime','deadlineTime'] as $key){
        $v=$input[$key]??null;
        if(!is_string($v)||!preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/D',$v))throw new InvalidArgumentException('Adja meg a kezdés és befejezés időpontját is.');
        $data[$key]=$v;
    }
    $zone=new DateTimeZone('Europe/Budapest');
    $start=new DateTimeImmutable($data['startDate'].' '.$data['startTime'],$zone);
    $end=new DateTimeImmutable($data['deadline'].' '.$data['deadlineTime'],$zone);
    if($end<=$start)throw new InvalidArgumentException('A befejezésnek a kezdés után kell lennie.');
    if(($input['intermediaryConsent']??false)!==true)throw new InvalidArgumentException('Fogadja el a közvetítői tájékoztatást.');
    $data['intermediaryConsentAt']=gmdate('c');
    $budget=$input['budgetHuf']??null;
    if($budget===null||$budget===''){$data['budgetHuf']=null;$data['budgetMode']='offers';}
    else{
        if(!(is_int($budget)||is_string($budget))||!preg_match('/^[1-9]\d{0,9}$/D',(string)$budget)||(int)$budget>2000000000)
            throw new InvalidArgumentException('A teljes munkára szánt keret pozitív, egész forintösszeg legyen.');
        $data['budgetHuf']=(int)$budget;$data['budgetMode']='fixed';
    }
    $selected=$input['publicContacts']??[];
    if(!is_array($selected)||count($selected)>4||array_diff($selected,['phone','whatsapp','viber','email']))
        throw new InvalidArgumentException('Érvénytelen kapcsolattartási választás.');
    $data['publicContacts']=array_values(array_unique($selected));
    $data['contactPublicationConsent']=count($selected)>0;
    foreach(['whatsapp','viber'] as $key){
        $value=$input[$key]??'';
        if(!is_string($value)||strlen($value)>40||($value!==''&&!preg_match('/^\+?[0-9 ()\/.-]{7,40}$/D',$value)))
            throw new InvalidArgumentException('Adjon meg érvényes WhatsApp/Viber-telefonszámot.');
        if(in_array($key,$selected,true)&&strlen(preg_replace('/\D/','',$value))<7)
            throw new InvalidArgumentException('A kiválasztott kapcsolati módhoz adjon meg telefonszámot.');
        $data[$key]=trim($value);
    }
    if(in_array('email',$selected,true)&&!filter_var($data['email']??'',FILTER_VALIDATE_EMAIL))
        throw new InvalidArgumentException('A megjelenítendő e-mail-cím hiányzik vagy hibás.');
    $urls=$input['images']??[];
    if(!is_array($urls)||count($urls)>5||count(array_unique($urls,SORT_REGULAR))!==count($urls))
        throw new InvalidArgumentException('Legfeljebb öt különböző munkaképet adhat meg.');
    if($urls)require_once __DIR__.'/services/ImageOptimizer.php';
    $staleMedia=[];
    $data['images']=huJobState(static function(array &$state)use($urls,$account,$data,&$staleMedia):array {
        $selected=[];
        foreach($urls as $url){
            if(!is_string($url)||!preg_match('~^/php/hu-job-media\.php\?token=([a-f0-9]{32})$~D',$url,$match))
                throw new InvalidArgumentException('Érvénytelen munkakép.');
            $row=$state['media'][$match[1]]??null;
            if(!is_array($row)||($row['ownerId']??'')!==$account['id']||!is_file(huJobMediaDirectory().'/'.$row['file']))
                throw new InvalidArgumentException('Csak a saját, sikeresen feltöltött képei választhatók.');
            $selected[$match[1]]=$row;
        }
        foreach($selected as $token=>$row){
            $parts=array_map(static fn($v)=>substr(ImageOptimizer::slug((string)$v),0,48),[$data['county']??'',$data['city']??'',$data['categoryLabel']??$data['category']??'']);
            if(in_array('',$parts,true))continue; // Keep the private staged name until validated metadata is complete.
            $name='mestert_keresek_erre_a_munkara_'.implode('_',$parts).'_'.$token.'.webp';
            if($row['file']===$name)continue;
            $old=huJobMediaDirectory().'/'.basename($row['file']);$next=huJobMediaDirectory().'/'.$name;
            if(is_link($old)||is_link($next)||!copy($old,$next))throw new RuntimeException('A munkakép elnevezése nem sikerült.');
            chmod($next,0600);$state['media'][$token]['file']=$name;$staleMedia[]=$old;
        }
        return [array_values($urls),count($staleMedia)>0];
    });
    // URLs retain their opaque token; delete superseded bytes only after the manifest commit.
    foreach($staleMedia as $old)if(is_file($old))unlink($old);
    $data['locationArea']=$place;
    $data['schemaVersion']=2;
    return $data;
}
function huJobMediaDirectory(): string {
    $dir=workerAccountStorageDirectory();if(!$dir)throw new RuntimeException('A privát képtár nem érhető el.');
    $path=$dir.'/job-media';
    if(is_link($path)||(!is_dir($path)&&!mkdir($path,0700)))throw new RuntimeException('A képtár nem nyitható meg.');
    return $path;
}
function huJobRows(): array {
    $path=dirname(__DIR__).'/data/jobs-munkaborze.json';
    $rows=json_decode((string)file_get_contents($path),true,512,JSON_THROW_ON_ERROR);
    if(!is_array($rows))throw new RuntimeException('A munkák nem érhetők el.');
    return $rows;
}
function huJobContactProjection(array $row): array {
    $contact=[];
    if(($row['contactPublicationConsent']??false)!==true)return $contact;
    foreach(['phone','email','whatsapp','viber'] as $key){
        if(in_array($key,$row['publicContacts']??[],true)&&is_string($row[$key]??null)&&$row[$key]!=='')$contact[$key]=$row[$key];
    }
    return $contact;
}
function huJobPriorityHours(array $row): int {
    $hours=$row['priorityHours']??24;
    if(!in_array($hours,[24,48,72,'24','48','72'],true))throw new RuntimeException('Érvénytelen szakmesteri elsőbbségi idő.');
    return (int)$hours;
}
function huJobMayMessage(array $job,?array $account,bool $own=false): bool {
    return $account!==null&&!$own&&empty($job['restricted'])&&empty($job['isCompleted'])
        &&($job['allowMessages']??false)===true;
}
function huJobPage(array $rows,int $page): array {
    $total=count($rows);$pages=max(1,(int)ceil($total/20));$page=max(1,min($page,$pages));$offset=($page-1)*20;
    return ['jobs'=>array_slice($rows,$offset,20),'pagination'=>[
        'page'=>$page,'pages'=>$pages,'pageSize'=>20,'total'=>$total,
        'from'=>$total?$offset+1:0,'to'=>min($offset+20,$total),'hasNext'=>$page<$pages,'hasPrevious'=>$page>1
    ]];
}
function huJobFilter(array $rows,array $filters,int $now): array {
    $category=trim((string)($filters['category']??''));
    if($category!==''){
        $categories=json_decode((string)file_get_contents(dirname(__DIR__).'/data/categories.json'),true,512,JSON_THROW_ON_ERROR);
        foreach($categories as $cat)if(in_array($category,[(string)($cat['id']??''),$cat['slug']??'',$cat['name']??''],true)){$category=$cat['slug'];break;}
    }
    $result=array_values(array_filter($rows,static function(array $row)use($filters,$category,$now):bool {
        foreach(['county','city'] as $key){
            $value=trim((string)($filters[$key]??''));
            if($value!==''&&huJobNormalize((string)($row[$key]??''))!==huJobNormalize($value))return false;
        }
        if($category!==''&&!in_array($category,[$row['category']??'',$row['categoryLabel']??''],true))return false;
        if(!empty($filters['subcategory'])){
            $needle=(string)$filters['subcategory'];$found=false;
            foreach($row['subcategories']??[] as $child)if(is_array($child)&&in_array($needle,[(string)($child['id']??''),$child['slug']??''],true))$found=true;
            if(!$found)return false;
        }
        if(($filters['newOnly']??'')==='1'&&strtotime((string)($row['approvedAt']??$row['createdAt']??''))<$now-7*86400)return false;
        return true;
    }));
    usort($result,static fn($a,$b)=>(($filters['order']??'newest')==='oldest'?1:-1)*(strtotime((string)($a['approvedAt']??$a['createdAt']??''))<=>strtotime((string)($b['approvedAt']??$b['createdAt']??''))));
    return $result;
}
function huJobMap(array $rows): array {
    $counties=[];
    foreach(huJobSettlements() as $place)$counties[$place['county']]??=['county'=>$place['county'],'count'=>0,'cities'=>[]];
    $total=0;
    foreach($rows as $row){
        if(!empty($row['restricted'])||!empty($row['isCompleted']))continue;
        $county=$row['county']??'';$city=$row['city']??'';
        if(!isset($counties[$county]))foreach(array_keys($counties) as $known)if(huJobNormalize($known)===huJobNormalize($county)){$county=$known;break;}
        if(!isset($counties[$county])||$city==='')continue;
        $total++;$counties[$county]['count']++;
        $counties[$county]['cities'][$city]=($counties[$county]['cities'][$city]??0)+1;
    }
    foreach($counties as &$county){$cities=[];foreach($county['cities'] as $city=>$count)$cities[]=['city'=>$city,'count'=>$count];$county['cities']=$cities;}
    return ['total'=>$total,'counties'=>array_values($counties)];
}
