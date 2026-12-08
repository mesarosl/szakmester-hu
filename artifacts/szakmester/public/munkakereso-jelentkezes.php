<?php

/* OWNER_SECTION_REVIEW */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
ob_start(static function(string $html):string {
 if(stripos($html,"</body>")===false||str_contains($html,"data-section-review-loader"))return $html;
 $tag='<script defer data-section-review-loader src="/js/section-review.js?v=hu-labels-off-20261102"></script>';
 return str_ireplace("</body>",$tag."</body>",$html);
});
require_once __DIR__ . '/php/hu-live-launch.php';
if(!huLiveLaunchAccount(['master','worker','megrendelo']))require_once __DIR__ . '/php/registration-page-gate.php';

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
  <link rel="stylesheet" href="/css/worker-register-live-v1.css">
  <script defer src="/js/hu-worker-intake-bridge.js?v=account-contact-2"></script>
  <script defer src="/js/worker-register-live-v1.js?professions=3ad071706f5a&privacy=2"></script>
<link rel="stylesheet" href="/css/public-launch-v1.css?v=public-code-gate-final-20261008">
<script defer src="/js/public-launch-v1.js?v=hu-open-543b883b7f92"></script>
<link rel="stylesheet" href="/css/advertiser-details-v1.css?v=2"><script defer src="/js/advertiser-details-v1.js?v=owner-private-schedule-20261102"></script>
<script defer data-master-new-advertisers src="/js/master-new-advertisers.js?v=b7c24f540718"></script>
<link rel="stylesheet" href="/css/muse-form-helper.css?v=20261208-1">
</head>
<body>
  <header class="register-header">
    <a class="register-brand" href="/">SZAK<span>MESTER</span><small>.HU</small></a>
    <nav aria-label="Fő navigáció"><a href="/allasborze-allashirdetesek-allas-kereses">Munkát keresők</a><a href="/">Főoldal</a></nav>
  </header>
  <main class="register-main">
    <section class="register-intro">
      <p class="register-kicker">MUNKÁT KERESŐK / JELENTKEZÉS</p>
      <h1>Mutassa meg, milyen munkát vállalna.</h1>
      <p>Válassza ki a szakmáit, a munkavégzés formáját és helyét. A beküldött jelentkezés először az adminhoz kerül; nyilvános profil csak jóváhagyás után készül.</p>
    </section>
    <div class="register-card">
      <form id="worker-registration" novalidate>
        <div class="register-section">
          <h2>1. Kapcsolattartási adatok</h2>
          <p class="register-help">A hirdetés a saját fiókjához tartozik. A megkereséseket mindig Ön fogadja a saját e-mail-címén és telefonszámán; más személy belépése vagy külön regisztrációja nem szükséges.</p>
          <label class="register-block"><input type="checkbox" name="onBehalf"> Másnak, például egy ismerősömnek adom fel ezt az álláskeresői hirdetést.</label>
          <label class="register-block" hidden><input type="checkbox" name="subjectConsent"> Az érintett hozzájárult, hogy nevében feladjam a hirdetést és kezeljem az állásajánlatokat.</label>
          <p class="register-help">A telefonszám és az e-mail-cím nem kerül a nyilvános keresőbe. Ezen a felületen jelentkezést küld be, nem belépési fiókot hoz létre.</p>
          <div class="register-grid">
            <label>Vezetéknév <input name="lastName" autocomplete="family-name" maxlength="80" required></label>
            <label>Keresztnév <input name="firstName" autocomplete="given-name" maxlength="80" required></label>
            <label>Választott nyilvános név (nem kötelező) <input name="displayName" maxlength="100" placeholder="Becenév is lehet"></label>
            <label>Nyilvános profil ikonja<select name="publicProfileIcon" required><option value="">Válasszon ikont</option><?php for($icon=1;$icon<=20;$icon++):?><option value="worker-<?= str_pad((string)$icon,2,'0',STR_PAD_LEFT) ?>"><?= $icon ?>. profilikon</option><?php endfor;?></select></label>
            <label>Születési dátum <input type="date" name="birthDate" required></label><p>A születési dátum privát. A nyilvános hirdetésben csak az életkor (években) jelenik meg; a választott név és a nyilvános kapcsolatok nem kötelezők.</p>
            <label>E-mail-cím <input name="email" type="email" autocomplete="email" maxlength="200" required></label>
            <label>Telefonszám (nem kötelező) <input name="phone" type="tel" autocomplete="tel" maxlength="40"></label>
            <label>Lakóhely megyéje <select name="county" required><option value="">Válasszon megyét</option></select></label>
            <label>Település <input name="city" autocomplete="address-level2" maxlength="100" required></label>
          </div>
        </div>
        <div class="register-section">
          <h2>2. Milyen munkát keres?</h2>
          <p class="register-help">A szakmák a szakmester.hu jelenlegi kategóriáiból választhatók. A lista nem változik a jelentkezéstől.</p>
          <div class="register-grid">
            <label>Szakmai kategória <select name="category" required disabled><option value="">Kategóriák betöltése…</option></select></label>
            <label>Korábban végzett szakma (nem kötelező) <select name="experienceCategory"><option value="">Nincs kiválasztva</option></select></label>
            <label>Alkategória (nem kötelező) <select name="subcategory" disabled><option value="">Előbb válasszon kategóriát</option></select></label>
            <label>Munkavállalói helyzet
              <select name="workerStatus" required>
                <option value="">Válasszon</option>
                <option value="other">Egyéb munkakereső</option>
                <option value="student">Tanuló</option>
                <option value="retired">Nyugdíjas</option>
              </select>
            </label>
          </div>
          <fieldset class="register-options">
            <legend>Milyen formában vállal munkát? <small>(több lehetőség választható)</small></legend>
            <label><input type="checkbox" name="workTypes" value="full"> Teljes munkaidő</label>
            <label><input type="checkbox" name="workTypes" value="part"> Részmunkaidő</label>
            <label><input type="checkbox" name="workTypes" value="side"> Mellékállás</label>
            <label><input type="checkbox" name="workTypes" value="occasional"> Alkalmi munka</label>
          </fieldset>
          <label class="register-block">Milyen munkát szeretne végezni?
            <textarea name="bio" rows="4" minlength="200" maxlength="1500" required placeholder="Legalább 200 karakterben írja le, milyen feladatokat vállalna."></textarea>
          </label>
          <label class="register-block">Tapasztalat (nem kötelező)
            <textarea name="experienceDescription" rows="3" maxlength="3000" placeholder="Korábbi munkák, tapasztalatok..."></textarea>
          </label>
        </div>
        <div class="register-section">
          <h2>3. Hol vállal munkát?</h2>
          <p class="register-help">Válasszon legalább egy országot. Magyarországnál külön megadhatja a megyéket; ha nem jelöl meg megyét, az egész országot választja.</p>
          <fieldset class="register-options register-options--scroll">
            <legend>Országok</legend>
            <div id="worker-countries" class="register-check-grid" role="group" aria-label="Országok"><p>Országok betöltése…</p></div>
          </fieldset>
          <fieldset class="register-options register-options--scroll" id="worker-counties-field" hidden>
            <legend>Magyarországi megyék (nem kötelező)</legend>
            <div id="worker-counties" class="register-check-grid" role="group" aria-label="Magyarországi megyék"></div>
          </fieldset>
        </div>
        <div class="register-section register-section--last">
          <h2>4. Nyilvános profil jóváhagyás után</h2>
          <label class="register-consent"><input type="checkbox" name="publicSearchConsent" required><span>Hozzájárulok, hogy az admin jóváhagyása után a megjelenő nevem, megyém, szakmai és munkavállalási adataim, valamint a fenti bemutatkozásom a munkakeresők nyilvános keresőjében megjelenjenek. A telefonszámom, az e-mail-címem és a településem nem lesz látható.</span></label>
          <p class="register-help"><a href="/adatvedelem">Adatvédelmi tájékoztató</a> · A jelentkezés nem jelenik meg automatikusan, és nem hoz létre belépési fiókot.</p>
          <div class="register-honeypot" aria-hidden="true"><label>Weboldal <input name="website" tabindex="-1" autocomplete="off"></label></div>
          <p id="worker-form-message" class="register-message" role="alert" hidden></p>
          <button id="worker-submit" type="submit" disabled>Jelentkezés elküldése admin-jóváhagyásra</button>
        </div>
      </form>
      <div id="worker-success" class="register-success" role="status" hidden>
        <h2>Jelentkezése beérkezett.</h2>
        <p>Az adatai adminisztrátori jóváhagyásra várnak. Addig nem jelenik meg nyilvános profil.</p>
        <a href="/allasborze-allashirdetesek-allas-kereses">Vissza a munkát keresőkhöz</a>
      </div>
    </div>
  <section><p><a href="/advertiser-details.php?country=hu&amp;role=worker">Nyelvtudás és választott nyilvános elérhetőségek a saját fiókban</a></p><div data-advertiser-details data-country="hu" data-role="worker" data-locale="hu"></div></section>
</main>
  <footer class="register-footer">SZAKMESTER.HU · <a href="/adatvedelem">Adatvédelem</a> · <a href="/kontakt">Kapcsolat</a></footer>
<script defer data-hu-ad-controls src=/js/hu-ad-controls.js?owner-f28eff2c3dda></script>

<script defer data-muse-context="worker-profile" src="/js/muse-form-helper.js?v=20261208-1"></script>
</body>
</html>