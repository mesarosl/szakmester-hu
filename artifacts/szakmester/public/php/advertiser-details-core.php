<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
const ADVERTISER_LANGUAGE_CODES = ['hu','de','ro','pl','nl','hr','sr','sl','bs','cnr','mk','it','en','tr','fr','es','pt','bg','el','da','uk','ru','ar'];
const ADVERTISER_CONTACT_COUNTRIES = ['HU','AT','DE','SI','HR','RS','BA','ME','MK','NL','RO','PL','IT'];
const ADVERTISER_LANGUAGE_LEVELS = ['', 'none','A1','A2','B1','B2','C1','C2'];
const ADVERTISER_TIMEZONES = ['Europe/Budapest','Europe/Vienna','Europe/Berlin','Europe/Zagreb','Europe/Ljubljana','Europe/Belgrade','Europe/Sarajevo','Europe/Podgorica','Europe/Skopje','Europe/Warsaw','Europe/Bucharest','Europe/Amsterdam'];

/** Date stays in private owner/approval storage. Only completed years are projected. */
function advertiserDetailsAge(string $date, ?DateTimeImmutable $today=null): ?int {
    if (!preg_match('/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/D',$date)) return null;
    $zone=new DateTimeZone('Europe/Vienna');
    $birth=DateTimeImmutable::createFromFormat('!Y-m-d',$date,$zone);
    $today ??= new DateTimeImmutable('today',$zone);
    if (!$birth || $birth->format('Y-m-d')!==$date || $birth>$today) return null;
    $age=$birth->diff($today)->y;
    return $age>=16 && $age<=99 ? $age : null;
}

function advertiserDetailsReady(array $details): void {
    if (advertiserDetailsAge($details['birthDate'] ?? '')===null) throw new InvalidArgumentException('BIRTH');
    foreach ($details['contacts'] as $contact) {
        if ($contact['consent'] && ($contact['phone']!=='' || $contact['whatsapp']!=='' || $contact['viber']!=='')) {
            if ($details['timezone']==='' || !$details['availability']) throw new InvalidArgumentException('AVAILABILITY');
        }
    }
}

function advertiserDetailsEmpty(): array {
    return ['version'=>1,'publicName'=>'','birthDate'=>'','timezone'=>'','availability'=>[],'languages'=>[],'contacts'=>[]];
}

