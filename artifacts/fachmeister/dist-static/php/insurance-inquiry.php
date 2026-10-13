<?php
declare(strict_types=1);
require_once __DIR__.'/email-registration-mailer.php';

const FACH_INSURANCE_RECIPIENTS = ['AT'=>'Info.at@fachmeister.eu','DE'=>'Info.de@fachmeister.eu'];
const FACH_INSURANCE_TOPICS = ['Haus / Wohnung','Vermögenswerte','Kfz','Drohne','Lebensversicherung','Krankenversicherung'];

function fachInsuranceValidate(array $input): array {
    if (array_diff(array_keys($input), ['country','name','phone','email','insuranceType','website','consent'])) {
        throw new InvalidArgumentException('Die Anfrage enthält unbekannte Felder.');
    }
    $country = strtoupper(is_string($input['country'] ?? null) ? $input['country'] : '');
    if (!isset(FACH_INSURANCE_RECIPIENTS[$country])) throw new InvalidArgumentException('Wählen Sie Österreich oder Deutschland.');
    $values = ['country'=>$country];
    foreach (['name'=>100,'phone'=>35,'email'=>200,'insuranceType'=>60,'website'=>200] as $key=>$limit) {
        $value = $input[$key] ?? '';
        if (!is_string($value) || mb_strlen($value,'UTF-8')>$limit || preg_match('/[\x00-\x1F\x7F]/u',$value)) {
            throw new InvalidArgumentException('Prüfen Sie Ihre Eingaben.');
        }
        $values[$key] = trim($value);
    }
    if (mb_strlen($values['name'],'UTF-8')<2) throw new InvalidArgumentException('Geben Sie Ihren vollständigen Namen ein.');
    if (strlen(preg_replace('/\D/','',$values['phone']))<6 || !preg_match('/^[+\d\s().\/-]+$/D',$values['phone'])) {
        throw new InvalidArgumentException('Geben Sie eine gültige Telefonnummer ein.');
    }
    if ($values['email']!=='' && !filter_var($values['email'],FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('Prüfen Sie Ihre E-Mail-Adresse.');
    if (!in_array($values['insuranceType'],FACH_INSURANCE_TOPICS,true)) throw new InvalidArgumentException('Wählen Sie ein Versicherungsthema.');
    if ($values['website']!=='') throw new InvalidArgumentException('Die Anfrage konnte nicht angenommen werden.');
    if (($input['consent'] ?? null)!==true) throw new InvalidArgumentException('Ihre Zustimmung zur Datenweitergabe ist erforderlich.');
    unset($values['website']);
    return $values;
}

function fachInsuranceRateLimit(): void {
    $directory = dirname(__DIR__,2).'/private-data/insurance-rate';
    if (!is_dir($directory) && !mkdir($directory,0700,true) && !is_dir($directory)) throw new RuntimeException('RATE_STORAGE');
    if (is_link($directory)) throw new RuntimeException('RATE_STORAGE');
    $file = $directory.'/limits.json';
    $handle = fopen($file,'c+');
    if (!$handle || !flock($handle,LOCK_EX)) throw new RuntimeException('RATE_STORAGE');
    try {
        @chmod($file,0600);
        $raw = stream_get_contents($handle,262145);
        if (!is_string($raw) || strlen($raw)>262144) throw new RuntimeException('RATE_STORAGE');
        $entries = $raw==='' ? [] : json_decode($raw,true,512,JSON_THROW_ON_ERROR);
        if (!is_array($entries)) throw new RuntimeException('RATE_STORAGE');
        $now = time();
        foreach ($entries as $key=>$item) if (!is_array($item) || ($item['until'] ?? 0)<$now) unset($entries[$key]);
        // Do not trust client-supplied forwarding headers or retain the raw IP.
        $key = hash('sha256',($_SERVER['REMOTE_ADDR'] ?? 'unknown').'|'.__FILE__);
        foreach ([$key=>[5,900],'global'=>[100,3600]] as $bucket=>[$maximum,$window]) {
            $item = $entries[$bucket] ?? ['count'=>0,'until'=>$now+$window];
            if (($item['count'] ?? 0)>=$maximum) throw new OverflowException('RATE_LIMIT');
            $item['count']++;
            $entries[$bucket] = $item;
        }
        if (count($entries)>2000) throw new OverflowException('RATE_LIMIT');
        $json = json_encode($entries,JSON_THROW_ON_ERROR);
        rewind($handle);
        if (!ftruncate($handle,0) || fwrite($handle,$json)!==strlen($json) || !fflush($handle)) throw new RuntimeException('RATE_STORAGE');
    } finally {flock($handle,LOCK_UN);fclose($handle);}
}

function fachInsuranceRespond(array $result,int $status=200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($result,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function fachInsuranceHandle(): never {
    $method = $_SERVER['REQUEST_METHOD'] ?? '';
    if ($method==='GET') {
        $configuration = emailRegistrationConfiguration();
        $smtp = $configuration['smtp'] ?? [];
        $available = is_array($smtp) && !empty($smtp['host']) && !empty($smtp['username']) && !empty($smtp['password']);
        fachInsuranceRespond(['ok'=>true,'available'=>$available]);
    }
    if ($method!=='POST') {header('Allow: GET, POST');fachInsuranceRespond(['ok'=>false,'error'=>'POST erforderlich.'],405);}
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $host = explode(':',$_SERVER['HTTP_HOST'] ?? '',2)[0];
    if (($origin!=='' && strcasecmp((string)parse_url($origin,PHP_URL_HOST),$host)!==0) ||
        ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '')==='cross-site') {
        fachInsuranceRespond(['ok'=>false,'error'=>'Diese Anfrage ist nicht zulässig.'],403);
    }
    if (strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE'] ?? '')[0]))!=='application/json') {
        fachInsuranceRespond(['ok'=>false,'error'=>'JSON erforderlich.'],415);
    }
    $raw = file_get_contents('php://input',false,null,0,8193);
    if (!is_string($raw) || strlen($raw)>8192) fachInsuranceRespond(['ok'=>false,'error'=>'Die Anfrage ist zu groß.'],413);
    try {
        $input = json_decode($raw,true,512,JSON_THROW_ON_ERROR);
        if (!is_array($input) || array_is_list($input)) throw new InvalidArgumentException('Prüfen Sie Ihre Eingaben.');
        $data = fachInsuranceValidate($input);
        fachInsuranceRateLimit();
        $countryName = $data['country']==='AT' ? 'Österreich' : 'Deutschland';
        $body = "Versicherungsanfrage über Fachmeister.eu\nLand: ".$countryName."\nName: ".$data['name'].
            "\nTelefon: ".$data['phone']."\nE-Mail: ".($data['email'] ?: 'Nicht angegeben').
            "\nThema: ".$data['insuranceType']."\n\nDie Weitergabe an die Fachmeister-Kontaktstelle dieses Landes wurde ausdrücklich bestätigt.";
        if (!emailRegistrationSend(['brand'=>'Fachmeister.eu'],FACH_INSURANCE_RECIPIENTS[$data['country']],
            'Fachmeister – Versicherungsanfrage '.$countryName,$body)) throw new RuntimeException('SMTP_UNAVAILABLE');
        fachInsuranceRespond(['ok'=>true,'country'=>$data['country'],'status'=>'submitted']);
    } catch (InvalidArgumentException|JsonException $error) {
        fachInsuranceRespond(['ok'=>false,'error'=>$error instanceof JsonException ? 'Prüfen Sie Ihre Eingaben.' : $error->getMessage()],422);
    } catch (OverflowException $error) {
        header('Retry-After: 900');
        fachInsuranceRespond(['ok'=>false,'error'=>'Zu viele Anfragen. Bitte versuchen Sie es später erneut.'],429);
    } catch (Throwable $error) {
        error_log('Fachmeister insurance inquiry failed; personal data omitted.');
        fachInsuranceRespond(['ok'=>false,'error'=>'Die Anfrage konnte nicht weitergeleitet werden. Ihre Eingaben bleiben erhalten. Bitte versuchen Sie es später erneut.'],503);
    }
}
if (PHP_SAPI!=='cli') fachInsuranceHandle();
