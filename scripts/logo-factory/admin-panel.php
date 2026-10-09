<?php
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

$logoPanelBrands = ['SzakMester', 'BeraBer', 'ManitasPro'];
$logoPanelGroups = [
    'dark' => ['title' => 'Sötét ruhákra', 'description' => 'Világos és narancs elemekkel, sötét textilre.'],
    'light' => ['title' => 'Világos ruhákra', 'description' => 'Sötét és narancs elemekkel, világos textilre.'],
    'slogan' => ['title' => 'Szlogenes változatok', 'description' => 'A márkajelzés és a szlogen egy kompozícióban.'],
];
$logoPanelRows = [];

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
            || !in_array($variant, ['dark', 'light'], true)
        ) {
            continue;
        }

        $url = (string) ($asset['url'] ?? '');
        $expectedUrlPrefix = '../assets/logos/' . $file . '?v=';
        $safeUrl = str_starts_with($url, $expectedUrlPrefix)
            && preg_match('/\A\.\.\/assets\/logos\/' . preg_quote($file, '/') . '\?v=[a-zA-Z0-9._-]+\z/D', $url)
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
    return $variant === 'dark' ? 'Sötét változat' : 'Világos változat';
};
?>
<link rel="stylesheet" href="../css/logo-media-panel.css?v=logo-2">
<section class="logo-media-panel" aria-labelledby="logo-media-title">
  <header class="logo-media-panel__header">
    <div class="logo-media-panel__intro">
      <span class="logo-media-panel__eyebrow">SZAKMESTER.HU · HIVATALOS ESZKÖZTÁR</span>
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
                $previewBackground = $asset['variant'] === 'dark' ? 'dark' : 'light';
              ?>
              <article class="logo-media-panel__card" data-testid="logo-card-<?= $logoPanelEscape(pathinfo($asset['file'], PATHINFO_FILENAME)) ?>">
                <div class="logo-media-panel__card-top">
                  <div>
                    <h3><?= $logoPanelEscape($asset['brand']) ?></h3>
                    <p><?= $logoPanelEscape($logoPanelVariantLabel($asset['variant'])) ?><?= $asset['slogan'] ? ' · Szlogennel' : '' ?></p>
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
