<?php
declare(strict_types=1);

/** Private checkout projection; never attach this to a public product/profile. */
function marketBuyerContactProjection(array $account, ?array $draft = null): array {
    $text=static fn(mixed $v):string=>is_string($v)?trim($v):'';
    $address=$text($account['address']??'');
    $city=$text($account['city']??'');
    $zip=$text($account['zip']??'');
    $street=trim($text($account['street']??'').' '.$text($account['houseNumber']??''));
    $phone=$text($account['phone']??'');
    if(($account['role']??'')==='master'&&is_array($draft['business']??null)){
        $business=$draft['business'];
        if($address===''&&$street===''){
            $businessAddress=$text($business['address']??'');
            if($businessAddress==='')$businessAddress=$text($business['registeredAddress']??'');
            if($businessAddress!==''){
                $address=$businessAddress;
                $zip=$text($business['zip']??'');
                $city=$text($business['city']??'');
            }
        }
        if($phone==='')$phone=$text($business['contactPhone']??$business['officialPhone']??'');
    }
    $complete=$address!==''||$street!=='';
    $parts=array_values(array_filter([trim($zip.' '.$city),$address!==''?$address:$street],static fn($v)=>$v!==''));
    return ['phone'=>$phone,'savedAddress'=>implode(', ',array_unique($parts)),'addressComplete'=>$complete];
}

function marketBuyerContact(array $actor): array {
    $raw=workerAccountWithStore(static function(array &$state)use($actor):array{
        foreach($state['accounts'] as $row)if(is_array($row)&&($row['id']??null)===$actor['id']){
            return [array_intersect_key($row,array_flip(['role','phone','city','zip','address','street','houseNumber'])),false];
        }
        throw new DomainException('A vásárlói fiók már nem érhető el.');
    });
    $row=$raw[0]??[];
    $row['role']=$actor['role']??'';
    $draft=null;
    // Read the owner's existing private draft only. Do not create a draft or load media.
    if($row['role']==='master'&&preg_match('/^[a-f0-9]{32}$/D',(string)$actor['id'])){
        $root=workerAccountStorageDirectory();
        if(!$root)throw new RuntimeException('A fiók címtára nem érhető el.');
        $directory=$root.'/master-onboarding-'.$actor['id'];
        $file=$directory.'/draft.json';
        if(is_link($directory)||is_link($file))throw new RuntimeException('Hibás privát címtár.');
        if(is_file($file)){
            $lock=fopen($directory.'/draft.lock','c');
            if(!$lock||!flock($lock,LOCK_SH))throw new RuntimeException('A mentett cím most nem olvasható.');
            try{
                $state=json_decode((string)file_get_contents($file),true,32,JSON_THROW_ON_ERROR);
                $draft=is_array($state['draft']??null)?$state['draft']:null;
            }finally{flock($lock,LOCK_UN);fclose($lock);}
        }
    }
    return marketBuyerContactProjection($row,$draft);
}
