<?php
declare(strict_types=1);
/* HU registration view. Included by registration.php after emailRegistrationContext(). */
if(!isset($context)||($context['country']??'')!=='hu'){http_response_code(404);exit;}
$huRole = isset($role) && in_array($role, ['master', 'worker', 'megrendelo'], true) ? $role : 'master';
$huBrand = isset($context['brand']) && is_string($context['brand']) ? $context['brand'] : 'Szakmester.hu';
$huHome = isset($home) && is_string($home) ? $home : '/';
$huRoleNames = ['master' => 'Szakember / Cég regisztráció', 'megrendelo' => 'Megbízás / Feladat hirdetése', 'worker' => 'Álláskeresői profil / Hirdetés'];
$huRoleDescriptions = [
    'master' => 'Vállalkozóknak és mestereknek, akik szolgáltatást kínálnak.',
    'megrendelo' => 'Magánszemélyeknek és cégeknek, akik elvégzendő munkára keresnek szakit.',
    'worker' => 'Munkavállalóknak, akik alkalmazotti állást keresnek.',
];
$huRoleName = $huRoleNames[$huRole];
$huEsc = static fn(string $v): string => htmlspecialchars($v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
?><!doctype html>
<html lang="hu">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Regisztráció · <?= $huEsc($huBrand) ?></title>
  <link rel="stylesheet" href="/css/common-registration-hu.css?v=account-activity-1">
  <link rel="stylesheet" href="/css/platform-shell-v1.css?v=public-frame-1360-1">
  <link rel="stylesheet" href="/css/registration-site-header.css?v=1">
  <script defer src="/js/common-registration-hu.js?v=account-activity-1"></script>
  <script defer src="/js/market-site-shell.js?v=sos-shared-20261102"></script>
</head>
<body data-role="<?= $huEsc($huRole) ?>">
  <div class="registration-site-header"><?php
    // Use the existing native site header, including its original wordmark and menus.
    // Its legacy inline font declaration is replaced by the scoped external CSS,
    // so the registration page keeps its strict Content Security Policy.
    $registrationHeader=file_get_contents(__DIR__.'/php/templates/market-site-header.html');
    if(!is_string($registrationHeader))throw new RuntimeException('A közös fejléc nem olvasható.');
    // Keep the native snapshot aligned with the current, published HU main menu.
    $registrationHeader=preg_replace('~<a\b[^>]*href="/(?:\#/)?szakember-kategoria-mester-kategoriak-mestersegek-leirasai/?\"[^>]*>Kategóriák</a>~u','',$registrationHeader);
    $registrationHeader=preg_replace('~<a\b([^>]*?)href="[^"]*"([^>]*?)>Munkát keresők</a>~u','<a $1href="/#/allasborze-allashirdetesek-allas-kereses"$2>Állásbörze</a>',$registrationHeader);
    $registrationHeader=str_replace('Mesterek hirdetései','Szakember hirdetések',$registrationHeader);
    echo preg_replace('/\sstyle="[^"]*"/u','',$registrationHeader);
  ?></div>
  <main class="page-shell">
    <section class="intro">
      <p class="eyebrow">Közös alapregisztráció</p>
      <h1>Regisztráció</h1>
      <p class="intro-copy">Ugyanazokkal az alapadatokkal csatlakozhat szakemberként, munkakeresőként vagy munkát kínálóként. Az itt megadott személyes adatok privát fiókadatok.</p>
      <nav class="role-nav registration-role-nav" aria-label="Regisztráció típusa">
        <?php foreach($huRoleNames as $choice=>$title):
          $choiceQuery=['role'=>$choice];
          if(($_GET['view']??'')==='form')$choiceQuery['view']='form';
        ?>
        <a href="?<?= $huEsc(http_build_query($choiceQuery)) ?>" data-role-choice="<?= $huEsc($choice) ?>" <?= $huRole === $choice ? 'aria-current="page"' : '' ?>>
          <strong class="registration-role-title"><?= $huEsc($title) ?></strong>
          <span class="registration-role-description"><?= $huEsc($huRoleDescriptions[$choice]) ?></span>
        </a>
        <?php endforeach; ?>
      </nav>
      <p class="role-caption">Most ezt választotta: <strong><?= $huEsc($huRoleName) ?></strong></p>
    </section>

    <div id="registration-status" class="notice" role="status" aria-live="polite"></div>
    <section id="registration-start" class="panel" hidden>
      <div class="section-heading"><span class="step-number">01</span><div><p class="eyebrow">Első lépés</p><h2>Hol érjük el?</h2></div></div>
      <form id="start-form" class="form-grid">
        <label class="field field-wide">E-mail-cím<input type="email" name="email" autocomplete="email" maxlength="200" required></label>
        <label class="consent-row field-wide"><input type="checkbox" name="consent" required><span>Elfogadom az <a href="/adatvedelem" target="_blank" rel="noopener noreferrer">adatvédelmi tájékoztatót</a>, és kérem a regisztrációs levél elküldését.</span></label>
        <button class="button button-primary field-wide" type="submit">Regisztrációs levél kérése</button>
      </form>
      <div class="divider"><span>már van fiókja?</span></div>
      <button id="show-login" class="text-button" type="button">Belépés e-mail-címmel</button>
    </section>

    <section id="login-panel" class="panel" hidden>
      <div class="section-heading"><span class="step-number">↗</span><div><p class="eyebrow">Visszatérés</p><h2>Belépés</h2></div></div>
      <form id="login-form" class="form-grid">
        <label class="field field-wide">E-mail-cím<input name="email" type="email" autocomplete="email" required maxlength="200"></label>
        <label class="field field-wide">Jelszó<input name="password" type="password" autocomplete="current-password" required maxlength="200"></label>
        <button class="button button-primary field-wide" type="submit">Belépés</button>
      </form>
      <button id="show-start" class="text-button" type="button">Új fiók létrehozása</button>
      <details><summary>Elfelejtette a jelszavát?</summary><form id="guest-reset-form" class="form-grid"><label class="field field-wide">Regisztrált e-mail-cím<input name="email" type="email" autocomplete="email" required maxlength="200"></label><button class="button button-secondary" type="submit">Új jelszó kérése</button></form></details>
    </section>

    <section id="complete-panel" class="panel" hidden>
      <div class="section-heading"><span class="step-number">02</span><div><p class="eyebrow">Fiók beállítása</p><h2>Alapadatok</h2></div></div>
      <p id="demo-warning" class="demo-warning" hidden>BEMUTATÓ NEM REGISZTRÁCIÓ · Az űrlap csak előnézet. Az adatok nem kerülnek elküldésre.</p>
      <p class="privacy-note">Minden mező kötelező. A születési dátum, cím és telefonszám a fiókjához tartozik, nyilvánosan nem jelenik meg.</p>
      <form id="complete-form">
        <div class="form-grid">
          <label class="field">Keresztnév<input name="firstName" autocomplete="given-name" required maxlength="80"></label>
          <label class="field">Vezetéknév<input name="lastName" autocomplete="family-name" required maxlength="80"></label>
          <fieldset class="field field-wide birthday-field"><legend>Születési dátum</legend>
            <div class="date-selects">
              <label>Év<select name="birthYear" required aria-label="Születési év"><option value="">Év</option></select></label>
              <label>Hónap<select name="birthMonth" required aria-label="Születési hónap"><option value="">Hónap</option></select></label>
              <label>Nap<select name="birthDay" required aria-label="Születési nap"><option value="">Nap</option></select></label>
            </div>
            <small>A születési dátum mindig privát marad.</small>
          </fieldset>
          <label class="field field-wide">Lakóhely országa<select name="residenceCountry" autocomplete="country" required><option value="">Válasszon országot</option></select></label>
          <label class="field">Megye<input name="county" autocomplete="address-level1" required maxlength="100"></label>
          <label class="field">Település<input name="city" autocomplete="address-level2" required maxlength="100"></label>
          <label class="field">Közterület neve<input name="street" autocomplete="address-line1" required maxlength="120"></label>
          <label class="field">Házszám<input name="houseNumber" required maxlength="30"></label>
          <label class="field field-wide">Telefonszám<input name="phone" type="tel" autocomplete="tel" required maxlength="40"></label>
        </div>
        <fieldset class="avatar-field">
          <legend>Profilkép <span class="required-label">kötelező</span></legend>
          <p>Válasszon egy ikont, illusztrált arcot, vagy töltsön fel saját képet (JPG, PNG vagy WEBP, legfeljebb 2 MB).</p>
          <div class="avatar-tabs" role="group" aria-label="Profilkép típusa">
            <button type="button" class="avatar-tab is-active" data-avatar-tab="icons">Ikonok</button>
            <button type="button" class="avatar-tab" data-avatar-tab="faces">Illusztrált arcok</button>
            <button type="button" class="avatar-tab" data-avatar-tab="upload">Saját kép</button>
          </div>
          <div id="avatar-icons" class="avatar-grid" role="radiogroup" aria-label="Választható ikonok"></div>
          <div id="avatar-faces" class="avatar-grid" role="radiogroup" aria-label="Választható illusztrált arcok" hidden></div>
          <div id="avatar-upload" class="upload-area" hidden>
            <label class="upload-button">Kép kiválasztása<input id="photo-file" type="file" accept="image/jpeg,image/png,image/webp"></label>
            <span id="photo-name">Még nincs kiválasztott kép.</span>
            <img id="photo-preview" alt="A kiválasztott profilkép előnézete" hidden>
          </div>
          <input type="hidden" name="avatarId" id="avatar-id" required>
          <p id="avatar-error" class="field-error" aria-live="polite"></p>
        </fieldset>
        <div class="form-grid password-grid">
          <label class="field">Jelszó<input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="200" required><small>Legalább 12 karakter.</small></label>
          <label class="field">Jelszó megerősítése<input name="confirm" type="password" autocomplete="new-password" minlength="12" maxlength="200" required></label>
        </div>
        <button class="button button-primary submit-complete" type="submit">Fiók létrehozása</button>
      </form>
    </section>

    <section id="account-panel" class="panel account-panel" hidden>
      <div class="success-banner"><span class="success-mark" aria-hidden="true">✓</span><div><p class="eyebrow">Sikeres regisztráció</p><h2>Fiókja elkészült.</h2><p>Az alapadatok privát fiókadatként maradnak kezelve.</p></div></div>
      <div class="account-top"><div><p class="eyebrow">Személyes fiók</p><h2 id="account-email-heading">Fiókadatok</h2></div><button id="logout-button" class="button button-secondary" type="button">Kilépés</button></div>
      <section class="account-activity" aria-labelledby="account-activity-title">
        <h3 id="account-activity-title">Hirdetéseim és megjelenéseim</h3>
        <p class="results-note">Ugyanebből a fiókból mindhárom lehetőséget használhatja. Másnak feladott hirdetésnél is Ön fogadja a megkereséseket. A nyilvános megjelenéshez külön jóváhagyás szükséges.</p>
        <button type="button" id="refresh-account-activity" class="button button-secondary">Hirdetések frissítése</button>
        <div id="account-activity-groups" aria-live="polite"></div>
      </section>
      <div id="account-photo" class="account-photo" hidden><img id="account-photo-image" alt="Privát profilkép"></div>
      <div id="account-selected-avatar" class="account-avatar" aria-label="Választott profilkép" hidden></div>
      <dl id="profile-details" class="profile-details"></dl>
      <form id="phone-form" class="inline-form"><label class="field">Telefonszám módosítása<input name="phone" type="tel" required maxlength="40"></label><button class="button button-secondary" type="submit">Telefonszám mentése</button></form>
      <div class="account-tools">
        <section class="tool-block"><h3>Jelszó visszaállítása</h3><p>Visszaállító linket küldünk a fiók e-mail-címére.</p><form id="reset-request-form"><button class="button button-secondary" type="submit">Visszaállító levél kérése</button></form></section>
        <section class="tool-block"><h3>E-mail-cím módosítása</h3><p>A jelenlegi jelszó megerősítése után az új címre küldünk megerősítő levelet.</p><form id="email-change-form" class="form-grid"><label class="field field-wide">Új e-mail-cím<input name="email" type="email" required maxlength="200" autocomplete="email"></label><label class="field field-wide">Jelenlegi jelszó<input name="password" type="password" required autocomplete="current-password" maxlength="200"></label><button class="button button-secondary field-wide" type="submit">Megerősítő levél kérése</button></form></section>
      </div>
      <section class="results-section"><div class="account-top"><div><p class="eyebrow">Saját mentett eredmények</p><h2>Gyakorlótesztek</h2></div></div><p class="results-note">Az online gyakorlóteszt nem minősül képesítésnek vagy hivatalos vizsgának.</p><div id="results-list" class="results-list"><div class="skeleton-row" aria-label="Eredmények betöltése"></div></div></section>
      <nav class="next-steps" aria-label="További lehetőségek"><h3>Merre tovább?</h3><p class="results-note">A regisztráció nem vonja össze a korábbi, különböző szerepkörű fiókokat. Meglévő fiókjába a hozzá tartozó szerepkörnél léphet be.</p><a href="/mester-adatlap-feladas.php">Szakember-adatlap készítése <span>→</span></a><a href="/munkakereso-jelentkezes.php?mode=login">Munkakeresői jelentkezés <span>→</span></a><a href="/munka-feladas.php">Munka feladása <span>→</span></a><a href="/teszteredmenyek.php">Gyakorlótesztek megnyitása <span>→</span></a><?php if(in_array($huRole,['master','worker'],true)):?><a href="/advertiser-details.php?role=<?= $huEsc($huRole) ?>">Hirdetési elérhetőségek és nyelvtudás <span>→</span></a><?php endif;?></nav>
    </section>

    <section id="token-panel" class="panel token-panel" hidden>
      <p class="eyebrow">Biztonságos művelet</p><h2 id="token-title">Jelszó módosítása</h2>
      <p id="reset-confirm-copy" hidden></p><button id="reset-confirm-button" class="button button-primary" type="button" hidden>Jelszó-visszaállítás megerősítése</button>
      <form id="token-form" class="form-grid"><label class="field field-wide">Új jelszó<input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="200" required><small>Legalább 12 karakter.</small></label><label class="field field-wide">Jelszó megerősítése<input name="confirm" type="password" autocomplete="new-password" minlength="12" maxlength="200" required></label><button class="button button-primary field-wide" type="submit">Mentés</button></form>
    </section>
  </main>
  <footer class="site-footer"><a class="footer-brand" href="<?= $huEsc($huHome) ?>"><?= $huEsc($huBrand) ?></a><a href="/adatvedelem">Adatvédelem</a><span>Az alapregisztráció mindhárom szerepkörben azonos.</span></footer>
</body>
</html>
