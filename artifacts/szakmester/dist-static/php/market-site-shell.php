<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('marketSiteRenderSnapshot')) {
    function marketSiteRenderSnapshot(string $name): void
    {
        $allowed = [
            'header' => __DIR__.'/templates/market-site-header.html',
            'notice' => __DIR__.'/templates/market-site-info-strip.html',
            'footer' => __DIR__.'/templates/market-site-footer.html',
        ];
        if (!isset($allowed[$name]) || !is_file($allowed[$name])) {
            throw new RuntimeException('A közös oldalkeret nem érhető el.');
        }
        $markup = file_get_contents($allowed[$name]);
        if (is_string($markup)) {
            if ($name === 'header') {
                $markup = preg_replace('~<a\b[^>]*href="/(?:\#/)?szakember-kategoria-mester-kategoriak-mestersegek-leirasai/?\"[^>]*>Kategóriák</a>~u', '', $markup);
                if (!is_string($markup)) {
                    throw new RuntimeException('A főmenü nem olvasható.');
                }
            }
            if ($name === 'footer') {
                require_once __DIR__.'/hu-public-postal-address.php';
                $markup = huFooterPostalAddress($markup);
            }
            echo $markup;
        } else {
            throw new RuntimeException('A közös oldalkeret nem olvasható.');
        }
    }
}

if (!function_exists('marketSiteRenderHeader')) {
    function marketSiteRenderHeader(): void
    {
        marketSiteRenderSnapshot('header');
        echo '<script defer data-master-new-advertisers src="../js/master-new-advertisers.js?v=master-stats-20261021"></script>';
    }
}

if (!function_exists('marketSiteRenderNoticeStrip')) {
    function marketSiteRenderNoticeStrip(): void
    {
        marketSiteRenderSnapshot('notice');
    }
}

if (!function_exists('marketSiteRenderFooter')) {
    function marketSiteRenderFooter(): void
    {
        marketSiteRenderSnapshot('footer');
    }
}

if (!function_exists('marketSiteRenderUtilityNav')) {
    function marketSiteRenderUtilityNav(string $basePath): void
    {
        $base = rtrim($basePath, '/');
        $esc = static fn(string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        ?>
        <nav class="market-site-tools" aria-label="Piactér gyorslinkek">
          <a href="<?= $esc($base . '/sos-mentoszolgalat.php') ?>">SOS 0–24</a>
          <a href="<?= $esc($base . '/master/dashboard.php') ?>">Mesteri felület</a>
          <a href="<?= $esc($base . '/#/webshop') ?>" data-hu-shop-preview>Tájékoztató és korábbi bemutató</a>
        </nav>
        <?php
    }
}

if (!function_exists('marketSiteRenderLegacyFooterExplainer')) {
    function marketSiteRenderLegacyFooterExplainer(string $basePath): void
    {
        $suiteBasePath = rtrim($basePath, '/');
        ob_start();
        require __DIR__.'/master-suite-footer-view.php';
        $markup = ob_get_clean();
        if (is_string($markup)) {
            echo '<div class="market-site-legacy-explainer">'.$markup.'</div>';
        }
    }
}
