<?php
declare(strict_types=1);
namespace Szakmester\CategoryExtension;
require_once __DIR__.'/CategoryPatch.php';

/** One transactional seeder for the existing central PostgreSQL connection. */
final class CategorySeeder
{
    public static function plan(array $categories, array $children, array $payload): array
    {
        $keys=array_column($payload['nodes'] ?? [],'key');
        if (count($keys)!==121 || count(array_unique($keys))!==121) throw new \InvalidArgumentException('INVALID_APPROVED_PACK');
        foreach (['hu','de','at','nl','pl','ro','it','si','hr','ba','rsLat','rsCyr','me','mk'] as $locale) {
            foreach ($keys as $key) {
                $translation=$payload['translations'][$locale][$key] ?? [];
                foreach (['name','slug','shortDescription','description','metaTitle','metaDescription'] as $field) {
                    if (!is_string($translation[$field] ?? null) || trim($translation[$field])==='') throw new \InvalidArgumentException('INCOMPLETE_TRANSLATION');
                }
            }
        }
        // Resolve a seeded category even after an admin edits its name and URL.
        foreach ($categories as $row) foreach ($payload['nodes'] as $node) {
            if (($row['expansionKey'] ?? null)===$node['key']) {
                $payload['aliases'][$node['slug']] ??= [];
                array_unshift($payload['aliases'][$node['slug']], $row['slug']);
            }
        }
        $result=CategoryPatch::build($categories,$children,[],$payload,'hu');
        // Admin-reparented/renamed children retain their IDs, URLs and parent.
        $existingByKey=[];
        foreach ($children as $row) if (!empty($row['expansionKey'])) $existingByKey[$row['expansionKey']]=$row;
        $byKey=[];
        foreach ($result['children'] as $row) {
            $key=$row['expansionKey'] ?? null;
            if (!$key) continue;
            if (isset($existingByKey[$key])) {
                $old=$existingByKey[$key];
                foreach (['shortDescription','description','longDescription','metaTitle','metaDescription'] as $field) {
                    if (empty($old[$field])) $old[$field]=$row[$field] ?? '';
                }
                foreach (['localizedNames','localizations'] as $field) $old[$field]=array_replace($row[$field] ?? [],$old[$field] ?? []);
                $row=$old;
            }
            $byKey[$key]=$row;
        }
        return ['categories'=>array_values(array_filter($result['categories'],static fn($r)=>!empty($r['expansionKey']))),
            'children'=>array_values($byKey),'approvedEntries'=>count($keys)];
    }

    private static function rows(\PDO $db, bool $children): array
    {
        $query=$children
            ? 'SELECT s.*,c.slug AS "parentSlug" FROM szakmester_subcategories s JOIN szakmester_categories c ON c.id=s.parent_id'
            : 'SELECT * FROM szakmester_categories';
        $rows=$db->query($query)->fetchAll(\PDO::FETCH_ASSOC);
        $fields=['sort_order'=>'sortOrder','is_active'=>'isActive','short_description'=>'shortDescription',
            'long_description'=>'longDescription','meta_title'=>'metaTitle','meta_description'=>'metaDescription',
            'localized_names'=>'localizedNames','expansion_key'=>'expansionKey'];
        foreach ($rows as &$row) {
            foreach ($fields as $from=>$to) $row[$to]=$row[$from] ?? null;
            $row['id']=(int)$row['id']; $row['sortOrder']=(int)$row['sortOrder'];
            $row['isActive']=in_array($row['isActive'],[true,'t',1,'1'],true);
            foreach (['localizedNames','localizations'] as $field) $row[$field]=is_array($row[$field]) ? $row[$field] : json_decode($row[$field] ?: '{}',true,512,JSON_THROW_ON_ERROR);
            if (($row['name_hu'] ?? null)==='') unset($row['name_hu']);
        }
        return $rows;
    }