/** Bounded PRIVATE DTO. The public projection must always remove birthDate. */
function advertiserDetailsValidate(mixed $input): array {
    if (!is_array($input) || ($input['version'] ?? null)!==1
        || array_diff(array_keys($input), ['version','languages','contacts','publicName','birthDate','timezone','availability'])
        || !is_array($input['languages'] ?? null) || !array_is_list($input['languages'])
        || !is_array($input['contacts'] ?? null) || !array_is_list($input['contacts'])
        || count($input['languages'])>count(ADVERTISER_LANGUAGE_CODES)
        || count($input['contacts'])>count(ADVERTISER_CONTACT_COUNTRIES)) {
        throw new InvalidArgumentException('DETAILS');
    }
    $clean=advertiserDetailsEmpty();$seen=[];
    $name=$input['publicName'] ?? '';
    if (!is_string($name) || mb_strlen($name)>100 || preg_match('/[\x00-\x1f\x7f]/',$name)) throw new InvalidArgumentException('NAME');
    $clean['publicName']=trim($name);
    $birth=$input['birthDate'] ?? '';
    if (!is_string($birth) || ($birth!=='' && advertiserDetailsAge($birth)===null)) throw new InvalidArgumentException('BIRTH');
    $clean['birthDate']=$birth;
    $timezone=$input['timezone'] ?? '';
    if (!is_string($timezone) || ($timezone!=='' && !in_array($timezone,ADVERTISER_TIMEZONES,true))) throw new InvalidArgumentException('AVAILABILITY');
    $clean['timezone']=$timezone;
    $availability=$input['availability'] ?? [];
    if (!is_array($availability) || !array_is_list($availability) || count($availability)>7) throw new InvalidArgumentException('AVAILABILITY');
    $days=[];
    foreach ($availability as $day) {
        if (!is_array($day) || array_diff(array_keys($day),['day','slots']) || !is_int($day['day'] ?? null)
            || $day['day']<1 || $day['day']>7 || isset($days[$day['day']])
            || !is_array($day['slots'] ?? null) || !array_is_list($day['slots']) || count($day['slots'])>2) throw new InvalidArgumentException('AVAILABILITY');
        $days[$day['day']]=true;$slots=[];
        foreach ($day['slots'] as $slot) {
            if (!is_array($slot) || array_diff(array_keys($slot),['from','to'])
                || !is_string($slot['from'] ?? null) || !is_string($slot['to'] ?? null)
                || !preg_match('/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/D',$slot['from'])
                || !preg_match('/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/D',$slot['to'])
                || $slot['from']>=$slot['to']) throw new InvalidArgumentException('AVAILABILITY');
            $slots[]=['from'=>$slot['from'],'to'=>$slot['to']];
        }
        usort($slots,static fn($a,$b)=>strcmp($a['from'],$b['from']));
        if (count($slots)===2 && $slots[1]['from']<$slots[0]['to']) throw new InvalidArgumentException('AVAILABILITY');
        if ($slots) $clean['availability'][]=['day'=>$day['day'],'slots'=>$slots];
    }
    usort($clean['availability'],static fn($a,$b)=>$a['day']<=>$b['day']);
    foreach ($input['languages'] as $row) {
        if (!is_array($row) || array_diff(array_keys($row), ['code','spoken','written','listening','reading','motherTongue'])
            || !is_string($row['code'] ?? null) || !in_array($row['code'],ADVERTISER_LANGUAGE_CODES,true)
            || isset($seen[$row['code']]) || !is_bool($row['motherTongue'] ?? null)) {
            throw new InvalidArgumentException('LANGUAGE');
        }
        $seen[$row['code']]=true;$entry=['code'=>$row['code'],'motherTongue'=>$row['motherTongue']];
        foreach (['spoken','written','listening','reading'] as $key) {
            $value=$row[$key] ?? '';
            if (!is_string($value) || !in_array($value,ADVERTISER_LANGUAGE_LEVELS,true)) throw new InvalidArgumentException('LEVEL');
            $entry[$key]=$value;
        }
        $clean['languages'][]=$entry;
    }
    $seen=[];
    foreach ($input['contacts'] as $row) {
        if (!is_array($row) || array_diff(array_keys($row),['country','email','phone','whatsapp','viber','consent','social'])
            || !is_string($row['country'] ?? null) || !in_array($row['country'],ADVERTISER_CONTACT_COUNTRIES,true)
            || isset($seen[$row['country']]) || !is_bool($row['consent'] ?? null)) {
            throw new InvalidArgumentException('CONTACT');
        }
        $seen[$row['country']]=true;$entry=['country'=>$row['country'],'consent'=>$row['consent']];
        foreach (['email','phone','whatsapp','viber'] as $key) {
            $raw=$row[$key] ?? '';
            if (!is_string($raw) || strlen($raw)>200 || preg_match('/[\x00-\x1f\x7f<>]/',$raw)) throw new InvalidArgumentException('CONTACT');
            $value=trim($raw);
            if ($key==='email') {
                if ($value!=='' && !filter_var($value,FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('EMAIL');
            } elseif ($value!=='') {
                if (!preg_match('/^\+[0-9 ()-]+$/D',$value)) throw new InvalidArgumentException('PHONE');
                $value=preg_replace('/[ ()-]/','',$value);
                if (!preg_match('/^\+[1-9][0-9]{6,14}$/D',$value)) throw new InvalidArgumentException('PHONE');
            }
            $entry[$key]=$value;
        }
        $social=$row['social'] ?? [];
        if (!is_array($social) || !array_is_list($social) || count($social)>8) throw new InvalidArgumentException('SOCIAL');
        $entry['social']=[];
        foreach ($social as $url) {
            if (!is_string($url) || strlen($url)>2048 || preg_match('/[\x00-\x20\x7f<>]/',$url)
                || !filter_var($url,FILTER_VALIDATE_URL)) throw new InvalidArgumentException('SOCIAL');
            $parts=parse_url($url);
            if (!is_array($parts) || ($parts['scheme'] ?? '')!=='https' || empty($parts['host'])
                || isset($parts['user']) || isset($parts['pass']) || (isset($parts['port']) && $parts['port']!==443)) throw new InvalidArgumentException('SOCIAL');
            if (!in_array($url,$entry['social'],true)) $entry['social'][]=$url;
        }
        $clean['contacts'][]=$entry;
    }
    return $clean;
}

/** Caller must supply an APPROVED snapshot, never an owner's current private draft. */
function advertiserDetailsPublic(mixed $snapshot,string $market): array {
    $empty=advertiserDetailsEmpty();
    unset($empty['birthDate']);$empty['age']=null;
    if (!in_array(strtoupper($market),ADVERTISER_CONTACT_COUNTRIES,true) || !is_array($snapshot)) return $empty;
    try { $clean=advertiserDetailsValidate($snapshot); }
    catch (InvalidArgumentException) { return $empty; }
    $clean['contacts']=array_values(array_filter($clean['contacts'],static fn($row)=>
        $row['consent']===true && $row['country']===strtoupper($market)));
    $clean['age']=advertiserDetailsAge($clean['birthDate']);
    unset($clean['birthDate']);
    if (!$clean['contacts']) {$clean['timezone']='';$clean['availability']=[];}
    return $clean;
}

/** Copy current owner data into a submission; subsequent draft edits cannot alter approval. */
function advertiserDetailsForOwner(string $id): array {
    $result=workerAccountWithStore(static function(array &$state) use ($id): array {
        foreach ($state['accounts'] as $row) {
            if (($row['id'] ?? null)===$id) {
                $details=$row['advertiserDetailsDraft'] ?? advertiserDetailsEmpty();
                if (empty($details['birthDate']) && is_string($row['birthDate'] ?? null)) $details['birthDate']=$row['birthDate'];
                return [$details,false];
            }
        }
        return [advertiserDetailsEmpty(),false];
    });
    if (!is_array($result) || !is_array($result[0] ?? null)) throw new RuntimeException('STORAGE');
    return advertiserDetailsValidate($result[0]);
}

function advertiserDetailsAccountMatches(array $row,array $context,string $role,string $id,int $version): bool {
    return ($row['id'] ?? null)===$id && ($row['sessionVersion'] ?? null)===$version
        && ($row['verified'] ?? false)===true && workerAccountRole($row)===$role
        && ($row['country'] ?? ($context['country']==='hu'?'hu':''))===$context['country']
        && ($row['originDomain'] ?? preg_replace('/^www\./','',$context['host']))===preg_replace('/^www\./','',$context['host']);
}

/** Compatibility for the active legacy submitter: attach only a verified same-owner snapshot. */
function advertiserDetailsAttachSubmission(array &$record,string $role='worker'): void {
    unset($record['advertiserDetails'],$record['workerAccountId'],$record['masterAccountId']);
    if(empty($_COOKIE['szakmester_worker_session']))return;
    if(!function_exists('workerAccountStartSession'))require_once __DIR__.'/email-account-primitives.php';
    require_once __DIR__.'/email-registration-context.php';
    if(!workerAccountIsHttps() || !workerAccountStartSession())return;
    $id=$_SESSION['worker_account_id'] ?? null;$version=$_SESSION['worker_session_version'] ?? null;
    if(!is_string($id)||!is_int($version))return;
    $context=emailRegistrationContext();
    $result=workerAccountWithStore(static function(array &$state)use($id,$version,$context,$role,$record):array {
        foreach($state['accounts'] as $row) {
            if(advertiserDetailsAccountMatches($row,$context,$role,$id,$version)
                && is_string($record['email'] ?? null) && is_string($row['email'] ?? null)
                && strcasecmp(trim($record['email']),trim($row['email']))===0)
                {
                    $details=$row['advertiserDetailsDraft'] ?? advertiserDetailsEmpty();
                    if (empty($details['birthDate']) && is_string($row['birthDate'] ?? null)) $details['birthDate']=$row['birthDate'];
                    return [['id'=>$id,'details'=>$details],false];
                }
        }
        return [null,false];
    });
    if(!is_array($result))throw new RuntimeException('STORAGE');
    if(!is_array($result[0] ?? null))return;
    $record['advertiserDetails']=advertiserDetailsValidate($result[0]['details']);
    advertiserDetailsReady($record['advertiserDetails']);
    if ($role==='worker') {
        $record['age']=advertiserDetailsAge($record['advertiserDetails']['birthDate']);
        $record['displayName']=$record['advertiserDetails']['publicName'] ?: 'Munkakereső';
    }
    $record[$role==='worker'?'workerAccountId':'masterAccountId']=$id;
}
