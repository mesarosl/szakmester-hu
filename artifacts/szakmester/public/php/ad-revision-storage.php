<?php
declare(strict_types=1);
require_once __DIR__.'/worker-account-core.php';
require_once __DIR__.'/account-activity-core.php';

function adRevRoot(): string {
    $root=workerAccountStorageDirectory();
    if(!$root)throw new RuntimeException('A privát tárhely nem érhető el.');
    return $root;
}
function adRevAtomic(string $path,array $value): void {
    if(is_link($path))throw new RuntimeException('Nem biztonságos adattár.');
    $bytes=json_encode($value,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
    $tmp=$path.'.tmp-'.bin2hex(random_bytes(8));
    try{
        if(file_put_contents($tmp,$bytes,LOCK_EX)!==strlen($bytes))throw new RuntimeException('Nem sikerült menteni.');
        chmod($tmp,0600);
        if(!rename($tmp,$path))throw new RuntimeException('Nem sikerült véglegesíteni a mentést.');
    }finally{if(is_file($tmp))unlink($tmp);}
}
function adRevStore(callable $fn): mixed {
    $root=adRevRoot();$path=$root.'/ad-revisions.json';$lockPath=$root.'/ad-revisions.lock';
    if(is_link($lockPath))throw new RuntimeException('Nem biztonságos zár.');
    $lock=fopen($lockPath,'c+b');
    if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('Az adattár foglalt.');
    chmod($lockPath,0600);
    try{
        $s=is_file($path)?huActivityRead($path):['requests'=>[],'media'=>[]];
        if(!is_array($s['requests']??null)||!is_array($s['media']??null))throw new RuntimeException('Hibás adattár; nem írtuk felül.');
        [$result,$write]=$fn($s);
        if($write)adRevAtomic($path,$s);
        return $result;
    }finally{flock($lock,LOCK_UN);fclose($lock);}
}
function adRevRef(array $input): array {
    $kind=$input['kind']??'';$id=$input['id']??'';$bucket=$input['bucket']??'';
    if(!is_string($id)||!preg_match('/^[a-zA-Z0-9:_-]{1,100}$/D',$id)
        ||!in_array($kind,['master','worker','job'],true)||!in_array($bucket,['pending','approved'],true))
        throw new InvalidArgumentException('Érvénytelen hirdetés.');
    return ['kind'=>$kind,'id'=>$id,'bucket'=>$bucket];
}
function adRevTarget(array $ref,string $owner,callable $fn,bool $write=false): mixed {
    if($ref['kind']==='master'){
        if(!defined('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP'))define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
        require_once __DIR__.'/master-registration-core.php';
        return registrationWithStore(static function(array &$s)use($ref,$owner,$fn,$write):array{
            $key=null;foreach($s['applications'] as $k=>$row)
                if(is_array($row)&&(string)($row['id']??'')===$ref['id']){$key=$k;break;}
            $row=$key!==null?$s['applications'][$key]:null;
            if(!is_array($row)||($row['ownerId']??null)!==$owner||($row['country']??'')!=='HU')
                throw new OutOfBoundsException('A saját hirdetés nem található.');
            [$result,$updated]=$fn($row,hash('sha256',json_encode($row,JSON_THROW_ON_ERROR)));
            if($write&&is_array($updated))$s['applications'][$key]=$updated;
            return [$result,$write&&is_array($updated)];
        });
    }
    $root=dirname(__DIR__);
    $paths=$ref['kind']==='worker'
        ?[$root.'/admin-data/'.($ref['bucket']==='approved'?'approved-workers':'pending-munkas').'.json']
        :($ref['bucket']==='pending'?[$root.'/admin-data/pending-job.json']
            :[$root.'/data/jobs-munkaborze.json',$root.'/admin-data/approved-jobs.json']);
    // Serialize against the native submission/approval writers, which lock the JSON inode.
    sort($paths);$handles=[];$docs=[];$indices=[];$old=[];$primary=null;
    try{
        foreach($paths as $path){
            if(is_link($path))throw new RuntimeException('Nem biztonságos hirdetéstár.');
            if(!is_file($path))continue;
            $h=fopen($path,'r+b');
            if(!$h||!flock($h,LOCK_EX|LOCK_NB)){if($h)fclose($h);throw new RuntimeException('A hirdetés éppen frissül. Próbálja újra.');}
            $handles[$path]=$h;$old[$path]=(string)stream_get_contents($h);
            $docs[$path]=json_decode($old[$path],true,512,JSON_THROW_ON_ERROR);
            if(!is_array($docs[$path]))throw new RuntimeException('Hibás hirdetéstár.');
            foreach($docs[$path] as $k=>$row){
                if(!is_array($row)||(string)($row['id']??'')!==$ref['id'])continue;
                $field=$ref['kind']==='worker'?'workerAccountId':'ownerAccountId';
                if(($row[$field]??null)!==$owner)throw new OutOfBoundsException('A saját hirdetés nem található.');
                $indices[$path]=$k;
                if($primary===null||str_contains($path,'/data/'))$primary=$path;
                break;
            }
        }
        if($primary===null)throw new OutOfBoundsException('A saját hirdetés nem található.');
        $rows=[];foreach($indices as $p=>$i)$rows[$p]=$docs[$p][$i];
        $version=hash('sha256',json_encode($rows,JSON_THROW_ON_ERROR));
        [$result,$updated]=$fn($docs[$primary][$indices[$primary]],$version);
        if($write&&is_array($updated)){
            $saved=[];
            try{
                foreach($indices as $path=>$index){
                    // Only the approved editable fields are patched, never IDs/contacts/moderation flags.
                    $docs[$path][$index]=adRevApply($docs[$path][$index],$ref['kind'],$updated['_revisionValues'],$updated['_revisionImages']);
                    $bytes=json_encode($docs[$path],JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
                    $h=$handles[$path];$saved[]=$path;rewind($h);
                    if(!ftruncate($h,0)||fwrite($h,$bytes)!==strlen($bytes)||!fflush($h))throw new RuntimeException('A hirdetés mentése megszakadt.');
                }
            }catch(Throwable $e){
                foreach($saved as $p){$h=$handles[$p];rewind($h);ftruncate($h,0);fwrite($h,$old[$p]);fflush($h);}
                throw $e;
            }
        }
        return $result;
    }finally{foreach($handles as $h){flock($h,LOCK_UN);fclose($h);}}
}
