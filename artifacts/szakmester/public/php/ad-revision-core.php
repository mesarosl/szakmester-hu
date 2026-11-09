<?php
declare(strict_types=1);
require_once __DIR__.'/ad-revision-storage.php';
require_once __DIR__.'/ad-revision-schema.php';

function adRevSummary(array $r): array {
    return array_intersect_key($r,array_flip(['id','kind','title','status','createdAt','version','note']));
}
function adRevLatest(array $state,array $ref,string $owner): ?array {
    $found=null;
    foreach($state['requests'] as $r)if(($r['ownerId']??null)===$owner&&($r['ref']??null)===$ref)$found=$r;
    return $found;
}
function adRevImages(array $urls,bool $admin=false): array {
    return array_map(static function(string $url)use($admin):array{
        $id=hash('sha256',$url);
        if(preg_match('~^/php/ad-revision-media\.php\?id=([a-f0-9]{32})$~D',$url,$m)){
            $id=$m[1];
            if($admin)$url='/admin/?tab=ad-changes&ar_api=media&media='.$id;
        }
        return ['id'=>$id,'url'=>$url];
    },$urls);
}
function adRevCanonicalImages(array $urls): array {
    return array_map(static function($url){
        if(!is_string($url))throw new InvalidArgumentException('Hibás kép.');
        if(preg_match('~^/admin/\?tab=ad-changes&ar_api=media&media=([a-f0-9]{32})$~D',$url,$m))return '/php/ad-revision-media.php?id='.$m[1];
        return $url;
    },$urls);
}
function adRevValidateImages(array $s,array $ref,string $owner,array $before,mixed $input): array {
    if(!is_array($input)||!array_is_list($input)||count($input)>($ref['kind']==='worker'?1:5))
        throw new InvalidArgumentException('Túl sok vagy hibás kép.');
    $out=adRevCanonicalImages($input);
    foreach($out as $url){
        if(in_array($url,$before,true))continue;
        if(!preg_match('~^/php/ad-revision-media\.php\?id=([a-f0-9]{32})$~D',$url,$m))throw new InvalidArgumentException('Idegen vagy nem feltöltött kép.');
        $media=$s['media'][$m[1]]??null;
        if(!is_array($media)||($media['ownerId']??null)!==$owner||($media['ref']??null)!==$ref)
            throw new InvalidArgumentException('Ez a kép nem ehhez a hirdetéshez tartozik.');
    }
    return array_values(array_unique($out));
}
function adRevLoad(array $ref,string $owner,string $csrf): array {
    return adRevStore(static function(array &$s)use($ref,$owner,$csrf):array{
        $latest=adRevLatest($s,$ref,$owner);
        $model=adRevTarget($ref,$owner,static function(array $row,string $version)use($ref,$latest,$csrf):array{
            $values=adRevValues($row,$ref['kind']);$images=adRevImageUrls($row,$ref['kind']);
            $pending=$latest&&$latest['status']==='pending';
            $title=$values['title']??$values['displayName']??'Saját hirdetés';
            return [[
                'ok'=>true,'csrfToken'=>$csrf,'listing'=>$ref+['title'=>$title],
                'baseVersion'=>$version.':'.($latest['version']??0),'fields'=>adRevFields($row,$ref['kind']),
                'values'=>$pending?$latest['values']:$values,'images'=>adRevImages($pending?$latest['images']:$images),
                'imageLimit'=>$ref['kind']==='worker'?1:5,'request'=>$latest?adRevSummary($latest):null,
            ],null];
        });
        return [$model,false];
    });
}
function adRevSubmit(array $input,string $owner): array {
    $ref=adRevRef($input);
    return adRevStore(static function(array &$s)use($input,$ref,$owner):array{
        $latest=adRevLatest($s,$ref,$owner);
        $result=adRevTarget($ref,$owner,static function(array $row,string $version)use(&$s,$input,$ref,$owner,$latest):array{
            if(!hash_equals($version.':'.($latest['version']??0),(string)($input['baseVersion']??'')))
                throw new LogicException('A hirdetés vagy a javítás időközben megváltozott. Töltse be újra.');
            $values=adRevValidate($row,$ref['kind'],$input['values']??null);
            $beforeImages=adRevImageUrls($row,$ref['kind']);
            $images=adRevValidateImages($s,$ref,$owner,$beforeImages,$input['images']??null);
            $before=adRevValues($row,$ref['kind']);
            if($values===$before&&$images===$beforeImages)throw new InvalidArgumentException('Nem adott meg változtatást.');
            $id=$latest&&$latest['status']==='pending'?$latest['id']:bin2hex(random_bytes(16));
            $revision=[
                'id'=>$id,'ownerId'=>$owner,'ref'=>$ref,'kind'=>$ref['kind'],'status'=>'pending',
                'title'=>$values['title']??$values['displayName']??'Saját hirdetés',
                'createdAt'=>gmdate('c'),'version'=>($latest['version']??0)+1,'note'=>'',
                'baseVersion'=>$version,'before'=>$before,'beforeImages'=>$beforeImages,'values'=>$values,
                'images'=>$images,'fields'=>adRevFields($row,$ref['kind']),
                'notice'=>['state'=>'pending','attempts'=>0],
            ];
            $s['requests'][$id]=$revision;
            return [adRevSummary($revision),null];
        });
        return [$result,true];
    });
}
function adRevDetail(array $s,string $id,string $csrf): array {
    $r=$s['requests'][$id]??null;
    if(!is_array($r))throw new OutOfBoundsException('A kérelem nem található.');
    $diff=[];foreach($r['fields'] as $f){
        $key=$f['key'];$old=$r['before'][$key]??'';$new=$r['values'][$key]??'';
        if($old!==$new)$diff[]=['key'=>$key,'label'=>$f['label'],'old'=>$old,'new'=>$new,'removed'=>$new===''];
    }
    return ['ok'=>true,'csrfToken'=>$csrf,'request'=>adRevSummary($r),'fields'=>$r['fields'],
        'before'=>$r['before'],'values'=>$r['values'],'beforeImages'=>adRevImages($r['beforeImages'],true),
        'images'=>adRevImages($r['images'],true),'diff'=>$diff,'imageLimit'=>$r['kind']==='worker'?1:5];
}
function adRevReview(string $action,array $input,string $actor): array {
    if(!in_array($action,['save','approve','reject'],true))throw new InvalidArgumentException('Ismeretlen intézkedés.');
    return adRevStore(static function(array &$s)use($action,$input,$actor):array{
        $id=(string)($input['requestId']??'');$r=$s['requests'][$id]??null;
        if(!is_array($r))throw new OutOfBoundsException('A kérelem nem található.');
        if($r['status']!=='pending'||(int)($input['version']??-1)!==$r['version'])
            throw new LogicException('Ezt a kérelmet már módosították vagy elbírálták. Töltse be újra.');
        $note=$input['note']??'';
        if(!is_string($note)||mb_strlen($note)>2000)throw new InvalidArgumentException('Túl hosszú indoklás.');
        if($action==='reject'){
            $r['status']='rejected';$r['note']=trim(strip_tags($note));
        }else{
            adRevTarget($r['ref'],$r['ownerId'],static function(array $row,string $version)use(&$r,$s,$input,$action):array{
                if(!hash_equals($r['baseVersion'],$version))throw new LogicException('Az eredeti hirdetés közben megváltozott. A régi javítást nem írtuk rá.');
                $values=adRevValidate($row,$r['kind'],$input['values']??$r['values']);
                $images=adRevValidateImages($s,$r['ref'],$r['ownerId'],$r['beforeImages'],$input['images']??$r['images']);
                $r['values']=$values;$r['images']=$images;
                $r['title']=$values['title']??$values['displayName']??$r['title'];
                if($action!=='approve')return [null,null];
                $updated=adRevApply($row,$r['kind'],$values,$images);
                if($r['kind']!=='master'){$updated['_revisionValues']=$values;$updated['_revisionImages']=$images;}
                return [null,$updated];
            },$action==='approve');
            if($action==='approve')$r['status']='approved';
            $r['note']=trim(strip_tags($note));
        }
        $r['version']++;$r['reviewedAt']=gmdate('c');$r['reviewedBy']=$actor;
        $s['requests'][$id]=$r;
        return [['ok'=>true,'request'=>adRevSummary($r),'message'=>match($action){
            'save'=>'A javítást elmentettük; még nem nyilvános.','approve'=>'A javítást jóváhagytuk és elmentettük.',
            default=>'A javítást elutasítottuk. A korábbi hirdetés megmaradt.'}],true];
    });
}
