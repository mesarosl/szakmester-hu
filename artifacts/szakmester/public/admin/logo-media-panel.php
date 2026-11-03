<?php

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('getAuthUser')) {
    http_response_code(403);
    exit;
}

$logoPanelUser = getAuthUser();
if (
    !is_array($logoPanelUser)
    || !isset($logoPanelUser['role'])
    || !in_array($logoPanelUser['role'], ['admin', 'moderator'], true)
) {
    http_response_code(403);
    exit;
}

$logoPanelEscape = static function ($value): string {
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};

$logoPanelBrands = array_values(array_unique(array_column(LogoFactory::catalog(), 'brand')));
$logoPanelContext = SloganEngine::active();
$logoPanelShowOriginal = $logoPanelContext['brand'] === 'SZAKMESTER';
$logoPanelAssetPrefix = $logoAssetBaseUrl ?? '../assets/logos/';
$logoPanelPublicRelative = $logoPublicRelative ?? '../';
$logoPanelGroups = [
    'dark' => ['title' => 'Sötét ruhákra', 'description' => 'Világos és narancs elemekkel, sötét textilre.'],
    'light' => ['title' => 'Világos ruhákra', 'description' => 'Sötét és narancs elemekkel, világos textilre.'],
    'slogan' => ['title' => 'Szlogenes változatok', 'description' => 'A márkajelzés és a szlogen egy kompozícióban.'],
    'orange' => ['title' => 'Narancssárga ruhákhoz', 'description' => 'Fekete–fehér márkajelzés, fekete nagybetűs szlogennel.'],
];
$logoPanelRows = [];

$approvedFooterLogo = null;
$approvedFooterPath = dirname(__DIR__) . '/assets/logos/szakmester_footer_approved.png';
$approvedFooterManifestPath = dirname(__DIR__) . '/assets/logos/approved-footer.json';
$logoVerifiedOriginal = false;
foreach ($logoAssets ?? [] as $verifiedAsset) {
    if (($verifiedAsset['file'] ?? '') === 'szakmester_dark.png' && !empty($verifiedAsset['exists'])) {
        $nativeOriginalPath = dirname(__DIR__) . '/assets/logos/szakmester_dark.png';
        $logoVerifiedOriginal = is_file($nativeOriginalPath) && is_file($approvedFooterPath)
            && hash_file('sha256', $nativeOriginalPath) === hash_file('sha256', $approvedFooterPath);
    }
}
if ($logoVerifiedOriginal && is_file($approvedFooterPath) && !is_link($approvedFooterPath)
    && is_file($approvedFooterManifestPath) && !is_link($approvedFooterManifestPath)
    && filesize($approvedFooterManifestPath) <= 16000) {
    $approvedFooterManifest = json_decode((string) file_get_contents($approvedFooterManifestPath), true);
    $approvedFooterHash = hash_file('sha256', $approvedFooterPath);
    $approvedFooterSize = getimagesize($approvedFooterPath);
    if (is_array($approvedFooterManifest) && is_array($approvedFooterSize)
        && ($approvedFooterManifest['file'] ?? '') === 'szakmester_footer_approved.png'
        && ($approvedFooterManifest['sourceUrl'] ?? '') === 'https://www.szakmester.hu/'
        && ($approvedFooterManifest['symbol'] ?? '') === '®'
        && ($approvedFooterSize[2] ?? null) === IMAGETYPE_PNG
        && ($approvedFooterManifest['width'] ?? null) === $approvedFooterSize[0]
        && ($approvedFooterManifest['height'] ?? null) === $approvedFooterSize[1]
        && ($approvedFooterManifest['sha256'] ?? '') === $approvedFooterHash) {
        $approvedFooterLogo = [
            'url' => $logoPanelAssetPrefix . 'szakmester_footer_approved.png?v=' . substr($approvedFooterHash, 0, 12),
            'width' => $approvedFooterSize[0], 'height' => $approvedFooterSize[1],
            'bytes' => filesize($approvedFooterPath),
        ];
    }
}

