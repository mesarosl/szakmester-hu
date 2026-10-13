<?php
declare(strict_types=1);
/* Additive publication metadata only; no account data, dates of birth or private contact fields. */
function pmp_member_fields(array $row, string $type): array {
    $result = [];
    foreach (['approvedAt', 'publishedAt'] as $key) {
        $value = $row[$key] ?? null;
        if (is_string($value) && preg_match('/^\d{4}-\d{2}-\d{2}[T ]/', $value)
            && ($time = strtotime($value)) !== false && $time > 0) {
            $result[$key] = gmdate('c', $time);
        }
    }
    if ($type !== 'workers') return $result;
    foreach (['categorySlugs', 'desiredCategorySlugs', 'experienceCategorySlugs'] as $key) {
        $value = $row[$key] ?? ($key === 'desiredCategorySlugs' ? ($row['categorySlugs'] ?? []) : []);
        if (!is_array($value) || !array_is_list($value) || count($value) > 25) continue;
        $valid = true;
        foreach ($value as $item) {
            if (!is_string($item) || !preg_match('/^[a-z0-9][a-z0-9-]{0,99}$/D', $item)) { $valid = false; break; }
        }
        if ($valid) $result[$key] = array_values(array_unique($value));
    }
    $publicFields = is_array($row['publicFields'] ?? null) ? $row['publicFields'] : [];
    foreach (['bio' => 'publicBio', 'experienceDescription' => 'publicExperienceDescription'] as $key => $publicKey) {
        $value = $row[$publicKey] ?? (in_array($key, $publicFields, true) ? ($row[$key] ?? null) : null);
        // Use the existing contact/address-sensitive text sanitizer, never raw private description.
        $safe = cpl_safe_text($value, $key === 'bio' ? 1500 : 3000);
        if ($safe !== null) $result[$key] = $safe;
    }
    return $result;
}
