<?php
declare(strict_types=1);
function adRevListing(array $row,string $kind): array {
    if($kind!=='master')return $row;
    foreach($row['draft']['listings']??[] as $listing)if(is_array($listing)&&($listing['country']??'')==='HU')return $listing;
    return [];
}
function adRevFields(array $row,string $kind): array {
    $r=adRevListing($row,$kind);
    $spec=match($kind){
        'master'=>[
            ['displayName','Nyilvános név','text',120,true],['shortBio','Rövid bemutatkozás','textarea',800,true],
            ['longBio','Részletes bemutatkozás','textarea',16000,false],['city','Település','text',100,true],
            ['county','Megye','text',100,false],['zip','Irányítószám','text',20,false],
            ['website','Weboldal','text',1000,false],['workingHours','Munkaidő','text',300,false]],
        'worker'=>[
            ['displayName','Választott nyilvános név','text',100,false],['bio','Milyen munkát keres?','textarea',800,true],
            ['experienceDescription','Szakmai tapasztalat','textarea',3000,false],
            ['city','Település (nem nyilvános)','text',100,true]],
        default=>[
            ['title','Hirdetés címe','text',160,true],['description','Feladat részletes leírása','textarea',6000,true],
            ['county','Megye','text',100,true],['city','Település','text',100,true],
            ['startDate','Kezdés dátuma','date',10,false],['deadline','Határidő','date',10,false],
            ['workConstraints','Munkavégzési tudnivalók','textarea',2000,false]],
    };
    $out=[];foreach($spec as [$key,$label,$type,$max,$required])$out[]=[
        'key'=>$key,'label'=>$label,'type'=>$type,'maxLength'=>$max,'required'=>$required,'value'=>is_string($r[$key]??null)?$r[$key]:''];
    return $out;
}
function adRevValues(array $row,string $kind): array {
    $values=[];foreach(adRevFields($row,$kind) as $f)$values[$f['key']]=$f['value'];return $values;
}
function adRevValidate(array $row,string $kind,mixed $input): array {
    require_once __DIR__.'/worker-profile-text-core.php';
    if(!is_array($input))throw new InvalidArgumentException('A javított adatok hiányoznak.');
    $fields=adRevFields($row,$kind);$allowed=array_column($fields,'key');
    if(array_diff(array_keys($input),$allowed))throw new InvalidArgumentException('Nem szerkeszthető adatot adott meg.');
    $values=[];
    foreach($fields as $f){
        $value=$input[$f['key']]??$f['value'];
        if(!is_string($value)||mb_strlen($value)>$f['maxLength'])throw new InvalidArgumentException('Túl hosszú vagy hibás mező: '.$f['label']);
        $value=trim(strip_tags($value));
        if($f['required']&&$value==='')throw new InvalidArgumentException('Hiányzó mező: '.$f['label']);
        if($f['type']==='date'&&$value!==''&&(!preg_match('/^\d{4}-\d{2}-\d{2}$/D',$value)||date('Y-m-d',strtotime($value))!==$value))
            throw new InvalidArgumentException('Hibás dátum: '.$f['label']);
        if($f['key']==='website'&&$value!==''&&(!filter_var($value,FILTER_VALIDATE_URL)||!in_array(parse_url($value,PHP_URL_SCHEME),['http','https'],true)))
            throw new InvalidArgumentException('A webcím https:// vagy http:// kezdetű legyen.');
        if($kind==='worker'&&$f['key']==='bio'&&mb_strlen($value)<200)
            throw new InvalidArgumentException('A munkakeresői bemutatkozás legalább 200 karakter legyen.');
        if($kind==='worker'&&in_array($f['key'],['bio','displayName'],true)&&!workerProfilePublicTextIsSafe($value))
            throw new InvalidArgumentException('A nyilvános bemutatkozásba és névbe ne írjon elérhetőséget vagy tiltott tartalmat.');
        $values[$f['key']]=$value;
    }
    return $values;
}
function adRevImageUrls(array $row,string $kind): array {
    $r=adRevListing($row,$kind);
    if(array_key_exists('revisionImages',$r))return is_array($r['revisionImages'])?$r['revisionImages']:[];
    if($kind==='job')return array_values(array_filter(is_array($row['images']??null)?$row['images']:[], 'is_string'));
    if($kind==='worker'){
        $id=$row['publicPhotoId']??$row['photoId']??null;
        return is_string($id)&&preg_match('/^[a-f0-9]{32}$/D',$id)?['/php/worker-photo.php?id='.$id]:[];
    }
    $out=[];$selected=$r['mediaIds']??[];
    foreach($row['mediaSnapshot']??[] as $m)if(is_array($m)&&($m['kind']??'')==='photo'&&in_array($m['id']??null,$selected,true)){
        $id=(string)($row['id']??'');$pub=preg_match('/^[a-f0-9]{32}$/D',$id)?$id:substr(hash('sha256','public-master|'.$id),0,32);
        $out[]='/php/hu-master-media.php?adId='.rawurlencode('master:'.$pub).'&mediaId='.rawurlencode($m['id']);
    }
    return array_slice($out,0,5);
}
function adRevApply(array $row,string $kind,array $values,array $images): array {
    if($kind==='master'){
        $found=false;
        foreach($row['draft']['listings'] as &$listing)if(($listing['country']??'')==='HU'){
            foreach($values as $k=>$v)$listing[$k]=$v;
            $listing['revisionDisplayName']=$values['displayName'];
            $listing['revisionImages']=$images;$found=true;
        }unset($listing);
        if(!$found)throw new InvalidArgumentException('A magyar hirdetési adatlap hiányzik.');
    }else{
        if($kind==='worker'&&($values['displayName']??'')!==($row['displayName']??''))
            $row['visibilityMode']=$values['displayName']===''?'anonymous':'named';
        foreach($values as $k=>$v)$row[$k]=$v;
        if($kind==='job')$row['images']=$images;
        $row['revisionImages']=$images;
    }
    return $row;
}
