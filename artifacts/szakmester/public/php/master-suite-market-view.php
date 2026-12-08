<?php


/* OWNER_SECTION_REVIEW */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
ob_start(static function(string $html):string {
 if(stripos($html,"</body>")===false||str_contains($html,"data-section-review-loader"))return $html;
 $tag='<script defer data-section-review-loader src="/js/section-review.js?v=9bc0e4b24320"></script>';
 if(!str_contains($html,"data-proba-loader"))$tag.='';
 return str_ireplace("</body>",$tag."</body>",$html);
});
/* OWNER_PROBA_TEST_ADS */
ob_start(static function(string $html):string {
 if(stripos($html,'</body>')===false||str_contains($html,'data-proba-loader'))return $html;
 return str_ireplace('</body>', '</body>', $html);
});
$suiteEsc = static fn($v): string => htmlspecialchars((string)$v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
$suiteBasePath = rtrim((string)($suiteBase ?? '..'), '/');
$suiteEndpoint = $suiteBasePath . '/php/master-suite.php';
$suiteHome = $suiteBasePath . '/';
$suiteSos = $suiteBasePath . '/sos-mentoszolgalat.php';
$suiteDashboard = $suiteBasePath . '/master/dashboard.php';
require_once __DIR__.'/market-site-shell.php';
$commerceCss = __DIR__.'/../css/market-commerce.css';
$commerceJs = __DIR__.'/../js/market-commerce.js';
$siteShellCss = __DIR__.'/../css/market-site-shell.css';
$siteShellJs = __DIR__.'/../js/market-site-shell.js';
$storefrontCss = __DIR__.'/../css/market-storefront.css';
$commerceCssVersion = is_file($commerceCss) ? (string)filemtime($commerceCss) : '1';
$commerceJsVersion = is_file($commerceJs) ? (string)filemtime($commerceJs) : '1';
$siteShellCssVersion = is_file($siteShellCss) ? (string)filemtime($siteShellCss) : '1';
$siteShellJsVersion = is_file($siteShellJs) ? (string)filemtime($siteShellJs) : '1';
$storefrontCssVersion = is_file($storefrontCss) ? hash_file('sha256',$storefrontCss) : '1';
$suiteType = in_array(($_GET['type'] ?? 'all'), ['all', 'sale', 'rental'], true) ? ($_GET['type'] ?? 'all') : 'all';
?>
<!doctype html>
<html lang="hu">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" type="image/png" sizes="32x32" href="<?= $suiteEsc($suiteBasePath) ?>/favicon-32.png?v=letters-2">
<link rel="icon" type="image/png" sizes="16x16" href="<?= $suiteEsc($suiteBasePath) ?>/favicon-16.png?v=letters-2">
<link rel="icon" type="image/svg+xml" href="<?= $suiteEsc($suiteBasePath) ?>/favicon.svg?v=letters-2">
<?php
if(isset($marketCategoryTags)){echo $marketCategoryTags;}else{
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
<meta name="twitter:description" content="<?= $suiteEsc($marketSeo['description']) ?>">
<?php } ?>
<link rel="stylesheet" href="https://www.szakmester.hu/assets/index-DZWKaadK.css">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/platform-shell-v1.css?v=public-frame-1360-1">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/hu-audit-fixes.css?v=20261017-1">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/master-suite.css?v=shop-media-20261011">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/master-suite-integration.css?v=20261009">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/market-commerce.css?v=<?= $suiteEsc($commerceCssVersion) ?>">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/market-site-shell.css?v=<?= $suiteEsc($siteShellCssVersion) ?>">
<link rel="stylesheet" href="<?= $suiteEsc($suiteBasePath) ?>/css/market-storefront.css?v=<?= $suiteEsc($storefrontCssVersion) ?>">
<style data-platform-slogan-typeface>@font-face{font-family:"Szakmester Slogan Reference";font-style:normal;font-weight:700;font-display:swap;src:url("https://www.szakmester.hu/fonts/DancingScript-Bold.ttf") format("truetype")} [data-platform-slogan-font]{font-family:"Szakmester Slogan Reference",cursive!important;font-weight:700!important;font-style:normal!important;font-size:20px!important;line-height:28px!important;letter-spacing:normal!important;font-synthesis:none!important}</style>
</head>
<body class="market-site-body">
<div class="market-site-page" id="master-market" data-endpoint="<?= $suiteEsc($suiteEndpoint) ?>" data-commerce-endpoint="<?= $suiteEsc($suiteBasePath . '/php/market-commerce.php') ?>" data-base="<?= $suiteEsc($suiteBasePath) ?>" data-type="<?= $suiteEsc($suiteType) ?>" data-category="<?= $suiteEsc($_GET['category'] ?? '') ?>">
  <?php marketSiteRenderHeader(); ?>
  <?php marketSiteRenderNoticeStrip(); ?>
  <?php if (isset($marketCategory)) marketSiteRenderUtilityNav($suiteBasePath); ?>
  <main class="sm-wrap market-site-main">
    <?php if (!isset($marketCategory)): ?>
    <section class="market-intro" aria-label="Online piac és bérlés bemutató">
      <div class="market-intro-slider" data-market-slider aria-roledescription="diavetítés" aria-label="Szakmester piactér">
        <div class="market-intro-panels">
          <a class="market-intro-panel market-intro-panel-sale" href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?type=sale" aria-label="Webshop – Online piac megnyitása">
            <img data-market-image data-frame-one="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/online-piac-hero-1440x840.webp" data-frame-two="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/festek-480x480.webp" data-alt-one="Otthonfelújítási kellékek egy műhelyasztalon, illusztráció" data-alt-two="Festékesdoboz és ecset, illusztráció" src="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/online-piac-hero-1440x840.webp" alt="Otthonfelújítási kellékek egy műhelyasztalon, illusztráció" width="1440" height="840" fetchpriority="high">
            <div class="market-intro-panel-copy"><h1 class="market-intro-panel-label">Webshop</h1><span class="market-intro-panel-action">Termékek keresése <span aria-hidden="true">→</span></span></div>
          </a>
          <a class="market-intro-panel market-intro-panel-rental" href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?type=rental" aria-label="Bérlések böngészése">
            <img data-market-image data-frame-one="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/berles-hero-1440x840.webp" data-frame-two="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/emelo-480x480.webp" data-alt-one="Emelőgép egy felújítási munkaterületen, illusztráció" data-alt-two="Emelőgép műtermi képe, illusztráció" src="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/berles-hero-1440x840.webp" alt="Emelőgép egy felújítási munkaterületen, illusztráció" width="1440" height="840" loading="lazy">
            <div class="market-intro-panel-copy"><h2 class="market-intro-panel-label">Bérlések</h2><span class="market-intro-panel-action">Bérelhető eszközök <span aria-hidden="true">→</span></span></div>
          </a>
        </div>
        <div class="market-intro-underpanels">
          <p class="market-intro-platform">Online piactér <span>· A képek illusztrációk, nem hirdetések</span></p>
          <div class="market-intro-controls" aria-label="Képek váltása">
            <button type="button" class="market-intro-arrow" data-market-prev aria-label="Előző képpár">←</button>
            <button type="button" class="market-intro-arrow" data-market-next aria-label="Következő képpár">→</button>
            <button type="button" class="market-intro-pause" data-market-pause aria-label="Képek váltásának szüneteltetése">Szünet</button>
          </div>
        </div>
      </div>
      <section class="market-shortcuts" aria-labelledby="market-shortcuts-title">
        <div class="market-shortcuts-heading">
          <div><p class="market-shortcuts-kicker">Keresés egy témára</p><h2 id="market-shortcuts-title">Mihez keres ajánlatot?</h2></div>
          <p>A képek illusztrációk. A keresés az aktuális hirdetéseket mutatja.</p>
        </div>
        <div class="market-shortcuts-row" aria-label="Népszerű keresések">
          <a class="market-shortcut" href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?q=fest%C3%A9k&amp;type=sale"><img src="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/festek-480x480.webp" alt="" width="480" height="480" loading="lazy"><span class="market-shortcut-caption"><strong>Festék</strong><small>Webshop</small></span></a>
          <a class="market-shortcut" href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?q=ecset&amp;type=sale"><img src="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/ecsetek-480x480.webp" alt="" width="480" height="480" loading="lazy"><span class="market-shortcut-caption"><strong>Ecsetek</strong><small>Webshop</small></span></a>
          <a class="market-shortcut" href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?q=emel%C5%91&amp;type=rental"><img src="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/emelo-480x480.webp" alt="" width="480" height="480" loading="lazy"><span class="market-shortcut-caption"><strong>Emelő</strong><small>Bérlés</small></span></a>
          <a class="market-shortcut" href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?q=aut%C3%B3gumi&amp;type=sale"><img src="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/autogumik-480x480.webp" alt="" width="480" height="480" loading="lazy"><span class="market-shortcut-caption"><strong>Autógumik</strong><small>Webshop</small></span></a>
          <a class="market-shortcut" href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?q=izz%C3%B3&amp;type=sale"><img src="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/izzok-480x480.webp" alt="" width="480" height="480" loading="lazy"><span class="market-shortcut-caption"><strong>Izzók</strong><small>Webshop</small></span></a>
        </div>
        <div class="market-shortcuts-row market-shortcuts-row-secondary" aria-label="További népszerű keresések">
          <a class="market-shortcut" href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?q=LED-cs%C3%ADk&amp;type=sale"><img src="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/led-csikok-480x480.webp" alt="" width="480" height="480" loading="lazy"><span class="market-shortcut-caption"><strong>LED-csíkok</strong><small>Webshop</small></span></a>
          <a class="market-shortcut" href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?q=l%C3%A9tra&amp;type=rental"><img src="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/letrak-480x480.webp" alt="" width="480" height="480" loading="lazy"><span class="market-shortcut-caption"><strong>Létrák</strong><small>Bérlés</small></span></a>
          <a class="market-shortcut" href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?q=vir%C3%A1gcser%C3%A9p&amp;type=sale"><img src="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/viragcserep-480x480.webp" alt="" width="480" height="480" loading="lazy"><span class="market-shortcut-caption"><strong>Virágcserép</strong><small>Webshop</small></span></a>
          <a class="market-shortcut" href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?q=f%C5%B1ny%C3%ADr%C3%B3&amp;type=rental"><img src="<?= $suiteEsc($suiteBasePath) ?>/images/market-intro/funyiro-480x480.webp" alt="" width="480" height="480" loading="lazy"><span class="market-shortcut-caption"><strong>Fűnyíró</strong><small>Bérlés</small></span></a>
        </div>
      </section>
    </section>
    <?php else: ?>
    <section class="sm-heading">
      <div><p class="sm-eyebrow"><?= $suiteEsc($marketCategory['main_block']) ?></p><h1><?= $suiteEsc($marketCategory['name']) ?></h1><p><?= $suiteEsc($marketCategoryDescription ?? '') ?></p></div>
    </section>
    <?php endif; ?>
    <?php if (!isset($marketCategory)): ?>
    <section class="market-results-intro" aria-labelledby="market-results-heading">
      <p>Válasszon ajánlattípust, vagy keressen közvetlenül.</p>
      <h2 id="market-results-heading">Bérlés / Webshop – Online piac</h2>
    </section>
    <?php endif; ?>
    <div class="sm-market-tools">
      <div class="sm-filter-group" role="group" aria-label="Hirdetések típusa">
        <a href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php" data-filter="all">Összes</a><a href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?type=sale" data-filter="sale">Webshop – Online piac</a><a href="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/index.php?type=rental" data-filter="rental">Bérlés</a>
      </div>
      <form class="sm-search-form" id="market-search"><input class="sm-search-input" type="search" name="q" placeholder="Termék vagy kategória keresése" aria-label="Termék vagy kategória keresése" autocomplete="off" aria-controls="market-categories" aria-expanded="false"><button class="sm-button" type="submit">Keresés</button><section id="market-categories" class="sm-category-suggestions" aria-label="Kategóriatalálatok" aria-live="polite" hidden></section></form>
    </div>
    <div class="sm-toolbar"><span class="sm-count" id="market-count" aria-live="polite"></span></div>
    <section id="market-results" class="sm-product-grid" aria-live="polite"><?php if(isset($marketCategoryProducts)): ?><?= PremiumShopCategorySeo::productLinks($marketCategoryProducts,$suiteBasePath) ?><?php else: ?><div class="sm-loader"><div class="sm-skeleton"></div><div class="sm-skeleton"></div></div><?php endif ?></section>
  </main>
  <?php marketSiteRenderLegacyFooterExplainer($suiteBasePath); ?>
  <p class="market-site-footer-note">A hirdetővel történő egyeztetés és fizetés közvetlenül, külön megállapodás szerint zajlik.</p>
  <?php marketSiteRenderFooter(); ?>
</div>
<script src="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/catalog-loader.js?v=1" data-catalog-version="<?= $suiteEsc(hash_file('sha256',__DIR__.'/../js/master-suite-market.js')) ?>" defer></script>
<?php if (!isset($marketCategory)): ?>
<script src="market-intro.js?v=<?= $suiteEsc((string)filemtime(__DIR__.'/../premium-shop/market-intro.js')) ?>" defer></script>
<?php endif; ?>
<script src="<?= $suiteEsc($suiteBasePath) ?>/premium-shop/commerce-loader.js?v=1" data-commerce-version="<?= $suiteEsc(hash_file('sha256',$commerceJs)) ?>" defer></script>
<script src="<?= $suiteEsc($suiteBasePath) ?>/js/market-site-shell.js?v=<?= $suiteEsc($siteShellJsVersion) ?>" defer></script>

<link rel="stylesheet" href="/css/muse-form-helper.css?v=20261208-1">
<script defer data-muse-context="webshop" src="/js/muse-form-helper.js?v=20261208-1"></script>
</body>
</html>
