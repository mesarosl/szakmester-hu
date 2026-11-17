<?php
declare(strict_types=1);

/** Public display fields only. A stable numeric suffix disambiguates equal names. */
function huAdShareSlug(array $record): string {
    $parts=[];
    foreach(['name','category','city'] as $field){
        $value=is_string($record[$field]??null)?$record[$field]:'';
        $value=strtr(mb_strtolower(strip_tags($value),'UTF-8'),
            ['á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ö'=>'o','ő'=>'o','ú'=>'u','ü'=>'u','ű'=>'u']);
        $value=trim((string)preg_replace('/[^a-z0-9]+/','-',$value),'-');
        if($value!=='')$parts[]=rtrim(substr($value,0,60),'-');
    }
    $label=implode('-',array_unique($parts))?:'szakember';
    return $label.'-'.sprintf('%u',crc32((string)($record['id']??'')));
}
function huAdShareUrl(array $record): string {
    return 'https://www.szakmester.hu/hirdetes/'.huAdShareSlug($record).'/';
}
