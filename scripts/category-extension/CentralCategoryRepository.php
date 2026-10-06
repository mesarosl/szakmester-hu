<?php
declare(strict_types=1);
namespace Szakmester\CategoryExtension;
require_once __DIR__.'/CategoryHostLookup.php';

/** Read-only adapter around the SAME central PDO connection as the seeder. */
final class CentralCategoryRepository
{
    public function __construct(private \PDO $centralConnection)
    {
        if ($centralConnection->getAttribute(\PDO::ATTR_DRIVER_NAME)!=='pgsql') throw new \InvalidArgumentException('CENTRAL_POSTGRES_ONLY');
    }

    public function read(array $server, ?string $market=null): array
    {
        $locale=CategoryHostLookup::resolve($server,$market);
        $categories=$this->centralConnection->query('SELECT * FROM szakmester_categories WHERE is_active=true ORDER BY sort_order,id')->fetchAll(\PDO::FETCH_ASSOC);
        $children=$this->centralConnection->query('SELECT s.*,c.slug AS parent_slug FROM szakmester_subcategories s JOIN szakmester_categories c ON c.id=s.parent_id WHERE s.is_active=true AND c.is_active=true ORDER BY s.sort_order,s.id')->fetchAll(\PDO::FETCH_ASSOC);
        $project=static function(array $row) use($locale): array {
            $translations=json_decode($row['localizations'],true,512,JSON_THROW_ON_ERROR);
            $names=json_decode($row['localized_names'],true,512,JSON_THROW_ON_ERROR);
            $translation=$translations[$locale] ?? [];
            if ($locale==='hu') $translation=['name'=>$row['name'],'slug'=>$row['slug'],'shortDescription'=>$row['short_description'],
                'description'=>$row['long_description'],'metaTitle'=>$row['meta_title'],'metaDescription'=>$row['meta_description']];
            $path='/kategoria/'.(isset($row['parent_slug']) ? rawurlencode($row['parent_slug']).'/' : '').rawurlencode($row['slug']);
            return ['id'=>(int)$row['id'],'parentId'=>isset($row['parent_id']) ? (int)$row['parent_id'] : null,
                'parentSlug'=>$row['parent_slug'] ?? null,'slug'=>$row['slug'],
                'localizedSlug'=>$translation['slug'] ?? $row['slug'],
                'name'=>$translation['name'] ?? $names[$locale] ?? $row['name'],
                'shortDescription'=>$translation['shortDescription'] ?? $row['short_description'],
                'longDescription'=>$translation['description'] ?? $row['long_description'],
                'metaTitle'=>$translation['metaTitle'] ?? $row['meta_title'],
                'metaDescription'=>$translation['metaDescription'] ?? $row['meta_description'],
                'sortOrder'=>(int)$row['sort_order'],'group'=>$row['group'] ?? null,'icon'=>$row['icon'] ?? null,'corePath'=>$path];
        };
        return ['core'=>'szakmester.hu','locale'=>$locale,'categories'=>array_map($project,$categories),'subcategories'=>array_map($project,$children)];
    }
}
