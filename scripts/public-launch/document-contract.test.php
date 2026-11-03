<?php
declare(strict_types=1);
require_once __DIR__.'/../../artifacts/szakmester/public/php/hu-document-contract.php';
ob_end_clean();
function check(bool $condition, string $message): void { if (!$condition) throw new RuntimeException($message); }
$head='<html lang="hu"><head><title>Kapcsolat | szakmester.hu</title><meta name="description" content="Elérhetőségek"><link rel="canonical" href="https://www.szakmester.hu/kontakt"></head>';
$input=$head.'<body><div id="root"></div></body></html>';
$result=huDocumentContract($input);
check(substr_count($result,'<h1>')===1,'one initial H1');
check(str_contains($result,'"BreadcrumbList"'),'missing breadcrumb supplemented');
check(str_contains($result,'"WebPage"'),'web page supplemented');
check(huDocumentContract($result)===$result,'document transform idempotent');
$private=str_replace('<head>','<head><meta name="robots" content="noindex, follow">',$input);
check(huDocumentContract($private)===$private,'private document unchanged');
$native=str_replace('<div id="root"></div>','<main><h1>Kapcsolat</h1></main>',$input);
check(substr_count(huDocumentContract($native),'<h1>')===1,'existing H1 preserved');
$existing=str_replace('</head>','<script type="application/ld+json">[{"@type":"WebPage"},{"@type":"BreadcrumbList"}]</script></head>',$native);
check(!str_contains(huDocumentContract($existing),'data-hu-document-contract'),'array schemas recognized');
$script=str_replace('<body>','<body><script>const example="<h1>Not actual content</h1>";</script>',$input);
check(str_contains(huDocumentContract($script),'data-hu-initial-document'),'script literal not counted as heading');
$apex=str_replace('</body>','<a href="https://szakmester.hu/rolunk?x=1">Rólunk</a></body>',$input);
check(str_contains(huDocumentContract($apex),'href="https://www.szakmester.hu/rolunk?x=1"'),'internal link uses canonical host');
$startupPath='/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok';
$masterPath='/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester';
$redirect="<script>var path=location.pathname;window.location.replace('/#' + path + window.location.search);</script>";
foreach ([$startupPath, $masterPath] as $path) {
    $page=str_replace('/kontakt', $path, $input);
    $page=str_replace('</body>', $redirect.'</body>', $page);
    $fixed=huDocumentContract($page);
    check(str_contains($fixed,"window.history.replaceState(window.history.state, '', '/#' + path + window.location.search);"),'route initialized without a second document');
    check(!str_contains($fixed,"window.location.replace('/#' + path + window.location.search);"),'reload removed only on target');
    check(str_contains($fixed,'<main data-hu-initial-document><h1>Kapcsolat</h1>'),'original no-JS/failed-boot text remains');
    check(strpos($fixed,'data-hu-header-startup')<strpos($fixed,'<body>'),'startup protection precedes first body paint');
    check(str_contains($fixed,'visibility:hidden;min-height:100vh'),'fallback has invisible initial space reservation');
    check(str_contains($fixed,'setTimeout(reveal,15000)'),'stalled app cannot leave fallback permanently hidden');
    check(huDocumentContract($fixed)===$fixed,'target startup transform idempotent');
}
$unrelated=huDocumentContract(str_replace('</body>', $redirect.'</body>', $input));
check(str_contains($unrelated,"window.location.replace('/#' + path + window.location.search);"),'unrelated route keeps its behavior');
check(!str_contains($unrelated,'data-hu-header-startup'),'unrelated route startup untouched');
check(substr_count($result,'data-hu-ibox-loader')===1,'single visitor widget loader');
check(!str_contains($private,'data-hu-ibox-loader'),'private pages do not get widget');
check(!str_contains($result,'id="admin-panel"'),'no public admin editor injected');
echo "Document contract: 27 checks passed\n";
