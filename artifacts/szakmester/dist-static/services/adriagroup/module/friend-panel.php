<?php
/** Owner-only, manually shared invitation composer. No data is submitted from this partial. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!defined('ADRIAGROUP_FRIEND_EMBED')) { http_response_code(403); exit; }
$friendAssetPrefix = isset($assetPrefix) ? (string) $assetPrefix : '../services/adriagroup/';
$escapedFriendAssetPrefix = htmlspecialchars($friendAssetPrefix, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?>
<link rel="stylesheet" href="<?= $escapedFriendAssetPrefix ?>module/friend-panel.css?v=friend-panel-20261011b">

<section class="view-panel is-hidden" id="view-friends" data-panel="friends">
  <div class="section-heading">
    <div>
      <div class="eyebrow">KAPCSOLATÉPÍTÉS <span> / KÉZI MEGOSZTÁS</span></div>
      <h2 id="friend-title">Meghívó egy barátnak</h2>
    </div>
    <p id="friend-slogan">Személyes meghívás, közvetlenül tőled.</p>
  </div>

  <div class="friend-composer">
    <div class="data-panel friend-compose" id="friend-invitation-form">
      <div class="panel-topline">
        <div>
          <span class="eyebrow">01 / MEGHÍVÓ ÖSSZEÁLLÍTÁSA</span>
          <h3>Röviden, személyesen</h3>
        </div>
        <span class="friend-index" aria-hidden="true">FR / 01</span>
      </div>

      <div class="friend-fields">
        <div class="field">
          <label for="friend-country">Célország</label>
          <select id="friend-country" name="country" required>
            <option value="" disabled>Válassz országot</option>
          </select>
        </div>
        <div class="field">
          <label for="friend-variation">Meghívó jellege</label>
          <select id="friend-variation" name="variation">
            <option value="contractor">Szakembernek</option>
            <option value="ecosystem">Partnernek / érdeklődőnek</option>
          </select>
        </div>
        <div class="field">
          <label for="friend-name">Meghívót küldő neve</label>
          <input id="friend-name" name="name" type="text" maxlength="120" autocomplete="name" placeholder="A te neved az aláírásban" required>
        </div>
        <div class="field">
          <label for="friend-company">Cég neve <span class="friend-optional">OPCIONÁLIS</span></label>
          <input id="friend-company" name="company" type="text" maxlength="160" autocomplete="organization" placeholder="Cégnév">
        </div>
        <div class="field field-wide">
          <label for="friend-url">Meghívó céloldala</label>
          <input id="friend-url" name="url" type="url" inputmode="url" maxlength="512" autocomplete="url" placeholder="https://…" aria-describedby="friend-url-note">
          <p class="field-note" id="friend-url-note">Új országhoz megosztás előtt érvényes HTTPS-címet kell megadni. Ne ossz meg még nem ellenőrzött címet.</p>
        </div>
      </div>

      <div class="friend-preview-block">
        <label for="friend-preview">Üzenet előnézete</label>
        <textarea id="friend-preview" name="preview" rows="6" readonly aria-readonly="true" placeholder="Az összeállított meghívó itt jelenik meg."></textarea>
      </div>

      <div class="friend-disclosure" role="note">
        <span class="friend-disclosure-mark" aria-hidden="true">i</span>
        <p>Ez kézzel megosztott meghívó: nincs automatikus címzettküldés vagy csomagaktiválás. A meghívóban szereplő célcím nem nevezi át a már működő oldalakat. A mezők csak a memóriában maradnak, API-ba nem kerülnek, és a helyi tárolót nem módosítják.</p>
      </div>

      <div class="friend-actions">
        <button class="button button-primary" id="friend-copy" type="button">Szöveg másolása</button>
        <div class="friend-share-options" aria-label="Meghívó kézi megosztása">
          <a class="button button-outline" id="friend-whatsapp" href="#" target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a class="button button-outline" id="friend-viber" href="#" rel="noopener">Viber</a>
          <a class="button button-outline" id="friend-mail" href="#">E-mail</a>
        </div>
        <button class="button button-subtle friend-native-share" id="friend-share" type="button">Megosztás…</button>
      </div>
      <p class="friend-channel-note">A Viber használatához telepített alkalmazás szükséges; ha nem érhető el, másold ki a szöveget.</p>
      <div class="friend-status" id="friend-status" role="status" aria-live="polite"></div>
    </div>

    <aside class="friend-side-note" aria-label="Meghívó tudnivalói">
      <span class="eyebrow">02 / TE DÖNTESZ</span>
      <div class="friend-side-rule" aria-hidden="true"></div>
      <h3>Te választod meg, kinek és hogyan küldöd el.</h3>
      <p>A megosztási gombok a saját alkalmazásodat nyitják meg. A címzettet és a küldést te ellenőrzöd.</p>
      <span class="friend-side-caption">NINCS HÁTTÉRBEN KÜLDÉS</span>
    </aside>
  </div>
</section>
