<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/../services/HuSearchIntent.php';
require_once __DIR__.'/hu-ad-share-url.php';

/** Metadata is built from existing, consent-filtered public projections only. */
function huListingText(mixed $value, int $limit=180): string {
    if (!is_string($value)) return '';
    $text=html_entity_decode(strip_tags($value),ENT_QUOTES|ENT_HTML5,'UTF-8');
    return mb_substr(trim((string)preg_replace('/\s+/u',' ',$text)),0,$limit,'UTF-8');
}
function huListingUrl(string $type, string $id, ?array $record=null): string {
    if($type==='master' && $record!==null)return huAdShareUrl($record);
    if(in_array($type,['sale','rental'],true))return 'https://www.szakmester.hu/premium-shop/product.php?id='.rawurlencode($id);
    return 'https://www.szakmester.hu/hirdetes.php?type='.rawurlencode($type).'&id='.rawurlencode($id);
}
function huListingImages(array $row): array {
    $images=[];
    foreach (array_merge([$row['imageUrl']??$row['avatarUrl']??''],$row['images']??[],$row['gallery']??[]) as $item) {
        $url=is_array($item)?($item['url']??''):$item;
        if (!is_string($url)||$url===''||preg_match('/[\x00-\x20\\\\]/',$url)) continue;
        if (str_starts_with($url,'/')&&!str_starts_with($url,'//')) $url='https://www.szakmester.hu'.$url;
        if (parse_url($url,PHP_URL_SCHEME)!=='https'||!parse_url($url,PHP_URL_HOST)) continue;
        $images[$url]=$url;
    }
    return array_values($images);
}
function huListingMetadata(string $type, array $row): array {
    $labels=['master'=>'Szakember','worker'=>'Munkát keresek','job'=>'Munkafeladat','sale'=>'Eladó termék','rental'=>'Bérelhető gép, eszköz'];
    if (!isset($labels[$type])||!isset($row['id'])) throw new InvalidArgumentException('Hibás hirdetés.');
    $name='';
    foreach($type==='master'?['name','title','displayName']:['title','name','displayName'] as $key)if(($name=huListingText($row[$key]??'',100))!=='')break;
    if ($name==='') throw new InvalidArgumentException('Hiányzó nyilvános hirdetésnév.');
    $category=huListingText($row['categoryName']??$row['categoryLabel']??$row['category']??'',70);
    $city=huListingText($row['city']??'',60);
    $description=huListingText($row['description']??$row['bio']??'',160);
    if ($description==='') $description=implode(' – ',array_filter([$name,$labels[$type],$category,$city,'szakmester.hu']));
    $intent=HuSearchIntent::listing($type,$row);
    $description=HuSearchIntent::description($type,$row,$description);
    if($type==='master'){
        $phone=huListingText($row['phone']??'',60);
        $description=implode(' · ',array_filter([$name,$category,$city,$phone!==''?'Telefon: '.$phone:'','A teljes hirdetés megnyitható a szakmester.hu oldalon.']));
    }
    $title=implode(' – ',array_unique(array_filter([$name,$intent['label'],$category,$city]))).' | szakmester.hu';
    $url=huListingUrl($type,(string)$row['id'],$row);$images=huListingImages($row);
    $demo=!empty($row['isTest'])||!empty($row['isFictional']);
    $entity=['@type'=>match($type){'master'=>'Service','worker'=>'Person','job'=>'Demand',default=>'Product'},
        'name'=>$name,'description'=>$description,'url'=>$url];
    if($demo){
        $entity['@type']='CreativeWork';
        $entity['genre']='Bemutatóhirdetés';
        $entity['publisher']=['@type'=>'Organization','name'=>'szakmester.hu','url'=>'https://www.szakmester.hu/'];
    }
    if ($images) $entity['image']=$images;
    if (!$demo&&$type==='master'&&$category!=='') $entity['serviceType']=$category;
    if (!$demo&&in_array($type,['sale','rental'],true)&&isset($row['price'])&&is_numeric($row['price'])) {
        $entity['offers']=['@type'=>'Offer','url'=>$url,'price'=>(string)$row['price'],'priceCurrency'=>'HUF'];
        if ($type==='rental') $entity['offers']['businessFunction']='http://purl.org/goodrelations/v1#LeaseOut';
    }
    return ['title'=>$title,'description'=>$description,'canonical'=>$url,'name'=>$name,
        'alt'=>implode(' – ',array_filter([$name,$category,$city,'szakmester.hu'])),
        'images'=>$images,'demo'=>$demo,'robots'=>'index, follow, max-image-preview:large, max-snippet:-1',
        'schema'=>['@context'=>'https://schema.org','@type'=>'WebPage','url'=>$url,'name'=>$title,
            'description'=>$description,'inLanguage'=>'hu-HU',
            'isPartOf'=>['@type'=>'WebSite','@id'=>'https://www.szakmester.hu/#website','name'=>'szakmester.hu','url'=>'https://www.szakmester.hu/'],
            'about'=>array_map(static fn($term)=>['@type'=>'Thing','name'=>$term],$intent['terms']),
            'mainEntity'=>$entity]];
}
function huListingHead(array $meta): string {
    $e=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
    $html='<title>'.$e($meta['title']).'</title><link rel="canonical" href="'.$e($meta['canonical']).'">';
    foreach (['description'=>$meta['description'],'robots'=>$meta['robots'],'twitter:card'=>empty($meta['images'])?'summary':'summary_large_image',
        'twitter:title'=>$meta['title'],'twitter:description'=>$meta['description']] as $key=>$value)
        $html.='<meta name="'.$key.'" content="'.$e($value).'">';
    foreach (['og:title'=>$meta['title'],'og:description'=>$meta['description'],'og:url'=>$meta['canonical'],
        'og:type'=>'website','og:site_name'=>'szakmester.hu','og:locale'=>'hu_HU'] as $key=>$value)
        $html.='<meta property="'.$key.'" content="'.$e($value).'">';
    if (!empty($meta['images'])) {
        $html.='<meta property="og:image" content="'.$e($meta['images'][0]).'"><meta property="og:image:alt" content="'.$e($meta['alt']).'">';
        $html.='<meta name="twitter:image" content="'.$e($meta['images'][0]).'"><meta name="twitter:image:alt" content="'.$e($meta['alt']).'">';
    }
    return $html.'<script type="application/ld+json">'.json_encode($meta['schema'],JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR).'</script>';
}

