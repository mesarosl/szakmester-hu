<?php
declare(strict_types=1);

/** Additive fields for the existing moderated registration; no parallel account store. */
function masterPublicProfileNormalize(array &$listing): void {
    if (isset($listing['phoneContacts'])) {
        if (!is_array($listing['phoneContacts'])||count($listing['phoneContacts'])>3)
            throw new InvalidArgumentException('Legfeljebb három névvel ellátott nyilvános telefonszám adható meg.');
        $rows=[];
        foreach ($listing['phoneContacts'] as $row) {
            if (!is_array($row)) throw new InvalidArgumentException('Hibás nyilvános telefon.');
            $clean=[];
            foreach (['number'=>60,'name'=>100] as $key=>$limit) {
                if (!is_string($row[$key]??'')||mb_strlen($row[$key]??'')>$limit)
                    throw new InvalidArgumentException('Hibás telefon vagy kapcsolattartónév.');
                $clean[$key]=trim($row[$key]??'');
            }
            if ($clean['number']!==''&&!preg_match('/^\+?[0-9 ()\/.-]{7,60}$/D',$clean['number']))
                throw new InvalidArgumentException('Érvényes nyilvános telefonszám szükséges.');
            foreach (['viber','whatsapp'] as $key) {
                if (!is_bool($row[$key]??false)) throw new InvalidArgumentException('Hibás üzenetküldő-jelölés.');
                $clean[$key]=$clean['number']!==''&&($row[$key]??false);
            }
            $rows[]=$clean;
        }
        $listing['phoneContacts']=$rows;
        $listing['phones']=array_values(array_filter(array_column($rows,'number'),static fn($v)=>$v!==''));
    }
    foreach (['publicEmailName'=>100,'embeddedVideoUrl'=>2000,'storefrontMediaId'=>64] as $key=>$limit) {
        if (isset($listing[$key])&&(!is_string($listing[$key])||mb_strlen($listing[$key])>$limit))
            throw new InvalidArgumentException('Hibás nyilvános adat: '.$key);
    }
    if (!empty($listing['embeddedVideoUrl'])&&!masterFormWeb($listing['embeddedVideoUrl']))
        throw new InvalidArgumentException('Érvényes videóhivatkozást adjon meg.');
    if (!empty($listing['storefrontMediaId'])&&!preg_match('/^[a-f0-9]{32}$/D',$listing['storefrontMediaId']))
        throw new InvalidArgumentException('Hibás üzletfotó.');
    if (isset($listing['sos']['allDay'])&&!is_bool($listing['sos']['allDay']))
        throw new InvalidArgumentException('Hibás SOS 0–24 jelölés.');
    if (isset($listing['translationConfirmed'])&&!is_bool($listing['translationConfirmed']))
        throw new InvalidArgumentException('Hibás helyi nyelvű jóváhagyás.');
    if (isset($listing['extras'])) {
        if (!is_array($listing['extras'])) throw new InvalidArgumentException('Hibás szolgáltatási extrák.');
        $extras=[];
        foreach (['cardPayment','guarantee','freeSurvey'] as $key) {
            if (!is_bool($listing['extras'][$key]??false)) throw new InvalidArgumentException('Hibás szolgáltatási extra.');
            $extras[$key]=$listing['extras'][$key]??false;
        }
        $listing['extras']=$extras;
    }
    if (isset($listing['consents'])) {
        $consents=$listing['consents'];
        if (!is_array($consents)||!is_bool($consents['sharing']??false)||!is_bool($consents['publication']??false)
            ||!in_array($consents['videoSocial']??'no',['no','with_comments','without_comments'],true))
            throw new InvalidArgumentException('Hibás közzétételi nyilatkozat.');
        $listing['consents']=['sharing'=>$consents['sharing']??false,'publication'=>$consents['publication']??false,
            'videoSocial'=>$consents['videoSocial']??'no'];
    }
}

function masterPublicProfileComplete(array $draft): void {
    if (($draft['business']['recordVersion']??0)!==1) return;
    masterBusinessNormalize($draft['business']);
    if (empty($draft['listings'])) throw new InvalidArgumentException('Legalább egy nyilvános hirdetési adatlapot töltsön ki.');
    foreach ($draft['listings'] as $listing) {
        if (!is_array($listing['phoneContacts']??null)||count($listing['phoneContacts'])>3||count($listing['phones']??[])>3)
            throw new InvalidArgumentException('Legfeljebb három nyilvános telefonszám adható meg.');
        if (($listing['consents']['sharing']??false)!==true||($listing['consents']['publication']??false)!==true)
            throw new InvalidArgumentException('A beküldéshez engedélyezze az oldalakon való megosztást és a nyilvánosságra hozatalt minden országos adatlapon.');
        if (!in_array($listing['consents']['videoSocial']??null,['no','with_comments','without_comments'],true))
            throw new InvalidArgumentException('Válasszon videómegosztási engedélyt; a Nem is érvényes választás.');
        if (!empty($listing['copiedFromCountry'])&&($listing['country']??'')!==$listing['copiedFromCountry']) {
            if (($listing['translationConfirmed']??false)!==true
                ||($listing['regionMode']??'')!=='selected'||empty(array_filter($listing['regions']??[])))
                throw new InvalidArgumentException('A másolt országos hirdetésnél erősítse meg a helyi nyelvű szöveget és válassza ki az új régiókat.');
        }
        if (($draft['plan']??'')==='minimalista') {
            $channels=[];
            foreach ($listing['phoneContacts']??[] as $contact)
                foreach (['whatsapp','viber'] as $key) if (!empty($contact[$key])) $channels[$key]=true;
            foreach (['whatsapp','viber'] as $key) if (!empty($listing[$key])) $channels[$key]=true;
            if (count($channels)>1) throw new InvalidArgumentException('A Minimalista csomagban WhatsApp vagy Viber választható; a csomagkeret nem változott.');
        }
    }
}

function masterPublicProfileMediaCheck(array $draft,array $media): void {
    $byId=[];
    foreach ($media as $item) $byId[$item['id']]=$item;
    foreach ($draft['listings'] as $listing) {
        foreach ($listing['mediaIds']??[] as $id)
            if (!is_string($id)||($byId[$id]['kind']??'')!=='photo')
                throw new InvalidArgumentException('A referenciafotó nem tartozik a fiók saját feltöltéseihez.');
        if (!empty($listing['storefrontMediaId'])&&($byId[$listing['storefrontMediaId']]['kind']??'')!=='storefront')
            throw new InvalidArgumentException('Az üzletfotó nem tartozik a fiók saját feltöltéseihez.');
    }
}

function masterPublicProfileContacts(array $listing): array {
    $rows=[];
    foreach ($listing['phoneContacts']??[] as $contact) {
        if (empty($contact['number'])) continue;
        $row=['number'=>$contact['number'],'name'=>$contact['name']??'',
            'viber'=>($contact['viber']??false)===true&&($listing['visibility']['viber']??false)===true,
            'whatsapp'=>($contact['whatsapp']??false)===true&&($listing['visibility']['whatsapp']??false)===true];
        if (($listing['visibility']['phone']??false)===true||$row['viber']||$row['whatsapp']) $rows[]=$row;
    }
    return $rows;
}
