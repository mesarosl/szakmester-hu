<?php
declare(strict_types=1);
namespace Szakmester\CategoryExtension;

/** Pure additive patch shared by JSON storage and the SQL importer. Never reseeds a catalogue. */
final class CategoryPatch
{
    public static function slug(string $name): string
    {
        $name = strtr(mb_strtolower($name, 'UTF-8'), [
            'á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ö'=>'o','ő'=>'o','ú'=>'u','ü'=>'u','ű'=>'u',
        ]);
        return trim((string)preg_replace('/[^a-z0-9]+/', '-', $name), '-');
    }
    private static function index(array $rows, string $key): array
    {
        $index = [];
        foreach ($rows as $i => $row) {
            if (!is_array($row) || !isset($row[$key])) throw new \RuntimeException('INVALID_EXISTING_CATALOGUE');
            if (isset($index[$row[$key]])) throw new \RuntimeException('DUPLICATE_EXISTING_SLUG');
            $index[$row[$key]] = $i;
        }
        return $index;
    }
    private static function nextId(array $rows): int
    {
        return max([0, ...array_map(static fn($r) => (int)($r['id'] ?? 0), $rows)]) + 1;
    }
    private static function missing(array $old, array $new): array
    {
        foreach ($new as $key => $value) {
            // Merge dictionary locales without overwriting any previous edited locale.
            if (is_array($value) && is_array($old[$key] ?? null)) $old[$key] = $old[$key] + $value;
            elseif (!isset($old[$key]) || $old[$key] === '') $old[$key] = $value;
        }
        return $old;
    }
    public static function build(array $categories, array $children, array $pages, array $payload, string $locale = 'hu'): array
    {
        if (count($payload['nodes'] ?? []) !== 121 || count($payload['translations'][$locale] ?? []) !== 121) {
            throw new \RuntimeException('COMPLETE_APPROVED_DICTIONARY_REQUIRED');
        }
        $originalCount = count($categories);
        $bySlug = self::index($categories, 'slug');
        $pageSlugs = self::index($pages, 'slug');
        $childKeys = [];
        foreach ($children as $i => $child) {
            $key = ($child['parentSlug'] ?? '') . '/' . ($child['slug'] ?? '');
            if (isset($childKeys[$key])) throw new \RuntimeException('DUPLICATE_EXISTING_CHILD');
            $childKeys[$key] = $i;
        }
        $mapping = [];
        // Admin-edited URLs may differ from historic seed slugs. Resolve parents by their
        // existing exact profession name, never rename the parent or recreate its ID.
        $parentSlugs = [];
        foreach (['asztalos','acs','badogos','komuves','autoszerelo'] as $logicalParent) {
            $matches = array_values(array_filter($categories, static fn($c) =>
                ($c['isActive'] ?? true) === true && (
                ($c['slug'] ?? '') === $logicalParent || self::slug((string)($c['name_hu'] ?? $c['name'])) === $logicalParent)));
            if (count($matches) !== 1 || ($matches[0]['isActive'] ?? true) !== true) {
                throw new \RuntimeException('UNAMBIGUOUS_ACTIVE_PARENT_REQUIRED:' . $logicalParent);
            }
            $parentSlugs[$logicalParent] = $matches[0]['slug'];
        }
        foreach ($payload['nodes'] as $node) {
            if ($node['kind'] !== 'category') continue;
            $candidate = $node['slug'];
            $match = null;
            foreach ([$candidate, ...($payload['aliases'][$candidate] ?? [])] as $alias) {
                if (isset($bySlug[$alias])) { $match = $bySlug[$alias]; break; }
            }
            if ($match === null) {
                foreach ($categories as $i => $category) {
                    if (self::slug((string)$category['name']) === $candidate) { $match = $i; break; }
                }
            }
            $text = $payload['translations'][$locale][$node['key']];
            $names = $localizations = [];
            foreach ($payload['translations'] as $lang => $dictionary) {
                $names[$lang] = $dictionary[$node['key']]['name'];
                $localizations[$lang] = $dictionary[$node['key']];
            }
            $seo = [
                'shortDescription'=>$text['shortDescription'], 'description'=>$text['description'],
                'longDescription'=>$text['description'], 'metaTitle'=>$text['metaTitle'],
                'metaDescription'=>$text['metaDescription'], 'keywords'=>$text['keywords'],
                'localizedSlug'=>$text['slug'], 'localizedNames'=>$names, 'localizations'=>$localizations,
                'name_hu'=>$names['hu'], 'name_pl'=>$names['pl'], 'name_de'=>$names['de'],
                'approvedSourceName'=>$node['name'], 'expansionKey'=>$node['key'],
            ];
            if ($match === null) {
                $match = count($categories);
                $maxSort = max([0, ...array_map(static fn($c) => ($c['group'] ?? '') === $node['group'] ? (int)($c['sortOrder'] ?? 0) : 0, $categories)]);
                $categories[] = $seo + ['id'=>self::nextId($categories), 'name'=>$text['name'],
                    'slug'=>$candidate, 'group'=>$node['group'], 'icon'=>'/images/category-extension/catalogue.svg#' . $candidate,
                    'isActive'=>true, 'sortOrder'=>$maxSort + 1];
                $bySlug[$candidate] = $match;
            } else {
                $categories[$match] = self::missing($categories[$match], $seo);
            }
            $category = $categories[$match];
            $mapping[$node['key']] = $category['slug'];
            $page = $seo + ['id'=>self::nextId($pages), 'slug'=>$category['slug'], 'name'=>$category['name'],
                'groupLabel'=>['haz'=>'Ház & Lakás','auto'=>'Autó & Jármű','egyeb'=>'Egyéb szolgáltatások'][$category['group']] ?? '',
                'published'=>true, 'servicesOffered'=>'', 'avgPrice'=>''];
            if (isset($pageSlugs[$category['slug']])) {
                $i = $pageSlugs[$category['slug']];
                $pages[$i] = self::missing($pages[$i], $page);
            } else {
                $pageSlugs[$category['slug']] = count($pages);
                $pages[] = $page;
            }
        }
        foreach ($payload['nodes'] as $node) {
            if ($node['kind'] !== 'child') continue;
            $actualParent = $parentSlugs[$node['parentSlug']];
            $parent = $categories[$bySlug[$actualParent]];
            if (($parent['isActive'] ?? true) !== true) throw new \RuntimeException('ACTIVE_PARENT_REQUIRED');
            $key = $actualParent . '/' . $node['slug'];
            $text = $payload['translations'][$locale][$node['key']];
            $names = $localizations = [];
            foreach ($payload['translations'] as $lang => $dictionary) {
                $names[$lang] = $dictionary[$node['key']]['name'];
                $localizations[$lang] = $dictionary[$node['key']];
            }
            $row = ['id'=>self::nextId($children), 'parentSlug'=>$actualParent, 'parent_id'=>$parent['id'],
                'slug'=>$node['slug'], 'name'=>$text['name'], 'shortDescription'=>$text['shortDescription'],
                'description'=>$text['description'], 'longDescription'=>$text['description'],
                'metaTitle'=>$text['metaTitle'], 'metaDescription'=>$text['metaDescription'],
                'keywords'=>$text['keywords'], 'localizedSlug'=>$text['slug'],
                'localizedNames'=>$names, 'localizations'=>$localizations,
                'approvedSourceName'=>$node['name'], 'expansionKey'=>$node['key'],
                'sortOrder'=>count($children)+1, 'isActive'=>true];
            if (isset($childKeys[$key])) $children[$childKeys[$key]] = self::missing($children[$childKeys[$key]], $row);
            else { $childKeys[$key] = count($children); $children[] = $row; }
            $mapping[$node['key']] = $key;
        }
        return ['categories'=>$categories, 'children'=>$children, 'pages'=>$pages, 'mapping'=>$mapping,
            'addedCategories'=>count($categories)-$originalCount];
    }
}