/** No authenticated privileges are used to decide what Google may see. */
function huListingPublicRecord(string $type, string $id): ?array {
    if (!in_array($type,['master','worker','job','sale','rental'],true)||!preg_match('/^[A-Za-z0-9_.:-]{1,180}$/D',$id)) return null;
    if ($type==='master') {
        if (!defined('HU_PUBLIC_MASTERS_LIBRARY_ONLY')) define('HU_PUBLIC_MASTERS_LIBRARY_ONLY',true);
        require_once __DIR__.'/hu-public-masters.php';
        foreach (huPublicPublishedRecords() as $row) if ((string)$row['id']===$id) return $row;
    } elseif ($type==='worker') {
        foreach(huListingPublicWorkers() as $row)if((string)$row['id']===$id)return $row;
    } elseif ($type==='job') {
        require_once __DIR__.'/hu-public-jobs.php';
        require_once __DIR__.'/hu-job-board-core.php';
        foreach (huPublicJobProjection(huJobRows(),time(),false,null) as $row)
            if ((string)($row['id']??'')===$id&&empty($row['isCompleted'])&&empty($row['restricted'])) return $row;
    } else {
        require_once __DIR__.'/master-suite-core.php';
        $products=suiteWithStore(static fn(array &$s)=>suitePublicProducts($s,suiteAccountMap(),sosLoadProfiles(),'all',''));
        foreach ($products as $row) if ((string)$row['id']===$id&&($row['trade_type']??'sale')===$type) return $row;
    }
    return null;
}

/** Sitemap enumeration uses the same approval projection and read budget as search. */
function huListingPublicWorkers(): array {
    if(!defined('PUBLIC_WORKERS_TEST_MODE'))define('PUBLIC_WORKERS_TEST_MODE',true);
    require_once __DIR__.'/public-workers.php';
    $directory=workerAccountStorageDirectory();$slot=null;$handle=null;
    try {
        if($directory!==null)$slot=ProfileReadGuard::admit($directory);
        $handle=fopen(__DIR__.'/../admin-data/approved-workers.json','rb');
        if(!$handle||!flock($handle,LOCK_SH))throw new RuntimeException('PUBLIC_WORKERS_UNAVAILABLE');
        $size=(int)(fstat($handle)['size']??0);ProfileReadGuard::budget($size);
        if($size>5*1024*1024)throw new RuntimeException('PUBLIC_WORKERS_TOO_LARGE');
        $rows=json_decode((string)stream_get_contents($handle,5*1024*1024+1),true,64,JSON_THROW_ON_ERROR);
        if(!is_array($rows)||!array_is_list($rows))throw new RuntimeException('PUBLIC_WORKERS_INVALID');
        require_once __DIR__.'/hu-owner-rules.php';
        $GLOBALS['huWorkerLifecycleSnapshot']=huOwnerLifecycleSnapshot();
        $countries=publicWorkerAllowedCountries();
        if(!$countries)throw new RuntimeException('COUNTRY_REGISTRY_UNAVAILABLE');
        $out=[];
        foreach($rows as $row)if(is_array($row)){
            $public=projectPublicWorker($row,$countries,'HU',false);
            if(is_array($public)&&isset($public['id'])){
                foreach(['isTest','isFictional'] as $key)if(($row[$key]??false)===true)$public[$key]=true;
                $out[]=$public;
            }
        }
        return $out;
    } finally {
        if(is_resource($handle)){flock($handle,LOCK_UN);fclose($handle);}
        if(is_resource($slot)){flock($slot,LOCK_UN);fclose($slot);}
    }
}
