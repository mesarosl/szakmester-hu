<?php
declare(strict_types=1);

/** Read current public catalogue records; never mutate or seed managed data. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function catalogCountReadList(string $file, bool $optional = false): array {
    if(!is_file($file)){
        if($optional)return [];
        throw new RuntimeException('Catalogue source unavailable');
    }
    $handle=fopen($file,'rb');
    if(!$handle||!flock($handle,LOCK_SH))throw new RuntimeException('Catalogue source busy');
    try{$raw=stream_get_contents($handle);}
    finally{flock($handle,LOCK_UN);fclose($handle);}
    $rows=json_decode($raw,true,512,JSON_THROW_ON_ERROR);
    if(!is_array($rows)||!array_is_list($rows))throw new RuntimeException('Invalid catalogue source');
    return $rows;
}
function catalogCountSnapshot(string $root): array {
    $parents=catalogCountReadList($root.'/data/categories.json');
    $children=catalogCountReadList($root.'/admin-data/subcategories.json');
    $active=[];$groups=[];$perParent=[];$uniqueChildren=[];
    foreach($parents as $row){
        if(!is_array($row)||!($row['isActive']??true))continue;
        $slug=$row['slug']??null;$name=$row['name']??null;
        if(!is_string($slug)||$slug===''||!is_string($name)||trim($name)==='')throw new RuntimeException('Invalid public category');
        if(isset($active[$slug]))throw new RuntimeException('Duplicate public category');
        $active[$slug]=true;$perParent[$slug]=0;
        $group=$row['group']??'';
        if(is_string($group)&&$group!=='')$groups[$group]=($groups[$group]??0)+1;
    }
    foreach($children as $row){
        if(!is_array($row)||!isset($active[$row['parentSlug']??'']))continue;
        // Match the existing public subcategory endpoint: parent visibility is
        // authoritative; no new category activation/deactivation policy here.
        $parent=$row['parentSlug'];$slug=$row['slug']??null;$name=$row['name']??null;
        if(!is_string($slug)||$slug===''||!is_string($name)||trim($name)==='')throw new RuntimeException('Invalid public subcategory');
        $key=$parent."\0".$slug;
        if(isset($uniqueChildren[$key]))throw new RuntimeException('Duplicate public subcategory');
        $uniqueChildren[$key]=true;$perParent[$parent]++;
    }
    ksort($perParent);ksort($groups);
    $count=count($active);$subcategories=count($uniqueChildren);
    return ['ok'=>true,'count'=>$count,'categoryCount'=>$count,'subcategoryCount'=>$subcategories,
        'groupCount'=>count($groups),'groups'=>$groups,'subcategoryCounts'=>$perParent,
        'version'=>hash('sha256',json_encode([$active,$perParent,$groups],JSON_THROW_ON_ERROR)),
        'checkedAt'=>gmdate('c'),'source'=>'current-public-catalogue'];
}
