<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/hu-approved-copy.php';
$config=json_decode(file_get_contents(__DIR__.'/../../artifacts/szakmester/public/data/approved-site-copy.json'),true,64,JSON_THROW_ON_ERROR);
$count=0;$titles=[];
function checkCopy(bool $ok,string $why): void {global $count;if(!$ok)throw new RuntimeException($why);$count++;}
foreach ($config['pages'] as $key=>$page) {
    $_SERVER['REQUEST_URI']=$page['path'];http_response_code(200);
    $source='<!doctype html><html><head><title>Régi cím</title><meta name="description" content="Régi"><link rel="canonical" href="https://www.szakmester.hu/"><script>const unchanged="<h1>Ne változzon</h1>";</script></head><body><main><h1>Régi főcím</h1><form id="keep-form"><input value="Megőrzött adat"></form></main><footer>Megőrzött lábléc</footer></body></html>';
    $html=huApprovedCopyDocument($source);
    checkCopy(str_contains($html,htmlspecialchars($page['title'],ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8')),'unique page title '.$key);
    checkCopy(str_contains($html,$page['paragraphs'][0]),'visible body copy '.$key);
    checkCopy(str_contains($html,'id="keep-form"')&&str_contains($html,'Megőrzött adat'),'forms untouched '.$key);
    checkCopy(str_contains($html,'const unchanged="<h1>Ne változzon</h1>"'),'script literals untouched '.$key);
    $body=preg_replace('~<script\b[^>]*>[\s\S]*?</script>~i','',$html);
    checkCopy(preg_match_all('~<h1\b~i',$body)===1,'one server H1 '.$key);
    checkCopy(str_contains($html,'href="'.htmlspecialchars($config['origin'].$page['path'],ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8').'"'),'canonical '.$key);
    checkCopy(huApprovedCopyDocument($html)===$html,'idempotent '.$key);
    $titles[]=$page['title'];
}
checkCopy(count(array_unique($titles))===count($titles),'all route titles differ');
foreach(['/munkat-keresok?worker=real','/?kategoria=asztalos','/master/dashboard.php','/kontakt'] as $url)
    checkCopy(huApprovedCopySelect($config,$url)===null,'preserve non-target metadata '.$url);
checkCopy(huApprovedCopySelect($config,'/munkat-keresok')['key']==='workers','legacy seekers remain');
checkCopy(huApprovedCopySelect($config,'/munkat-keresok?nezet=allashirdetok')['key']==='employers','employer distinct');
$_SERVER['REQUEST_URI']='/munkat-keresok?nezet=allashirdetok';
$route=huApprovedCopyDocument('<html><head><title>Régi</title></head><body><main><h1>Régi</h1></main><script>window.location.replace(\'/#\' + path + window.location.search);</script></body></html>');
checkCopy(str_contains($route,"'/' + window.location.search + '#' + path"),'employer view query survives hash normalization');
checkCopy(!str_contains($route,"window.location.replace('/#'"),'no redundant employer document redirect');
$_SERVER['REQUEST_URI']='/';
$nonce=huApprovedCopyDocument('<html><head><title>Régi</title><script nonce="test-nonce">void 0</script></head><body><main><h1>Régi</h1></main></body></html>');
checkCopy(str_contains($nonce,'defer nonce="test-nonce" src="/js/hu-approved-copy.js'),'inherit native script nonce');
echo "Approved HU copy: $count checks passed.\n";
