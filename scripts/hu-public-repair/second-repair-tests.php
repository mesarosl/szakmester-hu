<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/hu-route-integrity.php';
require __DIR__.'/../../artifacts/szakmester/public/php/contact-input.php';
function check(bool $v, string $s): void { if (!$v) throw new RuntimeException($s); }
$cats = [['id'=>10,'slug'=>'asztalos-beepitett-butor','name'=>'Asztalos']];
$ad = ['channel'=>'advertising','name'=>'Technikai teszt','email'=>'audit@example.invalid',
    'phone'=>'+36 30 123 4567','company'=>'','category'=>'asztalos-beepitett-butor','message'=>'','consent'=>true,'website'=>''];
check(str_contains(contactNormalizeInput($ad, $cats)['body'], 'Asztalos'), 'Allowed category, optional message');
foreach (['phone'=>'bad', 'consent'=>false, 'category'=>'invented', 'website'=>'spam', 'email'=>"bad\r\nBcc: x@y.invalid"] as $key=>$bad) {
    $test=$ad; $test[$key]=$bad; $rejected=false;
    try { contactNormalizeInput($test, $cats); } catch (InvalidArgumentException $e) { $rejected=true; }
    check($rejected, 'Reject '.$key);
}
check(str_contains(contactNormalizeInput(['name'=>'Teszt','email'=>'test@example.invalid','message'=>'Megfelelő hosszúságú üzenet'])['subject'], 'kapcsolat'), 'Original contact remains supported');
foreach (['/', '/kontakt', '/regisztracio/mester', '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/asztalos-beepitett-butor', '/tippek-trukkok/23'] as $route) check(huAuditKnownRoute($route), 'Known '.$route);
check(!huAuditKnownRoute('/not-an-existing-page'), 'Unknown route');
$html='<html><head><title>Old</title><meta name="description" content="Old"><script>const example="<title>Do not edit</title>";</script></head><body><div id="root"></div></body></html>';
$page=['path'=>'/not-an-existing-page','title'=>'Old','description'=>'Old','canonical'=>'https://www.szakmester.hu/','robots'=>'index, follow','category'=>false,'noscript'=>''];
http_response_code(200);
$out=huAuditDocument($html,$page);
check(http_response_code()===404 && str_contains($out, 'noindex, follow'), 'Real 404 and noindex');
check(str_contains($out, 'Do not edit'), 'Inline scripts preserved');
check(str_contains($out, 'hu-route-missing'), 'Visible error bridge');
$a=huAuditSpecialMetadata('/premium-shop/index.php',['type'=>'sale']);
$b=huAuditSpecialMetadata('/premium-shop/index.php',['type'=>'rental']);
check($a['title']!==$b['title'], 'Distinct sale/rental titles');
echo "PASS: input validation, old contact compatibility, route preservation, real 404, head safety, market metadata\n";
