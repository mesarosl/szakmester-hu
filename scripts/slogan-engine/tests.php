<?php
declare(strict_types=1);
require_once __DIR__.'/SloganEngine.php';
require_once __DIR__.'/../logo-factory/LogoFactory.php';
function verify(bool $condition, string $message): void {
    if (!$condition) throw new RuntimeException($message);
}
$expected = [
    'szakmester.hu'=>'Dolgozzunk össze!', 'mesterek-szakemberek.hu'=>'Dolgozzunk össze!',
    'mojmajstor.rs'=>'Da, radimo zajedno!', 'mojmajstor.hr'=>'Da, radimo skupa!',
    'beraber.eu'=>'Beraber çalışalım!', 'manitaspro.eu'=>'¡Trabajemos juntos!',
    'mesterbun.ro'=>'Hai să lucrăm împreună!', 'frisspiac.ro'=>'Hai să lucrăm împreună!',
    'dobrymistrz.pl'=>'Pracujme razem!', 'mastrolavoro.it'=>'Lavoriamo insieme!',
    'werbijon.eu'=>'Laten we samenwerken!', 'werkbijons.eu'=>'Laten we samenwerken!',
    'fachmeister.eu'=>'Arbeiten wir zusammen!', 'frischmarkt.eu'=>'Arbeiten wir zusammen!',
];
foreach ($expected as $host=>$text) {
    foreach ([$host,'WWW.'.strtoupper($host).':443',$host.':8080'] as $input) {
        verify(SloganEngine::active(['HTTP_HOST'=>$input, 'HTTP_ACCEPT_LANGUAGE'=>'hu', 'HTTP_X_FORWARDED_HOST'=>'szakmester.hu'])['slogan']===$text, $host);
    }
}
verify(SloganEngine::forHost('masterbun.ro')['slogan']===$expected['mesterbun.ro'], 'Existing Romanian alias');
verify(SloganEngine::forHost('mojmajstor.eu')['slogan']===$expected['mojmajstor.rs'], 'Existing Serbian alias');
foreach (SloganEngine::config()['austrian_hosts'] as $host) {
    verify(SloganEngine::active(['HTTP_HOST'=>$host])['slogan']==="Packen wir's gemeinsam an!", 'Austrian subdomain');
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
$seeds = ['mk'=>'Да работиме заедно!','bg'=>'Да работим заедно!','al'=>'Le të punojmë së bashku!','pt'=>'Vamos trabalhar juntos!','gr'=>'Ας εργαστούμε μαζί!'];
verify(SloganEngine::config()['future_languages']===$seeds, 'Exact dormant future seeder');
foreach (LogoFactory::catalog() as $row) {
    verify($row['brand']===strtoupper($row['brand']), 'Uppercase brand preserved');
    if ($row['language']!=='hu') verify($row['sloganText']!==$expected['szakmester.hu'], 'No Hungarian international PNG');
}
echo "PASS: 14 exact domain mappings, normalization, aliases, HTTP_HOST precedence, Austrian overrides, unsafe-host rejection, five dormant seed languages and country PNG catalog.\n";
