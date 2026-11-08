<?php
declare(strict_types=1);

/** Replace imagery only, while holding the same lock as ordinary product writes. */
function refreshPlatformPoloImages(string $sourceDirectory,array $baselines): array
{
    $oldImages=[];$created=[];
    try{
        $result=suiteWithStore(static function(array &$state)use($sourceDirectory,$baselines,&$oldImages,&$created):array{
            $before=$state;
            $snapshot=json_encode($state,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
            if(file_put_contents($sourceDirectory.'/suite-before.json',$snapshot)!==strlen($snapshot))throw new RuntimeException('A privát mentés sikertelen.');
            chmod($sourceDirectory.'/suite-before.json',0600);
            $rows=[];
            foreach(\Szakmester\PlatformShop\productIds() as $i=>$id){
                $product=$state['products'][$id]??[];
                if(!\Szakmester\PlatformShop\owns($product))throw new RuntimeException('Nem a saját pólótermék.');
                if(!hash_equals($baselines[$id]??'',hash('sha256',json_encode(array_column($product['images']??[],'name'),JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR))))
                    throw new RuntimeException('A termékképek időközben megváltoztak.');
                $oldImages=array_merge($oldImages,$product['images']??[]);
                foreach($product['images']??[] as $old){
                    if(!preg_match('/^[a-f0-9]{32}$/D',$old['mediaKey']??'')||basename($old['name']??'')!==($old['name']??''))throw new RuntimeException('Hibás régi képazonosító.');
                    $backup=$sourceDirectory.'/old-images/'.$old['mediaKey'];
                    if(!is_dir($backup)&&!mkdir($backup,0700,true))throw new RuntimeException('A régi képek mentése sikertelen.');
                    $original=suiteMediaDirectory().'/'.$old['mediaKey'].'/'.$old['name'];
                    if(is_link($original)||!copy($original,$backup.'/'.$old['name'])
                        ||hash_file('sha256',$original)!==hash_file('sha256',$backup.'/'.$old['name']))throw new RuntimeException('A képmentés ellenőrzése sikertelen.');
                    chmod($backup.'/'.$old['name'],0600);
                }
                $key=bin2hex(random_bytes(16));$batch=suiteMediaDirectory().'/'.$key;
                if(!mkdir($batch,0700))throw new RuntimeException('A képtár nem írható.');
                $created[]=['mediaKey'=>$key];$images=[];
                foreach(['front'=>'elolnezet kis melllogo','back'=>'hatulnezet nagyobb hatfelirat'] as $view=>$label){
                    $name=PremiumShopMedia::filename('SALE',$product['categoryName'],$product['title'].' '.$label);
                    $meta=PremiumShopMedia::encode($sourceDirectory.'/'.$i.'-'.$view.'.webp',$batch.'/'.$name);
                    $images[]=array_merge(['mediaKey'=>$key,'name'=>$name],$meta);
                }
                $state['products'][$id]['images']=$images;
                $state['products'][$id]['updatedAt']=time();
                // Prove that prices, variants, contacts, publishing and other data did not change.
                $unchanged=$state['products'][$id];
                $unchanged['images']=$before['products'][$id]['images'];
                $unchanged['updatedAt']=$before['products'][$id]['updatedAt'];
                if($unchanged!==$before['products'][$id])throw new RuntimeException('Nem képi mező változott.');
                $rows[]=['id'=>$id,'images'=>count($images),'frontWidth'=>56,'backWidth'=>180];
            }
            $remaining=$state;
            foreach(\Szakmester\PlatformShop\productIds() as $id)$remaining['products'][$id]=$before['products'][$id];
            if($remaining!==$before)throw new RuntimeException('Más adat megváltozott.');
            return ['ok'=>true,'products'=>$rows];
        },true);
    }catch(Throwable $e){PremiumShopMedia::remove(suiteMediaDirectory(),$created);throw $e;}
    // Only remove unreferenced old images after the new manifest has committed.
    $result['obsoleteImagesRemoved']=suiteWithStore(static function(array &$state)use($oldImages):bool{
        $used=[];
        foreach($state['products'] as $p)foreach($p['images']??[] as $image)$used[]=$image['mediaKey']??'';
        PremiumShopMedia::remove(suiteMediaDirectory(),array_values(array_filter($oldImages,
            static fn(array $image):bool=>!in_array($image['mediaKey']??'',$used,true))));
        return true;
    });
    return $result;
}