if (isset($logoAssets) && is_array($logoAssets)) {
    foreach ($logoAssets as $asset) {
        if (!is_array($asset) || !isset($asset['file'], $asset['brand'], $asset['pack'], $asset['variant'])) {
            continue;
        }
        $file = (string) $asset['file'];
        $brand = (string) $asset['brand'];
        $pack = (string) $asset['pack'];
        $variant = (string) $asset['variant'];

        if (
            !preg_match('/\A[a-zA-Z0-9][a-zA-Z0-9._-]*\.png\z/D', $file)
            || !in_array($brand, $logoPanelBrands, true)
            || !array_key_exists($pack, $logoPanelGroups)
            || !in_array($variant, ['dark', 'light', 'orange'], true)
        ) {
            continue;
        }

        $url = (string) ($asset['url'] ?? '');
        $expectedUrlPrefix = $logoPanelAssetPrefix . $file . '?v=';
        $safeUrl = str_starts_with($url, $expectedUrlPrefix)
            && preg_match('/\A(?:\.\.\/){1,2}assets\/logos\/' . preg_quote($file, '/') . '\?v=[a-zA-Z0-9._-]+\z/D', $url)
            ? $url
            : '';
        $exists = !empty($asset['exists']) && $safeUrl !== '';
        $slogan = !empty($asset['slogan']);
        $width = filter_var($asset['width'] ?? null, FILTER_VALIDATE_INT);
        $height = filter_var($asset['height'] ?? null, FILTER_VALIDATE_INT);
        $bytes = filter_var($asset['bytes'] ?? null, FILTER_VALIDATE_INT);

        $logoPanelRows[$pack][] = [
            'file' => $file,
            'brand' => $brand,
            'pack' => $pack,
            'variant' => $variant,
            'slogan' => $slogan,
            'sloganText' => (string) ($asset['sloganText'] ?? ''),
            'language' => (string) ($asset['language'] ?? ''),
            'host' => (string) ($asset['host'] ?? ''),
            'route' => (string) ($asset['route'] ?? ''),
            'width' => $width !== false && $width > 0 ? $width : 4200,
            'height' => $height !== false && $height > 0 ? $height : 0,
            'bytes' => $bytes !== false && $bytes >= 0 ? $bytes : 0,
            'exists' => $exists,
            'url' => $safeUrl,
        ];
    }
}

$logoPanelFormatBytes = static function (int $bytes): string {
    if ($bytes < 1000) {
        return number_format($bytes, 0, ',', ' ') . ' B';
    }
    if ($bytes < 1000000) {
        return number_format($bytes / 1000, 1, ',', ' ') . ' kB';
    }
    return number_format($bytes / 1000000, 2, ',', ' ') . ' MB';
};

