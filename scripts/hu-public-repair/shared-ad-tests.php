<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/listing-seo-core.php';
function verify(bool $condition,string $message):void{if(!$condition)throw new RuntimeException($message);}
$row=['id'=>'master:fixture-123','name'=>'Árvíztűrő Mester Kft.','title'=>'Másik cím','category'=>'Vízszerelő','city'=>'Pécs','phone'=>'+3612345678','description'=>'Nyilvános bemutatkozás','imageUrl'=>'https://example.test/logo.webp'];
$slug=huAdShareSlug($row);$meta=huListingMetadata('master',$row);
verify(str_starts_with($slug,'arvizturo-mester-kft-vizszerelo-pecs-'),'Readable Hungarian slug');
verify((bool)preg_match('/^[a-z0-9-]+$/D',$slug),'No query/encoded symbols in shared path');
verify(!str_contains(huAdShareUrl($row),'fixture'),'Private internal identity is not used as a path label');
verify(huAdShareSlug($row)!==huAdShareSlug(array_replace($row,['id'=>'master:other'])),'Same names have different addresses');
verify($meta['canonical']===huAdShareUrl($row),'Canonical matches shared URL');
verify($meta['name']===$row['name'],'Master preview identifies the advertiser');
verify(str_contains($meta['description'],$row['phone']),'Shared preview includes public telephone');
verify(str_contains(huListingHead($meta),'property="og:url" content="'.huAdShareUrl($row).'"'),'OG and canonical match');
verify(huListingPublicRecord('master','../../private')===null,'Malformed identities are rejected');
verify(huListingUrl('worker','a:b')==='https://www.szakmester.hu/hirdetes.php?type=worker&id=a%3Ab','Other products keep their existing URLs');
echo "PASS readable identity, public telephone metadata, unique URLs, schema and non-master isolation\n";
