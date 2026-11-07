<?php
declare(strict_types=1);

/** Aggregate only already-public ads; never join or export private accounts. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huMasterMapStatistics(array $ads, array $counties, array $population, int $now): array {
    $normalize = static function(string $value): string {
        $value = mb_strtolower(trim($value), 'UTF-8');
        $value = preg_replace('/\s+(?:vármegye|megye)$/u', '', $value);
        return strtr($value, ['á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ö'=>'o','ő'=>'o','ú'=>'u','ü'=>'u','ű'=>'u']);
    };
    $lookup = []; $rows = []; $cities = []; $real = []; $seen = [];
    foreach ($counties as $county) {
        $lookup[$normalize($county)] = $county;
        $rows[$county] = ['county'=>$county,'total'=>0,'leadingCity'=>null,'largestCities'=>[]];
        $cities[$county] = [];
    }
    if (isset($lookup['csongrad-csanad'])) $lookup['csongrad'] = $lookup['csongrad-csanad'];
    $total = 0; $demoTotal = 0;
    foreach ($ads as $ad) {
        if (!is_array($ad) || !isset($ad['id']) || !is_scalar($ad['id'])) continue;
        $id = (string)$ad['id'];
        if (isset($seen[$id])) continue;
        $seen[$id] = true; $total++;
        $demo = ($ad['isTest']??false) === true || ($ad['isFictional']??false) === true ||
            ($ad['countInRealStatistics']??true) === false || str_starts_with($id,'public-test:');
        if ($demo) $demoTotal++;
        $city = trim((string)($ad['city']??''));
        $region = (string)($ad['county']??$ad['region']??'');
        if ($city === 'Budapest' && $region === '') $region = 'Budapest';
        $county = $lookup[$normalize($region)] ?? null;
        if ($county !== null) {
            $rows[$county]['total']++;
            if ($city !== '') {
                $key = $normalize($city);
                if (!isset($cities[$county][$key])) $cities[$county][$key] = ['city'=>$city,'count'=>0];
                $cities[$county][$key]['count']++;
            }
        }
        // One advertiser may advertise in multiple trades. Earliest public activation wins.
        if (!$demo && str_starts_with($id,'master:') && ($ad['isPlatformAdvertisement']??false) !== true) {
            $advertiser = (string)($ad['advertiserId']??$id);
            $stamp = strtotime((string)($ad['firstPublishedAt']??$ad['approvedAt']??''));
            if ($stamp !== false && $stamp <= $now) $real[$advertiser] = isset($real[$advertiser]) ? min($real[$advertiser],$stamp) : $stamp;
        }
    }
    foreach ($rows as $county=>&$row) {
        $ranked = array_values($cities[$county]);
        usort($ranked, static fn($a,$b)=>($b['count']<=>$a['count']) ?: strcmp($a['city'],$b['city']));
        $row['leadingCity'] = $ranked[0] ?? null;
        $reference = $population['counties'][$county] ?? null;
        if (!is_array($reference) || count($reference) !== ($county==='Budapest'?1:5)) throw new RuntimeException('POPULATION_REFERENCE_UNAVAILABLE');
        foreach ($reference as $item) {
            if (!is_string($item['city']??null) || !is_int($item['population']??null)) throw new RuntimeException('POPULATION_REFERENCE_INVALID');
            $row['largestCities'][] = ['city'=>$item['city'],'population'=>$item['population'],'count'=>$cities[$county][$normalize($item['city'])]['count']??0];
        }
    }
    unset($row);
    return ['total'=>$total,'new24h'=>count(array_filter($real,static fn($stamp)=>$stamp>=$now-86400)),
        'demoTotal'=>$demoTotal,'generatedAt'=>gmdate('c',$now),'populationSource'=>$population['source'],
        'counties'=>array_values($rows)];
}
