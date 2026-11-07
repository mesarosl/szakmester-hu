<?php
declare(strict_types=1);


/* OWNER_SECTION_REVIEW */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
ob_start(static function(string $html):string {
 if(stripos($html,"</body>")===false||str_contains($html,"data-section-review-loader"))return $html;
 $tag='<script defer data-section-review-loader src="/js/section-review.js?v=hu-labels-off-20261102"></script>';
 return str_ireplace("</body>",$tag."</body>",$html);
});
header('Cache-Control: no-store, private, max-age=0');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; font-src 'self'; form-action 'self'; base-uri 'self'; frame-ancestors 'none'");
?>
<!doctype html>
<html lang="hu">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow, noarchive">
  <meta name="referrer" content="no-referrer">
  <title>Gyakorlóteszt-eredmények | Szakmester.hu</title>
  <link rel="icon" type="image/svg+xml" href="./favicon.svg?v=letters-2">
  <link rel="stylesheet" href="./css/worker-quiz-results-v1.css">
  <script src="./js/worker-quiz-results-v1.js" defer></script>
</head>
<body>
  <main class="wr-shell">
    <header class="wr-topbar">
      <a class="wr-brand" href="./#/allasborze-allashirdetesek-allas-kereses" aria-label="Szakmester.hu – munkakeresők">
        <span class="wr-brand-mark" aria-hidden="true">SZ</span>
        <span>Szakmester<span class="wr-brand-dot">.</span>hu</span>
      </a>
      <a class="wr-back-link" href="./#/allasborze-allashirdetesek-allas-kereses">Vissza a munkakeresőkhöz <span aria-hidden="true">↗</span></a>
    </header>

    <section class="wr-intro" aria-labelledby="page-title">
      <div class="wr-intro-copy">
        <p class="wr-eyebrow">Munkakeresői fiók <span></span> Saját eredményeid</p>
        <h1 id="page-title">A gyakorlásod.<br><em>A te döntésed.</em></h1>
        <p class="wr-lede">Itt kezelheted a gyakorlóteszteken elért eredményeidet. Csak azt mutatjuk meg másoknak, amit te külön közzéteszel.</p>
      </div>
      <div class="wr-intro-note">
        <span class="wr-note-index">01 / 02</span>
        <strong>Nem bizonyítvány.</strong>
        <p>Az eredmény gyakorlási visszajelzés; nem igazol képesítést vagy szakmai alkalmasságot.</p>
      </div>
    </section>

    <div class="wr-layout">
      <section class="wr-main-panel" aria-labelledby="results-title">
        <div class="wr-panel-head">
          <div>
            <p class="wr-section-kicker">Saját fiók</p>
            <h2 id="results-title">Eredményeim</h2>
          </div>
          <a class="wr-practice-link" href="./#/allasborze-allashirdetesek-allas-kereses">Gyakorlás <span aria-hidden="true">↗</span></a>
        </div>

        <div id="account-summary" class="wr-account-summary" hidden>
          <span class="wr-avatar" id="account-initials" aria-hidden="true"></span>
          <span class="wr-account-name" id="account-name"></span>
          <button type="button" class="wr-text-button" id="logout-button">Kilépés</button>
        </div>

        <div id="result-alert" class="wr-alert" role="status" aria-live="polite" hidden></div>
        <div id="results-region" aria-live="polite" aria-busy="true">
          <div class="wr-skeleton-list" aria-label="Eredmények betöltése">
            <div class="wr-skeleton"></div><div class="wr-skeleton"></div>
          </div>
        </div>

        <div class="wr-publication-note">
          <span class="wr-note-symbol" aria-hidden="true">i</span>
          <p>A közzétett eredmény kizárólag akkor jelenik meg, ha a profilod adminisztrátori jóváhagyása és a profilod közzététele is megtörtént. Ez önmagában nem aktiválja a profilodat vagy a hirdetéseidet; a szolgáltatás indulás előtti szünetét sem írja felül.</p>
        </div>
      </section>

      <aside class="wr-side-column">
        <section class="wr-auth-panel" id="auth-panel" aria-labelledby="auth-title">
          <p class="wr-section-kicker">Biztonságos hozzáférés</p>
          <h2 id="auth-title">Saját fiók</h2>
          <p class="wr-auth-intro">Jelentkezz be az eredmények megtekintéséhez és kezeléséhez.</p>

          <div id="auth-alert" class="wr-alert" role="status" aria-live="polite" hidden></div>

          <div id="auth-switch" class="wr-auth-switch" role="group" aria-label="Fiókművelet">
            <button type="button" class="wr-switch-button is-active" data-auth-view="login" aria-pressed="true">Belépés</button>
            <button type="button" class="wr-switch-button" data-auth-view="register" aria-pressed="false">Regisztráció</button>
          </div>

          <form id="login-form" class="wr-form" novalidate>
            <label for="login-email">E-mail-cím</label>
            <input id="login-email" name="email" type="email" autocomplete="email" required>
            <label for="login-password">Jelszó</label>
            <input id="login-password" name="password" type="password" autocomplete="current-password" required>
            <button class="wr-button wr-button-primary" type="submit">Belépés a fiókba <span aria-hidden="true">→</span></button>
            <button class="wr-inline-button" type="button" data-auth-view="forgot">Elfelejtetted a jelszavad?</button>
          </form>

          <form id="register-form" class="wr-form" hidden novalidate>
            <div class="wr-name-fields">
              <div><label for="register-first">Keresztnév</label><input id="register-first" name="firstName" autocomplete="given-name" required></div>
              <div><label for="register-last">Vezetéknév</label><input id="register-last" name="lastName" autocomplete="family-name" required></div>
            </div>
            <label for="register-email">E-mail-cím</label>
            <input id="register-email" name="email" type="email" autocomplete="email" required>
            <label for="register-phone">Telefonszám</label>
            <input id="register-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="40" pattern="[+0-9(). /-]+" title="Számjegyeket és a + ( ) / - írásjeleket használhatod." placeholder="+36 30 123 4567" required>
            <label for="register-county">Vármegye</label>
            <select id="register-county" name="county" autocomplete="address-level1" required>
              <option value="">Válassz vármegyét</option>
              <option value="Budapest">Budapest</option>
              <option value="Baranya">Baranya</option>
              <option value="Bács-Kiskun">Bács-Kiskun</option>
              <option value="Békés">Békés</option>
              <option value="Borsod-Abaúj-Zemplén">Borsod-Abaúj-Zemplén</option>
              <option value="Csongrád-Csanád">Csongrád-Csanád</option>
              <option value="Fejér">Fejér</option>
              <option value="Győr-Moson-Sopron">Győr-Moson-Sopron</option>
              <option value="Hajdú-Bihar">Hajdú-Bihar</option>
              <option value="Heves">Heves</option>
              <option value="Jász-Nagykun-Szolnok">Jász-Nagykun-Szolnok</option>
              <option value="Komárom-Esztergom">Komárom-Esztergom</option>
              <option value="Nógrád">Nógrád</option>
              <option value="Pest">Pest</option>
              <option value="Somogy">Somogy</option>
              <option value="Szabolcs-Szatmár-Bereg">Szabolcs-Szatmár-Bereg</option>
              <option value="Tolna">Tolna</option>
              <option value="Vas">Vas</option>
              <option value="Veszprém">Veszprém</option>
              <option value="Zala">Zala</option>
            </select>
            <label for="register-city">Település <span class="wr-label-hint">nem kötelező</span></label>
            <input id="register-city" name="city" type="text" autocomplete="address-level2" maxlength="100">
            <label for="register-password">Jelszó <span class="wr-label-hint">legalább 12 karakter</span></label>
            <input id="register-password" name="password" type="password" autocomplete="new-password" minlength="12" required>
            <button class="wr-button wr-button-primary" type="submit">Fiók létrehozása <span aria-hidden="true">→</span></button>
            <p class="wr-form-footnote">A regisztráció után e-mailben erősítsd meg a címedet. A telefonszám és a lakóhely a fiók adata marad; megadása nem teszi közzé a profilodat.</p>
          </form>

          <form id="forgot-form" class="wr-form" hidden novalidate>
            <p class="wr-form-copy">Add meg a fiókod e-mail-címét. Ha tartozik hozzá fiók, elküldjük a jelszó-megújítás módját.</p>
            <label for="forgot-email">E-mail-cím</label>
            <input id="forgot-email" name="email" type="email" autocomplete="email" required>
            <button class="wr-button wr-button-primary" type="submit">Megújító hivatkozás kérése <span aria-hidden="true">→</span></button>
            <button class="wr-inline-button" type="button" data-auth-view="login">Vissza a belépéshez</button>
          </form>

          <form id="verify-form" class="wr-form wr-token-form" hidden novalidate>
            <p class="wr-form-copy">A fiók használatához erősítsd meg az e-mail-címedet. A hivatkozás egyszer használható.</p>
            <button class="wr-button wr-button-primary" type="submit">E-mail-cím megerősítése <span aria-hidden="true">→</span></button>
          </form>

          <form id="reset-form" class="wr-form" hidden novalidate>
            <p class="wr-form-copy">Adj meg egy új, legalább 12 karakteres jelszót.</p>
            <label for="reset-password">Új jelszó</label>
            <input id="reset-password" name="newPassword" type="password" autocomplete="new-password" minlength="12" required>
            <button class="wr-button wr-button-primary" type="submit">Jelszó megújítása <span aria-hidden="true">→</span></button>
          </form>
        </section>

        <section class="wr-privacy-card" aria-labelledby="privacy-title">
          <div class="wr-privacy-top"><span>02</span><span class="wr-privacy-rule"></span><span>PRIVÁT ALAPÉRTELMEZÉS</span></div>
          <h2 id="privacy-title">Nincs közzététel, nincs hátrány.</h2>
          <p>Az eredményed magánjellegű marad, amíg te magad másként nem döntesz. A tesztek kihagyása vagy az eredmények elrejtése nem jár negatív jelzéssel.</p>
          <a href="./#/allasborze-allashirdetesek-allas-kereses">Vissza a gyakorláshoz <span aria-hidden="true">↗</span></a>
        </section>
      </aside>
    </div>
    <footer class="wr-footer"><span>Szakmester.hu</span><span>Gyakorlás, a saját tempódban.</span></footer>
  </main>
</body>
</html>
