<?php
declare(strict_types=1);

function sosCategories(): array {
    return [
        'csotores'=>['title'=>'Rohrbruch und Wasserleitungsfehler'],
        'aramellatas'=>['title'=>'Stromversorgungsfehler und Kurzschluss'],
        'zarnyitas'=>['title'=>'Notöffnung (Schloss)'],
        'automento'=>['title'=>'Fahrzeugbergung und Pannenhilfe'],
        'dugulas'=>['title'=>'Verstopfungsbeseitigung'],
        'uvegtores'=>['title'=>'Glasschaden und Notverglasung'],
        'kaputechnika'=>['title'=>'Tor- und Garagentorfehler'],
        'elektromos_gep'=>['title'=>'Defekt eines Haushaltsgeräts'],
    ];
}
function sosContext(): array {
    $host = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
    if (!in_array($host, ['fachmeister.eu','www.fachmeister.eu'], true)) throw new RuntimeException('Ungültiger Diensthost.');
    $country=strtoupper((string)($_GET['country'] ?? 'AT'));
    if(!in_array($country,['AT','DE'],true)) throw new InvalidArgumentException('Ungültiges Land.');
    return ['country'=>$country,'domain'=>'fachmeister.eu','brand'=>'Fachmeister.eu'];
}
function sosCoordinates(array $data): array {
    foreach (['lat','lng'] as $key) if (!isset($data[$key]) || !is_numeric($data[$key])) throw new InvalidArgumentException('Für die Bezirksalarmierung sind genaue Ortskoordinaten erforderlich.');
    $lat = (float)$data['lat']; $lng = (float)$data['lng'];
    $bounds=sosContext()['country']==='DE' ? [47.27,55.10,5.86,15.05] : [46.35,49.10,9.45,17.20];
    if (!is_finite($lat) || !is_finite($lng) || $lat < $bounds[0] || $lat > $bounds[1] || $lng < $bounds[2] || $lng > $bounds[3]) throw new InvalidArgumentException('Bitte geben Sie Koordinaten im gewählten Land an.');
    return ['lat'=>$lat,'lng'=>$lng];
}
function sosDistance(array $a, array $b): float {
    $x = sin(deg2rad($b['lat']-$a['lat'])/2)**2
        + cos(deg2rad($a['lat']))*cos(deg2rad($b['lat']))*sin(deg2rad($b['lng']-$a['lng'])/2)**2;
    return 6371.0088*2*asin(sqrt(min(1.0,max(0.0,$x))));
}
function sosApproved(array $account, array $profiles, string $country=''): bool {
    if($country==='')$country=sosContext()['country'];
    if (($account['role'] ?? '') !== 'master' || ($account['verified'] ?? false) !== true) return false;
    foreach ($profiles as $p) {
        if (!is_array($p)) continue;
        $id = $p['ownerAccountId'] ?? $p['accountId'] ?? '';
        $email = $p['ownerEmail'] ?? $p['email'] ?? '';
        $owns = is_string($id) && $id !== '' && hash_equals((string)$account['id'], $id);
        $owns = $owns || (is_string($email) && $email !== '' && strcasecmp((string)($account['email'] ?? ''), $email)===0);
        $approved = ($p['approved'] ?? false)===true || ($p['isApproved'] ?? false)===true
            || in_array($p['status'] ?? '', ['approved','active'], true);
        $active = ($p['isActive'] ?? true)!==false && ($p['active'] ?? true)!==false
            && !in_array($p['status'] ?? '', ['rejected','suspended','inactive','pending'],true);
        foreach (['approved','isApproved','isActive','active'] as $flag) {
            if (array_key_exists($flag,$p) && in_array($p[$flag],[false,0,'0','false','inactive','no'],true)) $active=false;
        }
        if ($owns && $approved && $active && ($p['rejected'] ?? false)!==true
            && strtoupper((string)($p['countryCode'] ?? $p['country'] ?? 'HU'))===$country) return true;
    }
    return false;
}
function sosLoadProfiles(): array {
    // Live moderation is authoritative. Never fall back to a stale public export.
    $file = __DIR__.'/../admin-data/approved-masters.json';
    if (PHP_SAPI==='cli-server' && defined('SOS_PREVIEW_PROFILES')) $file=SOS_PREVIEW_PROFILES;
    if (!is_file($file)) return [];
    if (is_link($file)) throw new RuntimeException('Die Liste genehmigter Master ist nicht verfügbar.');
    $raw = file_get_contents($file);
    $rows = is_string($raw) && strlen($raw)<8000000 ? json_decode($raw,true) : null;
    if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException('Die Liste genehmigter Master ist nicht lesbar.');
    return $rows;
}
function sosAccounts(): array {
    $outcome = workerAccountWithStore(static fn(array &$store): array=>[$store['accounts'],false]);
    if (!$outcome || !is_array($outcome[0])) throw new RuntimeException('Der Kontodienst ist nicht verfügbar.');
    return $outcome[0];
}
function sosStore(callable $callback): mixed {
    $accountRoot = workerAccountStorageDirectory();
    if (!$accountRoot) throw new RuntimeException('Der private SOS-Speicher ist nicht erreichbar.');
    $dir = workerAccountResolvePrivateDirectory(dirname($accountRoot).'/sos-data');
    if (!$dir) throw new RuntimeException('Der private SOS-Speicher ist nicht sicher.');
    $file=$dir.'/alerts.json'; $lockFile=$dir.'/alerts.lock';
    if (is_link($file) || is_link($lockFile)) throw new RuntimeException('Fehlerhafter SOS-Speicher.');
    $lock=fopen($lockFile,'c+b'); chmod($lockFile,0600);
    if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException('Der SOS-Speicher ist belegt.');
    try {
        $state=['version'=>1,'standby'=>[],'alerts'=>[],'limits'=>[]];
        if (is_file($file)) {
            $raw=file_get_contents($file);
            $state=is_string($raw) && strlen($raw)<8000000 ? json_decode($raw,true) : null;
            if (!is_array($state) || ($state['version'] ?? null)!==1 || !is_array($state['standby'] ?? null)
                || !is_array($state['alerts'] ?? null) || !is_array($state['limits'] ?? null)) throw new RuntimeException('Der SOS-Speicher ist beschädigt; die Operation kann nicht gespeichert werden.');
        }
        $now=time();
        foreach ($state['alerts'] as $id=>$row) if (($row['expiresAt'] ?? 0)<$now-86400) unset($state['alerts'][$id]);
        foreach ($state['standby'] as $id=>$row) if (($row['expiresAt'] ?? 0)<$now) unset($state['standby'][$id]);
        foreach ($state['limits'] as $id=>$row) if (($row['reset'] ?? 0)<$now) unset($state['limits'][$id]);
        $result=$callback($state);
        $json=json_encode($state,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
        if (strlen($json)>7500000) throw new RuntimeException('Der SOS-Speicher ist voll.');
        $temp=$dir.'/.alerts-'.bin2hex(random_bytes(12)).'.tmp';
        try {
            if (file_put_contents($temp,$json,LOCK_EX)!==strlen($json)) throw new RuntimeException('Das Speichern ist fehlgeschlagen.');
            chmod($temp,0600);
            if (!rename($temp,$file)) throw new RuntimeException('Das Speichern ist fehlgeschlagen.');
            chmod($file,0600);
        } finally { if (is_file($temp)) unlink($temp); }
        return $result;
    } finally { flock($lock,LOCK_UN); fclose($lock); }
}
function sosText(array $input,string $key,int $maximum,int $minimum=1): string {
    $value=$input[$key] ?? null;
    if (!is_string($value)) throw new InvalidArgumentException('Bitte füllen Sie die Pflichtfelder aus.');
    $value=trim($value);
    if (mb_strlen($value)<$minimum || mb_strlen($value)>$maximum || preg_match('/[\x00-\x08\x0b\x0c\x0e-\x1f]/',$value)) throw new InvalidArgumentException('Ungültiges oder zu langes Feld: '.$key);
    return $value;
}
function sosMatch(array $state,array $input,array $accounts,array $profiles,int $now): array {
    $matches=[];
    foreach ($accounts as $account) {
        if (!is_array($account) || !sosApproved($account,$profiles)) continue;
        $id=(string)$account['id']; $standby=$state['standby'][$id] ?? null;
        if (!is_array($standby) || ($standby['enabled'] ?? false)!==true
            || ($standby['expiresAt'] ?? 0)<=$now || !in_array($input['category'],$standby['categories'] ?? [],true)) continue;
        $distance=sosDistance($input,$standby);
        if ($distance<=60.0) $matches[$id]=['status'=>'pending','distanceKm'=>round($distance,1)];
    }
    return $matches;
}
