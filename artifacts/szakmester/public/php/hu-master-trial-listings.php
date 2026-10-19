<?php
declare(strict_types=1);

/** Owner-authorized public examples, physically separate from every real account/approval store. */
function huMasterTrialRows(string $root): array {
    static $rows = null;
    if (is_array($rows)) return $rows;
    $file = $root.'/data/hu-master-trial-settlements.json';
    if (!is_file($file)) return $rows = [];
    if (is_link($file) || filesize($file) > 2000000) throw new RuntimeException('INVALID_TRIAL_SETTLEMENT_CATALOG');
    $catalog = json_decode((string)file_get_contents($file), true, 32, JSON_THROW_ON_ERROR);
    if (($catalog['version']??null)!==1 || !is_array($catalog['settlements']??null)) throw new RuntimeException('INVALID_TRIAL_SETTLEMENT_CATALOG');
    if (($catalog['enabled']??false)!==true) return $rows = [];
    $rows = [];
    $make = static function (array $town, string $suffix, string $origin, string $originName, string $originCity): array {
        return [
            'id'=>'trial-'.$suffix, 'name'=>'Próba Kft. — '.$town['city'],
            'title'=>'Próba — szakemberhirdetés', 'country'=>'hu', 'city'=>$town['city'],
            'county'=>$town['county'], 'zip'=>$town['zip'], 'zipCodes'=>$town['zips'],
            'category'=>'Villanyszerelő', 'categoryName'=>'Villanyszerelő', 'categorySlug'=>'villanyszerelo-szakemberek',
            'categoryId'=>'1', 'parentSlug'=>'villanyszerelo-szakemberek',
            'categorySlugs'=>['villanyszerelo-szakemberek'], 'aliases'=>['villanyszerelo','villanyszerelo-szakemberek'], 'subcategories'=>[],
            'description'=>'Próbahirdetés, nem valódi szakember vagy vállalkozás. Megjelenési település: '.$town['city'].'. A kitalált hirdető országa: '.$originName.'; származási települése: '.$originCity.'.',
            'isTest'=>true, 'isFictional'=>true, 'isRealMember'=>false, 'countInRealStatistics'=>false,
            'canSendMessages'=>false, 'canOrder'=>false, 'canRent'=>false, 'inquiryAvailable'=>false,
            'originCountry'=>$origin, 'originCountryName'=>$originName, 'originCity'=>$originCity,
            'phone'=>'', 'email'=>'', 'website'=>'', 'imageUrl'=>'',
        ];
    };
    $byCity = [];
    foreach ($catalog['settlements'] as $town) {
        if (!is_array($town) || !is_string($town['id']??null) || !is_string($town['city']??null)
            || !is_string($town['county']??null) || !preg_match('/^\d{4}$/D', (string)($town['zip']??''))
            || !is_array($town['zips']??null)) throw new RuntimeException('INVALID_TRIAL_SETTLEMENT');
        $byCity[$town['city']] = $town;
        $rows[] = $make($town, $town['id'], 'HU', 'Magyarország', $town['city']);
    }
    $foreign = [
        ['AT','Ausztria','Bécs','Sopron'], ['DE','Németország','Berlin','Budapest'],
        ['RS','Szerbia','Belgrád','Szeged'], ['HR','Horvátország','Zágráb','Pécs'],
        ['SI','Szlovénia','Ljubljana','Zalaegerszeg'], ['BA','Bosznia-Hercegovina','Szarajevó','Budapest'],
        ['ME','Montenegró','Podgorica','Debrecen'], ['MK','Észak-Macedónia','Szkopje','Miskolc'],
        ['NL','Hollandia','Amszterdam','Győr'], ['PL','Lengyelország','Varsó','Nyíregyháza'],
        ['RO','Románia','Bukarest','Békéscsaba'],
    ];
    foreach ($foreign as [$code,$name,$originCity,$target]) {
        if (!isset($byCity[$target])) throw new RuntimeException('MISSING_FOREIGN_TRIAL_TARGET');
        $rows[] = $make($byCity[$target], strtolower($code).'-to-hu', $code, $name, $originCity);
    }
    return $rows;
}
