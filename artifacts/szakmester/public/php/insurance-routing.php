<?php
declare(strict_types=1);

/** Shared by the authenticated owner editor and the actual public request sender. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function huInsuranceRoutingState(string $root): array {
    $values=[]; $raw=[];
    foreach (['site-config.json','settings.json'] as $name) {
        $file=$root.'/admin-data/'.$name;
        if (is_link($file)) throw new RuntimeException('A biztosítási beállítás nem olvasható.');
        $raw[$name]=is_file($file)?file_get_contents($file):'';
        if ($raw[$name]===false) throw new RuntimeException('A biztosítási beállítás nem olvasható.');
        $values[$name]=$raw[$name]===''?[]:json_decode($raw[$name],true,64,JSON_THROW_ON_ERROR);
        if (!is_array($values[$name])) throw new RuntimeException('Hibás biztosítási beállítás.');
    }
    // Keep the existing partner until the owner deliberately saves a different recipient.
    $email=$values['site-config.json']['insurance_email']??'';
    if (!is_string($email)||trim($email)==='') $email=$values['settings.json']['insurance_email']??'hajnal.luca@generalimail.hu';
    if (!is_string($email)) throw new RuntimeException('Hibás biztosítási fogadó cím.');
    return ['email'=>trim($email),'revision'=>hash('sha256',$raw['site-config.json']."\0".$raw['settings.json']),
        'config'=>$values['site-config.json']];
}
function huInsuranceRoutingRecipient(string $root): string {
    $email=huInsuranceRoutingState($root)['email'];
    if (strlen($email)>254 || strpbrk($email,"\r\n")!==false || !filter_var($email,FILTER_VALIDATE_EMAIL))
        throw new RuntimeException('A biztosítási fogadó cím nem érvényes.');
    return $email;
}
function huInsuranceRoutingSave(string $root,mixed $email,mixed $revision): array {
    if (!is_string($email) || strlen($email)>254 || strpbrk($email,"\r\n")!==false
        || !filter_var(trim($email),FILTER_VALIDATE_EMAIL))
        throw new InvalidArgumentException('Adjon meg egy érvényes fogadó e-mail-címet.');
    if (!is_string($revision) || !preg_match('/^[a-f0-9]{64}$/D',$revision))
        throw new InvalidArgumentException('Lejárt űrlap. Töltse újra az oldalt.');
    $directory=$root.'/admin-data';
    if (!is_dir($directory)) throw new RuntimeException('A beállítások tárolója nem érhető el.');
    $lockPath=$directory.'/insurance-settings.lock';
    if (is_link($lockPath)) throw new RuntimeException('A beállítások tárolója nem érhető el.');
    $lock=fopen($lockPath,'c+');
    if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException('A beállítás most nem menthető.');
    chmod($lockPath,0600); $temporary=null;
    try {
        $state=huInsuranceRoutingState($root);
        if (!hash_equals($state['revision'],$revision))
            throw new InvalidArgumentException('A beállítás másik ablakban megváltozott. Töltse újra az oldalt; a korábbi adatot nem írtuk felül.');
        if ($state['email']===trim($email) && isset($state['config']['insurance_email'])) return $state;
        $config=$state['config']; $config['insurance_email']=trim($email);
        $bytes=json_encode($config,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR)."\n";
        $temporary=tempnam($directory,'.insurance-save-');
        if ($temporary===false || !chmod($temporary,0600) || file_put_contents($temporary,$bytes,LOCK_EX)!==strlen($bytes))
            throw new RuntimeException('A fogadó cím nem menthető.');
        if (!hash_equals(huInsuranceRoutingState($root)['revision'],$revision))
            throw new InvalidArgumentException('Mentés közben megváltoztak a beállítások. Töltse újra az oldalt.');
        if (!rename($temporary,$directory.'/site-config.json')) throw new RuntimeException('A fogadó cím nem menthető.');
        $temporary=null;
        return huInsuranceRoutingState($root);
    } finally {
        if (is_string($temporary)&&is_file($temporary)) unlink($temporary);
        flock($lock,LOCK_UN); fclose($lock);
    }
}
