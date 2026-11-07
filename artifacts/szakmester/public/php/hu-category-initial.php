<?php
declare(strict_types=1);

// Read the same live, public fields as the public APIs. No exports or writes.
function huCategoryInitial(string $path, array $metadata, string $root): array
{
    $read = static function(string $file): array {
        $rows = json_decode((string)file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException('Invalid category bootstrap');
        return $rows;
    };
    $catalogue = array_values(array_filter($read($root.'/data/categories.json'),
        static fn(array $row): bool => ($row['isActive'] ?? true) && in_array($row['group'] ?? '', ['haz','auto','egyeb'], true)));
    // The complete catalogue also contains long multilingual descriptions.
    // The initial picker needs only identity/order/icon fields, not that payload.
    $categoryFields = array_flip(['id','slug','name','group','icon','isActive','sortOrder']);
    $catalogue = array_map(static fn(array $row): array => array_intersect_key($row, $categoryFields), $catalogue);
    $slug = $metadata['categorySlug'];
    $category = null;
    foreach ($catalogue as $row) if ($row['slug'] === $slug) { $category = $row; break; }
    if (!$category) throw new RuntimeException('Missing bootstrap category');
    $childFields = array_flip(['id','parentSlug','parentName','slug','name','shortDescription','description','metaTitle','metaDescription','keywords']);
    $children = [];
    foreach ($read($root.'/admin-data/subcategories.json') as $row) {
        if (($row['parentSlug'] ?? '') === $slug) $children[] = array_intersect_key($row, $childFields);
    }
    $page = null;
    if (!empty($metadata['subcategorySlug'])) {
        foreach ($children as $row) if ($row['slug'] === $metadata['subcategorySlug']) { $page = $row; break; }
    } else {
        $file = is_file($root.'/admin-data/category-pages.json') ? $root.'/admin-data/category-pages.json' : $root.'/data/category-pages.json';
        $fields = array_flip(['id','slug','name','groupLabel','shortDescription','description','servicesOffered','avgPrice','metaTitle','metaDescription','keywords','updatedAt']);
        foreach ($read($file) as $row) if (($row['slug'] ?? '') === $slug) {
            $page = array_intersect_key($row, $fields);
            $page['name'] = $category['name'];
            $page['groupLabel'] = ['haz'=>'Ház & Lakás','auto'=>'Autó & Jármű','egyeb'=>'Egyéb szolgáltatások'][$category['group']];
            break;
        }
    }
    if (!$page) throw new RuntimeException('Missing initial description');
    $bannerPending = false;
    if (is_file($root.'/admin-data/banners.json')) {
        try {
            // Never include an API/media controller from inside an output callback:
            // those controllers can start output buffers of their own.
            $zone = new DateTimeZone('Europe/Vienna');
            $now = new DateTimeImmutable('now', $zone);
            foreach ($read($root.'/admin-data/banners.json') as $banner) {
                if (empty($banner['active'])) continue;
                if (!empty($banner['startsAt']) && new DateTimeImmutable($banner['startsAt'], $zone) > $now) continue;
                if (!empty($banner['expiresAt'])) {
                    $expiry = new DateTimeImmutable($banner['expiresAt'], $zone);
                    if (preg_match('/^\d{4}-\d{2}-\d{2}$/D', $banner['expiresAt'])) $expiry = $expiry->setTime(23,59,59);
                    if ($expiry <= $now) continue;
                }
                $pattern = $banner['page'] ?? '*';
                $matches = $pattern === '*' || $pattern === $path ||
                    (str_ends_with($pattern, '/*') && ($path === substr($pattern, 0, -2) || str_starts_with($path, substr($pattern, 0, -1))));
                if (($banner['slot'] ?? '') === 'top' && $matches) { $bannerPending = true; break; }
            }
        } catch (Throwable $error) {
            // An optional advertisement must never prevent the description loading.
            error_log('Category initial banner reservation unavailable');
        }
    }
    return ['path'=>$path,'categories'=>$catalogue,'page'=>$page,'children'=>$children,'bannerPending'=>$bannerPending];
}
