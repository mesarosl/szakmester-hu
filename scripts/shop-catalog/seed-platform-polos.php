<?php
declare(strict_types=1);

function seedApprovedPlatformPolos(string $sourceDirectory,string $backupDirectory): array
{
    $db=PremiumShopCatalog::connection();
    $key='SHOP210_SZAKMESTER_POLOK';
    $expected=[$key,'SZAKMESTER PÓLÓK','SALE','MUNKAVÉDELEM & RUHÁZAT',636];
    $db->beginTransaction();
    try{
        $before=$db->query('SELECT * FROM shop_product_groups ORDER BY id FOR UPDATE')->fetchAll(PDO::FETCH_ASSOC);
        $existing=array_values(array_filter($before,static fn(array $r):bool=>$r['seed_key']===$key));
        if(!$existing){
            if(count($before)!==635)throw new RuntimeException('A jóváhagyott alaplista eltér; nem módosítottunk kategóriát.');
            $q=$db->prepare('INSERT INTO shop_product_groups(seed_key,name,transaction_type,main_block,sort_order) VALUES(?,?,?,?,?)');
            $q->execute($expected);
        }else{
            foreach(['seed_key','name','transaction_type','main_block','sort_order'] as $i=>$field)
                if((string)$existing[0][$field]!== (string)$expected[$i])throw new RuntimeException('Meglévő kategória nem írható felül.');
        }
        $after=$db->query('SELECT * FROM shop_product_groups ORDER BY id')->fetchAll(PDO::FETCH_ASSOC);
        $byId=array_column($after,null,'id');
        foreach($before as $row)if(($byId[$row['id']]??null)!==$row)throw new RuntimeException('Egy korábbi kategória megváltozott.');
        $db->commit();
    }catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
    $category=PremiumShopCatalog::category($key,'SALE');
    $drafts=platformPoloDrafts($category['seed_key'],$category['name']);
    $result=suiteWithStore(static function(array &$state)use($drafts,$sourceDirectory,$backupDirectory):array{
        $snapshot=json_encode($state,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
        if(file_put_contents($backupDirectory.'/suite-before.json',$snapshot)!==strlen($snapshot))throw new RuntimeException('A privát mentés sikertelen.');
        chmod($backupDirectory.'/suite-before.json',0600);
        $added=[];$createdImages=[];
        try{
            foreach($drafts as $index=>$row){
                $id=$row['id'];
                if(isset($state['products'][$id])){
                    if(!\Szakmester\PlatformShop\owns($state['products'][$id]))throw new RuntimeException('A termékazonosító foglalt.');
                    continue; // Never overwrite a previously edited product.
                }
                $style=$index===0?'kereknyaku':'galleros';
                $directory=suiteMediaDirectory();$mediaKey=bin2hex(random_bytes(16));$batch=$directory.'/'.$mediaKey;
                if(!mkdir($batch,0700))throw new RuntimeException('A képtár nem írható.');
                $name=PremiumShopMedia::filename('SALE',$row['categoryName'],$row['title']);
                $createdImages[]=['mediaKey'=>$mediaKey];
                $meta=PremiumShopMedia::encode($sourceDirectory.'/'.$style.'.webp',$batch.'/'.$name);
                $row['images']=[array_merge(['mediaKey'=>$mediaKey,'name'=>$name],$meta)];
                $row['published']=true;
                $state['products'][$id]=$row;$added[]=$id;
            }
        }catch(Throwable $e){PremiumShopMedia::remove(suiteMediaDirectory(),$createdImages);throw $e;}
        $public=suitePublicProducts($state,suiteAccountMap(),sosLoadProfiles(),'sale','');
        $own=array_values(array_filter($public,static fn(array $p):bool=>in_array($p['id'],\Szakmester\PlatformShop\productIds(),true)));
        if(count($own)!==2)throw new RuntimeException('A két saját termék nem nyilvános.');
        return ['ok'=>true,'insertedProducts'=>count($added),'products'=>array_map(static fn(array $p):array=>[
            'id'=>$p['id'],'title'=>$p['title'],'price'=>$p['price'],'previousPrice'=>$p['previousPrice'],
            'variants'=>count($p['variants']),'url'=>$p['productUrl']],$own)];
    },true);
    $result['categoryCount']=count($after);
    $result['previousCategoriesPreserved']=true;
    return $result;
}
