<?php
declare(strict_types=1);

function mojCanonicalCategoryGroups(string $country): array
{
    if (!in_array($country, ['si', 'hr', 'rs', 'ba', 'me', 'mk'], true)) {
        throw new RuntimeException('The country code is not supported by the canonical category catalog.');
    }
    $file = __DIR__ . '/canonical-categories.json';
    $catalog = json_decode((string)file_get_contents($file), true);
    if (!is_array($catalog)) {
        throw new RuntimeException('The bundled canonical category catalog is invalid.');
    }
    $catalogueId = $catalog['countries'][$country] ?? null;
    $groups = is_string($catalogueId) ? ($catalog['catalogues'][$catalogueId] ?? null) : null;
    if (!is_array($groups) || !array_is_list($groups)) {
        throw new RuntimeException('The bundled canonical category catalog is incomplete for this country.');
    }
    foreach ($groups as $group) {
        if (!is_array($group) || !is_string($group['id'] ?? null) ||
            !is_string($group['name'] ?? null) || !is_array($group['categories'] ?? null)) {
            throw new RuntimeException('The bundled canonical category catalog has an invalid group.');
        }
        foreach ($group['categories'] as $category) {
            if (!is_array($category) || !is_string($category['id'] ?? null) ||
                !is_string($category['name'] ?? null)) {
                throw new RuntimeException('The bundled canonical category catalog has an invalid category.');
            }
        }
    }
    return $groups;
}

function mojIsActiveCategoryPair(string $country, string $parentCategory, string $specialty): bool
{
    if (!in_array($country, ['si', 'hr', 'rs', 'me', 'ba', 'mk'], true)) return false;
    if ($parentCategory === '' || $specialty === '') return false;
    $groups = mojCanonicalCategoryGroups($country);
    $groupLabels = [];
    foreach ($groups as $group) $groupLabels[$group['id']] = $group['name'];
    $file = dirname(__DIR__) . '/data-' . $country . '/categories.json';
    if (!file_exists($file) && !is_link($file)) {
        foreach ($groups as $group) {
            if ($group['name'] !== $parentCategory) continue;
            foreach ($group['categories'] as $category) {
                if ($category['name'] === $specialty) return true;
            }
        }
        return false;
    }
    if (!is_file($file)) {
        throw new RuntimeException('The country category catalog exists but is not a readable JSON file.');
    }

    $catalogJson = file_get_contents($file);
    $decoded = $catalogJson === false ? null : json_decode($catalogJson);
    if (!is_array($decoded) || !array_is_list($decoded)) {
        throw new RuntimeException('The country category catalog must be a JSON list.');
    }

    foreach ($decoded as $categoryObject) {
        if (!is_object($categoryObject)) {
            throw new RuntimeException('The country category catalog contains an invalid entry.');
        }
        $category = (array)$categoryObject;
        if (!is_string($category['group'] ?? null) || !is_string($category['name'] ?? null) ||
            (array_key_exists('isActive', $category) && !is_bool($category['isActive']))) {
            throw new RuntimeException('The country category catalog contains an invalid entry.');
        }
        $group = $category['group'];
        $name = trim($category['name']);
        $active = !array_key_exists('isActive', $category) || $category['isActive'] === true;
        if ($active && $name === $specialty && ($groupLabels[$group] ?? null) === $parentCategory) {
            return true;
        }
    }
    return false;
}

function mojHasPublishedSubcategory(string $country, string $parentCategory, string $specialty, string $name): bool
{
    if (!in_array($country, ['si', 'hr', 'rs', 'me', 'ba', 'mk'], true)) return false;
    $file = dirname(__DIR__) . '/admin-data-' . $country . '/subcategories.json';
    if (!is_file($file)) return false;

    $items = json_decode((string)file_get_contents($file), true);
    if (!is_array($items)) {
        throw new RuntimeException('The country subcategory catalog contains invalid JSON.');
    }
    foreach ($items as $item) {
        if (!is_array($item) || ($item['published'] ?? false) !== true) continue;
        if (trim((string)($item['parentCategory'] ?? '')) === $parentCategory &&
            trim((string)($item['specialty'] ?? '')) === $specialty &&
            trim((string)($item['name'] ?? '')) === $name) return true;
    }
    return false;
}