$logoPanelVariantLabel = static function (string $variant): string {
    return $variant === 'orange' ? 'Narancssárga ruhákhoz' : ($variant === 'dark' ? 'Sötét változat' : 'Világos változat');
};
$logoFabricAssets = [];
foreach ($logoAssets ?? [] as $asset) {
    if (!empty($asset['slogan']) && ($asset['brand'] ?? '') === $logoPanelContext['brand']
        && ($asset['host'] ?? '') === $logoPanelContext['host']
        && ($asset['language'] ?? '') === $logoPanelContext['language']) {
        $logoFabricAssets[$asset['variant']] = $asset;
    }
}
?>
<link rel="stylesheet" href="<?= $logoPanelEscape($logoPanelPublicRelative) ?>css/logo-media-panel.css?v=fabric-7">
<section class="logo-media-panel" aria-labelledby="logo-media-title">
  <header class="logo-media-panel__header">
    <div class="logo-media-panel__intro">
      <span class="logo-media-panel__eyebrow"><?= $logoPanelEscape($logoPanelContext['brand']) ?>® · HIVATALOS ESZKÖZTÁR</span>
      <h1 id="logo-media-title">📁 Hivatalos Arculati Logók és Nyomdai Fájlok</h1>
      <p>Válaszd ki a ruhaszínhez illő, átlátszó hátterű PNG-fájlt, majd töltsd le közvetlenül.</p>
    </div>
    <div class="logo-media-panel__mark" aria-hidden="true">
      <svg viewBox="0 0 48 48" role="presentation">
        <path d="M8 13.5h12l3.8 4H40v18a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3v-22Z" />
        <path d="M24 22v11m-5-5 5 5 5-5" />
      </svg>
    </div>
  </header>

  <div class="logo-media-panel__notice" role="note">
    <span class="logo-media-panel__notice-mark" aria-hidden="true">i</span>
    <p>A PNG raszteres fájl. A nyomtatás előtt egyeztess a nyomdával a végleges fizikai méretről és az anyaghoz illő előkészítésről.</p>
  </div>

  <div class="logo-media-panel__groups">
    <section class="logo-media-panel__group" aria-labelledby="logo-fabric-title" data-fabric-selector-board>
      <div class="logo-media-panel__group-heading">
        <div><h2 id="logo-fabric-title">Válassz ruhaszínt — 7 hivatalos szín</h2>
        <p>Fekete, kék, zöld, szürke: fehér–narancs. Fehér, sárga: narancs–kék. Narancssárga: fekete–fehér, fekete szlogennel.</p></div>
      </div>
      <div class="logo-media-panel__fabric-grid">
        <?php foreach (LogoFactory::FABRICS as $fabricKey => $fabric): ?>
          <?php $fabricAsset = $logoFabricAssets[$fabric['variant']] ?? null; ?>
          <article class="logo-media-panel__card" data-fabric-color="<?= $logoPanelEscape($fabricKey) ?>" data-fabric-pack="<?= $logoPanelEscape($fabric['variant']) ?>">
            <div class="logo-media-panel__card-top"><div>
              <h3><?= $logoPanelEscape($fabric['label']) ?> ruhákhoz · <?= $logoPanelEscape($fabricKey) ?></h3>
              <p><?= $logoPanelEscape($logoPanelContext['brand']) ?>® · <?= $logoPanelEscape($logoPanelContext['host']) ?></p>
              <p><?= $logoPanelEscape($logoPanelVariantLabel($fabric['variant'])) ?></p>
               <p lang="<?= $logoPanelEscape($logoPanelContext['language']) ?>"><?= $logoPanelEscape($logoPanelContext['logoSlogan']) ?></p>
            </div></div>
            <div class="logo-media-panel__fabric-preview" style="background-color:<?= $logoPanelEscape($fabric['background']) ?>">
              <?php if (!empty($fabricAsset['exists'])): ?>
                <img src="<?= $logoPanelEscape($fabricAsset['url']) ?>" alt="<?= $logoPanelEscape($fabric['label']) ?> ruhaszínen bemutatott átlátszó logó">
              <?php else: ?><span>Az ellenőrzött fájl jelenleg nem érhető el.</span><?php endif; ?>
            </div>
            <?php if (!empty($fabricAsset['exists'])): ?>
              <a class="logo-media-panel__download" href="<?= $logoPanelEscape($fabricAsset['url']) ?>" download="<?= $logoPanelEscape($fabricAsset['file']) ?>">
                <?= $logoPanelEscape($fabric['label']) ?> ruhához · PNG letöltése
              </a>
              <p class="logo-media-panel__fabric-file"><?= $logoPanelEscape($fabricAsset['file']) ?> · átlátszó PNG · 300 dpi</p>
            <?php else: ?><span class="logo-media-panel__download logo-media-panel__download--disabled" aria-disabled="true">Letöltés nem elérhető</span><?php endif; ?>
          </article>
        <?php endforeach; ?>
      </div>
    </section>
    <?php if ($logoPanelShowOriginal): ?>
    <section class="logo-media-panel__group" aria-labelledby="logo-approved-footer-title">
      <div class="logo-media-panel__group-heading">
        <div>
          <span class="logo-media-panel__group-index">00</span>
          <h2 id="logo-approved-footer-title">SZAKMESTER · ®</h2>
          <p>Nagybetűs Inter szójel, mindkét szófél azonos vastagságával, fehér–narancssárga színekkel, átlátszó háttéren.</p>
        </div>
        <span class="logo-media-panel__count">1 fájl</span>
      </div>
      <?php if ($approvedFooterLogo): ?>
        <div class="logo-media-panel__grid">
          <article class="logo-media-panel__card" data-testid="approved-footer-logo-card">
            <div class="logo-media-panel__card-top">
              <div><h3>SZAKMESTER®</h3><p>Nagybetűs Inter szójel · egységes vastagság és színek</p></div>
              <span class="logo-media-panel__format">PNG</span>
            </div>
            <div class="logo-media-panel__preview logo-media-panel__preview--dark">
              <img src="<?= $logoPanelEscape($approvedFooterLogo['url']) ?>"
                alt="Nagybetűs fehér–narancssárga SZAKMESTER logó, kis ® jelöléssel"
                data-testid="approved-footer-logo-preview">
              <span class="logo-media-panel__preview-caption">Átlátszó háttér · eredeti logó</span>
            </div>
            <dl class="logo-media-panel__details">
              <div><dt>Méret</dt><dd><?= $approvedFooterLogo['width'] ?> × <?= $approvedFooterLogo['height'] ?> px</dd></div>
              <div><dt>Felbontás</dt><dd>300 dpi</dd></div>
              <div><dt>Háttér</dt><dd>Átlátszó</dd></div>
              <div><dt>Fájlméret</dt><dd><?= $logoPanelEscape($logoPanelFormatBytes($approvedFooterLogo['bytes'])) ?></dd></div>
            </dl>
            <a class="logo-media-panel__download" href="<?= $logoPanelEscape($approvedFooterLogo['url']) ?>"
              download="szakmester-original-registered.png" data-testid="approved-footer-logo-download">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v3h14v-3"/></svg>
              <span>Eredeti logó letöltése · ® (PNG)</span>
            </a>
          </article>
        </div>
      <?php else: ?>
        <div class="logo-media-panel__empty" role="status">
          <div><strong>A jóváhagyott logófájl jelenleg nem érhető el.</strong><span>Nem helyettesítjük újrarajzolt vagy átszínezett változattal.</span></div>
        </div>
      <?php endif; ?>
    </section>
    <?php endif; ?>
    <?php foreach ($logoPanelGroups as $packKey => $group): ?>
      <?php $assetsInGroup = $logoPanelRows[$packKey] ?? []; ?>
      <section class="logo-media-panel__group" aria-labelledby="logo-group-<?= $logoPanelEscape($packKey) ?>">
        <div class="logo-media-panel__group-heading">
          <div>
            <span class="logo-media-panel__group-index"><?= $packKey === 'dark' ? '01' : ($packKey === 'light' ? '02' : '03') ?></span>
            <h2 id="logo-group-<?= $logoPanelEscape($packKey) ?>"><?= $logoPanelEscape($group['title']) ?></h2>
            <p><?= $logoPanelEscape($group['description']) ?></p>
          </div>
          <span class="logo-media-panel__count"><?= count($assetsInGroup) ?> fájl</span>
        </div>

        <?php if ($assetsInGroup): ?>
          <div class="logo-media-panel__grid">
            <?php foreach ($assetsInGroup as $asset): ?>
              <?php
                $accessibleName = $asset['brand'] . ' – ' . $logoPanelVariantLabel($asset['variant']) . ($asset['slogan'] ? ', szlogenes' : '');
                $previewBackground = $asset['variant'];
              ?>
              <article class="logo-media-panel__card" data-testid="logo-card-<?= $logoPanelEscape(pathinfo($asset['file'], PATHINFO_FILENAME)) ?>">
                <div class="logo-media-panel__card-top">
                  <div>
                    <h3><?= $logoPanelEscape($asset['brand']) ?>®</h3>
                    <p><?= $logoPanelEscape($asset['host'] . $asset['route']) ?></p>
                    <p><?= $logoPanelEscape($logoPanelVariantLabel($asset['variant'])) ?><?= $asset['slogan'] ? ' · Szlogennel' : '' ?></p>
                    <?php if ($asset['variant'] === 'orange'): ?><p>Narancssárga ruhákhoz · ORANGE</p><?php endif; ?>
                    <?php if ($asset['slogan']): ?><p lang="<?= $logoPanelEscape($asset['language']) ?>"><?= $logoPanelEscape($asset['sloganText']) ?></p><?php endif; ?>
                  </div>
                  <span class="logo-media-panel__format">PNG</span>
                </div>

                <div class="logo-media-panel__preview logo-media-panel__preview--<?= $logoPanelEscape($previewBackground) ?>">
                  <?php if ($asset['exists']): ?>
                    <img
                      src="<?= $logoPanelEscape($asset['url']) ?>"
                      alt="<?= $logoPanelEscape($accessibleName) ?> logó átlátszó háttérrel"
                      loading="lazy"
                      data-testid="img-logo-<?= $logoPanelEscape(pathinfo($asset['file'], PATHINFO_FILENAME)) ?>"
                    >
                    <span class="logo-media-panel__preview-caption">Átlátszó háttér · előnézet</span>
                  <?php else: ?>
                    <div class="logo-media-panel__unavailable" role="status">
                      <span class="logo-media-panel__unavailable-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24"><path d="M4 6.5h6l2 2H20v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-11Z"/><path d="m9 13 2 2 4-4"/></svg>
                      </span>
                      <strong>Jelenleg nem érhető el</strong>
                      <span>A fájl hiányzik; letöltés nem indítható.</span>
                    </div>
                  <?php endif; ?>
                </div>

                <dl class="logo-media-panel__details">
                  <div><dt>Méret</dt><dd><?= $asset['width'] ?> × <?= $asset['height'] ?> px</dd></div>
                  <div><dt>Felbontás</dt><dd>300 dpi</dd></div>
                  <div><dt>Háttér</dt><dd>Átlátszó</dd></div>
                  <div><dt>Fájlméret</dt><dd><?= $logoPanelEscape($logoPanelFormatBytes($asset['bytes'])) ?></dd></div>
                </dl>

                <?php if ($asset['exists']): ?>
                  <a class="logo-media-panel__download" href="<?= $logoPanelEscape($asset['url']) ?>" download="<?= $logoPanelEscape($asset['file']) ?>" aria-label="Letöltés: <?= $logoPanelEscape($accessibleName) ?> PNG-fájl">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v3h14v-3"/></svg>
                    <span>PNG letöltése</span>
                    <span class="logo-media-panel__download-size"><?= $logoPanelEscape($logoPanelFormatBytes($asset['bytes'])) ?></span>
                  </a>
                <?php else: ?>
                  <span class="logo-media-panel__download logo-media-panel__download--disabled" aria-disabled="true">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v3h14v-3"/></svg>
                    <span>Letöltés nem elérhető</span>
                  </span>
                <?php endif; ?>
              </article>
            <?php endforeach; ?>
          </div>
        <?php else: ?>
          <div class="logo-media-panel__empty" role="status">
            <span class="logo-media-panel__empty-mark" aria-hidden="true"></span>
            <div><strong>Ebben a csomagban nincs megjeleníthető fájl.</strong><span>A logófájlok betöltése után itt jelennek meg az előnézetek.</span></div>
          </div>
        <?php endif; ?>
      </section>
    <?php endforeach; ?>
  </div>
</section>
