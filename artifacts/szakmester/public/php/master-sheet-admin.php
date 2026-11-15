<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/master-registration-admin-core.php';

function masterSheetAddMonths(string $date,int $months): string {
    if ($months<1||$months>1200) throw new InvalidArgumentException('1–1200 egész hónap adható hozzá.');
    $start=registrationDate($date);
    $target=$start->modify('first day of this month')->modify('+'.$months.' months');
    return $target->setDate((int)$target->format('Y'),(int)$target->format('m'),min((int)$start->format('d'),(int)$target->format('t')))->format('Y-m-d');
}

function masterSheetAdminAction(string $id,string $action,array $input,string $actor): array {
    if ($action==='save-billing-template') {
        $text=trim((string)($input['template']??''));
        if ($text===''||mb_strlen($text)>10000) throw new InvalidArgumentException('A sablon 1–10000 karakter lehet.');
        return registrationWithStore(static function (&$state)use($text,$actor) {
            $state['billingTemplate']=['text'=>$text,'issuerAddress'=>'','issuerCountry'=>'','updatedAt'=>gmdate('c'),'actor'=>$actor];
            return [$state['billingTemplate'],true];
        });
    }
    if ($action==='notify-billing') {
        $row=registrationWithStore(static fn(&$state)=>[$state['applications'][$id]??null,false]);
        if (!is_array($row)) throw new InvalidArgumentException('A jelentkezés nem található.');
        $template=registrationWithStore(static fn(&$state)=>[$state['billingTemplate']['text']??"Belső számlázási előkészítés – NEM SZÁMLA, NEM DÍJBEKÉRŐ\n\n{cegadatok}\n\nHirdetésazonosító: {azonosito}\nCsomag: {csomag}\nHavidíj: {havidij} Ft\nIdőszak: {kezdet} – {lejarat}",false]);
        $tier=$row['package']['tier']??$row['draft']['plan'];
        $body=strtr($template,[
            '{cegadatok}'=>json_encode($row['draft']['business'],JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR),
            '{azonosito}'=>$row['registrationNumber']??'Még nem elfogadott',
            '{csomag}'=>$tier,'{havidij}'=>(string)masterFormPolicy($tier)['price'],
            '{kezdet}'=>$row['package']['startsAt']??'Nincs aktiválva','{lejarat}'=>$row['package']['endsAt']??'Nincs aktiválva']);
        $body="KIZÁRÓLAG BELSŐ ADATÖSSZEFOGLALÓ. NEM ADÓÜGYI BIZONYLAT ÉS NEM FIZETÉSI FELSZÓLÍTÁS.\n\n".$body;
        if (!workerAccountMail('szamla@szakmester.hu','Szakmester.hu – belső számlázási előkészítés',$body))
            throw new RuntimeException('A belső összefoglalót nem sikerült átadni a levélküldőnek.');
        return registrationWithStore(static function (&$state)use($id,$actor) {
            $row=&$state['applications'][$id];
            $row['billingPreparation']=['status'=>'smtp-accepted','at'=>gmdate('c')];
            $row['history'][]=['action'=>'billing-preparation-smtp-accepted','actor'=>$actor,'at'=>gmdate('c')];
            return [$row,true];
        });
    }
    return registrationWithStore(static function (&$state)use($id,$action,$input,$actor) {
        if (!isset($state['applications'][$id])) throw new InvalidArgumentException('A jelentkezés nem található.');
        $row=&$state['applications'][$id];
        if (!is_string($input['edit_version']??null)||!hash_equals(registrationEditVersion($row),$input['edit_version']))
            throw new InvalidArgumentException('Az adatlap időközben változott. Frissítsen a módosítás előtt.');
        if ($action==='mark-payment') {
            if (!in_array($input['payment']??null,['paid','unpaid'],true)) throw new InvalidArgumentException('Hibás fizetési állapot.');
            $row['paymentStatus']=$input['payment'];
        } elseif ($action==='extend-months') {
            if (!is_array($row['package']??null)) throw new InvalidArgumentException('Először aktiváljon csomagot.');
            $months=filter_var($input['months']??null,FILTER_VALIDATE_INT);
            if ($months===false) throw new InvalidArgumentException('Egész hónapszám szükséges.');
            $today=(new DateTimeImmutable('today',new DateTimeZone('Europe/Vienna')))->format('Y-m-d');
            $row['package']['endsAt']=masterSheetAddMonths(max($today,$row['package']['endsAt']),$months);
        } else throw new InvalidArgumentException('Ismeretlen kezelői művelet.');
        $row['updatedAt']=gmdate('c');
        $row['history'][]=['action'=>$action,'actor'=>$actor,'at'=>gmdate('c'),'months'=>$input['months']??null,'payment'=>$input['payment']??null];
        return [$row,true];
    });
}

function masterSheetPreview(array $row): array {
    $draft=$row['pendingDraft']??$row['draft'];
    $records=[];
    foreach ($draft['listings']??[] as $listing) {
        $public=masterFormPublicListing($listing);
        $country=$listing['country'];
        $details=advertiserDetailsPublic($draft['advertiserDetails']??null,$country);
        $visible=isset($listing['visibility']);
        $email=$visible ? ($public['publicEmail']??'') : ($details['email']??'');
        $safe=['id'=>'preview-'.registrationPublicId($row).'-'.$country,'kind'=>'master','name'=>$listing['displayName']??'',
            'city'=>$listing['city']??'','county'=>$listing['province']??'','zip'=>$listing['zip']??'',
            'description'=>$listing['longBio']?:($listing['shortBio']??''),'email'=>$email,'phone'=>$public['phones'][0]??'',
            'phones'=>$public['phones']??[],'imageUrl'=>'','imageType'=>'logo','category'=>$listing['categorySlugs'][0]??'',
            'website'=>$listing['website']??'','publicUrl'=>'','originCountry'=>$country,'title'=>$listing['displayName']??'',
            'aliases'=>[],'subcategories'=>$listing['subcategories']??[],'categorySlug'=>$listing['categorySlugs'][0]??''];
        $public['email']=$email;
        $safe=huAdEnrich($safe,$public,[]);
        $safe['openingHours']=$listing['openingHours']??[];
        $safe['socials']=$listing['socials']??[];
        $safe['videos']=$public['videos']??[];
        $safe['sos']=$public['sos']??[];
        $safe['map']=$public['map']??[];
        $safe['foundedYear']=$listing['foundedYear']??'';
        $safe['gallery']=[];
        foreach (registrationAdminMedia($row) as $media) {
            if ($media['kind']==='logo'&&(($draft['formVersion']??0)!==2||($draft['business']['logoPublicConsent']??false)===true)) $safe['imageUrl']=$media['url'];
            elseif ($media['kind']==='photo'&&($listing['socialPreviewMediaId']??'')===$media['id']&&in_array($media['id'],$listing['mediaIds']??[],true)) $safe['socialPreviewImageUrl']=$media['url'];
            elseif (in_array($media['id'],$listing['mediaIds']??[],true)) $safe['gallery'][]=['url'=>$media['url'],'alt'=>'Beküldött referenciakép'];
        }
        $records[]=$safe;
    }
    return $records;
}
