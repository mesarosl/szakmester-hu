<?php
/** Private-video preference block. Include with $context and $preferences. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
$labels = $context->labels();
$styles = $context->styles();
$preferences = is_array($preferences ?? null) ? $preferences : [];
$selectedMusicStyle = is_string($preferences['musicStyle'] ?? null) ? $preferences['musicStyle'] : 'modern_pop';
?>
<section class="sm-video-addon" aria-labelledby="sm-video-addon-heading">
  <style>
    .sm-video-addon{margin:1.25rem 0;padding:1.25rem;border:1px solid #cbd4e2;background:#fffaf2;color:#13264d;font:500 14px/1.55 "DM Sans",sans-serif}
    .sm-video-addon h3{margin:0 0 .35rem;font:800 1.2rem/1.25 "Manrope",sans-serif}
    .sm-video-addon-intro{margin:0 0 1rem;color:#59667c}
    .sm-video-addon-check{display:flex;gap:.7rem;align-items:flex-start;margin:.75rem 0;font-weight:700}
    .sm-video-addon-check input{margin:.22rem 0 0;accent-color:#ef7625}
    .sm-video-addon-styles{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:.55rem;margin-top:.65rem}
    .sm-video-addon-style{display:flex;gap:.55rem;padding:.75rem;border:1px solid #d9dfeb;background:#fffefa}
    .sm-video-addon-style input{margin:.2rem 0 0;accent-color:#ef7625}
    .sm-video-addon-style strong{display:block}
    .sm-video-addon-style small{display:block;color:#68748a}
    @media(max-width:480px){.sm-video-addon{padding:1rem}.sm-video-addon-styles{grid-template-columns:1fr}}
  </style>
  <h3 id="sm-video-addon-heading"><?= $e($labels['heading'] ?? '') ?></h3>
  <p class="sm-video-addon-intro"><?= $e($labels['privateNotice'] ?? '') ?></p>
  <label class="sm-video-addon-check">
    <input type="checkbox" name="videoConsent" value="1">
    <span><?= $e($labels['consent'] ?? '') ?></span>
  </label>
  <label class="sm-video-addon-check">
    <input type="checkbox" name="commentConsent" value="1">
    <span><?= $e($labels['comments'] ?? '') ?></span>
  </label>
  <fieldset style="margin:1rem 0 0;padding:0;border:0">
    <legend style="font-weight:800"><?= $e($labels['music'] ?? '') ?></legend>
    <div class="sm-video-addon-styles">
      <?php foreach ($styles as $style): ?>
        <?php
        $styleId = is_array($style) ? ($style['id'] ?? '') : ($style->id ?? '');
        $styleTitle = is_array($style) ? ($style['title'] ?? '') : ($style->title ?? '');
        $styleDescription = is_array($style) ? ($style['description'] ?? '') : ($style->description ?? '');
        ?>
        <label class="sm-video-addon-style">
          <input type="radio" name="selectedMusicStyle" value="<?= $e($styleId) ?>"<?= $selectedMusicStyle === $styleId ? ' checked' : '' ?>>
          <span><strong><?= $e($styleTitle) ?></strong><small><?= $e($styleDescription) ?></small></span>
        </label>
      <?php endforeach; ?>
    </div>
  </fieldset>
</section>