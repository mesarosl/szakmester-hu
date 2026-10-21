<?php
require_once __DIR__ . '/php/registration-page-gate.php';

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
?>
<!doctype html>
<html lang="hu">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Munkakereső jelentkezés | Szakmester.hu</title>
  <meta name="description" content="Adja meg, milyen munkát és hol vállalna. A profil kizárólag adminisztrátori jóváhagyás után jelenhet meg.">
  <link rel="stylesheet" href="/css/worker-register-live-v2.css">
  <link rel="stylesheet" href="/css/advertiser-details-v1.css">
  <script defer src="/js/advertiser-details-v1.js"></script>
  <script defer src="/js/hu-worker-intake-bridge.js?v=1"></script>
  <script defer src="/js/worker-register-live-v2.js"></script>
<link rel="stylesheet" href="/css/public-launch-v1.css?v=public-code-gate-final-20261008">
<script defer src="/js/public-launch-v1.js?v=hu-open-543b883b7f92"></script>
<script defer data-master-new-advertisers src="/js/master-new-advertisers.js?v=master-stats-20261021"></script>
</head>
<body>
  <header class="register-header">
    <a class="register-brand" href="/">SZAK<span>MESTER</span><small>.HU</small></a>
    <nav aria-label="Fő navigáció"><a href="/munkat-keresok">Munkát keresők</a><a href="/">Főoldal</a></nav>
  </header>
  <main class="register-main">
    <section class="register-intro">
      <p class="register-kicker">MUNKÁT KERESŐK / JELENTKEZÉS</p>
      <h1>Keress munkát a saját feltételeid szerint.</h1>
      <p>A fiók és a munkakeresés díjmentes. A hirdetésfeladás és a nyilvános profil adminisztrátori ellenőrzést igényel. A szakmester.hu nem közvetít és nem vállal díjat vagy szerződéses kötelezettséget a felek helyett.</p>
      <p class="register-notice"><strong>Fontos:</strong> az e-mailes regisztráció és a hirdetések beküldése elindult. A munkakeresői profil csak adminisztrátori jóváhagyás után jelenhet meg.</p>
    </section>
    <div class="register-card">
      <section id="worker-auth" class="register-section" aria-labelledby="worker-auth-title">
        <h2 id="worker-auth-title">Munkakeresői fiók</h2>
        <p class="register-help">Valós névvel és e-mail-címmel regisztrálj. A regisztráció díjmentes; a valódi nevedet és elérhetőségedet nem tesszük a nyilvános profilra.</p>
        <div class="register-auth-actions" id="worker-auth-actions">
          <button type="button" data-auth-mode="login" aria-pressed="true">Belépés</button>
          <button type="button" data-auth-mode="register" aria-pressed="false">Fiók létrehozása</button>
          <button type="button" data-auth-mode="reset-request" aria-pressed="false">Elfelejtett jelszó</button>
        </div>
        <form id="worker-login" class="worker-auth-form" novalidate>
          <label>E-mail-cím <input name="email" type="email" autocomplete="username" maxlength="200" required></label>
          <label>Jelszó <input name="password" type="password" autocomplete="current-password" required></label>
          <button type="submit">Belépés</button>
        </form>
        <form id="worker-register" class="worker-auth-form" hidden novalidate>
          <div class="register-grid">
            <label>Valódi vezetéknév <input name="lastName" autocomplete="family-name" maxlength="80" required></label>
            <label>Valódi keresztnév <input name="firstName" autocomplete="given-name" maxlength="80" required></label>
            <label>E-mail-cím <input name="email" type="email" autocomplete="email" maxlength="200" required></label>
            <label>Telefonszám <input name="phone" type="tel" autocomplete="tel" maxlength="40" required></label>
            <label>Lakóhely megyéje <select name="county" autocomplete="address-level1" required><option value="">Válassz megyét</option></select></label>
            <label>Település <input name="city" autocomplete="address-level2" maxlength="100" required></label>
            <label>Jelszó <input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required><small>Legalább 12 karakter.</small></label>
            <label>Jelszó ismét <input name="passwordConfirm" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></label>
          </div>
          <button type="submit">Ingyenes fiók létrehozása</button>
        </form>
        <form id="worker-reset-request" class="worker-auth-form" hidden novalidate>
          <label>Regisztrált e-mail-cím <input name="email" type="email" autocomplete="email" maxlength="200" required></label>
          <button type="submit">Jelszó-visszaállító levél kérése</button>
        </form>
        <form id="worker-reset" class="worker-auth-form" hidden novalidate>
          <label>Új jelszó <input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></label>
          <label>Új jelszó ismét <input name="passwordConfirm" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></label>
          <button type="submit">Jelszó mentése</button>
        </form>
        <form id="worker-verify" class="worker-auth-form" hidden novalidate>
          <p class="register-help">A belépéshez erősítsd meg az e-mail-címedet a levélben kapott kóddal.</p>
          <label>Ellenőrző kód <input name="token" autocomplete="one-time-code" maxlength="160" required></label>
          <button type="submit">E-mail-cím megerősítése</button>
        </form>
        <p id="worker-auth-message" class="register-message" role="status" aria-live="polite" hidden></p>
        <p id="worker-auth-error" class="register-message register-message--error" role="alert" aria-live="assertive" hidden></p>
        <div id="worker-session" class="register-session" hidden>
          <p id="worker-session-name"></p>
          <button id="worker-logout" type="button">Kilépés</button>
        </div>
      </section>
      <form id="worker-registration" class="register-form" hidden novalidate>
        <div class="register-section">
          <h2>1. Kapcsolattartási adatok – csak nekünk</h2>
          <p class="register-help">A valódi neved és a fiók személyes e-mail-címe privát marad. A külön, kifejezett hozzájárulással megadott nyilvános kapcsolati adatokat a lentebbi adatlap kezeli.</p>
          <p id="worker-account-identity" class="register-identity"></p>
          <div class="register-grid">
            <label>Telefonszám <input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>
            <label>Lakóhely megyéje <select name="county" required><option value="">Válassz megyét</option></select></label>
            <label>Település <input name="city" autocomplete="address-level2" maxlength="100" required></label>
            <label>Életkor <input name="age" type="number" min="16" max="99" step="1" inputmode="numeric" required><small>Csak a megadott életkor jelenik meg a hirdetésben.</small></label>
          </div>
        </div>
        <div class="register-section">
          <h2>2. Hogyan jelenjen meg a neved?</h2>
          <fieldset class="register-options register-options--stack">
            <legend>Nyilvános megjelenés</legend>
            <label><input type="radio" name="visibilityMode" value="anonymous" checked> Névtelenül – a valódi nevem nem látszik</label>
            <label><input type="radio" name="visibilityMode" value="named"> Választott névvel – például „Ilona 26”, vezetéknév nélkül</label>
          </fieldset>
          <label id="worker-display-name-wrap" class="register-block" hidden>Nyilvánosan megjelenő keresztnév vagy becenév
            <input name="displayName" maxlength="60" autocomplete="nickname" placeholder="Például Ilona 26">
          </label>
          <p class="register-privacy-warning"><strong>Ne írj nyilvános mezőbe</strong> telefonszámot, e-mail-címet, pontos címet, okmányadatot vagy más személyes adatot. Önéletrajzot nem lehet feltölteni.</p>
          <fieldset class="register-options register-options--stack">
            <legend>Profilkép vagy ikon</legend>
            <p class="register-help">Válassz egy képet vagy egyet a 20 ikon közül.</p>
            <label class="register-block">Egy kép feltöltése (nem kötelező)
              <input id="worker-photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="worker-photo-help">
            </label>
            <small id="worker-photo-help">Legfeljebb 2 MB; JPG, PNG vagy WebP. GIF, SVG és dokumentum nem fogadható el.</small>
            <button id="worker-clear-photo" type="button" hidden>Fénykép törlése és ikon választása</button>
            <div id="worker-icon-grid" class="register-icon-grid" role="radiogroup" aria-label="Választható profilikonok"></div>
            <p id="worker-photo-status" class="register-help" role="status" aria-live="polite"></p>
          </fieldset>
        </div>
        <div class="register-section">
          <h2>3. Milyen munkát keresel?</h2>
          <p class="register-help">Válaszd ki a korábbi tapasztalataidat és a munkát, amit most keresel. Előzmény nélkül a korábbi kategóriák üresen is maradhatnak.</p>
          <fieldset class="register-options register-options--scroll">
            <legend>Korábban ezekben a kategóriákban dolgoztam <small>(nem kötelező)</small></legend>
            <div id="worker-experience-categories" class="register-check-grid" role="group" aria-label="Korábban végzett kategóriák"><p>Kategóriák betöltése…</p></div>
          </fieldset>
          <fieldset class="register-options register-options--scroll">
            <legend>Ezekben a kategóriákban szeretnék dolgozni</legend>
            <div id="worker-desired-categories" class="register-check-grid" role="group" aria-label="Keresett munkakategóriák"><p>Kategóriák betöltése…</p></div>
          </fieldset>
          <div id="worker-subcategories" class="register-grid register-subcategories"></div>
          <fieldset class="register-options">
            <legend>Milyen formában keresel munkát?</legend>
            <label><input type="checkbox" name="workTypes" value="full"> Teljes munkaidő</label>
            <label><input type="checkbox" name="workTypes" value="part"> Részmunkaidő</label>
            <label><input type="checkbox" name="workTypes" value="occasional"> Alkalmi munka</label>
            <label><input type="checkbox" name="workTypes" value="side"> Mellékállás</label>
          </fieldset>
          <label class="register-block">Munkakeresői helyzet
            <select name="workerStatus" required>
              <option value="">Válassz</option>
              <option value="student">Tanuló</option>
              <option value="retired">Nyugdíjas</option>
              <option value="other">Egyéb munkakereső</option>
            </select>
          </label>
          <label class="register-check register-change"><input type="checkbox" name="careerChange"> Új munkaterületen szeretnék elhelyezkedni</label>
          <label class="register-block">Rövid bemutatkozás és a keresett feladat
            <textarea name="bio" rows="5" minlength="200" maxlength="800" required aria-describedby="worker-bio-hint worker-bio-count" placeholder="Írd le, miben van tapasztalatod, milyen munkát keresel, és mit tudsz vállalni."></textarea>
          </label>
          <small id="worker-bio-hint">Legalább 200, legfeljebb 800 karakter. Ne tedd bele az elérhetőségeidet vagy okmányaid adatait.</small>
          <span id="worker-bio-count" class="register-counter" aria-live="polite">0 / 800</span>
        </div>
        <div class="register-section">
          <h2>4. Hol keresel munkát?</h2>
          <p class="register-help">Jelenleg Magyarország, Ausztria és Németország választható célország. Ausztriai vagy németországi munkakereséshez német bemutatkozást is adj meg. A célország megjelölése önmagában nem teszi közzé a profilodat másik oldalon: a külföldi megjelenés csak akkor lehetséges, ha az adott ország listája elérhető, és a nyelvi változat külön jóváhagyást kap. Más országokat most nem tudunk közzétenni.</p>
          <fieldset class="register-options register-options--scroll">
            <legend>Célországok</legend>
            <div id="worker-countries" class="register-check-grid" role="group" aria-label="Munkakeresési célországok"><p>Országok betöltése…</p></div>
          </fieldset>
          <fieldset class="register-options register-options--scroll" id="worker-counties-field" hidden>
            <legend>Magyarországi munkavégzési megyék <small>(nem kötelező)</small></legend>
            <div id="worker-counties" class="register-check-grid" role="group" aria-label="Magyarországi munkavégzési megyék"></div>
          </fieldset>
          <div id="worker-translation-fields" class="register-grid"></div>
        </div>
        <div class="register-section register-section--last">
          <h2>5. Nyilvános profil jóváhagyás után</h2>
          <p class="register-help">A nyilvános profilban csak a választott név vagy anonim jelzés, az életkor, a szakmai kategóriák, a munkarend és az admin által jóváhagyott bemutatkozás jelenhet meg. A célország-választás nem jelent automatikus külföldi közzétételt. Az elérhetőségedet kizárólag te döntöd el, kinek adod meg.</p>
          <section class="register-section" aria-labelledby="worker-public-details-title">
            <h3 id="worker-public-details-title">Nyelvek és nyilvános elérhetőségek</h3>
            <p class="register-help">Csak a külön megadott és hozzájárulással megjelölt elérhetőségek kerülhetnek a jóváhagyott nyilvános adatlapra. A fiók személyes e-mail-címe és telefonszáma nem kerül át ide.</p>
            <div id="worker-advertiser-details"></div>
          </section>
          <label class="register-consent"><input type="checkbox" name="publicSearchConsent" required><span>Hozzájárulok, hogy az adminisztrátori jóváhagyás után a fent felsorolt nyilvános profiladatok megjelenjenek a munkakeresői listán. Tudomásul veszem, hogy a külföldi megjelenés nem automatikus: ahhoz az adott ország nyelvű bemutatkozásának és a célország listájának elérhetősége, valamint külön jóváhagyás szükséges. A fiókban megadott teljes nevem, személyes telefonszámom, e-mail-címem és lakóhelyem privát marad; a nyilvános kapcsolati adatokat kizárólag a külön adatlap hozzájárulásával teszem közzé. Önéletrajzot nem töltök fel.</span></label>
          <p class="register-help"><a href="/adatvedelem">Adatvédelmi tájékoztató</a> · Keresd meg közvetlenül a munkáltatót; a fizetést és a munkafeltételeket vele beszéld meg.</p>
          <div class="register-honeypot" aria-hidden="true"><label>Weboldal <input name="website" tabindex="-1" autocomplete="off"></label></div>
          <p id="worker-form-error" class="register-message register-message--error" role="alert" aria-live="assertive" hidden></p>
          <p id="worker-form-message" class="register-message" role="status" aria-live="polite" hidden></p>
          <button id="worker-submit" type="submit" disabled>Profil elküldése admin-jóváhagyásra</button>
        </div>
      </form>
      <div id="worker-success" class="register-success" role="status" hidden>
        <h2>Profilbeküldés fogadva.</h2>
        <p>A profilod adminisztrátori ellenőrzésre vár. A célország választása önmagában nem teszi közzé másik oldalon; külföldi megjelenéshez az adott ország listája és külön nyelvi jóváhagyás is szükséges.</p>
        <a href="/munkat-keresok">Vissza a munkát keresőkhöz</a>
      </div>
    </div>
  </main>
  <footer class="register-footer">SZAKMESTER.HU · <a href="/adatvedelem">Adatvédelem</a> · <a href="/kontakt">Kapcsolat</a></footer>
</body>
</html>