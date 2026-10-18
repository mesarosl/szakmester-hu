"use strict";
function once(text,from,to,label) {
 if(!text.includes(from)||text.indexOf(from)!==text.lastIndexOf(from))throw Error("Unexpected baseline: "+label);
 return text.replace(from,to);
}
function index(text) {
 const marker='echo \\Szakmester\\Security\\protectHtml($html);';
 return once(text,marker,`require_once __DIR__ . '/php/hu-route-integrity.php';
$html = huAuditDocument($html, ['path'=>$uri, 'category'=>$categoryIndex || $categoryParent !== null,
  'title'=>$title, 'description'=>$desc, 'canonical'=>$canon, 'robots'=>$robots, 'noscript'=>$ns]);
${marker}`,"index output");
}
function contact(text) {
 const start=text.indexOf("    foreach (['name', 'email', 'message'] as $key)");
 const end=text.indexOf("\n} catch (Throwable $error)",start);
 if(start<0||end<0)throw Error("Contact validation baseline");
 text=text.slice(0,start)+`    require_once __DIR__.'/contact-input.php';
    $categories = ($input['channel'] ?? '') === 'advertising'
        ? json_decode((string)file_get_contents(dirname(__DIR__).'/data/categories.json'), true, 512, JSON_THROW_ON_ERROR) : [];
    $mail = contactNormalizeInput($input, $categories);`+text.slice(end);
 text=once(text,"contactReply(422, ['ok'=>false, 'error'=>'Adjon meg érvényes nevet, e-mail-címet és 10–6000 karakteres üzenetet.']);",
 `contactReply(422, ['ok'=>false, 'error'=>($input['channel'] ?? '') === 'advertising'
        ? 'Adjon meg nevet, érvényes e-mail-címet és telefonszámot, válasszon szakmát, és adja meg a kapcsolatfelvételi hozzájárulást.'
        : 'Adjon meg érvényes nevet, e-mail-címet és 10–6000 karakteres üzenetet.']);`,"contact error");
 const begin=text.indexOf("    $accepted = emailRegistrationSend(");
 const finish=text.indexOf("\n    if (!$accepted)",begin);
 if(begin<0||finish<0)throw Error("Contact delivery baseline");
 return text.slice(0,begin)+`    $accepted = emailRegistrationSend(['brand'=>'Szakmester.hu'], 'info@szakmester.hu', $mail['subject'], $mail['body']);`+text.slice(finish);
}
function htaccess(text) {
 const marker="DirectoryIndex index.php index.html";
 return once(text,marker,`# HU audit: retain source data; route only the computed public summary and legacy entries.
RewriteEngine On
RewriteRule ^data/stats\\.json$ php/public-stats.php [L]
RewriteRule ^regisztracio/mester/?$ /registration.php?country=hu&role=master [R=302,L,QSA]
RewriteRule ^regisztracio/munkas/?$ /munkakereso-jelentkezes.php [R=302,L,QSA]
RewriteRule ^munkaborze/?$ /munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok [R=301,L]
${marker}`,"routing");
}
function seo(text) {
 text=once(text,"['id','profile','slug','country','master'","['type','transaction_type','id','profile','slug','country','master'","public query identity");
 const marker="    if ($title !== '') {\n        $head = preg_replace";
 text=once(text,marker,`    $huCategory = null;
    if (($config['site'] ?? '') === 'szakmester') {
        require_once dirname(__DIR__).'/hu-route-integrity.php';
        $huCategory = \\huAuditCategoryMetadata($c['path']);
        $queryForHu = [];
        parse_str((string)(parse_url($uri ?? ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_QUERY) ?: ''), $queryForHu);
        $huPage = $huCategory ?? \\huAuditSpecialMetadata($c['path'], $queryForHu);
        if ($huPage) {
            $title = $huPage['title']; $description = $huPage['description'];
            if ($huCategory) { $c['canonical'] = $huCategory['canonical']; $c['alternates'] = []; }
        }
    }
${marker}`,"authoritative category metadata");
 return once(text,"    return $head.$tail;",`    $result = $head.$tail;
    if (($config['site'] ?? '') === 'szakmester') {
        if ($huCategory && !str_contains($result, 'data-hu-crawl-fallback')) $result = str_replace('</body>', '<div data-hu-crawl-fallback>'.$huCategory['noscript'].'</div></body>', $result);
        if (!str_contains($result, 'hu-function-repairs-v2.js')) $result = str_replace('</body>', '<script defer src="/js/hu-function-repairs-v2.js?v=hu-no-home-registration-caption-v2-20261018"></script></body>', $result);
    }
    return $result;`,"HU runtime");
}
function market(text) {
 const marker='<title>Online piac és bérlés — Szakmester.hu</title>';
 const start=text.indexOf(marker),end=text.indexOf("\n",text.indexOf('<meta name="description"',start));
 if(start<0||end<0)throw Error("Market metadata baseline");
 const newHead=`<?php
require_once __DIR__.'/hu-route-integrity.php';
$marketSeo = huAuditSpecialMetadata('/premium-shop/index.php', ['type'=>$suiteType]);
$marketCanon = 'https://www.szakmester.hu/premium-shop/index.php'.($suiteType === 'all' ? '' : '?type='.$suiteType);
if (is_string($_GET['category'] ?? null) && preg_match('/^[A-Za-z0-9_-]{1,100}$/', $_GET['category'])) $marketCanon .= (str_contains($marketCanon, '?') ? '&' : '?').'category='.rawurlencode($_GET['category']);
?>
<title><?= $suiteEsc($marketSeo['title']) ?></title>
<meta name="description" content="<?= $suiteEsc($marketSeo['description']) ?>">
<link rel="canonical" href="<?= $suiteEsc($marketCanon) ?>">
<meta property="og:title" content="<?= $suiteEsc($marketSeo['title']) ?>">
<meta property="og:description" content="<?= $suiteEsc($marketSeo['description']) ?>">
<meta property="og:url" content="<?= $suiteEsc($marketCanon) ?>">
<meta property="og:type" content="website">
<meta property="og:image" content="https://www.szakmester.hu/opengraph.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="<?= $suiteEsc($marketSeo['title']) ?>">
<meta name="twitter:description" content="<?= $suiteEsc($marketSeo['description']) ?>">`;
 text=text.slice(0,start)+newHead+text.slice(end);
 return once(text,'<a href="<?= $suiteEsc($suiteDashboard) ?>">Mesteri felület</a>',
  '<a href="<?= $suiteEsc($suiteDashboard) ?>">Mesteri felület</a>\\n      <a href="<?= $suiteEsc($suiteHome) ?>#/webshop" data-hu-shop-preview>Tájékoztató és korábbi bemutató</a>'.replace("\\n","\n"),"preserved preview entry");
}
module.exports={index,contact,htaccess,seo,market};
