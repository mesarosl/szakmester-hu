<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huAdminModerationToken(string $cookie): string {
    return hash_hmac('sha256','hu-admin-person-moderation-v1',$cookie);
}

/** Change exactly one existing record; never overwrite a corrupt or unreadable list. */
function huAdminModerateFile(string $file,string $id,string $operation,string $reason='',array $checks=[]): array {
    if ($id==='' || strlen($id)>180 || !in_array($operation,['delete','reject'],true))
        throw new InvalidArgumentException('Érvénytelen művelet vagy azonosító.');
    if ($operation==='reject' && trim($reason)==='')
        throw new InvalidArgumentException('Válasszon elutasítási indokot vagy írjon megjegyzést.');
    if (!is_file($file) || is_link($file) || is_link($file.'.moderation.lock'))
        throw new RuntimeException('Az adatforrás nem érhető el. Nem történt módosítás.');
    $lock=fopen($file.'.moderation.lock','c+b');
    if (!$lock) throw new RuntimeException('Az adatforrás nem zárolható.');
    $temp=null;
    try {
        if (!flock($lock,LOCK_EX)) throw new RuntimeException('Az adatforrás nem zárolható.');
        $rows=json_decode((string)file_get_contents($file),true,64,JSON_THROW_ON_ERROR);
        if (!is_array($rows) || !array_is_list($rows)) throw new RuntimeException('Hibás adatforrás. Nem történt módosítás.');
        $matches=array_keys(array_filter($rows,static fn($row)=>is_array($row)&&(string)($row['id']??'')===$id));
        if (count($matches)!==1) throw new InvalidArgumentException('A kiválasztott adatlap nem található vagy az azonosító nem egyedi. Frissítse a listát.');
        $index=$matches[0]; $record=$rows[$index];
        if ($operation==='delete') array_splice($rows,$index,1);
        else {
            if (($record['status']??'pending')==='rejected') return ['record'=>$record,'changed'=>false];
            $rows[$index]['status']='rejected';
            $rows[$index]['rejectedAt']=date('Y-m-d H:i:s');
            $rows[$index]['rejectReason']=$reason;
            $rows[$index]['rejectReasons']=$checks;
            if (array_key_exists('isApproved',$rows[$index])) $rows[$index]['isApproved']=false;
        }
        $json=json_encode($rows,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
        $temp=tempnam(dirname($file),'.moderation-');
        if (!$temp || file_put_contents($temp,$json)!==strlen($json))
            throw new RuntimeException('A mentés nem sikerült. Nem történt módosítás.');
        chmod($temp,fileperms($file)&0777);
        if (!rename($temp,$file)) throw new RuntimeException('A mentés nem sikerült. Nem történt módosítás.');
        $temp=null;
        return ['record'=>$record,'changed'=>true];
    } finally {
        if ($temp && is_file($temp)) unlink($temp);
        flock($lock,LOCK_UN); fclose($lock);
    }
}

function huAdminDeleteForm(string $tab,string $action,string $id): void {
    $url='?'.http_build_query(['tab'=>$tab,'action'=>$action,'id'=>$id]);
    $csrf=huAdminModerationToken((string)($_COOKIE[AUTH_COOKIE]??''));
    echo '<form method="post" action="'.htmlspecialchars($url,ENT_QUOTES,'UTF-8').'" class="d-inline" onsubmit="return confirm(\'Végleg törli ezt az adatlapot? Ez nem törli a felhasználó belépési fiókját.\')">'
        .'<input type="hidden" name="moderation_csrf" value="'.htmlspecialchars($csrf,ENT_QUOTES,'UTF-8').'">'
        .'<button type="submit" class="btn btn-sm btn-outline-danger">Törlés</button></form>';
}

function huAdminWorkerRejectForm(string $id): void {
    $url='?'.http_build_query(['tab'=>'workers','action'=>'reject','id'=>$id]);
    $csrf=huAdminModerationToken((string)($_COOKIE[AUTH_COOKIE]??''));
    echo '<form method="post" action="'.htmlspecialchars($url,ENT_QUOTES,'UTF-8').'" class="d-inline" onsubmit="return confirm(\'Visszavonja a jóváhagyást?\')">'
        .'<input type="hidden" name="moderation_csrf" value="'.$csrf.'">'
        .'<input type="hidden" name="reason" value="Adminisztrátori döntés: a jóváhagyás visszavonva.">'
        .'<button type="submit" class="btn btn-sm btn-warning">Jóváhagyás visszavonása</button></form>';
}
