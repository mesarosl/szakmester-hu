<?php
declare(strict_types=1);

// Public Hungarian data only. No visitor question or personal data is transmitted.
function iboxPublicDataGet(string $url): string {
    $body='';
    $c=curl_init($url);
    curl_setopt_array($c,[CURLOPT_CONNECTTIMEOUT=>3,CURLOPT_TIMEOUT=>6,CURLOPT_FOLLOWLOCATION=>false,
        CURLOPT_PROTOCOLS=>CURLPROTO_HTTPS,CURLOPT_ENCODING=>'',
        CURLOPT_USERAGENT=>'Szakmester.hu/1.0 (https://www.szakmester.hu/kontakt)',
        CURLOPT_WRITEFUNCTION=>function($curl,string $chunk)use(&$body):int{
            if(strlen($body)+strlen($chunk)>2097152)return 0;
            $body.=$chunk;return strlen($chunk);
        }]);
    $ok=curl_exec($c);$status=(int)curl_getinfo($c,CURLINFO_RESPONSE_CODE);curl_close($c);
    if($ok===false||$status!==200)throw new RuntimeException('A magyar adatforrás most nem érhető el.');
    return $body;
}
function iboxPublicDataCache(string $key,int $ttl,callable $load):array {
    iboxLocked(fn()=>null);
    $lock=fopen(iboxDir().'/'.$key.'.lock','c');
    if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('Az adatfrissítés foglalt.');
    try{
        $cached=iboxRead($key,[]);
        if(($cached['until']??0)>time()){
            if(!empty($cached['unavailable']))throw new RuntimeException('Az adatforrás átmenetileg nem elérhető.');
            return $cached['data'];
        }
        try{$data=$load();}
        catch(Throwable $e){iboxWrite($key,['until'=>time()+45,'unavailable'=>true]);throw $e;}
        iboxWrite($key,['until'=>time()+$ttl,'data'=>$data]);return $data;
    }finally{flock($lock,LOCK_UN);fclose($lock);}
}
function iboxLiveNameDays(?DateTimeImmutable $date=null):array {
    $date=($date??new DateTimeImmutable('now',new DateTimeZone('Europe/Budapest')))->setTimezone(new DateTimeZone('Europe/Budapest'));
    $local=iboxNameDays($date);
    $source=['source'=>'Névnapok.eu · magyar névnaptár','sourceUrl'=>'https://nevnapok.eu/','available'=>true];
    if($local['leapDay'])return $local+$source;
    $calendarDay=$date->format('m-d');
    if($date->format('L')==='1'&&$date->format('m')==='02'&&(int)$date->format('d')>24)
        $calendarDay=$date->modify('-1 day')->format('m-d');
    try{
        $names=iboxPublicDataCache('nameday-hu-'.$date->format('Y-m-d'),86400,function()use($calendarDay){
            $json=json_decode(iboxPublicDataGet('https://api.nevnapok.eu/nap/'.$calendarDay),true,16,JSON_THROW_ON_ERROR);
            $names=$json[$calendarDay]??null;
            if(!is_array($names)||!$names||count($names)>100)throw new RuntimeException('Hiányos magyar névnaptár.');
            foreach($names as $name)if(!is_string($name)||!preg_match("/^[\\p{L} .’'\\-]{1,80}$/u",$name))
                throw new RuntimeException('Hibás magyar névnaptár.');
            return array_values(array_unique($names));
        });
        // Display traditional principal names only when the live Hungarian source confirms them.
        $principal=array_values(array_intersect($local['names'],$names));
        return ['date'=>$date->format('Y-m-d'),'names'=>$principal?:array_slice($names,0,3),'allNames'=>$names,'leapDay'=>false]+$source;
    }catch(Throwable $e){
        return ['date'=>$date->format('Y-m-d'),'names'=>[],'leapDay'=>false,'available'=>false,
            'source'=>$source['source'],'sourceUrl'=>$source['sourceUrl']];
    }
}
function iboxHungaroUnzip(string $archive):string {
    // The official feed is one DEFLATE CSV. Decode in memory; never extract paths to disk.
    if(substr($archive,0,4)!=="PK\x03\x04"||strlen($archive)<30)throw new RuntimeException('Hibás HungaroMet-archívum.');
    $h=unpack('vversion/vflags/vmethod/vtime/vdate/Vcrc/Vcompressed/Vsize/vname/vextra',substr($archive,4,26));
    if(!$h||$h['method']!==8||($h['flags']&9)!==0||$h['size']>2097152)
        throw new RuntimeException('Nem támogatott HungaroMet-archívum.');
    $offset=30+$h['name']+$h['extra'];
    if($offset+$h['compressed']>strlen($archive))throw new RuntimeException('Csonkolt HungaroMet-archívum.');
    $csv=@gzinflate(substr($archive,$offset,$h['compressed']),2097152);
    if($csv===false||strlen($csv)!==$h['size']||hash('crc32b',$csv)!==sprintf('%08x',$h['crc']))
        throw new RuntimeException('Sérült HungaroMet-adat.');
    return $csv;
}
function iboxHungaroRows(string $csv):array {
    $lines=preg_split('/\r?\n/',$csv);$columns=array_map('trim',str_getcsv(array_shift($lines),';','"',''));
    foreach(['Time','StationNumber','StationName','Latitude','Longitude','t','Q_t']as $required)
        if(!in_array($required,$columns,true))throw new RuntimeException('Hiányos HungaroMet-adat.');
    $stations=[];
    foreach($lines as $line){
        if(trim($line)==='')continue;
        $values=array_map('trim',str_getcsv($line,';','"',''));
        if(count($values)!==count($columns))continue;
        $r=array_combine($columns,$values);
        if(!is_numeric($r['t'])||(float)$r['t']< -70||(float)$r['t']>60||
            !in_array($r['Q_t'],['','0'],true)||!is_numeric($r['Latitude'])||!is_numeric($r['Longitude']))continue;
        $time=DateTimeImmutable::createFromFormat('!YmdHi',$r['Time'],new DateTimeZone('UTC'));
        if(!$time||$time->format('YmdHi')!==$r['Time'])continue;
        $id=$r['StationNumber'];
        if(isset($stations[$id])&&$stations[$id]['time']>=$time->format('c'))continue;
        $stations[$id]=['time'=>$time->format('c'),'temperature'=>(float)$r['t'],
            'wind'=>isset($r['fs'])&&is_numeric($r['fs'])&&(float)$r['fs']>=0?(float)$r['fs']:0,
            'code'=>'unknown','station'=>$r['StationName'],'lat'=>(float)$r['Latitude'],'lon'=>(float)$r['Longitude'],
            'kind'=>'observation','provider'=>'HungaroMet Nonprofit Zrt.','sourceUrl'=>'https://odp.met.hu/'];
    }
    if(!$stations)throw new RuntimeException('Nincs érvényes magyar mérés.');
    return array_values($stations);
}
function iboxHungaroNearest(array $place,array $rows,?int $now=null):array {
    if(($place[1]??null)!=='HU')throw new InvalidArgumentException('A magyar mérési adat csak magyar településhez használható.');
    $now??=time();$nearest=null;$distance=INF;
    foreach($rows as $row){
        $age=$now-strtotime($row['time']);
        if($age>2400||$age< -600)continue; // Never present an old station reading as current.
        $a=deg2rad($place[2]);$b=deg2rad($row['lat']);
        $h=sin(($b-$a)/2)**2+cos($a)*cos($b)*sin(deg2rad($row['lon']-$place[3])/2)**2;
        $km=6371*2*asin(sqrt(min(1,max(0,$h))));
        if($km<$distance){$distance=$km;$nearest=$row;}
    }
    if(!$nearest||$distance>50)throw new RuntimeException('Nincs friss közeli HungaroMet-mérés.');
    $nearest['distanceKm']=round($distance,1);return $nearest;
}
function iboxHungaroObservation(array $place):array {
    $rows=iboxPublicDataCache('weather-hungaromet-observations-v1',300,function(){
        iboxWeatherBudget();
        return iboxHungaroRows(iboxHungaroUnzip(iboxPublicDataGet(
            'https://odp.met.hu/weather/weather_reports/synoptic/hungary/10_minutes/csv/HABP_10M_SYNOP_LATEST.csv.zip')));
    });
    return iboxHungaroNearest($place,$rows);
}
