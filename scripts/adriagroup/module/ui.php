<?php
/** ADRIAGROUP owner control room. The controller supplies the state through its GET response. */
$assetPrefix = isset($assetPrefix) ? (string) $assetPrefix : '../services/adriagroup/';
$escapedAssetPrefix = htmlspecialchars($assetPrefix, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?>
<link rel="stylesheet" href="<?= $escapedAssetPrefix ?>module/ui.css">
<main class="control-room" id="adriagroup-app" aria-live="polite">
  <header class="masthead">
    <a class="brand-lockup" href="#" aria-label="ADRIAGROUP vezérlőpult">
      <span class="brand-mark" aria-hidden="true">A</span>
      <span class="brand-name">ADRIA<span>GROUP</span></span>
    </a>
    <div class="mast-meta"><span class="status-pip" aria-hidden="true"></span> TULAJDONOSI VEZÉRLŐPULT</div>
    <button class="button button-quiet is-hidden" id="logout-button" type="button">Kijelentkezés</button>
  </header>

  <section class="brand-rail" aria-label="A csoport piacterei">
    <span>SZAKMESTER</span><span>BERABER</span><span>MASTERBUN</span><span>MANITASPRO</span><span>MOJMAJSTOR</span>
  </section>
  <div class="blueprint-rule" aria-hidden="true"></div>

  <section class="notice notice-warning is-hidden" id="migration-notice" role="status">
    <span class="notice-icon" aria-hidden="true">!</span>
    <div><strong>A kezelőfelület még nincs konfigurálva.</strong><p>Az országos fiókok és beállítások forrása nem érhető el. A meglévő belépések változatlanok.</p></div>
  </section>
  <section class="notice notice-warning is-hidden source-warning" id="source-warning" role="alert">
    <span class="notice-icon" aria-hidden="true">!</span>
    <div><strong>Valós adatforrás-hiba</strong><p id="source-error-text"></p></div>
  </section>

  <section class="login-panel panel is-hidden" id="login-panel">
    <div class="eyebrow">PRIVÁT HOZZÁFÉRÉS <span> / 01</span></div>
    <h1>Tulajdonosi<br><em>belépés.</em></h1>
    <p class="intro">Ez a vezérlőpult kizárólag az ADRIAGROUP tulajdonosának készült.</p>
    <form id="login-form" class="stack-form">
      <label for="login-password">Tulajdonosi jelszó</label>
      <input id="login-password" name="password" type="password" autocomplete="current-password" required>
      <button class="button button-primary" type="submit">Belépés <span aria-hidden="true">↗</span></button>
    </form>
    <div class="form-message is-hidden" id="login-message" role="alert"></div>
  </section>

  <section class="workspace is-hidden" id="workspace">
    <div class="workspace-heading">
      <div><div class="eyebrow">CSOPORTFELÜGYELET <span> / OWNER</span></div><h1>Jó napot.<br><em>A rendszerek kézben.</em></h1></div>
      <div class="selected-country-block"><span class="eyebrow">KIVÁLASZTOTT PIAC</span><strong id="selected-country-label">—</strong><span class="live-status" id="country-live-status"></span><span class="storage-mode" id="storage-mode">Védett fájltárolás</span><a class="storage-link" href="adriagroup-nexus.php?view=database">MySQL-beállítások megtekintése</a></div>
    </div>
    <div class="country-strip" id="country-strip" aria-label="Ország kiválasztása"></div>
    <nav class="section-nav" aria-label="Vezérlőpult nézetek">
      <button type="button" class="nav-tab is-active" data-view="management">Felügyelet <span>01</span></button>
      <button type="button" class="nav-tab" data-view="mail">Postafiók és jogi szöveg <span>02</span></button>
      <button type="button" class="nav-tab" data-view="campaigns">Küldemények <span>03</span></button>
    </nav>
    <div id="global-message" class="form-message is-hidden" role="status"></div>

    <section class="view-panel" id="view-management" data-panel="management">
      <div class="section-heading"><div><div class="eyebrow">HOZZÁFÉRÉSEK</div><h2>Emberek &amp; jogosultságok</h2></div><p>Országonkénti operatív áttekintés. Ezen a felületen moderátori hozzáférés nincs.</p></div>
      <div class="people-grid">
        <article class="data-panel"><div class="panel-topline"><div><span class="eyebrow">01 / ADMINISZTRÁTOROK</span><h3>Adminok</h3></div><span class="count-badge" id="admin-count">0</span></div><div id="admins-list" class="person-list"></div></article>
        <article class="data-panel"><div class="panel-topline"><div><span class="eyebrow">02 / MODERÁCIÓ</span><h3>Moderátorok</h3></div><span class="count-badge" id="moderator-count">0</span></div><div id="moderators-list" class="person-list"></div></article>
      </div>
      <div class="info-band"><span class="info-symbol" aria-hidden="true">i</span><p>A fenti törlés csak a kiválasztott fiókot és annak hozzáférését szünteti meg. A weboldalak tartalma és a postafiók nem törlődik.</p></div>
    </section>

    <section class="view-panel is-hidden" id="view-mail" data-panel="mail">
      <div class="section-heading"><div><div class="eyebrow">KAPCSOLATI INFRASTRUKTÚRA</div><h2>Postafiók &amp; lábléc</h2></div><p>A titkokat soha nem töltjük vissza az űrlapba. Üres jelszómezővel a korábbi titok megmarad.</p></div>
      <div class="settings-layout">
        <form id="settings-form" class="data-panel settings-form">
          <div class="panel-topline"><div><span class="eyebrow">01 / KAPCSOLAT</span><h3>Mail szerver</h3></div><span class="mini-tag">TLS / TITKOSÍTVA</span></div>
          <div class="form-columns">
            <div class="field"><label for="imap_host">IMAP-kiszolgáló</label><input id="imap_host" name="imap_host" autocomplete="off"></div>
            <div class="field"><label for="imap_port">IMAP-port</label><input id="imap_port" name="imap_port" inputmode="numeric"></div>
            <div class="field"><label for="imap_user">IMAP-felhasználó</label><input id="imap_user" name="imap_user" autocomplete="username"></div>
            <div class="field"><label for="imap_password">IMAP-jelszó</label><input id="imap_password" name="imap_password" type="password" autocomplete="new-password" placeholder="Üresen hagyva változatlan"></div>
            <div class="field"><label for="smtp_host">SMTP-kiszolgáló</label><input id="smtp_host" name="smtp_host" autocomplete="off"></div>
            <div class="field"><label for="smtp_port">SMTP-port</label><input id="smtp_port" name="smtp_port" inputmode="numeric"></div>
            <div class="field"><label for="smtp_user">SMTP-felhasználó</label><input id="smtp_user" name="smtp_user" autocomplete="username"></div>
            <div class="field"><label for="smtp_password">SMTP-jelszó</label><input id="smtp_password" name="smtp_password" type="password" autocomplete="new-password" placeholder="Üresen hagyva változatlan"></div>
            <div class="field field-wide"><label for="from_email">Feladó e-mail-címe</label><input id="from_email" name="from_email" type="email" autocomplete="email"></div>
          </div>
          <div class="form-divider"><span class="eyebrow">02 / NYILVÁNOS KAPCSOLAT</span></div>
          <div class="form-columns">
            <div class="field"><label for="phone">Telefonszám</label><input id="phone" name="phone" type="tel"></div>
            <div class="field"><label for="messenger_url">Messenger-hivatkozás</label><input id="messenger_url" name="messenger_url" type="url"></div>
            <div class="field field-wide"><label for="tiktok_url">TikTok-hivatkozás</label><input id="tiktok_url" name="tiktok_url" type="url"></div>
            <div class="field field-wide"><label for="legal_disclaimer">Jogi nyilatkozat <span class="required-mark">SZERKESZTHETŐ</span></label><textarea id="legal_disclaimer" name="legal_disclaimer" rows="5"></textarea><p class="field-note">A nyilatkozatot külön is elmentheted, így előbb a levelezési fiókot állíthatod be. Előnézethez és küldéshez kötelező; ezt a szerver ellenőrzi.</p></div>
          </div>
          <div class="form-actions"><span class="form-hint">Beállítások csak a kiválasztott piactérre érvényesek.</span><button class="button button-primary" type="submit">Beállítások mentése <span aria-hidden="true">↗</span></button></div>
        </form>
        <aside class="data-panel mailbox-card"><span class="eyebrow">03 / LEVÉLFIGYELŐ</span><h3>Postafiók-állapot</h3><div class="mail-count" id="mail-count">—</div><p id="mail-status">Állapot betöltése…</p><div class="mail-meta"><span>UTOLSÓ ELLENŐRZÉS</span><time id="mail-checked">—</time></div><button class="button button-outline" id="refresh-mail" type="button">Ellenőrzés most</button></aside>
      </div>
    </section>

    <section class="view-panel is-hidden" id="view-campaigns" data-panel="campaigns">
      <div class="section-heading"><div><div class="eyebrow">KAMPÁNYKÖZPONT</div><h2>Üzenetküldés</h2></div><p>Küldés előtt mindig ellenőrizd a címzettek tényleges számát, majd nézd át a levél HTML-előnézetét.</p></div>
      <div class="campaign-layout">
        <div class="data-panel campaign-compose">
          <div class="panel-topline"><div><span class="eyebrow">01 / ÚJ LEVÉL</span><h3>Kampány összeállítása</h3></div></div>
          <form id="campaign-form" class="stack-form">
            <div class="field"><label for="campaign-purpose">Küldemény típusa</label><select id="campaign-purpose" name="purpose"><option value="operational">Működési / szolgáltatási értesítés</option><option value="marketing">Marketing</option></select></div>
            <div class="field"><label for="campaign-subject">Tárgy</label><input id="campaign-subject" name="subject" required maxlength="250"></div>
            <div class="field"><label for="campaign-body">Üzenet</label><textarea id="campaign-body" name="body" rows="8" required></textarea></div>
            <div class="form-actions"><span class="form-hint">Előnézet és címzettszám kötelező.</span><button class="button button-outline" type="button" id="preview-campaign">Címzettek és előnézet</button></div>
          </form>
        </div>
        <aside class="data-panel recipient-panel">
          <span class="eyebrow">02 / CÍMZETTEK</span><div class="recipient-count" id="recipient-count">—</div><p id="recipient-message">Kérj címzett-előnézetet a valós szám megjelenítéséhez.</p>
          <div class="preview-frame-wrap is-hidden" id="campaign-preview-wrap"><span class="eyebrow">HTML-ELŐNÉZET · SZIGORÚAN ELKÜLÖNÍTVE</span><iframe id="campaign-preview-frame" title="Küldemény HTML-előnézete" sandbox=""></iframe></div>
          <label class="confirm-check is-hidden" id="campaign-confirm-wrap"><input type="checkbox" id="campaign-confirm"><span>Átnéztem a címzettek számát és a levél tartalmát. Küldésre jóváhagyom.</span></label>
          <button class="button button-primary button-full" id="send-campaign" type="button" disabled>Kampány küldése</button>
        </aside>
      </div>
      <div class="data-panel direct-mail-panel"><div class="panel-topline"><div><span class="eyebrow">03 / EGYEDI LEVÉL</span><h3>Küldés egy címzettnek</h3></div></div>
        <form id="direct-form" class="direct-form"><div class="field"><label for="direct-to">Címzett</label><input id="direct-to" name="to" type="email" required></div><div class="field"><label for="direct-subject">Tárgy</label><input id="direct-subject" name="subject" required></div><div class="field field-wide"><label for="direct-body">Üzenet</label><textarea id="direct-body" name="body" rows="4" required></textarea></div><div class="field-wide form-actions"><span class="form-hint">Előnézetet küldés előtt kérünk.</span><button class="button button-outline" type="button" id="preview-direct">Levél előnézete</button><button class="button button-primary" type="submit" id="send-direct" disabled>Küldés</button></div></form>
        <div class="preview-frame-wrap is-hidden" id="direct-preview-wrap"><span class="eyebrow">LEVÉL-ELŐNÉZET</span><iframe id="direct-preview-frame" title="Egyedi levél HTML-előnézete" sandbox=""></iframe></div>
      </div>
      <div class="data-panel campaign-records-panel">
        <div class="panel-topline"><div><span class="eyebrow">04 / KÜLDÉSI NAPLÓ</span><h3>Folyamatban lévő és korábbi kampányok</h3></div></div>
        <div id="campaign-records" class="campaign-records"><p class="empty-note">Kampányadatok betöltése…</p></div>
      </div>
    </section>
  </section>

  <section class="loading-state" id="loading-state"><span class="loader-line"></span><span>Kapcsolódás a vezérlőpulthoz…</span></section>
  <div class="toast-region" id="toast-region" aria-live="assertive"></div>
  <footer class="page-footer"><span>ADRIAGROUP <i>—</i> PRIVÁT TULAJDONOSI FELÜLET</span><span>CONTROL / <b>01</b></span></footer>
</main>

<dialog class="confirm-dialog" id="delete-dialog" aria-labelledby="delete-title">
  <form method="dialog" class="dialog-close-form"><button class="icon-close" aria-label="Bezárás" value="cancel">×</button></form>
  <span class="eyebrow warning-eyebrow">VISSZAFORDÍTHATATLAN MŰVELET</span><h2 id="delete-title">Fiók törlése</h2>
  <p id="delete-explanation">Csak a kiválasztott fiók és annak hozzáférése törlődik. A weboldal tartalma és a postafiók megmarad.</p>
  <label for="delete-confirmation">A megerősítéshez írd be pontosan a megjelenített e-mail-címet vagy belépési nevet:</label><strong class="confirm-email" id="delete-email"></strong>
  <input id="delete-confirmation" autocomplete="off" spellcheck="false">
  <div class="dialog-actions"><button class="button button-quiet" id="cancel-delete" type="button">Mégse</button><button class="button button-danger" id="confirm-delete" type="button" disabled>Fiók törlése</button></div>
</dialog>
<script src="<?= $escapedAssetPrefix ?>module/ui.js" defer></script>
