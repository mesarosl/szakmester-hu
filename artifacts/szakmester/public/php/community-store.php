<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/ad-slider.php';

function communityFields(array $input): array {
    $kind = $input['kind'] ?? null;
    if (!in_array($kind, ['master','category','worker'], true)) throw new InvalidArgumentException('kind');
    if (($input['consent'] ?? false) !== true || !empty($input['website'])) throw new InvalidArgumentException('consent');
    $result = ['kind'=>$kind];
    foreach (['name'=>160,'phone'=>40,'company'=>200,'email'=>254,'category'=>180,'subcategory'=>180,'message'=>2000] as $key=>$limit) {
        $value = $input[$key] ?? '';
        if (!is_string($value) || strlen($value)>$limit*4 || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/',$value)) throw new InvalidArgumentException($key);
        $value = trim($value);
        if (mb_strlen($value,'UTF-8') > $limit) throw new InvalidArgumentException($key);
        $result[$key] = $value;
    }
    if ($result['email'] !== '' && !filter_var($result['email'], FILTER_VALIDATE_EMAIL)) throw new InvalidArgumentException('email');
    if ($result['phone'] !== '' && (!preg_match('/^[+0-9().\/\s-]{5,40}$/D', $result['phone']) || strlen(preg_replace('/\D/','',$result['phone'])) < 5)) throw new InvalidArgumentException('phone');
    if ($kind==='master' && $result['name']==='' && $result['phone']==='' && $result['company']==='' && $result['email']==='') throw new InvalidArgumentException('identifier');
    if ($kind==='worker' && $result['name']==='' && $result['phone']==='' && $result['email']==='') throw new InvalidArgumentException('identifier');
    if ($kind==='category' && $result['category']==='' && $result['subcategory']==='') throw new InvalidArgumentException('category');
    return $result;
}
function communityPath(string $market, string $root): string {
    return dirname(networkAdStore($market,$root)).'/community-suggestions-'.$market.'.json';
}
function communityRead(string $file): array {
    if (!is_file($file)) return [];
    $rows=json_decode((string)file_get_contents($file),true,32,JSON_THROW_ON_ERROR);
    if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException('Invalid suggestion store');
    return $rows;
}
function communityMutate(string $market,string $root,callable $change): array {
    $file=communityPath($market,$root); $dir=dirname($file);
    if (!is_dir($dir) && !mkdir($dir,0750,true) && !is_dir($dir)) throw new RuntimeException('Storage unavailable');
    if (!is_file($dir.'/.htaccess') && file_put_contents($dir.'/.htaccess',"Require all denied\n",LOCK_EX)===false) throw new RuntimeException('Storage protection unavailable');
    $lock=fopen($file.'.lock','c+');
    if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException('Storage busy');
    $tmp=null;
    try {
        $rows=$change(communityRead($file));
        $json=json_encode($rows,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
        $tmp=$file.'.'.bin2hex(random_bytes(8)).'.tmp';
        if (file_put_contents($tmp,$json,LOCK_EX)===false || !chmod($tmp,0600) || !rename($tmp,$file)) throw new RuntimeException('Storage write failed');
        $tmp=null; return $rows;
    } finally { if($tmp && is_file($tmp))unlink($tmp);flock($lock,LOCK_UN);fclose($lock); }
}
function communityMessages(string $market): array {
    $language=networkAdMarkets()[$market][2] ?? 'hu';
    $messages=[
        'hu'=>['Köszönjük! A javaslatot megkaptuk, az adminban átnézzük. Új kategória és nyilvános mesterprofil nem jön létre automatikusan.','Legalább egy adatot adjon meg, ellenőrizze a kitöltött mezőket és a hozzájárulást.','A beküldés most nem sikerült. Kérjük, próbálja újra később.','Kérjük, várjon egy percet az újabb beküldés előtt.'],
        'de'=>['Vielen Dank! Ihr Vorschlag wurde gespeichert und wird geprüft. Kategorien und öffentliche Profile werden nicht automatisch angelegt.','Bitte geben Sie mindestens eine Angabe ein und prüfen Sie die Felder und Ihre Zustimmung.','Der Vorschlag konnte nicht gespeichert werden. Bitte versuchen Sie es später erneut.','Bitte warten Sie eine Minute vor dem nächsten Vorschlag.'],
        'nl'=>['Bedankt! Uw suggestie is opgeslagen en wordt beoordeeld. Categorieën en openbare profielen worden niet automatisch aangemaakt.','Vul minstens één gegeven in en controleer de velden en uw toestemming.','Uw suggestie kon niet worden opgeslagen. Probeer het later opnieuw.','Wacht een minuut voordat u opnieuw indient.'],
        'ro'=>['Mulțumim! Propunerea a fost salvată și va fi verificată. Categoriile și profilurile publice nu sunt create automat.','Completați cel puțin o informație și verificați câmpurile și acordul.','Propunerea nu a putut fi salvată. Încercați mai târziu.','Așteptați un minut înainte de o nouă trimitere.'],
        'pl'=>['Dziękujemy! Sugestia została zapisana i zostanie sprawdzona. Kategorie i publiczne profile nie powstają automatycznie.','Podaj przynajmniej jedną informację i sprawdź pola oraz zgodę.','Nie udało się zapisać sugestii. Spróbuj później.','Odczekaj minutę przed kolejnym zgłoszeniem.'],
        'it'=>['Grazie! La proposta è stata salvata e sarà verificata. Categorie e profili pubblici non vengono creati automaticamente.','Inserisci almeno un dato e verifica i campi e il consenso.','La proposta non è stata salvata. Riprova più tardi.','Attendi un minuto prima di un nuovo invio.'],
        'sl'=>['Hvala! Predlog je shranjen in ga bomo pregledali. Kategorije in javni profili ne nastanejo samodejno.','Vnesite vsaj en podatek ter preverite polja in soglasje.','Predloga ni bilo mogoče shraniti. Poskusite pozneje.','Pred ponovnim pošiljanjem počakajte minuto.'],
        'hr'=>['Hvala! Prijedlog je spremljen i bit će pregledan. Kategorije i javni profili ne nastaju automatski.','Unesite barem jedan podatak i provjerite polja i privolu.','Prijedlog nije spremljen. Pokušajte kasnije.','Pričekajte minutu prije ponovnog slanja.'],
        'sr'=>['Hvala! Predlog je sačuvan i biće pregledan. Kategorije i javni profili ne nastaju automatski.','Unesite bar jedan podatak i proverite polja i saglasnost.','Predlog nije sačuvan. Pokušajte kasnije.','Sačekajte minut pre ponovnog slanja.'],
        'sr-cyr'=>['Хвала! Предлог је сачуван и биће прегледан. Категорије и јавни профили не настају аутоматски.','Унесите бар један податак и проверите поља и сагласност.','Предлог није сачуван. Покушајте касније.','Сачекајте минут пре поновног слања.'],
        'mk'=>['Ви благодариме! Предлогот е зачуван и ќе биде прегледан. Категории и јавни профили не се создаваат автоматски.','Внесете барем еден податок и проверете ги полињата и согласноста.','Предлогот не е зачуван. Обидете се подоцна.','Почекајте една минута пред повторно испраќање.'],
    ];
    return $messages[$language] ?? $messages['hu'];
}