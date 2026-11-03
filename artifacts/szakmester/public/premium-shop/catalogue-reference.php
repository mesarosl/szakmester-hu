<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, follow');
define('ONLINE_MARKET_REFERENCE_PUBLIC', true);
$onlineMarketCountry = "hu";
if (is_string($_GET['lang'] ?? null) && in_array($_GET['lang'],['hu','pl','ro','de','nl','sr','hr'],true)) $onlineMarketCountry = $_GET['lang'];
$names = ['hu'=>'Online piac és bérlés','pl'=>'Rynek online i wynajem','ro'=>'Piață online și închirieri','de'=>'Online-Marktplatz und Vermietung','nl'=>'Online marktplaats en verhuur','sr'=>'Online pijaca i iznajmljivanje','hr'=>'Online tržište i najam'];
$title = htmlspecialchars($names[$onlineMarketCountry] ?? $names['hu'], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?>
<!doctype html><html lang="<?= htmlspecialchars($onlineMarketCountry, ENT_QUOTES) ?>"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= $title ?> — 635 / HU original</title>
<style>body{margin:0;background:#f5f7fa;color:#14254a;font:16px/1.6 system-ui,sans-serif}header,main,footer{max-width:1100px;margin:auto;padding:24px}header,footer{background:#14254a;color:white}header a{color:white}h2,h3{line-height:1.25}details{background:white;border:1px solid #d0d8e3;margin:12px 0;padding:12px}summary{cursor:pointer;font-weight:700}input{box-sizing:border-box;width:100%;padding:12px;border:1px solid #8795a9;font:inherit}li[hidden],details[hidden]{display:none}footer{margin-top:28px}</style>
<script defer data-master-new-advertisers src="/js/master-new-advertisers.js?v=master-stats-20261021"></script>
</head><body><header><a href="../"><?= $title ?></a> · 425 + 210</header><main>
<?php require dirname(__DIR__).'/services/online-market/panel.php'; ?>
</main><footer>HU original · Reference catalogue · SALE / RENTAL · 425 + 210</footer></body></html>
