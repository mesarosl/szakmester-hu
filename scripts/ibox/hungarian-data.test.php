<?php
declare(strict_types=1);
require_once __DIR__.'/../../artifacts/szakmester/public/php/ibox-weather-lib.php';
$count=0;
function verify(bool $condition,string $message):void{global $count;if(!$condition)throw new RuntimeException($message);$count++;}
$head="Time;StationNumber;StationName;Latitude;Longitude;t;Q_t;fs\n";
$csv=$head."202611031200;1;Budapest belterület;47.5;19.04;12.3;;2.4\n".
    "202611031210;1;Budapest belterület;47.5;19.04;12.5;;2.3\n".
    "202611031210;2;Szeged belterület;46.25;20.15;14.1;;1.4\n".
    "202611031210;3;Hiányzó adat;47.499;19.04;-999;;-999\n".
    "202611031210;4;Hibás jelzés;47.499;19.04;99;;2\n".
    "202611031210;5;Hibás minőség;47.499;19.04;10;9;2\n";
$rows=iboxHungaroRows($csv);verify(count($rows)===2,'Reject missing, invalid, flagged temperatures; retain latest station reading');
$now=strtotime('2026-11-03T12:20:00Z');
$hu=iboxPlaces('Budapest')[0];$row=iboxHungaroNearest($hu,$rows,$now);
verify($row['temperature']===12.5,'Keep measured temperature precision');
verify($row['station']==='Budapest belterület'&&$row['distanceKm']<3,'Use nearby Hungarian station, not another city');
verify($row['provider']==='HungaroMet Nonprofit Zrt.'&&$row['kind']==='observation','Declare real Hungarian provider and observation kind');
$szeged=iboxHungaroNearest(iboxPlaces('Szeged')[0],$rows,$now);
verify($szeged['station']==='Szeged belterület','Different cities select their own nearby station');
foreach([
    fn()=>iboxHungaroNearest(iboxPlaces('Bécs')[0],$rows,$now),
    fn()=>iboxHungaroNearest($hu,$rows,$now+7200),
    fn()=>iboxHungaroNearest($hu,$rows,$now-7200),
    fn()=>iboxHungaroNearest(iboxPlaces('Pécs')[0],$rows,$now),
    fn()=>iboxHungaroUnzip('not-a-zip'),
    fn()=>iboxHungaroRows("Time;t\n202611031200;12")
]as $invalid){try{$invalid();throw new LogicException('Invalid observation accepted');}
    catch(RuntimeException|InvalidArgumentException $e){$count++;}}
$fixture=__DIR__.'/../../generated-artifacts/ibox-weather/latest.zip';
if(is_file($fixture)){
    $archive=file_get_contents($fixture);$parsed=iboxHungaroRows(iboxHungaroUnzip($archive));
    verify(count($parsed)>50,'Parse real official ZIP without ZipArchive extension');
    $corrupt=(int)(strlen($archive)/2);$archive[$corrupt]=chr(ord($archive[$corrupt])^255);
    try{iboxHungaroUnzip($archive);throw new LogicException('Corrupted ZIP accepted');}catch(RuntimeException $e){$count++;}
}
echo "Hungarian helper data: $count checks passed.\n";
