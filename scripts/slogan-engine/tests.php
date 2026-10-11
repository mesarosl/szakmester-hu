<?php
declare(strict_types=1);
require_once __DIR__.'/SloganEngine.php';
require_once __DIR__.'/../logo-factory/LogoFactory.php';
function verify(bool $condition, string $message): void {
    if (!$condition) throw new RuntimeException($message);
}
$expected = [
    'szakmester.hu'=>'DOLGOZZUNK EGYÜTT!', 'mesterek-szakemberek.hu'=>'DOLGOZZUNK EGYÜTT!',
    'mojmajstor.rs'=>'DA, RADIMO ZAJEDNO!', 'mojmajstor.hr'=>'DA, RADIMO SKUPA!',
    'beraber.eu'=>'BERABER ÇALIŞALIM!', 'manitaspro.eu'=>'¡TRABAJEMOS JUNTOS!',
    'mesterbun.ro'=>'HAI SĂ LUCRĂM ÎMPREUNĂ!', 'frisspiac.ro'=>'HAI SĂ LUCRĂM ÎMPREUNĂ!',
    'dobrymistrz.pl'=>'PRACUJMĘ RAZEM!', 'mastrolavoro.it'=>'LAVORIAMO INSIEME!',
    'werkbijons.eu'=>'LATEN WE SAMENWERKEN!',
    'fachmeister.eu'=>'ARBEITEN WIR ZUSAMMEN!', 'frischmarkt.eu'=>'ARBEITEN WIR ZUSAMMEN!',
];
foreach ($expected as $host=>$text) {
    foreach ([$host,'WWW.'.strtoupper($host).':443',$host.':8080'] as $input) {
        verify(SloganEngine::active(['HTTP_HOST'=>$input, 'HTTP_ACCEPT_LANGUAGE'=>'hu', 'HTTP_X_FORWARDED_HOST'=>'szakmester.hu'])['slogan']===$text, $host);
    }
    $native = LogoFactory::catalog($host);
    verify(count($native) === 5, 'Each exact host has five native variants including orange fabric: '.$host);
    foreach ($native as $row) {
        verify($row['sloganText'] === SloganEngine::forHost($host)['logoSlogan'], 'Sentence-case native logo PNG: '.$host);
        verify($row['host'] === $host, 'Exact native download host: '.$host);
        verify($row['domain'] === SloganEngine::forHost($host)['domainLabel'], 'Exact native PNG domain label: '.$host);
    }
}
verify(SloganEngine::forHost('masterbun.ro')['slogan']===$expected['mesterbun.ro'], 'Existing Romanian alias');
verify(SloganEngine::forHost('mojmajstor.eu')['slogan']===$expected['mojmajstor.rs'], 'Existing Serbian alias');
foreach (SloganEngine::config()['austrian_hosts'] as $host) {
    verify(SloganEngine::active(['HTTP_HOST'=>$host])['slogan']==="PACKEN WIR'S GEMEINSAM AN!", 'Austrian subdomain');
    foreach (LogoFactory::catalog($host) as $row) verify($row['sloganText']==="Packen wir's gemeinsam an!", 'Austrian native PNG sentence case');
}
foreach (['/at','/at/suche','/oesterreich','/austria'] as $route) {
    verify(SloganEngine::active(['HTTP_HOST'=>'fachmeister.eu','REQUEST_URI'=>$route])['language']==='de-AT', 'Austrian route');
}
verify(SloganEngine::active(['HTTP_HOST'=>'fachmeister.eu','REQUEST_URI'=>'/de'])['slogan']===$expected['fachmeister.eu'], 'German route not Austrian');
verify(SloganEngine::forHost('mojmajstor.hr','/at')['slogan']===$expected['mojmajstor.hr'], 'Foreign route cannot select Austria');
foreach (['evil.test','szakmester.hu.evil.test','fachmeister.eu:0','www.fachmeister.eu:99999',"fachmeister.eu\r\nX-Test: yes",'','https://fachmeister.eu'] as $invalid) {
    try { SloganEngine::forHost($invalid); throw new RuntimeException('Accepted unsafe/unknown host'); }
    catch (InvalidArgumentException $expectedError) {}
}
$seeds = ['mk'=>'ДА РАБОТИМЕ ЗАЕДНО!','bg'=>'ДА РАБОТИМЕ ЗАЕДНО!','al'=>'LE TË PUNOJMË SË BASHKU!','pt'=>'VAMOS TRABALHAR JUNTOS!','gr'=>'ΑΣ ΕΡΓΑΣΤΟΥΜΕ ΜΑΖΙ!'];
verify(SloganEngine::config()['future_languages']===$seeds, 'Exact dormant future seeder');
foreach (LogoFactory::catalog() as $row) {
    SloganEngine::assertUppercase($row['brand']);
    SloganEngine::assertUppercase(SloganEngine::forHost($row['host'], $row['route'])['slogan']);
    verify($row['sloganText'] === SloganEngine::forHost($row['host'], $row['route'])['logoSlogan'], 'Native logo artwork presentation value');
    if ($row['language']!=='hu') verify(SloganEngine::forHost($row['host'], $row['route'])['slogan']!==$expected['szakmester.hu'], 'No Hungarian international PNG');
}
verify(count(LogoFactory::catalog()) === 60, 'All 12 contexts including Serbia RS/EU, Croatia/Austria and orange fabric');
verify(SloganEngine::forHost('werkbijons.eu')['brand'] === 'WERKBIJONS', 'Owner-corrected canonical Dutch wordmark');
verify(SloganEngine::forHost('werkbijons.eu')['brandParts'] === ['WERK','BIJONS'], 'Full Dutch brand parts');
foreach (['MixedCase', 'Împreună', 'Çalışalım', 'μαζί', 'заедно'] as $invalid) {
    try { SloganEngine::assertUppercase($invalid); throw new RuntimeException('Accepted lowercase branding'); }
    catch (InvalidArgumentException $expectedError) {}
}
verify(SloganEngine::forHost('szakmester.hu')['slogan'] === 'DOLGOZZUNK EGYÜTT!', 'Canonical Hungarian token remains uppercase');
verify(SloganEngine::forHost('szakmester.hu')['logoSlogan'] === 'Dolgozzunk együtt!', 'Handwritten Hungarian logo sentence case');
verify(SloganEngine::logoSlogan('¡TRABAJEMOS JUNTOS!', 'es') === '¡Trabajemos juntos!', 'First letter after inverted punctuation is capitalized');
verify(SloganEngine::logoSlogan('ISTANBUL İYİ!', 'tr') === 'Istanbul iyi!', 'Turkish dotted/dotless I handling');
echo "PASS: canonical Dutch brand/domain, exact domain mappings, normalization, aliases, HTTP_HOST precedence, Austrian overrides, unsafe-host rejection, five dormant seed languages and country PNG catalog.\n";
