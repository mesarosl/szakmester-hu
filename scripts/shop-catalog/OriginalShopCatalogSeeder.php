<?php
declare(strict_types=1);
namespace Szakmester\ShopCatalog;

/** The already approved original 425 groups. Append only; never rename owner rows. */
final class OriginalShopCatalogSeeder
{
    public static function dictionary(array $reference): array
    {
        $groups=array_slice($reference['groups'] ?? [],0,49);
        if(count($groups)!==49)throw new \RuntimeException('ORIGINAL_GROUPS_MISSING');
        $rows=[];
        foreach($groups as $group) {
            if(!is_string($group['name'] ?? null)||$group['name']===''||!is_array($group['categories'] ?? null))throw new \RuntimeException('INVALID_ORIGINAL_GROUP');
            foreach($group['categories'] as $name) {
                if(!is_string($name)||$name===''||trim($name)!==$name)throw new \RuntimeException('INVALID_ORIGINAL_CATEGORY');
                $i=count($rows)+1;
                $rows[]=['seed_key'=>sprintf('SHOP425_%03d',$i),'name'=>$name,'transaction_type'=>'SALE',
                    'main_block'=>$group['name'],'sort_order'=>210+$i];
            }
        }
        if(count($rows)!==425)throw new \RuntimeException('ORIGINAL_COUNT_MISMATCH');
        return $rows;
    }

    public static function seed(\PDO $db,array $reference): array
    {
        $rows=self::dictionary($reference);
        if($db->getAttribute(\PDO::ATTR_DRIVER_NAME)!=='mysql')throw new \RuntimeException('VERIFIED_PRIMARY_MYSQL_REQUIRED');
        if((int)$db->query("SELECT GET_LOCK('SHOP_ORIGINAL_425',10)")->fetchColumn()!==1)throw new \RuntimeException('IMPORT_BUSY');
        try {
            $db->beginTransaction();
            $before=$db->query('SELECT * FROM shop_product_groups ORDER BY id FOR UPDATE')->fetchAll(\PDO::FETCH_ASSOC);
            $existing=[];foreach($before as $row)$existing[$row['seed_key']]=$row;
            $insert=$db->prepare('INSERT INTO shop_product_groups(seed_key,name,transaction_type,main_block,sort_order) VALUES(?,?,?,?,?)');
            $inserted=0;
            foreach($rows as $row) {
                if(isset($existing[$row['seed_key']])) {
                    foreach($row as $key=>$value)if((string)$existing[$row['seed_key']][$key]!== (string)$value)throw new \RuntimeException('OWNER_VALUE_PRESERVED');
                }else{$insert->execute(array_values($row));$inserted++;}
            }
            $after=$db->query('SELECT * FROM shop_product_groups ORDER BY id')->fetchAll(\PDO::FETCH_ASSOC);
            $byId=[];$byKey=[];foreach($after as $row){$byId[$row['id']]=$row;$byKey[$row['seed_key']]=$row;}
            foreach($before as $row)if(($byId[$row['id']]??null)!==$row)throw new \RuntimeException('EXISTING_ROW_CHANGED');
            foreach($rows as $row)foreach($row as $key=>$value)if((string)($byKey[$row['seed_key']][$key]??'')!==(string)$value)throw new \RuntimeException('ORIGINAL_READBACK_FAILED');
            if(count($after)!==count($before)+$inserted)throw new \RuntimeException('COUNT_MISMATCH');
            $db->commit();
            return ['ok'=>true,'verified_categories'=>425,'inserted'=>$inserted,'existing_rows_preserved'=>true];
        }catch(\Throwable $error){if($db->inTransaction())$db->rollBack();throw $error;}
        finally{$db->query("SELECT RELEASE_LOCK('SHOP_ORIGINAL_425')");}
    }
}
