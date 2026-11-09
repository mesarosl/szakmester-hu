<?php
declare(strict_types=1);

/** Private company identity, bound to the authenticated account, never a public profile. */
class MasterBusinessConflict extends RuntimeException {}

function masterBusinessNormalize(mixed $input): array {
    if (!is_array($input)) throw new InvalidArgumentException('Hiányzó privát cégadatok.');
    $fields=['companyName','taxNumber','registryNumber','euTaxNumber','country','zip','city','county','street',
        'houseNumber','address','registeredAddress','officialPhone','email','contactName','contactEmail',
        'contactPhone','billingAddress','billingEmail','billingCountry','billingZip','billingCity',
        'billingStreet','billingHouseNumber','whatsapp','viber'];
    $out=[];
    foreach ($fields as $key) {
        $value=$input[$key]??'';
        if (!is_string($value)||mb_strlen($value)>500||preg_match('/[\x00-\x08\x0b\x0c\x0e-\x1f]/',$value))
            throw new InvalidArgumentException('Hibás privát cégadat: '.$key);
        $out[$key]=trim($value);
    }
    foreach (['billingSameAsRegistered','truthConfirmed','privacyAccepted','representationConfirmed','logoPublicConsent'] as $key) {
        $value=$input[$key]??($key==='billingSameAsRegistered');
        if (!is_bool($value)) throw new InvalidArgumentException('Hibás cégadat-nyilatkozat.');
        $out[$key]=$value;
    }
    $out['country']=$out['country']?:'HU';
    if (!in_array($out['country'],MASTER_ONBOARDING_COUNTRIES,true))
        throw new InvalidArgumentException('Válasszon érvényes székhelyországot.');
    foreach (['companyName','taxNumber','registryNumber','zip','city','street','houseNumber','officialPhone','email','contactName'] as $key)
        if ($out[$key]==='') throw new InvalidArgumentException('Hiányzó hivatalos cégadat: '.$key);
    if ($out['country']==='HU'&&$out['county']==='') throw new InvalidArgumentException('Adja meg a székhely megyéjét.');
    foreach (['email','contactEmail','billingEmail'] as $key)
        if ($out[$key]!==''&&!filter_var($out[$key],FILTER_VALIDATE_EMAIL))
            throw new InvalidArgumentException('Érvényes privát e-mail-cím szükséges.');
    foreach (['officialPhone','contactPhone'] as $key)
        if ($out[$key]!==''&&!preg_match('/^\+?[0-9 ()\/.-]{7,60}$/D',$out[$key]))
            throw new InvalidArgumentException('Érvényes hivatalos telefonszám szükséges.');
    foreach (['truthConfirmed','privacyAccepted','representationConfirmed'] as $key)
        if (!$out[$key]) throw new InvalidArgumentException('A privát cégadatok mentéséhez minden kötelező nyilatkozat szükséges.');
    $out['registeredAddress']=implode(', ',[$out['country'],$out['zip'].' '.$out['city'],$out['street'].' '.$out['houseNumber']]);
    $out['address']=$out['street'].' '.$out['houseNumber'];
    $out['contactEmail']=$out['contactEmail']?:$out['email'];
    $out['contactPhone']=$out['contactPhone']?:$out['officialPhone'];
    if (!$out['billingSameAsRegistered']) {
        foreach (['billingCountry','billingZip','billingCity','billingStreet','billingHouseNumber'] as $key)
            if ($out[$key]==='') throw new InvalidArgumentException('Adja meg a külön számlázási cím minden részét.');
        if (!in_array($out['billingCountry'],MASTER_ONBOARDING_COUNTRIES,true))
            throw new InvalidArgumentException('Hibás számlázási ország.');
        $out['billingAddress']=implode(', ',[$out['billingCountry'],$out['billingZip'].' '.$out['billingCity'],$out['billingStreet'].' '.$out['billingHouseNumber']]);
    } else {
        // Keep separately entered billing details private, but use the current registered address for billing.
        $out['billingAddress']=$out['registeredAddress'];
    }
    $out['phones']=[];
    foreach (is_array($input['phones']??null)?$input['phones']:[] as $phone) {
        if (!is_string($phone)||mb_strlen($phone)>60||count($out['phones'])>=3)
            throw new InvalidArgumentException('Hibás belső telefonszámok.');
        $out['phones'][]=trim($phone);
    }
    $out['recordVersion']=1;
    return $out;
}

function masterBusinessVersion(array $state): string {
    $business=$state['businessRecord']['business']??$state['draft']['business']??null;
    return is_array($business)?hash('sha256',json_encode($business,JSON_THROW_ON_ERROR)):'';
}

function masterBusinessSave(array &$state,array $request): array {
    $expected=$request['businessVersion']??'';
    if (!is_string($expected)||!hash_equals(masterBusinessVersion($state),$expected))
        throw new MasterBusinessConflict('A cégadatok másik ablakban megváltoztak. Töltse újra a mentett adatokat; a kitöltött mezőket nem írtuk felül.');
    $business=masterBusinessNormalize($request['business']??null);
    if (($request['terms']['accepted']??false)!==true||($request['terms']['version']??'')!=='2026-10-12')
        throw new InvalidArgumentException('Fogadja el a megjelenő feltételeket.');
    $record=['id'=>$state['businessRecord']['id']??bin2hex(random_bytes(16)),
        'business'=>$business,'savedAt'=>gmdate('c')];
    $state['businessRecord']=$record;
    $state['draft']??=['version'=>1,'formVersion'=>2,'plan'=>'minimalista','listings'=>[],'video'=>[]];
    $state['draft']['business']=$business;
    $state['draft']['terms']=['accepted'=>true,'version'=>'2026-10-12'];
    $state['savedAt']=$record['savedAt'];
    return ['business'=>$business,'companyId'=>$record['id'],'businessVersion'=>masterBusinessVersion($state),
        'businessSavedAt'=>$record['savedAt'],'message'=>'A hivatalos cégadatokat privát módon elmentettük. Most külön adhatja meg a nyilvános hirdetést.'];
}

/** A public-draft write cannot silently replace the separately saved legal identity. */
function masterBusinessBindDraft(array $state,array &$draft): void {
    $record=$state['businessRecord']??null;
    if (!is_array($record)) {
        if (($draft['business']['recordVersion']??0)===1||!is_array($state['draft']['business']??null))
            throw new MasterBusinessConflict('Először mentse el a hivatalos cégadatokat a Mentés és tovább gombbal.');
        return; // Legacy drafts remain editable without inventing a private registration.
    }
    $incoming=masterBusinessNormalize($draft['business']??null);
    if (!hash_equals(masterBusinessVersion($state),hash('sha256',json_encode($incoming,JSON_THROW_ON_ERROR))))
        throw new MasterBusinessConflict('A hivatalos cégadatok eltérnek a mentett változattól. Először mentse el újra az első lépést.');
    $draft['business']=$record['business'];
}
