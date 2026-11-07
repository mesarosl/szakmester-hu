<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function categoryManagerWorkerScope(): string {
    $host = preg_replace('/:\d+$/', '', preg_replace('/^www\./', '', strtolower((string)($_SERVER['HTTP_HOST'] ?? ''))));
    $families = ['szakmester.hu'=>['hu'],'fachmeister.eu'=>['de','at'],'mojmajstor.eu'=>['hr','si','ba','me','mk','rs'],'werkbijons.eu'=>['nl'],'masterbun.ro'=>['ro'],'dobrymistrz.pl'=>['pl'],'mastrolavoro.it'=>['it']];
    $allowed = $families[$host] ?? ['hu'];
    $value = defined('COUNTRY') ? (string)COUNTRY : (string)($GLOBALS['_cm_worker_country'] ?? $_GET['country'] ?? $allowed[0]);
    if (in_array($value,['rs-lat','rs-cyr'],true)) $value='rs';
    return in_array($value,$allowed,true) ? $value : $allowed[0];
}
function categoryManagerWorkerFile(string $name): string {
    if (!in_array($name,['worker-professions.json','worker-profession-specialties.json'],true)) throw new InvalidArgumentException('Hibás szakmaállomány.');
    $root = dirname(__DIR__); $country = categoryManagerWorkerScope();
    $scoped = $root . '/data-' . $country . '/' . $name;
    return is_file($scoped) ? $scoped : $root . '/data/' . $name;
}
function categoryManagerWorkerRows(array $rows, bool $children = false): array {
    $scope = categoryManagerWorkerScope();
    $lang = ['at'=>'de','si'=>'sl','ba'=>'bs','rs'=>'sr-Latn'][$scope] ?? $scope;
    if ($scope === 'rs' && (in_array($_GET['script'] ?? '', ['cyr','cyrl','cir'],true)
        || ($_GET['country'] ?? '') === 'rs-cyr' || ($GLOBALS['_cm_worker_country'] ?? '') === 'rs-cyr')) $lang='sr-Cyrl';
    $parents = $children ? json_decode((string)file_get_contents(categoryManagerWorkerFile('worker-professions.json')),true) : [];
    foreach ($rows as &$row) {
        if (!is_array($row)) continue;
        $row['urlSlug']=$row['slug'] ?? '';
        $row['slug']=$row['referenceSlug'] ?? $row['slug'];
        $row['name']=$row['names'][$lang] ?? $row['names'][$scope] ?? $row['name'];
        if ($children) {
            foreach (is_array($parents) ? $parents : [] as $parent) {
                if (($parent['slug'] ?? '') === ($row['parentSlug'] ?? '')) {
                    $row['parentSlug']=$parent['referenceSlug'] ?? $parent['slug']; break;
                }
            }
        }
    }
    unset($row);
    if (basename((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === 'worker-professions.php') {
        $rows=array_values(array_filter($rows,static fn($row)=>($row['isActive'] ?? true)));
    }
    return $rows;
}
function categoryManagerWorkerParent(?string $value): ?string {
    if ($value === null) return null;
    foreach (workerProfessionRows() as $row) {
        if (($row['urlSlug'] ?? '') === $value || in_array($value,$row['legacySlugs'] ?? [],true)) return $row['slug'];
    }
    return $value;
}
function categoryManagerWorkerInput(array $input): array {
    $GLOBALS['_cm_worker_country'] = is_string($input['country'] ?? null) ? $input['country'] : null;
    $parents = workerProfessionRows(); $children = workerProfessionChildren();
    $resolve = static function($value) use ($parents) {
        foreach ($parents as $row) if (($row['urlSlug'] ?? '') === $value || in_array($value,$row['legacySlugs'] ?? [],true)) return $row['slug'];
        return $value;
    };
    foreach (['categorySlugs','experienceCategorySlugs'] as $field) {
        if (is_array($input[$field] ?? null)) $input[$field]=array_map($resolve,$input[$field]);
    }
    if (is_string($input['categorySlug'] ?? null)) $input['categorySlug']=$resolve($input['categorySlug']);
    if (is_array($input['subcategories'] ?? null)) {
        foreach ($input['subcategories'] as &$choice) {
            if (!is_array($choice)) continue;
            $choice['parentSlug']=$resolve($choice['parentSlug'] ?? '');
            foreach ($children as $row) {
                if ($row['parentSlug'] === $choice['parentSlug'] &&
                    (($row['urlSlug'] ?? '') === ($choice['slug'] ?? '') || in_array($choice['slug'] ?? '',$row['legacySlugs'] ?? [],true))) {
                    $choice['slug']=$row['slug']; break;
                }
            }
        }
        unset($choice);
    }
    return $input;
}
