<?php
declare(strict_types=1);

/**
 * Validate master specialties against the current Loopia category and subcategory catalogues.
 * Returns server-owned names; submitted names are never trusted.
 *
 * @return array{categorySlug:string,categorySlugs:array,subcategories:array}
 */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function validatedMasterSpecialties(array $input): array {
    $root = dirname(__DIR__);
    $catalogue = json_decode((string)@file_get_contents($root . '/data/categories.json'), true);
    if (!is_array($catalogue) || !array_is_list($catalogue) || !$catalogue) {
        throw new RuntimeException('A kategóriák jelenleg nem érhetők el.');
    }
    $active = [];
    foreach ($catalogue as $cat) {
        if (is_array($cat) && ($cat['isActive'] ?? true) && is_string($cat['slug'] ?? null)) {
            $active[$cat['slug']] = true;
        }
    }

    $parents = $input['categorySlugs'] ?? [$input['categorySlug'] ?? null];
    if (!is_array($parents) || !array_is_list($parents) || !$parents || count($parents) > 20 ||
        count($parents) !== count(array_unique(array_filter($parents, 'is_string'))) ||
        count(array_filter($parents, static fn($slug) => !is_string($slug) || !isset($active[$slug]))) > 0 ||
        (isset($input['categorySlug']) && $input['categorySlug'] !== $parents[0])) {
        throw new DomainException('Válasszon legalább egy aktív szakmakategóriát.');
    }

    $requested = $input['subcategories'] ?? [];
    if (!is_array($requested) || !array_is_list($requested) || count($requested) > 50) {
        throw new DomainException('Érvénytelen alkategória-választás.');
    }
    $subFile = $root . '/admin-data/subcategories.json';
    $catalogueChildren = is_file($subFile) ? json_decode((string)@file_get_contents($subFile), true) : [];
    if (!is_array($catalogueChildren) || !array_is_list($catalogueChildren)) {
        throw new RuntimeException('Az alkategóriák jelenleg nem érhetők el.');
    }
    $available = [];
    foreach ($catalogueChildren as $child) {
        if (!is_array($child)) continue;
        $p = $child['parentSlug'] ?? null;
        $s = $child['slug'] ?? null;
        if (is_string($p) && is_string($s) && isset($active[$p])) {
            $available[$p . '/' . $s] = [
                'name' => (string)($child['name'] ?? ''),
                'keywords' => (string)($child['keywords'] ?? ''),
            ];
        }
    }
    $selected = [];
    $seen = [];
    foreach ($requested as $child) {
        if (!is_array($child) || !is_string($child['parentSlug'] ?? null) || !is_string($child['slug'] ?? null)) {
            throw new DomainException('Érvénytelen alkategória-választás.');
        }
        $parent = $child['parentSlug'];
        $slug = $child['slug'];
        $key = $parent . '/' . $slug;
        if (!in_array($parent, $parents, true) || !isset($available[$key]) || isset($seen[$key])) {
            throw new DomainException('Csak a választott szakmák alkategóriái jelölhetők meg.');
        }
        $seen[$key] = true;
        $selected[] = [
            'parentSlug' => $parent, 'slug' => $slug,
            'name' => $available[$key]['name'],
            'keywords' => $available[$key]['keywords'],
        ];
    }
    return ['categorySlug' => $parents[0], 'categorySlugs' => $parents, 'subcategories' => $selected];
}