<?php
declare(strict_types=1);

/** Counts only public projections supplied by the existing publication guards. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huMapActivitySummary(array $masters, array $workers, array $jobs, array $counties): array {
    $empty = ['masters'=>0, 'workers'=>0, 'jobs'=>0];
    $rows = [];
    foreach ($counties as $county) $rows[$county] = ['county'=>$county] + $empty;
    $totals = $empty;
    $normalize = static function ($value): string {
        if (!is_string($value)) return '';
        $value = mb_strtolower(trim($value), 'UTF-8');
        $value = preg_replace('/\s+(?:vármegye|megye)$/u', '', $value);
        return strtr($value, ['á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ö'=>'o','ő'=>'o','ú'=>'u','ü'=>'u','ű'=>'u']);
    };
    $lookup = [];
    foreach ($counties as $county) $lookup[$normalize($county)] = $county;
    if (isset($lookup['csongrad-csanad'])) $lookup['csongrad'] = $lookup['csongrad-csanad'];
    foreach (['masters'=>$masters, 'workers'=>$workers, 'jobs'=>$jobs] as $type=>$items) {
        $seen = [];
        foreach ($items as $index=>$item) {
            if (!is_array($item)) continue;
            $id = isset($item['id']) ? (string)$item['id'] : 'row:'.$index;
            if (isset($seen[$id])) continue;
            $seen[$id] = true;
            $totals[$type]++;
            if ($type === 'workers') {
                // Same territorial semantics as filterPublicWorkers: no county restriction
                // means available throughout HU, but an explicitly foreign-only worker does not.
                $countries = $item['workCountries'] ?? [];
                $regions = in_array('HU', $countries, true)
                    ? (($item['workCounties'] ?? []) ?: $counties) : [];
            } else {
                $regions = [$item['county'] ?? $item['region'] ?? ''];
            }
            $matched = [];
            foreach ($regions as $region) {
                $county = $lookup[$normalize($region)] ?? null;
                if ($county !== null && !isset($matched[$county])) {
                    $rows[$county][$type]++;
                    $matched[$county] = true;
                }
            }
        }
    }
    return ['totals'=>$totals, 'counties'=>array_values($rows)];
}
