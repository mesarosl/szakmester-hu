<?php
declare(strict_types=1);

/** Draft data only. Publishing and category creation require the owner's approval. */
function platformPoloDrafts(string $categoryKey, string $categoryName): array
{
    $merchant=\Szakmester\PlatformShop\merchant();
    if(!$merchant)throw new RuntimeException('A saját termékek kizárólag a magyar oldalhoz tartoznak.');
    $ids=\Szakmester\PlatformShop\productIds();
    $rows=[];
    foreach(['kereknyaku','galleros'] as $index=>$style){
        $id=$ids[$index];$variants=[];
        foreach(['XS','S','M','L','XL','2XL','3XL','4XL','5XL'] as $size){
            foreach(['Fehér','Fekete','Sötétkék','Narancssárga'] as $color){
                $variants[]=['id'=>substr(hash('sha256',mb_strtolower($size."\0".$color)),0,24),
                    'size'=>$size,'color'=>$color,'stock'=>0];
            }
        }
        $name=$style==='galleros'?'Galléros':'Kereknyakú';
        $rows[]=['id'=>$id,'ownerId'=>$merchant['id'],'platformManaged'=>true,
            'title'=>'Szakmester '.$name.' póló',
            'description'=>'Saját Szakmester.hu márkajelzésű, rövid ujjú '.mb_strtolower($name).' póló. '
                .'Fehér, fekete, sötétkék és narancssárga színben, XS–5XL méretválasztással kérhető. '
                .'A pontos méretezést, elérhetőséget és az átvételt visszaigazoláskor egyeztetjük. '
                .'Személyes átvétel vagy futáros szállítás; a futárdíj külön egyeztetendő. '
                .'A képek termék-látványképek, nem készletfotók. Nem minősített védőruházat.',
            'trade_type'=>'sale','transaction_type'=>'SALE','categoryKey'=>$categoryKey,
            'categoryName'=>$categoryName,'mainBlock'=>'MUNKAVÉDELEM & RUHÁZAT',
            'publicName'=>'Szakmester.hu','publicPhone'=>'+36 30 654 7123','publicEmail'=>$merchant['email'],
            'price'=>6999,'currency'=>'HUF','previousPrice'=>9999,'commerceVersion'=>1,
            'stockPolicy'=>'on_request','stock'=>0,'variants'=>$variants,
            'shippingFee'=>0,'shippingQuote'=>true,'carrier'=>'Futár vagy személyes átvétel',
            'arrival'=>'Egyeztetés és visszaigazolás szerint','model'=>$style==='galleros'?'SM-GALLÉROS':'SM-KEREKNYAKÚ',
            'dimensions'=>'XS–5XL; a pontos mérettáblázat egyeztetendő','warranty'=>'','rentalUnit'=>'day',
            'videoUrl'=>'','available'=>true,'published'=>false,'images'=>[],
            'createdAt'=>time(),'updatedAt'=>time()];
    }
    return $rows;
}
