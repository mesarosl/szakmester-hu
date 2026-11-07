<?php
declare(strict_types=1);
require_once __DIR__.'/ibox-store.php';
require_once __DIR__.'/ibox-hu-data.php';

function iboxPlaceNorm(string $text): string {
    $text = iboxNorm(trim($text));
    $ascii = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text);
    return preg_replace('/[^a-z0-9]/', '', strtolower($ascii === false ? $text : $ascii));
}
function iboxNameDays(?DateTimeImmutable $date = null): array {
    $date ??= new DateTimeImmutable('now', new DateTimeZone('Europe/Budapest'));
    $calendar = json_decode((string)file_get_contents(dirname(__DIR__).'/data/ibox-namedays.json'), true, 32, JSON_THROW_ON_ERROR);
    $month = (int)$date->format('n'); $day = (int)$date->format('j');
    // Hungarian calendars insert leap day on 24 February ("Mátyás ugrik").
    if ($month === 2 && $date->format('L') === '1' && $day >= 24) {
        if ($day === 24) return ['date'=>$date->format('Y-m-d'), 'names'=>[], 'leapDay'=>true];
        $day--;
    }
    $names = $calendar[$month-1][$day-1] ?? null;
    if (!is_array($names) || !$names) throw new RuntimeException('A névnaptár nem érhető el.');
    return ['date'=>$date->format('Y-m-d'), 'names'=>array_slice($names,0,3), 'leapDay'=>false];
}
function iboxPlaces(string $query): array {
    $key = iboxPlaceNorm($query);
    if (strlen($query)>160 || !preg_match("/^[\p{L}][\p{L}\s.'’\-]{1,79}$/u",$query) || $key === '')
        throw new InvalidArgumentException('Csak a település nevét írja be, cím és személyes adat nélkül.');
    $aliases = ['becs'=>['Vienna','AT'],'wien'=>['Vienna','AT'],'pozsony'=>['Bratislava','SK'],'praga'=>['Prague','CZ'],
        'parizs'=>['Paris','FR'],'london'=>['London','GB'],'roma'=>['Rome','IT'],'velence'=>['Venice','IT'],
        'kolozsvar'=>['Cluj-Napoca','RO'],'nagyvarad'=>['Oradea','RO'],'temesvar'=>['Timişoara','RO'],
        'szabadka'=>['Subotica','RS'],'ujvidek'=>['Novi Sad','RS'],'zagrab'=>['Zagreb','HR'],
        'athen'=>['Athens','GR'],'varso'=>['Warsaw','PL'],'bukarest'=>['Bucharest','RO']];
    $alias = $aliases[$key] ?? null;
    $aliasKey = $alias ? iboxPlaceNorm($alias[0]) : null;
    $bytes = file_get_contents(dirname(__DIR__).'/data/ibox-places.json.gz');
    if ($bytes === false || ($plain = gzdecode($bytes)) === false) throw new RuntimeException('A településtár nem érhető el.');
    $matches=[];
    foreach (json_decode($plain,true,16,JSON_THROW_ON_ERROR) as $place) {
        $nameKey=iboxPlaceNorm($place[0]);
        if ($nameKey !== $key && !($alias && $nameKey===$aliasKey && $place[1]===$alias[1])) continue;
        // Same-name points within 3 km are one settlement, not a false ambiguity.
        foreach ($matches as $previous) if ($previous[1]===$place[1] &&
            abs($previous[2]-$place[2])+abs($previous[3]-$place[3])<0.03) continue 2;
        $matches[]=$place;
    }
    usort($matches,fn($a,$b)=>$b[4]<=>$a[4]);
    return array_slice($matches,0,3);
}
function iboxWeatherBudget(): void {
    iboxLocked(function(){
        $now=time(); $date=gmdate('Y-m-d');
        $state=iboxRead('weather-budget',['day'=>$date,'count'=>0,'recent'=>[]]);
        if ($state['day']!==$date) $state=['day'=>$date,'count'=>0,'recent'=>[]];
        $state['recent']=array_values(array_filter($state['recent'],fn($t)=>$t>$now-60));
        if ($state['count']>=600 || count($state['recent'])>=20) throw new RuntimeException('Az időjárás most túl sok kérést kap. Próbálja kicsit később.');
        $state['count']++; $state['recent'][]=$now; iboxWrite('weather-budget',$state);
    });
}
function iboxMetRequest(string $url, array $headers=[]): array {
    $responseHeaders=[];
    $c=curl_init($url);
    curl_setopt_array($c,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_CONNECTTIMEOUT=>4,CURLOPT_TIMEOUT=>10,
        CURLOPT_ENCODING=>'',CURLOPT_FOLLOWLOCATION=>false,CURLOPT_PROTOCOLS=>CURLPROTO_HTTPS,
        CURLOPT_USERAGENT=>'Szakmester.hu/1.0 (https://www.szakmester.hu/kontakt)',CURLOPT_HTTPHEADER=>$headers,
        CURLOPT_HEADERFUNCTION=>function($c,$line)use(&$responseHeaders){
            if(str_contains($line,':')){$p=explode(':',$line,2);$responseHeaders[strtolower(trim($p[0]))]=trim($p[1]);}
            return strlen($line);
        }]);
    $body=curl_exec($c);$status=(int)curl_getinfo($c,CURLINFO_RESPONSE_CODE);curl_close($c);
    if ($body===false || !in_array($status,[200,203,304],true)) throw new RuntimeException('Az időjárási szolgáltató most nem elérhető.');
    return ['status'=>$status,'headers'=>$responseHeaders,'body'=>$body];
}
function iboxWeatherSeries(array $place): array {
    if (($place[1]??null)==='HU') return [iboxHungaroObservation($place)];
    $key='weather-'.hash('sha256',$place[2].','.$place[3]);
    iboxLocked(fn()=>null); // Ensure protected directory exists; never touch AI knowledge/provider data.
    $lock=fopen(iboxDir().'/'.$key.'.lock','c');
    if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException('Az időjárás gyorsítótára foglalt.');
    try {
        $cached=iboxRead($key,[]);
        if (($cached['until']??0)>time()) return $cached['series'];
        iboxWeatherBudget();
        $headers=!empty($cached['modified'])?['If-Modified-Since: '.$cached['modified']]:[];
        $url='https://api.met.no/weatherapi/locationforecast/2.0/compact?'.http_build_query(['lat'=>$place[2],'lon'=>$place[3]]);
        $result=iboxMetRequest($url,$headers);
        if ($result['status']!==304) {
            $data=json_decode($result['body'],true,64,JSON_THROW_ON_ERROR);
            $rows=$data['properties']['timeseries']??[];
            $series=[];
            foreach(array_slice($rows,0,48) as $row){
                $d=$row['data']['instant']['details']??[];
                if(!isset($d['air_temperature']))continue;
                $series[]=['time'=>$row['time'],'temperature'=>$d['air_temperature'],'wind'=>$d['wind_speed']??0,
                    'code'=>$row['data']['next_1_hours']['summary']['symbol_code']??$row['data']['next_6_hours']['summary']['symbol_code']??'unknown'];
            }
            if (!$series) throw new RuntimeException('Nincs friss időjárási adat.');
            $cached['series']=$series;
        }
        if (empty($cached['series'])) throw new RuntimeException('Nincs időjárási adat.');
        $cached['until']=max(time()+60,strtotime($result['headers']['expires']??'')?:time()+600);
        $cached['modified']=$result['headers']['last-modified']??($cached['modified']??'');
        iboxWrite($key,$cached);
        return $cached['series'];
    } finally {flock($lock,LOCK_UN);fclose($lock);}
}
function iboxWeatherCurrent(array $series, ?int $now=null): array {
    $now??=time(); $best=null; $difference=PHP_INT_MAX;
    foreach($series as $row){
        $delta=abs(strtotime($row['time'])-$now);
        if($delta<$difference){$best=$row;$difference=$delta;}
    }
    if (!$best || $difference>5400) throw new RuntimeException('Nincs elég friss időjárási adat.');
    return $best;
}
