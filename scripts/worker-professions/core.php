<?php
declare(strict_types=1);
if (is_file(__DIR__ . '/category-manager-worker-reference.php')) require_once __DIR__ . '/category-manager-worker-reference.php';
/** The worker catalogue is independent of the master catalogue. No data writes here. */
function workerProfessionRows(): array {
    $rows = json_decode((string)@file_get_contents(function_exists('categoryManagerWorkerFile') ? categoryManagerWorkerFile('worker-professions.json') : dirname(__DIR__) . '/data/worker-professions.json'), true);
    if (!is_array($rows) || !array_is_list($rows) || !$rows) {
        throw new RuntimeException('A munkakeresői szakmalista jelenleg nem érhető el.');
    }
    $seen = [];
    foreach ($rows as $row) {
        if (!is_array($row) || !is_string($row['slug'] ?? null) || !is_string($row['name'] ?? null)
            || !in_array($row['group'] ?? null, ['haz', 'auto', 'egyeb'], true)
            || !is_bool($row['isActive'] ?? null) || isset($seen[$row['slug']])) {
            throw new RuntimeException('Hibás munkakeresői szakmalista.');
        }
        $seen[$row['slug']] = true;
    }
    return function_exists('categoryManagerWorkerRows') ? categoryManagerWorkerRows($rows) : $rows;
}
function workerProfessionChildren(?string $parent = null): array {
    $rows = json_decode((string)@file_get_contents(function_exists('categoryManagerWorkerFile') ? categoryManagerWorkerFile('worker-profession-specialties.json') : dirname(__DIR__) . '/data/worker-profession-specialties.json'), true);
    if (!is_array($rows) || !array_is_list($rows)) {
        throw new RuntimeException('A munkakeresői alirányok jelenleg nem érhetők el.');
    }
    if (function_exists('categoryManagerWorkerRows')) { $rows=categoryManagerWorkerRows($rows,true); $parent=categoryManagerWorkerParent($parent); }
    return $parent === null ? $rows : array_values(array_filter($rows,
        static fn($row) => is_array($row) && ($row['parentSlug'] ?? null) === $parent));
}
function workerProfessionActiveNames(): array {
    $result = [];
    foreach (workerProfessionRows() as $row) {
        if ($row['isActive']) $result[$row['slug']] = $row['name'];
    }
    return $result;
}
function workerProfessionLabel(string $slug): string {
    foreach (workerProfessionRows() as $row) if ($row['slug'] === $slug) return $row['name'];
    return $slug;
}
function validatedWorkerSpecialties(array $input): array {
    if (function_exists('categoryManagerWorkerInput')) $input=categoryManagerWorkerInput($input);
    $active = workerProfessionActiveNames();
    $parents = $input['categorySlugs'] ?? [$input['categorySlug'] ?? null];
    if (!is_array($parents) || !array_is_list($parents) || !$parents || count($parents) > 20
        || count(array_filter($parents, 'is_string')) !== count($parents)
        || count($parents) !== count(array_unique($parents))
        || array_diff($parents, array_keys($active))
        || (isset($input['categorySlug']) && $input['categorySlug'] !== $parents[0])) {
        throw new DomainException('Válasszon legalább egy aktív munkakeresői szakmát.');
    }
    $requested = $input['subcategories'] ?? [];
    if (!is_array($requested) || !array_is_list($requested) || count($requested) > 50) {
        throw new DomainException('Érvénytelen munkakeresői alirány-választás.');
    }
    $available = [];
    foreach (workerProfessionChildren() as $child) {
        if (is_array($child) && ($child['isActive'] ?? true) && isset($active[$child['parentSlug'] ?? ''])
            && is_string($child['slug'] ?? null)) {
            $available[$child['parentSlug'] . '/' . $child['slug']] = $child;
        }
    }
    $selected = []; $seen = [];
    foreach ($requested as $child) {
        if (!is_array($child) || !is_string($child['parentSlug'] ?? null)
            || !is_string($child['slug'] ?? null)) throw new DomainException('Érvénytelen munkakeresői alirány.');
        $key = $child['parentSlug'] . '/' . $child['slug'];
        if (!in_array($child['parentSlug'], $parents, true) || !isset($available[$key]) || isset($seen[$key])) {
            throw new DomainException('Az alirány csak a hozzá tartozó választott szakmához adható meg.');
        }
        $seen[$key] = true;
        $selected[] = ['parentSlug' => $child['parentSlug'], 'slug' => $child['slug'],
            'name' => (string)$available[$key]['name'], 'keywords' => (string)($available[$key]['keywords'] ?? '')];
    }
    return ['categorySlug' => $parents[0], 'categorySlugs' => $parents, 'subcategories' => $selected];
}
function validatedWorkerExperience(mixed $input): array {
    if (!is_array($input) || !array_is_list($input) || count($input) > 20
        || count(array_filter($input, 'is_string')) !== count($input)
        || count($input) !== count(array_unique($input))
        || array_diff($input, array_keys(workerProfessionActiveNames()))) {
        throw new DomainException('Érvénytelen korábban végzett szakma.');
    }
    return $input;
}
