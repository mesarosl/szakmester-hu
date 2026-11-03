<?php
/** Owner-only video workspace view. The controller enforces authentication and ownership. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
$labels = $context->labels();
$styles = $context->styles();
$translations = require __DIR__ . '/preview_translations.php';
$language = strtolower(str_replace('_', '-', is_string($context->language ?? null) ? $context->language : 'hu'));
$languageKey = explode('-', $language)[0] ?: 'hu';
$ui = $translations[$languageKey] ?? $translations['hu'];
$tx = static function (string $key) use ($labels, $ui): string {
    $value = $labels[$key] ?? null;
    return is_string($value) && trim($value) !== '' ? $value : (string) ($ui[$key] ?? $ui['heading']);
};
$draft = is_array($draft ?? null) ? $draft : [];
$listings = is_array($draft['listings'] ?? null) ? $draft['listings'] : [];
$media = is_array($media ?? null) ? $media : [];
$preferences = is_array($preferences ?? null) ? $preferences : (is_array($draft['video'] ?? null) ? $draft['video'] : []);
$domain = is_string($context->domain ?? null) ? $context->domain : '';
$brand = is_string($context->brand ?? null) ? $context->brand : '';
$country = is_string($context->country ?? null) ? $context->country : '';
$countries = is_array($context->countries ?? null) ? $context->countries : [];
$csrfValue = is_string($csrf ?? null) ? $csrf : '';
$photoMedia = array_values(array_filter($media, static function ($item) {
    $kind = is_array($item) ? ($item['kind'] ?? '') : ($item->kind ?? '');
    return $kind === 'photo';
}));
$videos = is_array($videos ?? null) ? $videos : [];
$savedCountry = is_string($preferences['country'] ?? null)
    ? $preferences['country']
    : (is_string($preferences['selectedCountry'] ?? null) ? $preferences['selectedCountry'] : '');
$selectedCountry = $savedCountry ?: ($country ?: '');
$firstListingCountry = '';
if (isset($listings[0])) {
    $firstListingCountry = is_array($listings[0])
        ? (is_string($listings[0]['country'] ?? null) ? $listings[0]['country'] : '')
        : (is_string($listings[0]->country ?? null) ? $listings[0]->country : '');
}
$initialData = [
    'csrf' => $csrfValue,
    'media' => $media,
    'videos' => $videos,
    'ui' => $ui,
];
$bootJson = json_encode($initialData, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES);
if (!is_string($bootJson)) $bootJson = '{}';
$stateCopy = [
    'approve' => $tx('approve'),
    'blocked_music' => $tx('missingMusic'),
    'queued' => $tx('waiting'),
    'processing' => $tx('processing'),
    'ready' => $tx('ready'),
    'failed' => $tx('failed'),
    'canceled' => $ui['canceled'],
];
$stateCopyJson = json_encode($stateCopy, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
if (!is_string($stateCopyJson)) $stateCopyJson = '{}';
?>
<!doctype html>
<html lang="<?= $e($language) ?>">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title><?= $e($tx('heading')) ?> · <?= $e($brand) ?></title>
  <style>
    :root{color-scheme:light;--ink:#172a4b;--blue:#18366b;--orange:#ef7625;--paper:#faf8f2;--line:#d9dfeb;--muted:#68748a;--green:#2e694a}
    *{box-sizing:border-box}body{margin:0;min-height:100dvh;background:radial-gradient(ellipse at 10% 0,#e7edf6 0,transparent 37%),#f4f1e9;color:var(--ink);font:15px/1.55 "Trebuchet MS",system-ui,sans-serif}
    button,input,select{font:inherit}button,a,select,input{outline-offset:3px}button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid var(--orange)}
    .video-shell{width:min(1160px,100% - 32px);margin:0 auto;padding:clamp(20px,5vw,54px) 0 70px}
    .video-top{display:flex;justify-content:space-between;align-items:center;gap:18px;margin-bottom:28px}.brand{font:800 21px/1 "Trebuchet MS",system-ui,sans-serif;letter-spacing:-.06em;color:var(--blue);text-decoration:none}.brand em{font-style:normal;color:var(--orange)}
    .private-mark{padding:7px 11px;border:1px solid #b9c8dc;color:var(--blue);font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
    .video-heading{max-width:760px;margin-bottom:28px}.eyebrow{margin:0 0 7px;color:#a95019;font-size:11px;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
    h1,h2,h3{font-family:"Trebuchet MS",system-ui,sans-serif;letter-spacing:-.035em}h1{margin:0 0 9px;font-size:clamp(30px,5vw,48px);line-height:1.08}.video-heading p{max-width:680px;margin:0;color:#56647b}
    .workbench{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(310px,.95fr);gap:18px;align-items:start}
    .panel{border:1px solid #e0e3e7;background:var(--paper);box-shadow:0 18px 44px #172a4b0c}.panel-head{padding:20px 23px 15px;border-bottom:1px solid var(--line);background:#fffefa}.panel-head h2{margin:0 0 4px;font-size:19px;font-weight:800}.panel-head p{margin:0;color:var(--muted);font-size:13px}.panel-body{padding:22px}
    .field{display:block;margin:0 0 17px;font-size:13px;font-weight:800}.control{display:block;width:100%;min-height:46px;margin-top:6px;padding:10px 12px;border:1px solid #cbd4e2;background:#fffefa;color:var(--ink)}
    .choice-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:9px;margin-top:8px}.media-choice{position:relative;display:block;aspect-ratio:1;overflow:hidden;border:1px solid var(--line);background:#e7eaf0}.media-choice img{width:100%;height:100%;object-fit:cover}.media-choice input{position:absolute;right:8px;top:8px;width:19px;height:19px;accent-color:var(--orange)}.media-choice span{position:absolute;left:0;right:0;bottom:0;padding:5px 7px;background:#172a4bdd;color:#fff;font-size:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .helper{display:block;margin-top:6px;color:var(--muted);font-size:12px;font-weight:500}.music-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}.music-choice{display:flex;gap:8px;align-items:flex-start;padding:10px;border:1px solid var(--line);background:#fffefa;font-weight:650;font-size:12px}.music-choice input{margin-top:3px;accent-color:var(--orange)}.music-choice small{display:block;color:var(--muted);font-weight:500}
    .checks{display:grid;gap:10px;margin:18px 0}.check{display:flex;gap:10px;align-items:flex-start;font-size:13px;font-weight:650}.check input{margin:3px 0 0;accent-color:var(--orange)}
    .btn{display:inline-flex;min-height:46px;align-items:center;justify-content:center;padding:11px 17px;border:1px solid transparent;background:var(--orange);color:#fffefa;font-weight:800;text-decoration:none;cursor:pointer}.btn:hover{background:#d96318}.btn:disabled{opacity:.55;cursor:not-allowed}.btn-secondary{border-color:#9ba9bd;background:transparent;color:var(--ink)}.btn-secondary:hover{background:#e9edf3}
    .statusbox{margin:0 0 15px;padding:12px 14px;border-left:4px solid var(--blue);background:#eaf0fa;color:#24375c;font-size:13px}.statusbox.error{border-color:#a43e2e;background:#fff0ec;color:#853320}.statusbox.success{border-color:var(--green);background:#eef7f0;color:#27583d}
    .video-list{display:grid;gap:14px}.video-item{padding:15px;border:1px solid var(--line);background:#fffefa}.video-meta{display:flex;justify-content:space-between;gap:10px;margin-bottom:9px}.video-meta strong{font:800 15px "Trebuchet MS",system-ui,sans-serif}.badge{align-self:flex-start;padding:3px 8px;background:#eaf0fa;color:var(--blue);font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.07em}
    video{display:block;width:100%;max-height:380px;background:#172a4b}.empty{padding:22px;border:1px dashed #aab6c8;background:#fffefa;color:var(--muted);font-size:13px}.privacy{margin:18px 0 0;padding:14px 16px;border-left:3px solid var(--orange);background:#fff1e3;font-size:13px}.actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:16px}
    @media(max-width:760px){.workbench{grid-template-columns:1fr}.video-top{align-items:flex-start}.panel-body{padding:18px}.video-shell{width:min(100% - 22px,640px)}}@media(max-width:420px){.music-grid{grid-template-columns:1fr}.video-meta{flex-direction:column}}
    @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important}}
  </style>
</head>
<body>
<main class="video-shell" id="video-app" data-boot="<?= $e($bootJson) ?>" data-state-copy="<?= $e($stateCopyJson) ?>">
  <header class="video-top"><a class="brand" href="<?= $e('/' . trim($domain, '/') . '/') ?>"><?= $e($brand) ?></a><span class="private-mark"><?= $e($tx('privateNotice')) ?></span></header>
  <section class="video-heading">
    <p class="eyebrow"><?= $e($domain) ?></p>
    <h1><?= $e($tx('heading')) ?></h1>
    <p><?= $e($ui['intro']) ?></p>
    <p class="social-state"><?= $e($ui['socialOff']) ?></p>
  </section>
  <div id="page-message" class="statusbox" role="status" aria-live="polite" aria-atomic="true" hidden></div>
  <div class="workbench">
    <section class="panel" aria-labelledby="make-heading">
      <div class="panel-head"><h2 id="make-heading"><?= $e($tx('generate')) ?></h2><p><?= $e($tx('privateNotice')) ?></p></div>
      <form class="panel-body" id="video-form" aria-label="<?= $e($tx('generate')) ?>">
        <label class="field"><?= $e($ui['country']) ?>
          <select class="control" name="country" required>
            <?php foreach ($listings as $listing): ?>
              <?php
              $listingCountry = is_array($listing) ? ($listing['country'] ?? '') : ($listing->country ?? '');
              $countryName = '';
              foreach ($countries as $countryRow) {
                  $code = is_array($countryRow) ? ($countryRow['code'] ?? '') : ($countryRow->code ?? '');
                  if ($code === $listingCountry) {
                      $countryName = is_array($countryRow) ? ($countryRow['name'] ?? $code) : ($countryRow->name ?? $code);
                      break;
                  }
              }
              ?>
              <option value="<?= $e($listingCountry) ?>"<?= ($listingCountry === ($selectedCountry ?: $firstListingCountry)) ? ' selected' : '' ?>><?= $e($countryName ?: $listingCountry) ?></option>
            <?php endforeach; ?>
          </select>
        </label>
        <fieldset class="field" style="border:0;padding:0">
          <legend><?= $e($tx('profilePhoto')) ?></legend>
          <span class="helper"><?= $e($ui['profileHint']) ?></span>
          <div class="choice-grid" data-photo-grid="profile">
            <?php foreach ($photoMedia as $item): ?>
              <?php
              $id = is_array($item) ? ($item['id'] ?? '') : ($item->id ?? '');
              $url = is_array($item) ? ($item['url'] ?? '') : ($item->url ?? '');
              ?>
              <?php $choiceLabel = str_replace('{id}', (string) $id, $ui['profileChoice']); ?>
              <label class="media-choice"><img src="<?= $e($url) ?>" alt="<?= $e($ui['profileImageAlt']) ?>"><input type="radio" name="profileMediaId" value="<?= $e($id) ?>" aria-label="<?= $e($choiceLabel) ?>" required><span><?= $e($id) ?></span></label>
            <?php endforeach; ?>
          </div>
        </fieldset>
        <fieldset class="field" style="border:0;padding:0">
          <legend><?= $e($tx('references')) ?></legend>
          <span class="helper"><?= $e($ui['referencesHint']) ?></span>
          <span class="helper" id="reference-count" aria-live="polite" aria-atomic="true"><?= $e(str_replace('{count}', '0', $ui['referencesCount'])) ?></span>
          <div class="choice-grid" data-photo-grid="references">
            <?php foreach ($photoMedia as $item): ?>
              <?php
              $id = is_array($item) ? ($item['id'] ?? '') : ($item->id ?? '');
              $url = is_array($item) ? ($item['url'] ?? '') : ($item->url ?? '');
              ?>
              <?php $choiceLabel = str_replace('{id}', (string) $id, $ui['photoChoice']); ?>
              <label class="media-choice"><img src="<?= $e($url) ?>" alt="<?= $e($ui['referenceImageAlt']) ?>"><input type="checkbox" name="referenceMediaIds[]" value="<?= $e($id) ?>" aria-label="<?= $e($choiceLabel) ?>"><span><?= $e($id) ?></span></label>
            <?php endforeach; ?>
          </div>
        </fieldset>
        <fieldset class="field" style="border:0;padding:0">
          <legend><?= $e($tx('music')) ?></legend>
          <div class="music-grid">
            <?php foreach ($styles as $style): ?>
              <?php
              $styleId = is_array($style) ? ($style['id'] ?? '') : ($style->id ?? '');
              $styleTitle = is_array($style) ? ($style['title'] ?? '') : ($style->title ?? '');
              $styleDescription = is_array($style) ? ($style['description'] ?? '') : ($style->description ?? '');
              $stylePreference = $preferences['musicStyle'] ?? 'modern_pop';
              ?>
              <label class="music-choice"><input type="radio" name="selectedMusicStyle" value="<?= $e($styleId) ?>"<?= $stylePreference === $styleId ? ' checked' : '' ?> required><span><?= $e($styleTitle) ?><small><?= $e($styleDescription) ?></small></span></label>
            <?php endforeach; ?>
          </div>
        </fieldset>
        <div class="checks">
          <label class="check"><input type="checkbox" name="videoConsent" value="1"><span><?= $e($tx('consent')) ?></span></label>
          <label class="check"><input type="checkbox" name="commentConsent" value="1"><span><?= $e($ui['commentConsent']) ?></span></label>
        </div>
        <button class="btn" type="submit"><?= $e($tx('generate')) ?></button>
        <p class="privacy"><?= $e($tx('privateNotice')) ?></p>
      </form>
    </section>
    <section class="panel" aria-labelledby="preview-heading">
      <div class="panel-head"><h2 id="preview-heading"><?= $e($tx('heading')) ?></h2><p><?= $e($ui['privateFor']) ?> <?= $e($brand) ?></p></div>
      <div class="panel-body"><div id="video-list" class="video-list" aria-live="polite" aria-busy="true"><div class="empty"><?= $e($ui['loading']) ?></div></div></div>
    </section>
  </div>
</main>
<script>
(() => {
  "use strict";
  const app = document.getElementById("video-app");
  const form = document.getElementById("video-form");
  const list = document.getElementById("video-list");
  const message = document.getElementById("page-message");
  const referenceCount = document.getElementById("reference-count");
  const boot = JSON.parse(app.dataset.boot || "{}");
  const stateCopy = JSON.parse(app.dataset.stateCopy || "{}");
  const ui = boot.ui || {};
  let timer = 0;
  let requestBusy = false;
  let refreshPending = false;
  let stopped = false;
  let processorOnline = null;
  const statuses = new Set(["blocked_music", "queued", "processing", "ready", "failed", "canceled"]);
  const showMessage = (text, kind = "") => {
    if (processorOnline === false) {
      text = ui.processorOffline;
      kind = "error";
    }
    message.textContent = text;
    message.className = `statusbox ${kind}`;
    message.hidden = !text;
  };
  const safeMediaUrl = (value, id) => {
    try {
      const url = new URL(value, window.location.href);
      if (url.origin !== window.location.origin || !["http:", "https:"].includes(url.protocol)) return "";
      if (url.pathname !== window.location.pathname || url.searchParams.get("action") !== "media") return "";
      if (String(url.searchParams.get("id") || "") !== String(id)) return "";
      const pageName = window.location.pathname.slice(window.location.pathname.lastIndexOf("/") + 1) || "preview.php";
      return `${pageName}?action=media&id=${encodeURIComponent(String(id))}`;
    } catch (_) { return ""; }
  };
  const node = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = String(text);
    return element;
  };
  const renderVideos = (videos) => {
    list.replaceChildren();
    list.setAttribute("aria-busy", "false");
    if (!Array.isArray(videos) || videos.length === 0) {
      list.append(node("div", "empty", ui.empty));
      return;
    }
    videos.forEach((video) => {
      if (!video || typeof video !== "object") return;
      const card = node("article", "video-item");
      const header = node("div", "video-meta");
      const title = node("strong", "", [video.brand, video.country].filter(Boolean).join(" · ") || ui.heading);
      const status = statuses.has(video.status) ? video.status : "failed";
      const statusBadge = node("span", "badge", stateCopy[status] || ui.failed);
      statusBadge.setAttribute("aria-label", `${ui.statusLabel}: ${stateCopy[status] || ui.failed}`);
      header.append(title, statusBadge);
      card.append(header);
      const statusText = stateCopy[status] || ui.failed;
      card.append(node("p", "helper", statusText));
      if (video.errorCode) card.append(node("p", "statusbox error", `${ui.errorCode} ${video.errorCode}`));
      if (status === "blocked_music") {
        card.append(node("p", "statusbox error", stateCopy.blocked_music));
      }
      if (status === "ready" && typeof video.videoUrl === "string") {
        const source = safeMediaUrl(video.videoUrl, video.id);
        if (source) {
          const player = document.createElement("video");
          player.controls = true;
          player.preload = "metadata";
          player.src = source;
          player.setAttribute("aria-label", ui.videoPlayer);
          card.append(player);
        }
        if (video.approvedByOwner !== true) {
          const approve = node("button", "btn btn-secondary", stateCopy.approve);
          approve.type = "button";
          approve.setAttribute("aria-label", `${stateCopy.approve}: ${title.textContent}`);
          approve.addEventListener("click", () => approveVideo(video.id, approve));
          card.append(approve);
        } else {
          card.append(node("p", "statusbox", ui.approved));
        }
      } else if (status === "ready") {
        card.append(node("p", "statusbox", ui.readyWithoutUrl));
      }
      list.append(card);
    });
  };
  const fetchStatus = async () => {
    if (stopped) return;
    if (requestBusy) { refreshPending = true; return; }
    requestBusy = true;
    try {
      const response = await fetch(`${window.location.pathname}?action=status`, { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } });
      const result = await response.json();
      if (!response.ok) throw new Error(ui.statusError);
      processorOnline = result.processorOnline === false ? false : result.processorOnline === true ? true : null;
      renderVideos(result.videos);
      const active = Array.isArray(result.videos) && result.videos.some((item) => item && ["queued", "processing"].includes(item.status));
      if (timer) window.clearTimeout(timer);
      timer = active ? window.setTimeout(fetchStatus, 8000) : 0;
      showMessage(processorOnline === false ? ui.processorOffline : ui.privateOnly, processorOnline === false ? "error" : "");
    } catch (_) {
      showMessage(ui.statusError, "error");
      if (timer) window.clearTimeout(timer);
      timer = 0;
      const retry = node("button", "btn btn-secondary", ui.retry);
      retry.type = "button";
      retry.setAttribute("aria-label", ui.retry);
      retry.addEventListener("click", fetchStatus, { once: true });
      message.append(retry);
    } finally {
      requestBusy = false;
      if (refreshPending && !stopped) {
        refreshPending = false;
        window.queueMicrotask(fetchStatus);
      }
    }
  };
  const post = async (action, payload) => {
    const response = await fetch(`${window.location.pathname}?action=${encodeURIComponent(action)}`, {
      method: "POST", credentials: "same-origin", cache: "no-store",
      headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-Token": boot.csrf || "" },
      body: JSON.stringify({ ...payload, csrfToken: boot.csrf || "" })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(ui.requestError);
    return result;
  };
  const approveVideo = async (id, button) => {
    if (typeof id !== "string" && typeof id !== "number") return;
    button.disabled = true;
    showMessage(ui.approvalPending);
    try {
      await post("approve", { id });
      showMessage(ui.approvalDone);
      await fetchStatus();
    } catch (_) {
      showMessage(ui.approvalError, "error");
      button.disabled = false;
    }
  };
  const updateReferenceCount = () => {
    const count = form.querySelectorAll('input[name="referenceMediaIds[]"]:checked').length;
    referenceCount.textContent = ui.referencesCount.replace("{count}", String(count));
  };
  form.addEventListener("change", (event) => {
    const target = event.target;
    if (target.matches('input[name="referenceMediaIds[]"]')) {
      const selected = form.querySelectorAll('input[name="referenceMediaIds[]"]:checked');
      if (selected.length > 5) {
        target.checked = false;
        showMessage(ui.selectFive, "error");
      } else showMessage("");
      updateReferenceCount();
    }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const selectedReferences = [...form.querySelectorAll('input[name="referenceMediaIds[]"]:checked')].map((input) => input.value);
    if (selectedReferences.length < 3 || selectedReferences.length > 5) {
      showMessage(ui.selectRange, "error");
      return;
    }
    const values = new FormData(form);
    if (!form.elements.videoConsent.checked) {
      showMessage(ui.consent, "error");
      return;
    }
    if (selectedReferences.includes(String(values.get("profileMediaId") || ""))) {
      showMessage(ui.selectRange, "error");
      return;
    }
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    showMessage(ui.requestPending);
    try {
      const result = await post("generate", {
        country: String(values.get("country") || ""),
        profileMediaId: String(values.get("profileMediaId") || ""),
        referenceMediaIds: selectedReferences,
        selectedMusicStyle: String(values.get("selectedMusicStyle") || "modern_pop"),
        videoConsent: form.elements.videoConsent.checked,
        commentConsent: form.elements.commentConsent.checked
      });
      const status = result.video && result.video.status;
      showMessage(status === "blocked_music"
        ? stateCopy.blocked_music
        : ui.requestReceived, status === "blocked_music" ? "error" : "");
      await fetchStatus();
    } catch (_) {
      showMessage(ui.requestError, "error");
    } finally { button.disabled = false; }
  });
  window.addEventListener("pagehide", () => {
    stopped = true;
    if (timer) window.clearTimeout(timer);
  }, { once: true });
  renderVideos(boot.videos);
  updateReferenceCount();
  fetchStatus();
})();
</script>
</body>
</html>