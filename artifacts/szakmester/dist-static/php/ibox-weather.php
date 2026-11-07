<?php
declare(strict_types=1);
require_once __DIR__.'/ibox-weather-lib.php';
header_remove('X-Powered-By');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
if (($_SERVER['REQUEST_METHOD']??'GET')!=='GET') {http_response_code(405);header('Allow: GET');exit('{"error":"Csak olvasás engedélyezett."}');}
try {
    if (($_GET['action']??'')==='nameday') $result=['status'=>'nameday','nameday'=>iboxLiveNameDays()];
    else {
        $city=$_GET['city']??'';
        if (!is_string($city)) throw new InvalidArgumentException('Településnév szükséges.');
        $matches=iboxPlaces(trim($city));
        if (!$matches) $result=['status'=>'not_found','nameday'=>iboxLiveNameDays()];
        elseif (count($matches)>1 && !isset($_GET['choice'])) {
            $result=['status'=>'choose','choices'=>array_map(fn($p)=>['name'=>$p[0],'country'=>$p[1]],$matches)];
        } else {
            $index=$_GET['choice']??'0';
            if (!is_string($index) || !preg_match('/^[0-2]$/',$index) || !isset($matches[(int)$index]))
                throw new InvalidArgumentException('Válasszon a felsorolt települések közül.');
            $place=$matches[(int)$index];
            $result=['city'=>$place[0],'country'=>$place[1],'nameday'=>iboxLiveNameDays()];
            try {$result['weather']=iboxWeatherCurrent(iboxWeatherSeries($place));$result['status']='ok';}
            catch(Throwable $e){$result['status']='unavailable';}
        }
    }
    echo json_encode($result,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
} catch (InvalidArgumentException $e) {
    http_response_code(400); echo json_encode(['error'=>$e->getMessage()],JSON_UNESCAPED_UNICODE);
} catch (Throwable $e) {
    http_response_code(503); echo '{"error":"A névnap vagy az időjárás most nem érhető el. Próbálja később."}';
}
