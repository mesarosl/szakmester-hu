<?php
declare(strict_types=1);
/** Resolve immutable historic references without ever rewriting a profile. */
function categoryManagerCanonical(string $value): string {
    if (!defined('CATEGORIES_DATA_FILE') || !is_file(CATEGORIES_DATA_FILE)) return $value;
    $rows = json_decode((string)file_get_contents(CATEGORIES_DATA_FILE), true);
    foreach (is_array($rows) ? $rows : [] as $row) {
        if (($row['slug'] ?? '') === $value || (string)($row['id'] ?? '') === $value
            || ($row['referenceSlug'] ?? '') === $value || in_array($value, $row['legacySlugs'] ?? [], true)) return (string)$row['slug'];
    }
    return $value;
}
