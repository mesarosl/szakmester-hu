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
if($huRole==='megrendelo'&&!array_intersect_key($_GET,array_flip(['email_start','password_reset','password_confirm','email_change']))) {
    require_once __DIR__.'/php/hu-live-launch.php';
    $employer=huLiveLaunchAccount(['megrendelo']);
    if($employer) {require __DIR__.'/registration-employer-hu.php';return;}
}
?><!doctype html>
<html lang="hu">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>Regisztráció · <?= $huEsc($huBrand) ?></title>
  <link rel="stylesheet" href="/css/common-registration-hu.css?v=package-access-20261110-1">
  <link rel="stylesheet" href="/css/platform-shell-v1.css?v=public-frame-1360-1">
  <link rel="stylesheet" href="/css/registration-site-header.css?v=1">
  <script defer src="/js/common-registration-hu.js?v=audit-fix-20261208-2"></script>
  <script defer src="/js/market-site-shell.js?v=sos-shared-20261102"></script>

<link rel="stylesheet" href="/css/muse-form-helper.css?v=20261208-1">
  <link rel="stylesheet" href="/css/hu-registration-profile-wizard.css?v=20261208-1">
  <script defer src="/js/hu-registration-profile-wizard.js?v=20261208-1"></script>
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
      <h1>Regisztráció — Szakmester.hu</h1>
      <p class="hu-reg-slogan"><strong>Dolgozzunk együtt!</strong> Egy regisztráció minden platformra érvényes.</p>
      <p class="intro-copy">Ugyanazokkal az alapadatokkal csatlakozhat szakemberként, munkakeresőként vagy munkát kínálóként. Az itt megadott személyes adatok privát fiókadatok.</p>
      <nav class="role-nav registration-role-nav" aria-label="Regisztráció típusa">
        <?php foreach($huRoleNames as $choice=>$title):
          $choiceQuery=['country'=>$context['country'],'role'=>$choice];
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

    <?php if(isset($invalidRole) && $invalidRole!==''): ?>
    <div id="registration-role-error" class="notice" data-kind="error" role="alert">Ismeretlen regisztrációs szerepkör („<?= $huEsc($invalidRole) ?>”). Kérjük, válasszon az alábbi érvényes lehetőségek közül: Szakember / Cég regisztráció, Megbízás / Feladat hirdetése vagy Álláskeresői profil / Hirdetés.</div>
    <?php endif; ?>
    <?php if(isset($countryNotice) && $countryNotice!==''): ?>
    <div id="registration-country-notice" class="notice" data-kind="info" role="status">A kiválasztott ország („<?= $huEsc($countryNotice) ?>”) nem érhető el a szakmester.hu regisztrációján, ezért a magyarországi (hu) regisztrációt nyitottuk meg.</div>
    <?php endif; ?>
    <div id="registration-status" class="notice" role="alert" aria-live="polite"></div>
    <section id="registration-start" class="panel" hidden>
      <div class="section-heading"><span class="step-number">01</span><div><p class="eyebrow">Első lépés</p><h2>Hol érjük el?</h2></div></div>
      <form id="start-form" class="form-grid" novalidate>
        <label class="field field-wide">E-mail-cím<input type="email" name="email" autocomplete="email" maxlength="200" required></label>
        <label class="consent-row field-wide"><input type="checkbox" name="consent" required><span>Elfogadom az <a href="/adatvedelem" target="_blank" rel="noopener noreferrer">Adatvédelmi tájékoztatót</a> és az <a href="/aszf" target="_blank" rel="noopener noreferrer">ÁSZF</a>-et, és kérem a regisztrációs levél elküldését.</span></label>
        <p id="start-form-error" class="field-error field-wide" role="alert" aria-live="polite"></p>
        <button class="button button-primary field-wide" type="submit">Regisztrációs levél kérése</button>
        <p class="hu-reg-start-note field-wide">A regisztrációs levéllel kapott linken tudod folytatni. A regisztráció önmagában még nem nyilvános megjelenés és nem fizetés.</p>
      </form>
      <div class="divider"><span>már van fiókja?</span></div>
      <a id="show-login" class="text-button" href="?<?= $huEsc(http_build_query(['country'=>$context['country'],'role'=>$huRole,'mode'=>'login'])) ?>">Belépés</a>
    </section>

    <section id="login-panel" class="panel" hidden>
      <div class="section-heading"><span class="step-number">↗</span><div><p class="eyebrow">Visszatérés</p><h2>Belépés</h2></div></div>
      <form id="login-form" class="form-grid" novalidate>
        <label class="field field-wide">E-mail-cím vagy telefonszám<input name="identifier" type="text" autocomplete="username" required maxlength="200"></label>
        <label class="field field-wide">Jelszó<input name="password" type="password" autocomplete="current-password" required maxlength="200"></label>
        <p id="login-form-error" class="field-error field-wide" role="alert" aria-live="polite"></p>
        <button class="button button-primary field-wide" type="submit">Belépés</button>
      </form>
      <a id="show-start" class="text-button" href="?<?= $huEsc(http_build_query(['country'=>$context['country'],'role'=>$huRole])) ?>">Új fiók létrehozása</a>
      <p class="actions"><a id="show-reset" class="text-button" href="?<?= $huEsc(http_build_query(['country'=>$context['country'],'role'=>$huRole,'mode'=>'reset'])) ?>" aria-controls="guest-reset-panel" aria-expanded="false">Elfelejtette a jelszavát?</a></p>
      <div id="guest-reset-panel" hidden>
        <form id="guest-reset-form" class="form-grid" novalidate>
          <p id="reset-form-error" class="notice notice-error" role="alert" hidden></p>
          <label class="field field-wide">Regisztrált e-mail-cím<input name="email" type="email" autocomplete="email" required maxlength="200"></label>
          <button class="button button-secondary" type="submit">Új jelszó kérése</button>
        </form>
      </div>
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
      <div class="success-banner"><span class="success-mark" aria-hidden="true">✓</span><div><p class="eyebrow">Személyes fiók</p><h2>Üdvözöljük a fiókjában.</h2><p>Profilja és hirdetései egy helyen, saját hozzáféréssel.</p></div></div>
      <div class="account-top"><div><p class="eyebrow">Személyes fiók</p><h2 id="account-email-heading">Fiókadatok</h2></div><button id="logout-button" class="button button-secondary" type="button">Kilépés</button></div>
      <p id="account-package-status" class="service-entitlement" role="status" aria-live="polite">Csomagjogosultságok ellenőrzése…</p>
      <p><a href="/mester-adatlap-feladas.php">Minimalista, Profi vagy Maximalista csomag kiválasztása / módosítása</a></p>
      <nav id="account-tabs" class="account-tabs" role="tablist" aria-label="Fiók fülek" aria-orientation="horizontal">
        <button id="tab-profile" class="account-tab" type="button" role="tab" aria-controls="panel-profile">Saját profil</button>
        <button id="tab-ads" class="account-tab" type="button" role="tab" aria-controls="panel-ads">Hirdetéseim</button>
        <button id="tab-b2b" class="account-tab" type="button" role="tab" aria-controls="panel-b2b" disabled aria-disabled="true">Szakember hirdetések</button>
        <button id="tab-shop" class="account-tab" type="button" role="tab" aria-controls="panel-shop" disabled aria-disabled="true">Webshop</button>
        <button id="tab-rental" class="account-tab" type="button" role="tab" aria-controls="panel-rental" disabled aria-disabled="true">Bérlés</button>
        <button id="tab-tools" class="account-tab" type="button" role="tab" aria-controls="panel-tools">Biztonság és fiók</button>
        <button id="tab-results" class="account-tab" type="button" role="tab" aria-controls="panel-results">Eredmények</button>
      </nav>
      <section id="panel-profile" class="account-tab-panel" role="tabpanel" aria-labelledby="tab-profile" tabindex="0">
        <section class="account-profile-section" aria-labelledby="profile-title">
          <div class="account-top"><div><p class="eyebrow">Privát fiókadatok</p><h2 id="profile-title">Saját profil</h2></div></div>
          <div id="account-photo" class="account-photo" hidden><img id="account-photo-image" alt="Privát profilkép"></div>
          <div id="account-selected-avatar" class="account-avatar" aria-label="Választott profilkép" hidden></div>
          <dl id="profile-details" class="profile-details"></dl>
          <form id="profile-edit-form" class="profile-editor">
            <h3>Adatok szerkesztése</h3>
            <div class="form-grid">
              <label class="field">Keresztnév<input name="firstName" autocomplete="given-name" required maxlength="80"></label>
              <label class="field">Vezetéknév<input name="lastName" autocomplete="family-name" required maxlength="80"></label>
              <label class="field field-wide">Születési dátum<input name="birthDate" type="date" required></label>
              <label class="field field-wide">Lakóhely országa<select name="residenceCountry" autocomplete="country" required><option value="">Válasszon országot</option></select></label>
              <label class="field">Megye<input name="county" autocomplete="address-level1" required maxlength="100"></label>
              <label class="field">Település<input name="city" autocomplete="address-level2" required maxlength="100"></label>
              <label class="field">Közterület neve<input name="street" autocomplete="address-line1" required maxlength="120"></label>
              <label class="field">Házszám<input name="houseNumber" required maxlength="30"></label>
              <label class="field field-wide">Telefonszám<input name="phone" type="tel" autocomplete="tel" required maxlength="40"></label>
            </div>
            <fieldset class="avatar-field">
              <legend>Profilkép</legend>
              <p>Válasszon ikont, illusztrált arcot vagy töltsön fel új képet. JPG, PNG vagy WEBP, legfeljebb 2 MB.</p>
              <div class="profile-avatar-current" id="profile-photo-current" hidden></div>
              <div class="avatar-tabs" role="group" aria-label="Profilkép típusa">
                <button type="button" class="avatar-tab is-active" data-profile-avatar-tab="icons">Ikonok</button>
                <button type="button" class="avatar-tab" data-profile-avatar-tab="faces">Illusztrált arcok</button>
                <button type="button" class="avatar-tab" data-profile-avatar-tab="upload">Saját kép</button>
              </div>
              <div id="profile-avatar-icons" class="avatar-grid" role="radiogroup" aria-label="Választható ikonok"></div>
              <div id="profile-avatar-faces" class="avatar-grid" role="radiogroup" aria-label="Választható illusztrált arcok" hidden></div>
              <div id="profile-avatar-upload" class="upload-area" hidden><label class="upload-button">Új kép kiválasztása<input id="profile-photo-file" type="file" accept="image/jpeg,image/png,image/webp"></label><span id="profile-photo-name">A jelenlegi profilkép megtartható.</span><img id="profile-photo-preview" alt="Az új profilkép előnézete" hidden></div>
              <input type="hidden" name="avatarId" id="profile-avatar-id">
              <p id="profile-avatar-error" class="field-error" aria-live="polite"></p>
            </fieldset>
            <div class="profile-editor-actions"><button class="button button-primary" type="submit">Profil mentése</button><span class="results-note">Elérhetőségei és címe privátak, nem kerülnek automatikusan a hirdetésekbe.</span></div>
          </form>
        </section>
      </section>
      <section id="panel-ads" class="account-tab-panel" role="tabpanel" aria-labelledby="tab-ads" tabindex="0" hidden>
        <section class="account-activity" aria-labelledby="account-activity-title">
          <h2 id="account-activity-title">Saját hirdetések és megjelenések</h2>
          <p class="results-note">Mindhárom hirdetéstípus ugyanahhoz a fiókhoz tartozik. Hirdetésszerkesztés után térjen vissza ide: a lista frissül.</p>
          <button type="button" id="refresh-account-activity" class="button button-secondary">Hirdetések frissítése</button>
          <div id="account-activity-groups">
            <p id="activity-load-status" role="status" aria-live="polite">Saját hirdetéseinek betöltése…</p>
            <nav id="activity-kind-tabs" class="activity-kind-tabs" role="tablist" aria-label="Hirdetéstípus"></nav>
            <div id="activity-kind-panels"></div>
          </div>
        </section>
      </section>
      <section id="panel-b2b" class="account-tab-panel" role="tabpanel" aria-labelledby="tab-b2b" tabindex="0" hidden>
        <div class="service-panel"><p class="eyebrow">Üzleti megjelenés</p><h3>Szakember hirdetések</h3><p>Saját szolgáltatása vagy vállalkozása bemutatásához nyissa meg a hirdetésfeladást vagy a szakember-adatlap kezelőjét.</p><p class="service-entitlement">A szolgáltatások a megfelelő aktív csomaghoz vagy adminisztrátori kvótához kötöttek. Ez a fiók nem ad automatikusan jogosultságot.</p><div class="service-links"><a class="service-link" href="/hirdetes-feladasa">Hirdetés feladása</a><a class="service-link secondary" href="/mester-adatlap-feladas.php">Szakember-adatlap kezelése</a><a class="service-link secondary" href="/master/dashboard.php">Szakember-vezérlőpult</a></div></div>
      </section>
      <section id="panel-shop" class="account-tab-panel" role="tabpanel" aria-labelledby="tab-shop" tabindex="0" hidden>
        <div class="service-panel"><p class="eyebrow">Saját webshop</p><h3>Webshop</h3><p>Saját termékeit a meglévő Online piac és bérlés kezelőben adhatja fel és módosíthatja.</p><p class="service-entitlement">A termékfeladást a tényleges aktív jogosultság és a főadmin által beállított termékkeret engedélyezi. A fül megnyitása nem aktivál csomagot.</p><div class="service-links"><a class="service-link" href="/master/dashboard.php?section=products&amp;type=sale">Saját termékek kezelése / új termék</a><a class="service-link secondary" href="/premium-shop/index.php">Nyilvános webshop megtekintése</a></div></div>
      </section>
      <section id="panel-rental" class="account-tab-panel" role="tabpanel" aria-labelledby="tab-rental" tabindex="0" hidden>
        <div class="service-panel"><p class="eyebrow">Saját bérbeadások</p><h3>Bérlés</h3><p>Saját gépei és eszközei bérbeadási hirdetéseit a meglévő kezelőben adhatja fel és módosíthatja.</p><p class="service-entitlement">A bérbeadáshoz külön, főadmin által engedélyezett keret szükséges. Ez a fiók nem ad automatikusan bérlési jogosultságot.</p><div class="service-links"><a class="service-link" href="/master/dashboard.php?section=products&amp;type=rental">Bérbeadások kezelése / új hirdetés</a><a class="service-link secondary" href="/premium-shop/index.php?type=rental">Nyilvános bérlési kínálat</a></div></div>
      </section>
      <section id="panel-tools" class="account-tab-panel" role="tabpanel" aria-labelledby="tab-tools" tabindex="0" hidden>
        <section class="account-tools">
          <section class="tool-block"><h3>Telefonszám</h3><p>A telefonszám a privát fiókadatok közé kerül.</p><form id="phone-form" class="inline-form"><label class="field">Telefonszám módosítása<input name="phone" type="tel" required maxlength="40"></label><button class="button button-secondary" type="submit">Telefonszám mentése</button></form></section>
          <section class="tool-block"><h3>Jelszó módosítása</h3><p>Legalább 12 karakteres új jelszó szükséges. A többi munkamenet kijelentkezik.</p><form id="password-change-form" class="form-grid"><label class="field field-wide">Jelenlegi jelszó<input name="currentPassword" type="password" autocomplete="current-password" required maxlength="200"></label><label class="field field-wide">Új jelszó<input name="password" type="password" autocomplete="new-password" minlength="12" required maxlength="200"></label><label class="field field-wide">Új jelszó megerősítése<input name="confirm" type="password" autocomplete="new-password" minlength="12" required maxlength="200"></label><button class="button button-secondary field-wide" type="submit">Jelszó mentése</button></form></section>
          <section class="tool-block"><h3>Jelszó visszaállítása</h3><p>Visszaállító linket küldünk a fiók e-mail-címére.</p><form id="reset-request-form"><button class="button button-secondary" type="submit">Visszaállító levél kérése</button></form></section>
          <section class="tool-block"><h3>E-mail-cím módosítása</h3><p>A jelenlegi jelszó megerősítése után az új címre küldünk megerősítő levelet.</p><form id="email-change-form" class="form-grid"><label class="field field-wide">Új e-mail-cím<input name="email" type="email" required maxlength="200" autocomplete="email"></label><label class="field field-wide">Jelenlegi jelszó<input name="password" type="password" required autocomplete="current-password" maxlength="200"></label><button class="button button-secondary field-wide" type="submit">Megerősítő levél kérése</button></form></section>
        </section>
        <nav class="next-steps" aria-label="További fiókeszközök"><h3>További lehetőségek</h3><p class="results-note">A korábbi, különböző szerepkörű fiókok nem olvadnak össze.</p><a href="/munkakereso-jelentkezes.php?mode=login">Munkakeresői jelentkezés <span>→</span></a><a href="/munka-feladas.php">Munka feladása <span>→</span></a><a href="/teszteredmenyek.php">Gyakorlótesztek megnyitása <span>→</span></a><?php if(in_array($huRole,['master','worker'],true)):?><a href="/advertiser-details.php?role=<?= $huEsc($huRole) ?>">Hirdetési elérhetőségek és nyelvtudás <span>→</span></a><?php endif;?></nav>
      </section>
      <section id="panel-results" class="account-tab-panel results-section" role="tabpanel" aria-labelledby="tab-results" tabindex="0" hidden><div class="account-top"><div><p class="eyebrow">Saját mentett eredmények</p><h2>Gyakorlótesztek</h2></div></div><p class="results-note">Az online gyakorlóteszt nem minősül képesítésnek vagy hivatalos vizsgának.</p><div id="results-list" class="results-list"><div class="skeleton-row" aria-label="Eredmények betöltése"></div></div></section>
    </section>

    <section id="token-panel" class="panel token-panel" hidden>
      <p class="eyebrow">Biztonságos művelet</p><h2 id="token-title">Jelszó módosítása</h2>
      <p id="reset-confirm-copy" hidden></p><button id="reset-confirm-button" class="button button-primary" type="button" hidden>Jelszó-visszaállítás megerősítése</button>
      <form id="token-form" class="form-grid"><label class="field field-wide">Új jelszó<input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="200" required><small>Legalább 12 karakter.</small></label><label class="field field-wide">Jelszó megerősítése<input name="confirm" type="password" autocomplete="new-password" minlength="12" maxlength="200" required></label><button class="button button-primary field-wide" type="submit">Mentés</button></form>
    </section>

    <section class="hu-reg-muse-card" aria-labelledby="hu-muse-main-title">
      <h3 id="hu-muse-main-title">Muse segítség · Regisztráció és fiók</h3>
      <p>A Muse segít a bemutatkozás megírásában, a kategória kiválasztásában és a csomagkeretek értelmezésében. A Muse javaslatot csak a kattintásodra illeszti be, semmit nem küld be helyetted jóváhagyás nélkül.</p>
      <div class="hu-reg-muse-actions">
        <button type="button" class="hu-reg-muse-btn" data-muse-toggle="hu-muse-main-panel" aria-expanded="false" aria-controls="hu-muse-main-panel">Muse segítség megnyitása</button>
        <button type="button" class="hu-reg-muse-btn hu-reg-muse-btn--secondary" data-muse-insert-bio>Bemutatkozás-minta beillesztése</button>
      </div>
      <div id="hu-muse-main-panel" class="hu-reg-muse-panel" hidden>
        <ul>
          <li><strong>1. Szerepválasztás és e-mail:</strong> válassz a 3 érvényes szerep közül (Szakember / Cég, Megbízás / Feladat feladása, Álláskeresői profil), majd kérj regisztrációs levelet.</li>
          <li><strong>2. Csomagkeretek:</strong> Minimalista max. 3 kategória (1 100 Ft/hó), Profi max. 6 kategória + 3 aktív mesterhirdetés (1 700 Ft/hó), Maximalista max. 12 kategória + 15 aktív mesterhirdetés + Webshop (3 200 Ft/hó).</li>
          <li><strong>3. Aktiválás:</strong> az első 600 jóváhagyott magyar mester 6 hónap, meghívott mester 1 év ingyenes Profi csomagot kap, automatikus fizetős hosszabbítás nélkül.</li>
        </ul>
      </div>
    </section>

    <section class="hu-reg-profile-launcher" aria-labelledby="hu-profile-step-title">
      <h2 id="hu-profile-step-title">3. lépés — Profil és nyilvános hirdetés (e-mailes megerősítés után)</h2>
      <p class="hu-reg-note">A profil felugró ablakban nyílik meg. Minden adat látható, de nem minden mező kötelező. Ha valamit nem tudsz kitölteni, a profil kiírja a korlátot (pl. csak 1 közösségi profil, csak 3 kategória a Minimalista csomagban).</p>
      <div class="hu-reg-muse-actions">
        <button type="button" class="hu-reg-muse-btn" data-open-profile-modal>Profil és hirdetés felugró ablak megnyitása</button>
      </div>
    </section>

    <dialog id="hu-reg-profile-dialog" class="hu-reg-profile-dialog" aria-labelledby="hu-reg-dialog-title">
      <div class="hu-reg-dialog-head">
        <h2 id="hu-reg-dialog-title">Profil és hirdetés — Szakmester.hu</h2>
        <button type="button" id="hu-reg-profile-close" class="hu-reg-dialog-close" aria-label="Ablak bezárása">Bezárás ×</button>
      </div>
      <div class="hu-reg-dialog-body">
        <div class="hu-reg-muse-card">
          <h3>Muse segítség · Profil kitöltése</h3>
          <p>Segítünk a bemutatkozásban, a kategóriákban és a csomagkeretekben. Semmi nem kerül beküldésre a jóváhagyásod nélkül.</p>
          <div class="hu-reg-muse-actions">
            <button type="button" class="hu-reg-muse-btn" data-muse-toggle="hu-muse-dialog-panel" aria-expanded="false" aria-controls="hu-muse-dialog-panel">Kategória- és csomag-segítség</button>
            <button type="button" class="hu-reg-muse-btn hu-reg-muse-btn--secondary" data-muse-insert-bio>Bemutatkozás-minta beillesztése</button>
          </div>
          <div id="hu-muse-dialog-panel" class="hu-reg-muse-panel" hidden>
            <p>Válaszd ki a legfontosabb fő szakmádat először. Ha a csomagod kereténél több kategóriát adnál meg, a rendszer felajánlja a csomagváltást, vagy maradhatsz a jelenlegi csomagnál.</p>
          </div>
          <p id="hu-reg-muse-insert-status" class="hu-reg-success" hidden></p>
        </div>

        <form id="hu-reg-profile-form" novalidate>
          <h3 class="hu-reg-section-title">Cég / számlázási adatok — privát, nem nyilvános</h3>
          <div class="hu-reg-grid">
            <label class="hu-reg-field">Cég / műhely neve *<input name="company_name" required maxlength="140" placeholder="pl. Joker Ltd / Dream Cars"></label>
            <label class="hu-reg-field">Kapcsolattartó neve *<input name="contact_name" required maxlength="120" placeholder="pl. Kovács János"></label>
            <label class="hu-reg-field">Fiók típusa
              <select name="account_type">
                <option value="ceg">Cég</option>
                <option value="maganszemely">Magánszemély</option>
              </select>
            </label>
            <label class="hu-reg-field">Számlázási ország<input name="billing_country" value="Magyarország" maxlength="80"></label>
            <label class="hu-reg-field">Számla feltöltése (PDF, max. 1 MB)<input id="hu-reg-invoice-pdf" type="file" name="invoice_pdf" accept="application/pdf"></label>
            <label class="hu-reg-field">Fizetési mód
              <select name="payment_method">
                <option value="atutalas">Banki átutalás</option>
                <option value="bankkartya">Bankkártya</option>
                <option value="egyeb">Egyéb egyeztetett mód</option>
              </select>
            </label>
          </div>
          <p id="hu-reg-invoice-error" class="hu-reg-error" role="alert"></p>
          <small class="hu-reg-small">A cégnév és a műhelynév eltérhet (pl. cég: Joker Ltd, műhely: Dream Cars). A hivatalos cég-, bankszámla- és számlázási adatok csak a regisztrációhoz kellenek, a hirdetésben nem jelennek meg.</small>

          <h3 class="hu-reg-section-title">Nyilvános hirdetés</h3>
          <div class="hu-reg-grid">
            <label class="hu-reg-field hu-reg-field--wide">Hirdetés címe *<input name="ad_title" required maxlength="140" placeholder="pl. Megbízható villanyszerelő Budapesten és környékén"></label>
            <label class="hu-reg-field hu-reg-field--wide">Rövid bemutatkozás (max. 500 karakter)
              <textarea id="hu-reg-bio-short" name="bio_short" rows="3" maxlength="500"></textarea>
              <span id="hu-reg-bio-short-count" class="hu-reg-counter">0 / 500 karakter</span>
            </label>
            <label class="hu-reg-field hu-reg-field--wide">Hosszú bemutatkozás (max. 3000 karakter)
              <textarea id="hu-reg-bio-long" name="bio_long" rows="5" maxlength="3000"></textarea>
              <span id="hu-reg-bio-long-count" class="hu-reg-counter">0 / 3000 karakter</span>
            </label>
            <label class="hu-reg-field hu-reg-field--wide">Szakmai tapasztalat<textarea name="experience" rows="2" maxlength="1000" placeholder="pl. 12 év gyakorlat lakossági és ipari kivitelezésben"></textarea></label>
            <label class="hu-reg-field">Város *<input name="city" required maxlength="100" placeholder="pl. Budapest"></label>
            <label class="hu-reg-field">Megjelenési ország(ok)<input name="countries" value="Magyarország" maxlength="200"></label>
            <label class="hu-reg-field hu-reg-field--wide">Megjelenítési stílus
              <select name="display_style">
                <option value="tobb-kep-lent">Több kép lent, adatok lent</option>
                <option value="logoszinek">Logószínek keretként / színtémaként</option>
                <option value="szakmester-szinek">Szakmester-színek</option>
              </select>
            </label>
          </div>

          <h3 class="hu-reg-section-title">Kategóriák — csomagfüggő korlát</h3>
          <label class="hu-reg-field">Csomag
            <select id="hu-reg-package" name="package">
              <option value="minimalista">Minimalista — 1 100 Ft/hó, max. 3 kategória</option>
              <option value="profi">Profi — 1 700 Ft/hó, max. 6 kategória, 3 aktív mesterhirdetés</option>
              <option value="maximalista">Maximalista — 3 200 Ft/hó, max. 12 kategória, 15 aktív mesterhirdetés, webshop</option>
            </select>
          </label>
          <p id="hu-reg-cat-limit" class="hu-reg-note"></p>
          <div class="hu-reg-cat-bar">
            <input id="hu-reg-cat-input" type="text" list="hu-reg-cats-list" placeholder="Válassz vagy írj be egy kategóriát (pl. Villanyszerelő)">
            <button type="button" id="hu-reg-cat-add" class="hu-reg-muse-btn">Kategória hozzáadása</button>
          </div>
          <datalist id="hu-reg-cats-list">
            <option value="Villanyszerelő"></option>
            <option value="Vízvezeték-szerelő"></option>
            <option value="Kőműves"></option>
            <option value="Ács"></option>
            <option value="Burkoló"></option>
            <option value="Festő"></option>
            <option value="Hegesztő"></option>
            <option value="Asztalos"></option>
            <option value="Gépjárműszerelő"></option>
            <option value="Gépkezelő"></option>
            <option value="CNC gépkezelő"></option>
            <option value="Épületgépész"></option>
            <option value="Tetőfedő"></option>
            <option value="Gipszkartonszerelő"></option>
            <option value="Klímaszerelő"></option>
            <option value="Kertépítő"></option>
          </datalist>
          <p id="hu-reg-cat-error" class="hu-reg-error" role="alert"></p>
          <div id="hu-reg-cat-chips" class="hu-reg-cat-chips" aria-live="polite"></div>
          <div id="hu-reg-cat-alert" class="hu-reg-cat-alert" role="alert" hidden>
            <strong id="hu-reg-cat-alert-msg">Ez másik csomagot igényel.</strong>
            <div class="hu-reg-cat-alert-actions">
              <button type="button" id="hu-reg-cat-upgrade" class="hu-reg-muse-btn">Csomagváltás</button>
              <button type="button" id="hu-reg-cat-stay" class="hu-reg-muse-btn hu-reg-muse-btn--secondary">Maradok enélkül</button>
            </div>
          </div>
          <small id="hu-reg-webshop-note" class="hu-reg-small">Webshop csak Maximalista csomagból érhető el. Bérlés, munkaerő-keresés és céges hirdetés mindenkinek nyitott, de csak regisztrált és ellenőrzött fiókkal.</small>

          <h3 class="hu-reg-section-title">Kapcsolat / közösségi média</h3>
          <div class="hu-reg-grid">
            <label class="hu-reg-field">Telefonszám *<input id="hu-reg-phone1" name="phone1" type="tel" required maxlength="40" placeholder="+36 30 123 4567"></label>
            <label class="hu-reg-field">Kit keres? (név ehhez a számhoz)<input id="hu-reg-phone1-name" name="phone1_name" maxlength="80" placeholder="pl. János"></label>
            <div class="hu-reg-field hu-reg-field--wide">
              <span id="hu-reg-phone1-preview" class="hu-reg-phone-preview">Asztali előnézet: +36 30 000 0000</span>
              <small class="hu-reg-small">Asztali gépen a telefonszám fölé húzva megjelenik, kivel fogsz beszélni. Ha nincs név kitöltve, nem jelenik meg név.</small>
            </div>
            <label class="hu-reg-field">További telefonszám<input name="phone2" type="tel" maxlength="40"></label>
            <label class="hu-reg-field">Kit keres? (2. telefonszám)<input name="phone2_name" maxlength="80"></label>
            <label class="hu-reg-field">Messenger típusa (1 választható)
              <select name="messenger_type">
                <option value="">Nincs megadva</option>
                <option value="viber">Viber</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </label>
            <label class="hu-reg-field">Messenger elérhetőség<input name="messenger" maxlength="120" placeholder="+36 30 ..."></label>
            <label class="hu-reg-field">Közösségi profil (1 jelenik meg)
              <select name="social_platform">
                <option value="">Nincs megadva</option>
                <option value="facebook">Facebook</option>
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
                <option value="linkedin">LinkedIn</option>
                <option value="x">X</option>
              </select>
            </label>
            <label class="hu-reg-field">Közösségi profil linkje<input name="social1" type="url" maxlength="240" placeholder="https://..."></label>
            <label class="hu-reg-field">Követők száma<input name="followers" type="number" min="0" step="1" placeholder="pl. 1200"></label>
            <label class="hu-reg-field">Webhely címe<input name="website" type="url" maxlength="240" placeholder="https://..."></label>
          </div>

          <h3 class="hu-reg-section-title">Képek</h3>
          <div class="hu-reg-grid">
            <label class="hu-reg-field">Profilkép / logó (1 db, opcionális)<input type="file" name="logo_image" accept="image/jpeg,image/png,image/webp"></label>
            <label class="hu-reg-field">Referenciafotók (max. 8 db)<input id="hu-reg-ref-photos" type="file" name="ref_photos[]" accept="image/jpeg,image/png,image/webp" multiple></label>
          </div>
          <p id="hu-reg-photos-error" class="hu-reg-error" role="alert"></p>
          <label class="consent-row"><input type="checkbox" name="own_images_consent" required><span>Kijelentem, hogy csak saját képeket használok, más tartalom feltöltése tilos, és minden feltöltött tartalomért én felelek.</span></label>

          <h3 class="hu-reg-section-title">Nyitvatartás, térkép, megosztás és kapcsolatfelvétel</h3>
          <table class="hu-reg-hours-table" aria-label="Heti nyitvatartás">
            <thead><tr><th>Nap</th><th>Nyitás</th><th>Zárás</th><th>Zárva</th></tr></thead>
            <tbody>
              <tr><td>Hétfő</td><td><input type="time" name="hours_mon_open"></td><td><input type="time" name="hours_mon_close"></td><td><input type="checkbox" name="hours_mon_closed"></td></tr>
              <tr><td>Kedd</td><td><input type="time" name="hours_tue_open"></td><td><input type="time" name="hours_tue_close"></td><td><input type="checkbox" name="hours_tue_closed"></td></tr>
              <tr><td>Szerda</td><td><input type="time" name="hours_wed_open"></td><td><input type="time" name="hours_wed_close"></td><td><input type="checkbox" name="hours_wed_closed"></td></tr>
              <tr><td>Csütörtök</td><td><input type="time" name="hours_thu_open"></td><td><input type="time" name="hours_thu_close"></td><td><input type="checkbox" name="hours_thu_closed"></td></tr>
              <tr><td>Péntek</td><td><input type="time" name="hours_fri_open"></td><td><input type="time" name="hours_fri_close"></td><td><input type="checkbox" name="hours_fri_closed"></td></tr>
              <tr><td>Szombat</td><td><input type="time" name="hours_sat_open"></td><td><input type="time" name="hours_sat_close"></td><td><input type="checkbox" name="hours_sat_closed"></td></tr>
              <tr><td>Vasárnap</td><td><input type="time" name="hours_sun_open"></td><td><input type="time" name="hours_sun_close"></td><td><input type="checkbox" name="hours_sun_closed"></td></tr>
            </tbody>
          </table>
          <div class="hu-reg-grid">
            <label class="hu-reg-field"><input type="checkbox" name="show_map" checked> Térkép megjelenítése a város/cím alapján</label>
            <label class="hu-reg-field"><input type="checkbox" name="allow_share" checked> Megosztás gombok engedélyezése a hirdetésen</label>
          </div>
          <p class="hu-reg-small">A nyilvános adatlapon a kapcsolatfelvételi űrlap (név, telefon, üzenet és adatvédelmi hozzájárulás kötelező) aktiválás után automatikusan működik.</p>

          <h3 class="hu-reg-section-title">Aktiválás és jóváhagyás</h3>
          <div class="hu-reg-badge-preview">✓ ELLENŐRZÖTT HIRDETÉS – Szakmester.hu · jóváhagyva</div>
          <p class="hu-reg-note">A hirdetés felkerül, de aktiválás előtt kontakt nélkül, „aktiválásra vár” állapotban jelenik meg. László átnézi és aktiválja, ekkor megjelenik az „ELLENŐRZÖTT HIRDETÉS – Szakmester.hu · jóváhagyva” pecsét, a csatlakozás dátumával. Az első 600 jóváhagyott magyar mester 6 hónapig ingyenes Profi csomagot kap, meghívott mesternek 1 év ingyenes Profi jár, automatikus fizetős hosszabbítás nélkül. Lejárat előtt 14 nappal értesítést kapsz.</p>

          <p id="hu-reg-profile-error" class="hu-reg-error" role="alert"></p>
          <p id="hu-reg-profile-success" class="hu-reg-success" role="status" hidden></p>

          <div class="hu-reg-dialog-footer">
            <button type="submit" class="hu-reg-muse-btn">Profilpiszkozat mentése</button>
            <a class="hu-reg-muse-btn hu-reg-muse-btn--secondary" href="/mester-adatlap-feladas.php">Tovább a hivatalos adatlap-beküldéshez →</a>
          </div>
        </form>
      </div>
    </dialog>

  </main>
  <footer class="site-footer"><a class="footer-brand" href="<?= $huEsc($huHome) ?>"><?= $huEsc($huBrand) ?></a><a href="/adatvedelem">Adatvédelem</a><a href="/aszf">ÁSZF</a><span>Az alapregisztráció mindhárom szerepkörben azonos.</span></footer>

<script defer data-muse-context="registration" src="/js/muse-form-helper.js?v=20261208-1"></script>
</body>
</html>
