<?php
// Existing authenticated admin views include this only with their submission snapshot.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/advertiser-details-core.php';
function advertiserDetailsReview(mixed $snapshot): void {
    if(!is_array($snapshot))return;
    try {$value=advertiserDetailsValidate($snapshot);}
    catch(InvalidArgumentException){echo '<p>Érvénytelen nyelvi vagy kapcsolati adat: újraküldés szükséges.</p>';return;}
    $esc=static fn($v)=>htmlspecialchars((string)$v,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
    echo '<section><h4>Nyelvtudás és választott nyilvános kapcsolatok</h4><p>Önbevallás, nem igazolt nyelvvizsga. Csak e beküldött változat jóváhagyása engedélyez megjelenést.</p>';
    foreach($value['languages'] as $row) {
        echo '<p><strong>'.$esc($row['code']).'</strong> · Beszéd: '.$esc($row['spoken'] ?: 'nincs megadva').' · Írás: '.$esc($row['written'] ?: 'nincs megadva')
            .' · Hallásértés: '.$esc($row['listening'] ?: 'nincs megadva').' · Olvasás: '.$esc($row['reading'] ?: 'nincs megadva')
            .($row['motherTongue']?' · Anyanyelv':'').'</p>';
    }
    foreach($value['contacts'] as $row) {
        echo '<p><strong>'.$esc($row['country']).'</strong> · '.($row['consent']?'Közzététel engedélyezve':'Közzététel NEM engedélyezve');
        foreach(['email','phone','whatsapp','viber'] as $key)if($row[$key]!=='')echo ' · '.$esc($key).': '.$esc($row[$key]);
        echo '</p>';
    }
    echo '</section>';
}