    public static function seed(\PDO $db, array $payload, string $coreHost): array
    {
        if ($coreHost!=='szakmester.hu' || $db->getAttribute(\PDO::ATTR_DRIVER_NAME)!=='pgsql') throw new \InvalidArgumentException('CENTRAL_POSTGRES_ONLY');
        if ($db->inTransaction()) throw new \LogicException('SEEDER_REQUIRES_OWN_TRANSACTION');
        $db->beginTransaction();
        try {
            $db->exec((string)file_get_contents(__DIR__.'/central-schema.sql'));
            $db->exec('LOCK TABLE szakmester_categories, szakmester_subcategories IN SHARE ROW EXCLUSIVE MODE');
            $originalCategories=self::rows($db,false); $originalChildren=self::rows($db,true);
            $plan=self::plan($originalCategories,$originalChildren,$payload);
            $ids=[];
            foreach ($db->query('SELECT id,slug FROM szakmester_categories')->fetchAll(\PDO::FETCH_ASSOC) as $row) $ids[$row['slug']]=(int)$row['id'];
            foreach ([false,true] as $children) {
                $table=$children ? 'szakmester_subcategories' : 'szakmester_categories';
                $columns=['slug','name','short_description','long_description','meta_title','meta_description',
                    'localized_names','localizations','sort_order','is_active','expansion_key'];
                $columns=$children ? [...$columns,'parent_id'] : [...$columns,'icon','"group"','name_hu','name_pl','name_de'];
                $values=array_map(static fn($column)=>in_array($column,['localized_names','localizations'],true) ? 'CAST(? AS jsonb)' : '?',$columns);
                $updates=[];
                foreach (['short_description','long_description','meta_title','meta_description'] as $column) $updates[]="$column=COALESCE(NULLIF($table.$column,''),EXCLUDED.$column)";
                foreach (['localized_names','localizations'] as $column) $updates[]="$column=EXCLUDED.$column";
                if (!$children) foreach (['name_hu','name_pl','name_de'] as $column) $updates[]="$column=COALESCE(NULLIF($table.$column,''),EXCLUDED.$column)";
                $updates[]="expansion_key=COALESCE($table.expansion_key,EXCLUDED.expansion_key)";
                $conflict=$children ? 'parent_id,slug' : 'slug';
                $statement=$db->prepare('INSERT INTO '.$table.' ('.implode(',',$columns).') VALUES ('.implode(',',$values).') ON CONFLICT ('.$conflict.') DO UPDATE SET '.implode(',',$updates).' RETURNING id');
                foreach ($plan[$children ? 'children' : 'categories'] as $row) {
                    $parameters=[$row['slug'],$row['name'],$row['shortDescription'] ?? '',
                        $row['longDescription'] ?? $row['description'] ?? '',$row['metaTitle'] ?? '',$row['metaDescription'] ?? '',
                        json_encode($row['localizedNames'],JSON_THROW_ON_ERROR),json_encode($row['localizations'],JSON_THROW_ON_ERROR),
                        (int)$row['sortOrder'],$row['isActive'] ? 'true' : 'false',$row['expansionKey']];
                    if ($children) {
                        if (!isset($ids[$row['parentSlug']])) throw new \RuntimeException('MISSING_CENTRAL_PARENT');
                        $parameters[]=$ids[$row['parentSlug']];
                    } else array_push($parameters,$row['icon'] ?? '',$row['group'],$row['name_hu'] ?? '',$row['name_pl'] ?? '',$row['name_de'] ?? '');
                    $statement->execute($parameters);
                    $id=(int)$statement->fetchColumn();
                    if (!$children) $ids[$row['slug']]=$id;
                }
            }
            // Refuse to commit if a rerun changes any existing structural/admin value.
            foreach ([false,true] as $children) {
                $after=array_column(self::rows($db,$children),null,'id');
                foreach ($children ? $originalChildren : $originalCategories as $old) {
                    $fields=$children ? ['id','name','slug','parent_id','sortOrder','isActive'] : ['id','name','slug','group','icon','sortOrder','isActive'];
                    foreach ($fields as $field) if ($after[$old['id']][$field]!==$old[$field]) throw new \RuntimeException('EXISTING_ADMIN_VALUE_CHANGED');
                }
            }
            $db->commit();
            return ['core'=>'szakmester.hu','approvedEntries'=>$plan['approvedEntries'],
                'categories'=>count($plan['categories']),'subcategories'=>count($plan['children'])];
        } catch (\Throwable $error) {
            if ($db->inTransaction()) $db->rollBack();
            throw $error;
        }
    }
}
