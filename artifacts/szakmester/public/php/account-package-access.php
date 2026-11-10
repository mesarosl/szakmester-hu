<?php
declare(strict_types=1);

// Mirrors the published HU pricing conditions. A draft choice never grants access.
require_once __DIR__.'/master-registration-core.php';
require_once __DIR__.'/master-ads-eligibility.php';

function huPackageRules(string $tier): array {
    return match($tier) {
        'minimalista'=>['categories'=>3,'additionalCountries'=>0,'socials'=>1,'messengers'=>1,'photos'=>8,'b2b'=>0],
        'profi'=>['categories'=>6,'additionalCountries'=>3,'socials'=>5,'messengers'=>2,'photos'=>8,'b2b'=>3],
        'maximalista'=>['categories'=>12,'additionalCountries'=>12,'socials'=>5,'messengers'=>2,'photos'=>8,'b2b'=>15],
        default=>['categories'=>0,'additionalCountries'=>0,'socials'=>0,'messengers'=>0,'photos'=>0,'b2b'=>0],
    };
}

function huPackageActiveTier(array $account): string {
    if(workerAccountRole($account)!=='master')return '';
    // Owner-ID based approvals survive a confirmed login-email change.
    $application=registrationApplication((string)$account['id'],'HU');
    if(is_array($application)&&isset($application['approvedAt'])) {
        $package=($application['status']??'')==='approved'?($application['package']??null):null;
        $today=gmdate('Y-m-d');
        return is_array($package)&&in_array($package['tier']??'',['minimalista','profi','maximalista'],true)
            &&masterAdsDate($package['startsAt']??null)&&masterAdsDate($package['endsAt']??null)
            &&$package['startsAt']<=$today&&$package['endsAt']>=$today
            &&!in_array($package['active']??true,[false,0,'0','false','inactive','no'],true)?$package['tier']:'';
    }
    $managed=registrationPackageForEmail((string)($account['email']??''));
    if($managed['managed'])return in_array($managed['package']['tier']??'',['minimalista','profi','maximalista'],true)
        ? $managed['package']['tier']:'';
    $matches=array_values(array_filter(masterAdsReadList(__DIR__.'/../admin-data/master-packages.json'),
        static fn($row)=>is_array($row)&&strcasecmp((string)($row['email']??''),(string)($account['email']??''))===0));
    if(count($matches)!==1)return '';
    $p=$matches[0];$today=gmdate('Y-m-d');
    return in_array($p['tier']??'',['minimalista','profi','maximalista'],true)
        &&!in_array($p['active']??true,[false,0,'0','false','inactive','no'],true)
        &&masterAdsDate($p['startsAt']??null)&&masterAdsDate($p['endsAt']??null)
        &&$p['startsAt']<=$today&&$p['endsAt']>=$today?$p['tier']:'';
}

function huPackageAccess(string $tier,array $grant,bool $approved): array {
    $rules=huPackageRules($tier);
    $active=$rules['categories']>0;
    return ['activePlan'=>$tier,'rules'=>$rules,'services'=>[
        'b2b'=>$active&&$approved&&$rules['b2b']>0,
        'shop'=>$active&&$approved&&($grant['enabled']??false)===true&&($grant['saleLimit']??0)>0,
        'rental'=>$active&&$approved&&($grant['enabled']??false)===true&&($grant['rentalLimit']??0)>0,
    ],'saleLimit'=>(int)($grant['saleLimit']??0),'rentalLimit'=>(int)($grant['rentalLimit']??0)];
}

function huAccountPackageAccess(array $account): array {
    if(workerAccountRole($account)!=='master')return huPackageAccess('',[],false);
    require_once __DIR__.'/market-commerce-core.php';
    // Resolve private origin fields on the server, not from a browser projection.
    $out=workerAccountWithStore(static function(array &$state)use($account):array {
        foreach($state['accounts'] as $row)if(($row['id']??null)===$account['id'])return [$row,false];
        return [null,false];
    });
    $row=$out[0]??null;
    if(!is_array($row))throw new RuntimeException('A fiók nem érhető el.');
    $grant=suiteWithStore(static fn(array &$state)=>marketGrant($state,$row));
    return huPackageAccess(huPackageActiveTier($row),$grant,sosApproved($row,sosLoadProfiles()));
}
