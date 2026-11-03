<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/master-registration-core.php';

function registrationEditVersion(array $row): string {
    return hash('sha256',json_encode($row,JSON_THROW_ON_ERROR));
}

function registrationAdminNormalize(mixed $posted, mixed $original): mixed {
    if (is_array($original)) {
        if (!is_array($posted)) return $original;
        $result=$original;
        foreach ($original as $key=>$value) {
            if (array_key_exists($key,$posted)) $result[$key]=registrationAdminNormalize($posted[$key],$value);
            elseif (is_bool($value)) $result[$key]=false;
        }
        return $result;
    }
    if (is_bool($original)) return in_array($posted,['1',1,true,'on'],true);
    if (is_int($original)) {
        if (filter_var($posted,FILTER_VALIDATE_INT)===false) throw new InvalidArgumentException('Hibás számérték.');
        return (int)$posted;
    }
    if (!is_string($posted)) throw new InvalidArgumentException('Hibás mezőérték.');
    return trim($posted);
}

/** Corrections never change package, consent, identity, approval or gift quota. */
function registrationAdminSaveDraft(string $id,array $posted,string $version,string $note,string $actor): array {
    if (trim($note)==='' || mb_strlen($note)>3000) throw new InvalidArgumentException('A javítás rövid indoklása szükséges.');
    return registrationWithStore(static function (&$state) use ($id,$posted,$version,$note,$actor) {
        $row=$state['applications'][$id] ?? null;
        if (!is_array($row)) throw new InvalidArgumentException('A kérelem nem található.');
        if (!hash_equals(registrationEditVersion($row),$version)) throw new InvalidArgumentException('Az adatlap időközben módosult. Frissítse az oldalt, mielőtt újra ment.');
        $source=$row['pendingDraft']??$row['draft'];
        $draft=registrationAdminNormalize($posted,$source);
        $draft['plan']=$source['plan'];
        $draft['terms']=$source['terms'];
        $draft['video']=$source['video'];
        $draft=masterOnboardingValidateDraft($draft);
        $row['submittedDraft']=$row['submittedDraft'] ?? $row['draft'];
        if (($row['status']??'')==='approved') {
            $row['pendingDraft']=$draft;
            $row['reviewPending']=true;
        } else $row['draft']=$draft;
        $row['updatedAt']=gmdate('c');
        $row['history'][]=['action'=>'admin-correction','at'=>gmdate('c'),'actor'=>$actor,'note'=>trim($note)];
        $state['applications'][$id]=$row;
        return [$row,true];
    });
}

function registrationAdminMedia(array $row): array {
    $media=masterOnboardingWithDraft($row['ownerId'],static fn(&$state)=>[$state['media'],false]);
    $images=[];
    foreach ($media as $item) {
        $images[]=['id'=>$item['id'],'kind'=>$item['kind'],'filename'=>basename($item['file']),
            'url'=>'?tab=master-registration&mr-id='.rawurlencode($row['id']).'&mr-media='.rawurlencode($item['id'])];
    }
    return $images;
}

function registrationAdminDetail(array $row): array {
    $editVersion=registrationEditVersion($row);
    if (isset($row['pendingDraft'])) {
        $row['approvedDraft']=$row['draft'];
        $row['draft']=$row['pendingDraft'];
    }
    $images=registrationAdminMedia($row);
    $profiles=[];
    $file=__DIR__.'/../data/masters.json';
    if (is_file($file) && !is_link($file)) {
        $masters=json_decode((string)file_get_contents($file),true);
        if (!is_array($masters)) throw new RuntimeException('A megjelent adatlapok forrása nem olvasható.');
        foreach ($masters as $master) {
            if (!is_array($master) || strcasecmp((string)($master['email'] ?? ''),$row['email'])!==0
                || ($master['isApproved'] ?? true)!==true) continue;
            $country=strtoupper((string)($master['countryCode'] ?? $master['country'] ?? $row['country']));
            if (!isset(MASTER_REGISTRATION_PREFIXES[$country])) continue;
            $profiles[]=['country'=>$country,'id'=>$master['id'],'name'=>$master['name'] ?? '',
                'url'=>'','editUrl'=>'?tab=masters&action=edit&id='.rawurlencode((string)$master['id']),
                'status'=>'published','record'=>$master];
        }
    }
    return $row+['application'=>$row,'business'=>$row['draft']['business'] ?? [],'media'=>$images,
        'publicProfiles'=>$profiles,'editVersion'=>$editVersion];
}

function registrationAdminStreamMedia(string $id,string $mediaId): never {
    $row=registrationWithStore(static fn(&$state)=>[$state['applications'][$id] ?? null,false]);
    if (!is_array($row)) { http_response_code(404); exit; }
    $result=masterOnboardingWithDraft($row['ownerId'],static function (&$state,$dir) use ($mediaId) {
        foreach ($state['media'] as $media) if ($media['id']===$mediaId) {
            $file=realpath($dir.'/'.$media['file']);
            if (!$file || !str_starts_with($file,realpath($dir).'/')) break;
            return [$file,false];
        }
        return [null,false];
    });
    if (!$result || !is_file($result)) { http_response_code(404); exit; }
    header('Content-Type: image/webp');
    header('Cache-Control: private, no-store');
    header('X-Content-Type-Options: nosniff');
    header('Content-Disposition: inline; filename="'.basename($result).'"');
    readfile($result); exit;
}
