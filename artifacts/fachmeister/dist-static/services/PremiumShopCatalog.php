<?php
declare(strict_types=1);
if (PHP_SAPI!=='cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? ''))===__FILE__) {http_response_code(404);exit;}

final class PremiumShopCatalog
{
    private static array $centralRows=[];
    private static ?bool $centralConfigured=null;
    public static function configured(): bool
    {
        if(self::$centralConfigured!==null)return self::$centralConfigured;
        $context=stream_context_create(['http'=>['timeout'=>8,'ignore_errors'=>true,'header'=>"Accept: application/json\r\n"],'ssl'=>['verify_peer'=>true,'verify_peer_name'=>true]]);
        $raw=@file_get_contents('https://www.szakmester.hu/php/master-suite.php?action=context',false,$context);
        $data=is_string($raw)&&strlen($raw)<2000000?json_decode($raw,true):null;
        if(!is_array($data)||($data['ok']??false)!==true||!is_bool($data['catalogRequired']??null))throw new RuntimeException('Der zentrale Katalogstatus ist vorübergehend nicht erreichbar.');
        return self::$centralConfigured=$data['catalogRequired'];
    }

    public static function connection()
    {
        // Read-through central authority; never creates a satellite SQL store.
        return null;
    }

    public static function icon(int $order): string
    {
        foreach ([15=>'scaffold',35=>'lift',55=>'trailer',75=>'excavator',100=>'mixer',
            125=>'flower',145=>'pipe',165=>'paint',185=>'helmet',210=>'tools'] as $end=>$icon) {
            if($order<=$end && $order>=1)return $icon;
        }
        return 'tools';
    }

    public static function categories($pdo,string $type): array
    {
        if (!in_array($type,['SALE','RENTAL'],true)) throw new InvalidArgumentException('Ungültiger Katalogbereich.');
        if(isset(self::$centralRows[$type]))return self::$centralRows[$type];
        $context=stream_context_create(['http'=>['timeout'=>8,'ignore_errors'=>true,'header'=>"Accept: application/json\r\n"],'ssl'=>['verify_peer'=>true,'verify_peer_name'=>true]]);
        $raw=@file_get_contents('https://www.szakmester.hu/php/master-suite.php?action=categories&transaction_type='.$type,false,$context);
        $data=is_string($raw)&&strlen($raw)<2000000?json_decode($raw,true):null;
        if(!is_array($data)||($data['ok']??false)!==true||!is_array($data['categories']??null))throw new RuntimeException('Der zentrale SQL-Katalog ist vorübergehend nicht erreichbar.');
        $rows=$data['categories'];
        $expected=$type==='RENTAL'?100:110;
        if(count($rows)!==$expected)throw new RuntimeException('Der zentrale Katalog ist noch nicht vollständig.');
        foreach ($rows as &$row) {
            $order=(int)$row['sort_order'];
            $min=$type==='RENTAL'?1:101;$max=$type==='RENTAL'?100:210;
            if (preg_match('/\p{Ll}/u',$row['name'])!==0 || preg_match('/\p{Ll}/u',$row['main_block'])!==0
                || !preg_match('/^SHOP210_[0-9]{3}$/D',$row['seed_key']) || $order<$min || $order>$max
                || $row['seed_key']!=='SHOP210_'.str_pad((string)$order,3,'0',STR_PAD_LEFT)) throw new RuntimeException('Die Katalogprüfung ist fehlgeschlagen.');
            $row['icon']=self::icon($order);
        }
        $labelsFile=__DIR__.'/../data/premium-shop-labels.de.json';
        $labels=is_file($labelsFile)?json_decode((string)file_get_contents($labelsFile),true):[];
        foreach($rows as &$row)foreach(['name','main_block'] as $field)if(isset($labels[$row[$field]??'']))$row[$field]=$labels[$row[$field]];
        return self::$centralRows[$type]=$rows;
    }

    public static function category(string $key,string $type): array
    {
        foreach(self::categories(self::connection(),$type) as $row)if($row['seed_key']===$key)return $row;
        throw new InvalidArgumentException('Die Kategorie gehört nicht zum gewählten Verkaufs- oder Mietbereich.');
    }
}
