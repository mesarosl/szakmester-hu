<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (PHP_SAPI!=='cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? ''))===__FILE__) {http_response_code(404);exit;}

final class PremiumShopCatalog
{
    public static function configured(): bool
    {
        $root=dirname(__DIR__);
        $file=dirname($root).'/private-data/shop-central-pdo.php';
        return is_file($file) && !is_link($file);
    }

    public static function connection(): PDO
    {
        if(PHP_SAPI!=='cli' && !in_array($_SERVER['HTTP_HOST'] ?? '',['szakmester.hu','www.szakmester.hu'],true)) {
            throw new RuntimeException('A kategóriakapcsolat kizárólag a központi Szakmester-adattárhoz tartozik.');
        }
        $root=dirname(__DIR__);
        // Explicit primary connection only; never point to development or a satellite store.
        $file=dirname($root).'/private-data/shop-central-pdo.php';
        if (!is_file($file) || is_link($file)) throw new RuntimeException('A központi SQL-kategóriatár kapcsolata még nincs beállítva.');
        $pdo=require $file;
        if (!$pdo instanceof PDO || !in_array($pdo->getAttribute(PDO::ATTR_DRIVER_NAME),['mysql','pgsql'],true)) throw new RuntimeException('A központi SQL-kapcsolat nem használható.');
        $pdo->setAttribute(PDO::ATTR_ERRMODE,PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES,false);
        return $pdo;
    }

    public static function icon(int $order): string
    {
        foreach ([15=>'scaffold',35=>'lift',55=>'trailer',75=>'excavator',100=>'mixer',
            125=>'flower',145=>'pipe',165=>'paint',185=>'helmet',210=>'tools'] as $end=>$icon) {
            if($order<=$end && $order>=1)return $icon;
        }
        return 'tools';
    }

    public static function categories(PDO $pdo,string $type): array
    {
        if (!in_array($type,['SALE','RENTAL'],true)) throw new InvalidArgumentException('Hibás kategóriaág.');
        $query=$pdo->prepare("SELECT seed_key,name,transaction_type,main_block,sort_order FROM shop_product_groups WHERE transaction_type=? AND (seed_key LIKE 'SHOP210_%' OR seed_key LIKE 'SHOP425_%') ORDER BY CASE WHEN seed_key LIKE 'SHOP425_%' THEN 0 ELSE 1 END,sort_order");
        $query->execute([$type]);
        $rows=$query->fetchAll(PDO::FETCH_ASSOC);
        $expected=$type==='RENTAL'?100:535;
        $baseRows=array_filter($rows,static fn(array $row):bool=>$row['seed_key']!=='SHOP210_SZAKMESTER_POLOK');
        if(count($baseRows)!==$expected)throw new RuntimeException('A központi kategóriacsomag feltöltése még nem teljes.');
        foreach ($rows as &$row) {
            $order=(int)$row['sort_order'];
            if($row['seed_key']==='SHOP210_SZAKMESTER_POLOK'){
                if($type!=='SALE'||$row['name']!=='SZAKMESTER PÓLÓK'||$row['main_block']!=='MUNKAVÉDELEM & RUHÁZAT'||$order!==636)
                    throw new RuntimeException('A jóváhagyott pólókategória ellenőrzése sikertelen.');
                $row['icon']='helmet';
                continue;
            }
            if(str_starts_with($row['seed_key'],'SHOP425_')) {
                $number=(int)substr($row['seed_key'],8);
                if($type!=='SALE'||$number<1||$number>425||$order!==210+$number
                    ||$row['seed_key']!==sprintf('SHOP425_%03d',$number)
                    ||!is_string($row['name'])||$row['name']===''||!is_string($row['main_block'])||$row['main_block']==='')throw new RuntimeException('Az eredeti termékcsoportok ellenőrzése sikertelen.');
                $row['icon']='tools';
                continue;
            }
            $min=$type==='RENTAL'?1:101;$max=$type==='RENTAL'?100:210;
            if (preg_match('/\p{Ll}/u',$row['name'])!==0 || preg_match('/\p{Ll}/u',$row['main_block'])!==0
                || !preg_match('/^SHOP210_[0-9]{3}$/D',$row['seed_key']) || $order<$min || $order>$max
                || $row['seed_key']!=='SHOP210_'.str_pad((string)$order,3,'0',STR_PAD_LEFT)) throw new RuntimeException('A kategóriatár ellenőrzése sikertelen.');
            $row['icon']=self::icon($order);
        }
        return $rows;
    }

    public static function category(string $key,string $type): array
    {
        foreach(self::categories(self::connection(),$type) as $row)if($row['seed_key']===$key)return $row;
        throw new InvalidArgumentException('A kategória nem tartozik a választott eladási vagy bérlési ághoz.');
    }
}
