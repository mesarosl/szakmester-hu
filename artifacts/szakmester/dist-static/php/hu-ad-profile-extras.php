<?php
declare(strict_types=1);
/** Aggregate saved hearts without exposing accounts or copying private profile fields. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huAdFavoriteCount(string $directory,string $id): ?int {
    if(!is_dir($directory)||is_link($directory))return null;
    $files=glob($directory.'/master-favorites-*.json');
    if($files===false||count($files)>10000)return null;
    $count=0;
    foreach($files as $file){
        if(is_link($file)||filesize($file)>4000000)return null;
        if(is_link($file.'.lock'))return null;
        $lock=@fopen($file.'.lock','c+b');
        if(!$lock)return null;
        chmod($file.'.lock',0600);
        try{
            if(!flock($lock,LOCK_SH))return null;
            $state=json_decode((string)file_get_contents($file),true,32);
            if(!is_array($state)||($state['version']??null)!==1||!is_array($state['ids']??null))return null;
            if(array_key_exists($id,$state['ids']))$count++;
        }finally{flock($lock,LOCK_UN);fclose($lock);}
    }
    return $count;
}
/** Only existing accepted brigade relationships, between currently public profiles. */
function huAdTeamPartners(string $id,array $publicRecords,string $directory): array {
    $file=dirname($directory).'/master-suite-data/suite.json';
    $lockFile=dirname($file).'/suite.lock';
    if(!is_file($file)||is_link($file)||is_link(dirname($file))||!function_exists('registrationWithStore'))return [];
    $byPublicId=array_column($publicRecords,null,'id');
    $owners=registrationWithStore(static function(array &$state)use($byPublicId):array{
        $out=[];
        foreach($state['applications']??[] as $row){
            if(!is_array($row)||($row['status']??'')!=='approved'||($row['country']??'')!=='HU'||!is_string($row['ownerId']??null))continue;
            $publicId='master:'.registrationPublicId($row);
            if(isset($byPublicId[$publicId]))$out[$row['ownerId']]=$publicId;
        }
        return [$out,false];
    });
    $owner=array_search($id,$owners,true);
    if($owner===false)return [];
    if(is_link($lockFile))return [];
    $lock=@fopen($lockFile,'c+b');
    if(!$lock)return [];
    try{
        if(!flock($lock,LOCK_SH))return [];
        if(filesize($file)>20000000)return [];
        $state=json_decode((string)file_get_contents($file),true,64);
        if(!is_array($state))return [];
        $partners=[];
        foreach($state['brigades']??[] as $brigade){
            if(($brigade['active']??false)!==true||!is_array($brigade['memberIds']??null)||!in_array($owner,$brigade['memberIds'],true))continue;
            $leader=$brigade['leaderId']??'';
            if(!isset($owners[$leader]))continue;
            $accepted=[$leader=>true];
            foreach($state['invitations']??[] as $invite)
                if(($invite['brigadeId']??'')===($brigade['id']??null)&&($invite['status']??'')==='accepted')$accepted[$invite['toId']??'']=true;
            if(!isset($accepted[$owner]))continue;
            foreach($brigade['memberIds'] as $member){
                if($member===$owner||!isset($accepted[$member],$owners[$member]))continue;
                $record=$byPublicId[$owners[$member]];
                if(($record['imageType']??'')!=='logo'||empty($record['imageUrl']))continue;
                $partners[$record['id']]=['name'=>$record['name'],'logoUrl'=>$record['imageUrl'],
                    'profileUrl'=>$record['publicUrl'],'accepted'=>true,'isPublic'=>true];
            }
        }
        return array_values($partners);
    }finally{flock($lock,LOCK_UN);fclose($lock);}
}
function huAdPublicDetails(array $record,array $records): array {
    require_once __DIR__.'/worker-account-core.php';
    $directory=workerAccountStorageDirectory();
    $record['favoriteCount']=null;$record['teamPartners']=[];
    if($directory){
        try{$record['favoriteCount']=huAdFavoriteCount($directory,(string)$record['id']);}
        catch(Throwable){error_log('Optional public saved-heart aggregate unavailable.');}
        try{$record['teamPartners']=huAdTeamPartners((string)$record['id'],$records,$directory);}
        catch(Throwable){error_log('Optional public accepted-team projection unavailable.');}
    }
    return $record;
}
