<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (PHP_SAPI !== 'cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) { http_response_code(404); exit; }
require_once __DIR__.'/worker-account-core.php';
require_once __DIR__.'/worker-professions-core.php';

function employmentHost(): void {
    if (!in_array(strtolower((string)($_SERVER['HTTP_HOST'] ?? '')), ['szakmester.hu','www.szakmester.hu'], true)) {
        throw new DomainException('Ez a szolgáltatás a szakmester.hu magyar oldalán használható.');
    }
}
function employmentCounties(): array {
    return ['Budapest','Baranya','Bács-Kiskun','Békés','Borsod-Abaúj-Zemplén','Csongrád-Csanád','Fejér',
        'Győr-Moson-Sopron','Hajdú-Bihar','Heves','Jász-Nagykun-Szolnok','Komárom-Esztergom','Nógrád',
        'Pest','Somogy','Szabolcs-Szatmár-Bereg','Tolna','Vas','Veszprém','Zala'];
}
function employmentCounty(string $value): string {
    return $value === 'Csongrád' ? 'Csongrád-Csanád' : $value;
}
function employmentText(array $input, string $key, int $min, int $max): string {
    $v=$input[$key]??'';
    if (!is_string($v) || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/',$v)
        || $v!==strip_tags($v) || mb_strlen(trim($v))<$min || mb_strlen(trim($v))>$max) {
        throw new InvalidArgumentException('Hiányzó vagy hibás mező: '.$key);
    }
    return trim($v);
}
/** Separate protected store; never replace account, category, worker or job-board data. */
function employmentStore(callable $callback, bool $write=false): mixed {
    $accountRoot=workerAccountStorageDirectory();
    if (!$accountRoot) throw new RuntimeException('A privát álláshirdetés-tároló nem érhető el.');
    $dir=workerAccountResolvePrivateDirectory(dirname($accountRoot).'/employment-data');
    if (!$dir) throw new RuntimeException('A privát tároló nem biztonságos.');
    $file=$dir.'/offers.json';$lockFile=$dir.'/.offers.lock';
    if (is_link($file)||is_link($lockFile)) throw new RuntimeException('Nem biztonságos tároló.');
    $lock=fopen($lockFile,'c');
    if (!$lock || !flock($lock,$write?LOCK_EX:LOCK_SH)) throw new RuntimeException('A tároló foglalt.');
    try {
        $state=['version'=>1,'offers'=>[]];
        if (is_file($file)) {
            if (filesize($file)>5000000) throw new RuntimeException('A tároló méretkorlátja túllépve.');
            $state=json_decode((string)file_get_contents($file),true,64,JSON_THROW_ON_ERROR);
            if (!is_array($state)||($state['version']??null)!==1||!is_array($state['offers']??null)) {
                throw new RuntimeException('A tároló hibás; az adatok nem írhatók felül.');
            }
        }
        $result=$callback($state);
        if ($write) {
            $json=json_encode($state,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
            if (strlen($json)>4900000) throw new RuntimeException('A tároló megtelt.');
            $tmp=$dir.'/.offers-'.bin2hex(random_bytes(12)).'.tmp';
            try {
                if (file_put_contents($tmp,$json)!==strlen($json)) throw new RuntimeException('A mentés nem sikerült.');
                chmod($tmp,0600);
                if (!rename($tmp,$file)) throw new RuntimeException('A mentés nem sikerült.');
            } finally { if (is_file($tmp)) unlink($tmp); }
        }
        return $result;
    } finally { flock($lock,LOCK_UN);fclose($lock); }
}
function employmentValidateOffer(array $input, ?int $now=null, ?array $catalog=null): array {
    $now??=time();
    $r=[];
    foreach (['title'=>[5,120],'company'=>[2,120],'description'=>[40,5000],'city'=>[2,100]] as $key=>[$min,$max]) {
        $r[$key]=employmentText($input,$key,$min,$max);
    }
    $r['county']=employmentCounty(employmentText($input,'county',2,100));
    if (!in_array($r['county'],employmentCounties(),true)) throw new InvalidArgumentException('Válasszon érvényes megyét.');
    $category=employmentText($input,'category',1,100);
    $subcategory=employmentText($input,'subcategory',0,210);
    $children=[];
    if ($subcategory!=='') {
        $parts=explode('/',$subcategory);
        if (count($parts)!==2||$parts[0]!==$category) throw new InvalidArgumentException('Az alkategória nem ehhez a szakmához tartozik.');
        $children=[['parentSlug'=>$parts[0],'slug'=>$parts[1]]];
    }
    $catalog??=employmentCatalog();
    if (!in_array($category,array_column($catalog['categories'],'slug'),true)) throw new InvalidArgumentException('Válasszon egy aktív szakmai kategóriát.');
    $r['categorySlugs']=[$category];$r['subcategories']=[];
    if ($children) {
        foreach ($catalog['subcategories'] as $child) if ($child['parentSlug']===$category&&$child['slug']===$children[0]['slug']) {
            $r['subcategories'][]=$child;break;
        }
        if (!$r['subcategories']) throw new InvalidArgumentException('Az alkategória nem elérhető ehhez a szakmához.');
    }
    $type=employmentText($input,'workType',1,20);
    if (!in_array($type,['full','part','occasional'],true)) throw new InvalidArgumentException('Válasszon munkaidőtípust.');
    $r['workTypes']=[$type];
    $positions=$input['positions']??1;
    if ((!is_int($positions)&&!is_string($positions))||!preg_match('/^[0-9]{1,4}$/D',(string)$positions)
        ||(int)$positions<1||(int)$positions>1000) throw new InvalidArgumentException('A keresett munkatársak száma 1–1000 lehet.');
    $r['positions']=(int)$positions;
    $r['phone']=employmentText($input,'phone',0,40);$r['email']=employmentText($input,'email',0,254);
    if ($r['phone']!==''&&!preg_match('/^\+?[0-9 ()\/.-]{6,40}$/D',$r['phone'])) throw new InvalidArgumentException('Hibás telefonszám.');
    if ($r['email']!==''&&!filter_var($r['email'],FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Hibás e-mail-cím.');
    if ($r['phone']===''&&$r['email']==='') throw new InvalidArgumentException('Adjon meg legalább egy nyilvános elérhetőséget.');
    if (($input['consent']??null)!==true) throw new InvalidArgumentException('A hirdetés és az elérhetőség nyilvánosságához hozzájárulás szükséges.');
    $date=employmentText($input,'expiresAt',10,10);
    $zone=new DateTimeZone('Europe/Budapest');
    $expiry=DateTimeImmutable::createFromFormat('!Y-m-d',$date,$zone);
    if (!$expiry||$expiry->format('Y-m-d')!==$date||$expiry->setTime(23,59,59)->getTimestamp()<=$now
        ||$expiry->getTimestamp()>$now+91*86400) throw new InvalidArgumentException('A lejárat legfeljebb 90 nappal későbbi nap lehet.');
    $r['expiresAt']=$date;$r['consent']=true;
    return $r;
}
function employmentOfferPublic(array $row, ?int $now=null): ?array {
    $now??=time();
    $expiry=$row['expiresAt']??'';
    if (($row['status']??'')!=='approved'||($row['consent']??false)!==true
        ||!is_string($expiry)||!preg_match('/^\d{4}-\d{2}-\d{2}$/D',$expiry)
        ||strtotime($expiry.' 23:59:59 Europe/Budapest')<$now||!is_string($row['approvedAt']??null)
        ||strtotime($row['approvedAt'])===false||strtotime($row['approvedAt'])>$now
        ||!preg_match('/^e_[a-f0-9]{32}$/D',(string)($row['id']??''))) return null;
    foreach (['title','company','description','city','county'] as $key) if (!is_string($row[$key]??null)) return null;
    return ['id'=>$row['id'],'title'=>$row['title'],'displayName'=>$row['company'],'company'=>$row['company'],
        'description'=>$row['description'],'county'=>$row['county'],'city'=>$row['city'],
        'categorySlugs'=>$row['categorySlugs']??[],'subcategories'=>$row['subcategories']??[],
        'workTypes'=>$row['workTypes']??[],'publicContacts'=>['phone'=>$row['phone']??'','email'=>$row['email']??''],
        'publishedAt'=>$row['approvedAt'],'expiresAt'=>$expiry,'positions'=>max(1,min(1000,(int)($row['positions']??1))),'avatarUrl'=>'','href'=>''];
}
function employmentSubmit(array &$state,array $draft,string $owner,int $now): array {
    $recent=0;$active=0;
    foreach ($state['offers'] as $r) if (($r['ownerId']??'')===$owner) {
        if (($r['createdTs']??0)>$now-86400) $recent++;
        if (in_array($r['status']??'',['pending','approved'],true)) $active++;
    }
    if ($recent>=10||$active>=50) throw new DomainException('Elérte a napi vagy az aktív hirdetési korlátot.');
    $id='e_'.bin2hex(random_bytes(16));
    $row=$draft+['id'=>$id,'ownerId'=>$owner,'status'=>'pending','createdTs'=>$now,'createdAt'=>gmdate('c',$now),'updatedAt'=>gmdate('c',$now)];
    $state['offers'][$id]=$row;
    return $row;
}
function employmentWithdraw(array &$state,string $id,string $owner,int $now): array {
    $r=$state['offers'][$id]??null;
    if (!is_array($r)||!hash_equals((string)($r['ownerId']??''),$owner)) throw new DomainException('Ez nem a saját álláshirdetése.');
    $r['status']='withdrawn';$r['updatedAt']=gmdate('c',$now);$state['offers'][$id]=$r;
    return $r;
}
function employmentModerate(array &$state,string $id,string $action,string $version,string $actor,int $now,?array $catalog=null): void {
    $r=$state['offers'][$id]??null;
    if (!is_array($r)||!hash_equals(employmentVersion($r),$version)) throw new DomainException('A hirdetés időközben változott. Frissítse az oldalt.');
    if (!in_array($action,['approve','reject','hide'],true)) throw new InvalidArgumentException('Ismeretlen művelet.');
    if ($action==='approve') {
        if (($r['status']??'')!=='pending') throw new DomainException('Csak beküldött hirdetés hagyható jóvá.');
        // Revalidate the current approved catalogue, dates and public consent at approval.
        employmentValidateOffer($r+['category'=>$r['categorySlugs'][0]??'','subcategory'=>isset($r['subcategories'][0])
            ?$r['subcategories'][0]['parentSlug'].'/'.$r['subcategories'][0]['slug']:'','workType'=>$r['workTypes'][0]??''],$now,$catalog);
        $r['approvedAt']=gmdate('c',$now);
    }
    $r['status']=['approve'=>'approved','reject'=>'rejected','hide'=>'hidden'][$action];
    $r['updatedAt']=gmdate('c',$now);$r['reviewedBy']=$actor;$state['offers'][$id]=$r;
}
function employmentVersion(array $row): string { return hash('sha256',json_encode($row,JSON_THROW_ON_ERROR)); }

/** Both modes use the same pure combined-filter and whole-result statistics pipeline. */
function employmentSearch(array $records,array $filters,array $catalog=[],?int $now=null): array {
    $now??=time();$mode=$filters['mode']??'seekers';
    $categoryNames=array_column($catalog['categories']??[],'name','slug');
    $cityOptions=[];$matched=[];
    foreach ($records as $r) {
        $county=employmentCounty((string)($r['county']??''));$city=trim((string)($r['city']??''));
        $r['county']=$county;$r['city']=$city;
        if ($city!==''&&in_array($county,employmentCounties(),true)&&(!$filters['county']||$filters['county']===$county)) {
            $cityOptions[$county.'|'.$city]=['name'=>$city,'county'=>$county];
        }
        if ($filters['county']!==''&&$county!==$filters['county']) continue;
        if ($filters['city']!==''&&mb_strtolower($city)!==mb_strtolower($filters['city'])) continue;
        $professionSlugs=$mode==='seekers'&&($filters['professionMode']??'desired')==='experience'
            ?($r['experienceCategorySlugs']??[]):($r['categorySlugs']??[]);
        if ($filters['category']!==''&&!in_array($filters['category'],$professionSlugs,true)) continue;
        if ($filters['subcategory']!=='') {
            $keys=array_map(static fn($c)=>($c['parentSlug']??'').'/'.($c['slug']??''),$r['subcategories']??[]);
            if (!in_array($filters['subcategory'],$keys,true)) continue;
        }
        if ($filters['workType']!==''&&!array_intersect(explode(',',$filters['workType']),$r['workTypes']??[])) continue;
        if ($mode==='seekers'&&($filters['workerStatus']??'')!==''&&($r['workerStatus']??'')!==$filters['workerStatus']) continue;
        if ($mode==='seekers'&&($filters['workCounty']??'')!==''
            &&(!in_array('HU',$r['workCountries']??[],true)
                ||(!empty($r['workCounties'])&&!in_array($filters['workCounty'],array_map('employmentCounty',$r['workCounties']),true)))) continue;
        if (($filters['country']??'')!==''&&!in_array($filters['country'],$r['workCountries']??['HU'],true)) continue;
        if (($filters['search']??'')!=='') {
            $haystack=mb_strtolower(implode(' ',[$r['title']??'',$r['displayName']??'',$r['company']??'',
                $r['description']??'',$r['experienceDescription']??'',$city,$county,implode(' ',$professionSlugs),
                implode(' ',array_map(static fn($slug)=>$categoryNames[$slug]??'',$professionSlugs)),
                implode(' ',array_column($r['subcategories']??[],'name'))]));
            foreach (preg_split('/\s+/u',mb_strtolower(trim($filters['search']))) as $term) {
                if (!str_contains($haystack,$term)) continue 2;
            }
        }
        $matched[]=$r;
    }
    usort($matched,static fn($a,$b)=>strcmp($b['publishedAt']??$b['approvedAt']??'',$a['publishedAt']??$a['approvedAt']??'')
        ?:strcmp((string)$a['id'],(string)$b['id']));
    $counts=array_fill_keys(employmentCounties(),0);$types=['full'=>0,'part'=>0,'occasional'=>0,'side'=>0];$cities=[];$new=0;$demo=0;$real=0;
    foreach ($matched as $r) {
        if (($r['isTest']??false)||($r['isFictional']??false)) {$demo++;continue;}
        $weight=$mode==='offers'?max(1,min(1000,(int)($r['positions']??1))):1;
        $real+=$weight;
        if (isset($counts[$r['county']])) $counts[$r['county']]+=$weight;
        if ($r['city']!=='') $cities[$r['city']]=($cities[$r['city']]??0)+$weight;
        foreach (array_keys($types) as $type) if (in_array($type,$r['workTypes']??[],true)) $types[$type]+=$weight;
        $time=strtotime($r['publishedAt']??$r['approvedAt']??'');
        if ($time!==false&&$time<=$now&&$time>=$now-7*86400) $new+=$weight;
    }
    uksort($cities,static fn($a,$b)=>($cities[$b]<=>$cities[$a])?:strcmp($a,$b));
    $first=array_key_first($cities);$offset=$filters['offset'];$limit=20;
    $total=count($matched);$items=array_slice($matched,$offset,$limit);
    usort($cityOptions,static fn($a,$b)=>strcmp($a['name'],$b['name']));
    return ['ok'=>true,'mode'=>$mode,'items'=>$items,'total'=>$total,'hasMore'=>$offset+count($items)<$total,
        'nextOffset'=>$offset+count($items),'stats'=>['total'=>$real,'newCount'=>$new,'demoCount'=>$demo,
            'topCity'=>$first===null?null:['name'=>$first,'count'=>$cities[$first]],'workTypes'=>$types,'countyCounts'=>$counts],
        'options'=>['counties'=>employmentCounties(),'cities'=>array_values($cityOptions),
            'categories'=>$catalog['categories']??[],'subcategories'=>$catalog['subcategories']??[]]];
}
function employmentFilters(array $query): array {
    $out=[];
    foreach (['mode','county','city','category','subcategory','workType','professionMode','workerStatus','country','workCounty','search'] as $key) {
        $v=$query[$key]??'';
        if (!is_string($v)||mb_strlen($v)>210) throw new InvalidArgumentException('Hibás keresési feltétel.');
        $out[$key]=trim($v);
    }
    if ($out['mode']==='') $out['mode']='seekers';
    if ($out['professionMode']==='') $out['professionMode']='desired';
    $out['county']=employmentCounty($out['county']);
    $out['workCounty']=employmentCounty($out['workCounty']);
    if (!in_array($out['mode'],['seekers','offers'],true)
        ||($out['county']!==''&&!in_array($out['county'],employmentCounties(),true))
        ||($out['workCounty']!==''&&!in_array($out['workCounty'],employmentCounties(),true))
        ||!in_array($out['professionMode'],['desired','experience'],true)
        ||!in_array($out['workerStatus'],['','other','student','retired'],true)
        ||($out['country']!==''&&!preg_match('/^[A-Z]{2}$/D',$out['country']))) throw new InvalidArgumentException('Érvénytelen szűrő.');
    if ($out['workType']!=='') {
        $selected=explode(',',$out['workType']);
        if (count($selected)>4||count(array_unique($selected))!==count($selected)
            ||array_diff($selected,['full','part','occasional','side'])) throw new InvalidArgumentException('Érvénytelen munkaidőtípus.');
    }
    $offset=$query['offset']??'0';
    if ((!is_int($offset)&&!is_string($offset))||!preg_match('/^\d{1,6}$/D',(string)$offset)) throw new InvalidArgumentException('Érvénytelen lapozás.');
    $out['offset']=(int)$offset;
    if (isset($query['limit'])&&((!is_string($query['limit'])&&!is_int($query['limit']))||(string)$query['limit']!=='20')) {
        throw new InvalidArgumentException('Egyszerre 20 találat kérhető.');
    }
    return $out;
}
function employmentCatalog(): array {
    // The existing disposable PHP preview has no production catalogue files or private accounts.
    $preview=getenv('SOS_PREVIEW_ROOT');
    if (PHP_SAPI==='cli-server'&&is_string($preview)&&str_starts_with($preview,'/tmp/szakmester-sos-')) {
        $path=$preview.'/employment-catalog.json';
        if (!is_file($path)) throw new RuntimeException('Az éles szakmalista másolata még nem érhető el az előnézetben.');
        $data=json_decode((string)file_get_contents($path),true,64,JSON_THROW_ON_ERROR);
        if (!is_array($data)||!is_array($data['categories']??null)||!is_array($data['subcategories']??null)) throw new RuntimeException('Hibás előnézeti szakmalista.');
        return $data;
    }
    $active=workerProfessionActiveNames();$categories=[];$children=[];
    foreach ($active as $slug=>$name) $categories[]=['slug'=>$slug,'name'=>$name];
    foreach (workerProfessionChildren() as $row) if (($row['isActive']??true)&&isset($active[$row['parentSlug']??''])) {
        $children[]=['parentSlug'=>$row['parentSlug'],'slug'=>$row['slug'],'name'=>$row['name']];
    }
    usort($categories,static fn($a,$b)=>strcmp($a['name'],$b['name']));
    return ['categories'=>$categories,'subcategories'=>$children];
}
