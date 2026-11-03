<?php
declare(strict_types=1);
require_once __DIR__.'/../../artifacts/szakmester/public/php/ibox-weather-lib.php';
$count=0;
function check(bool $value,string $message):void{global $count;if(!$value)throw new RuntimeException($message);$count++;}
$day=iboxNameDays(new DateTimeImmutable('2026-11-03'));
check(in_array('Győző',$day['names'],true),'November 3');
check(iboxNameDays(new DateTimeImmutable('2028-02-24'))['leapDay'],'Hungarian leap day');
check(in_array('Mátyás',iboxNameDays(new DateTimeImmutable('2028-02-25'))['names'],true),'Mátyás jumps');
check(in_array('Elemér',iboxNameDays(new DateTimeImmutable('2028-02-29'))['names'],true),'Leap month end');
for($date=new DateTimeImmutable('2028-01-01');$date->format('Y')==='2028';$date=$date->modify('+1 day')){
 $result=iboxNameDays($date);check($result['leapDay']||count($result['names'])>0,'Every date covered');
}
$places=iboxPlaces('Budapest');check(count($places)===1&&$places[0][1]==='HU','Budapest identified');
check(abs($places[0][2]-47.5)<.1&&abs($places[0][3]-19.04)<.1,'Real city coordinates');
check(count(iboxPlaces('Bécs'))===1&&iboxPlaces('Bécs')[0][1]==='AT','Hungarian foreign-city name');
check(count(iboxPlaces('Velence'))>=2,'Hungarian town not silently replaced by Italian Venice');
check(count(iboxPlaces('Pécs'))>0&&iboxPlaces('Pécs')[0][1]==='HU','Hungarian accents');
check(count(iboxPlaces('MucsaröcsögeNemlétezik'))===0,'No invented town');
try{iboxPlaces('https://127.0.0.1/');throw new RuntimeException('URL accepted');}catch(InvalidArgumentException $e){$count++;}
$row=iboxWeatherCurrent([['time'=>'2026-11-03T10:00:00Z','temperature'=>12],['time'=>'2026-11-03T11:00:00Z','temperature'=>14]],strtotime('2026-11-03T10:45:00Z'));
check($row['temperature']===14,'Closest forecast point');
try{iboxWeatherCurrent([['time'=>'2020-01-01T00:00:00Z']],time());throw new RuntimeException('Stale accepted');}catch(RuntimeException $e){check($e->getMessage()!=='Stale accepted','Old forecast rejected');}
echo "I-Box weather: $count checks passed.\n";
