<?php
$sosEsc = static function ($value): string {
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};
$sosBasePath = rtrim((string) ($sosBase ?? '.'), '/');
$sosEndpoint = $sosBasePath . '/php/sos.php';
$sosLogin = '#sos-master-area';
$sosBrandName = 'Fachmeister.eu';
$sosCountry = strtolower((string) ($_GET['country'] ?? 'at')) === 'de' ? 'de' : 'at';
$sosCountryName = $sosCountry === 'de' ? 'deutschland' : 'oesterreich';
$sosImage = $sosBasePath . '/assets/images/fachmeister-' . $sosCountryName . '-sos-drei-szenen-wasserhahnreparatur';
$sosCategoryList = is_array($sosCategories ?? null) ? $sosCategories : [];
$sosSiteHref = static function (string $route) use ($sosBasePath, $sosEsc, $sosCountry): string {
    $shared = ['/aszf'=>'/agb','/adatvedelem'=>'/datenschutz','/cookie-kezeles'=>'/cookie-richtlinien','/arjegyzek'=>'/preise','/impresszum'=>'/impressum','/rolunk'=>'/uber-uns','/szabalyzat'=>'/richtlinien','/hirdetes-feladasa'=>'/inserat-aufgeben'];
    if (isset($shared[$route])) return $sosEsc($sosBasePath . '/?country=' . $sosCountry . '#' . $shared[$route]);
    $routes = [
        '/' => '/' . $sosCountry,
        '/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester' => '/' . $sosCountry . '/fachbetriebssuche',
        '/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok' => '/' . $sosCountry . '/auftraege',
        '/munkat-keresok' => '/' . $sosCountry . '/arbeitssuchende',
        '/tippek-trukkok' => '/' . $sosCountry . '/tipps-tricks',
        '/kontakt' => '/' . $sosCountry . '/kontakt',
        '/mesterek-hirdetesei' => '/' . $sosCountry . '/meisteranzeigen',
        '/webshop' => '/' . $sosCountry . '/webshop',
        '/szakember-kategoria-mester-kategoriak-mesterek-leirasai' => '/' . $sosCountry . '/gewerke',
        '/szakember-kategoria-mester-kategoriak-mestersegek-leirasai' => '/' . $sosCountry . '/gewerke',
        '/belepés' => '/' . $sosCountry . '/konto',
        '/regisztracio/mester' => '/registration.php?role=master&country=' . $sosCountry,
        '/regisztracio/munkas' => '/registration.php?role=worker&country=' . $sosCountry,
        '/regisztracio/megrendelo' => '/registration.php?role=employer&country=' . $sosCountry,
        '/sos-notdienst.php' => '/sos-notdienst.php?country=' . $sosCountry,
    ];
    $route = $routes[$route] ?? $route;
    // The static main site uses hash routes; PHP services keep their real paths.
    $suffix = str_contains($route, '.php') || $sosBasePath !== '.' ? $route : '/#' . $route;
    return $sosEsc($sosBasePath . $suffix);
};
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SOS Handwerkerhilfe – Fachmeister.eu</title>
<meta name="description" content="Hilfe selbst teilen oder freigegebene, verfügbare Fachbetriebe im Umkreis von 60 km in ihrem privaten Konto benachrichtigen.">
<link rel="canonical" href="https://www.fachmeister.eu/sos-notdienst.php">
<link rel="stylesheet" href="<?= $sosEsc($sosBasePath) ?>/css/sos.css?v=fach-country-3">
<link rel="stylesheet" href="<?= $sosEsc($sosBasePath) ?>/css/master-suite-integration.css?v=footer-final">
<script defer src="<?= $sosEsc($sosBasePath) ?>/js/platform-shell-v1.js?v=public-frame-1360-1"></script>
<script defer src="<?= $sosEsc($sosBasePath) ?>/js/master-finder-slider.js?v=master-finder-montage-3" data-master-finder-slider></script>
<script src="/js/fachmeister-service-country.js?v=country-services-6"></script></head>
<body<?= ($_GET['view'] ?? '')==='master' ? ' class="sos-master-embedded"' : '' ?>>
<main
  class="sos-app"
  id="sos-app"
  data-endpoint="<?= $sosEsc($sosEndpoint) ?>"
  data-login="<?= $sosEsc($sosLogin) ?>"
  data-brand="<?= $sosEsc($sosBrandName) ?>"
  lang="de"
>
  <div class="sos-shell">
    <header class="sos-header">
      <a class="sos-brand" href="<?= $sosEsc($sosBasePath) ?>/" aria-label="<?= $sosEsc($sosBrandName) ?> Startseite">
        <span class="sos-brand-name"><span class="sos-brand-first">FACH</span><b>MEISTER</b><small>.EU</small></span>
      </a>
      <div class="sos-header-note"><span class="sos-header-mark" aria-hidden="true"></span> Dringende Handwerkerhilfe</div>
      <a class="sos-site-login" href="<?= $sosSiteHref('/belepés') ?>">Anmelden</a>
      <details class="sos-register-menu">
        <summary>Registrierung <span aria-hidden="true">⌄</span></summary>
        <div class="sos-register-options">
          <a href="<?= $sosSiteHref('/regisztracio/mester') ?>"><b>Ich bin Fachkraft</b><small>Ich bewerbe meine Dienstleistungen</small></a>
          <a href="<?= $sosSiteHref('/regisztracio/munkas') ?>"><b>Ich suche Arbeit</b><small>Ich möchte eine Anstellung finden oder den Job wechseln</small></a>
          <a href="<?= $sosSiteHref('/regisztracio/megrendelo') ?>"><b>Ich biete eine Stelle an</b><small>Ich schalte eine Anzeige auf der Stellenbörse</small></a>
        </div>
      </details>
      <a class="sos-master-login" href="<?= $sosEsc($sosLogin) ?>">Meister-Anmeldung <span aria-hidden="true">↗</span></a>
    </header>
    <nav class="sos-site-navigation" aria-label="Hauptnavigation">
      <a href="<?= $sosSiteHref('/') ?>">Startseite</a>
      <a href="<?= $sosSiteHref('/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester') ?>">Fachhandwerkersuche</a>
      <a href="<?= $sosSiteHref('/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok') ?>">Stellenbörse</a>
      <a href="<?= $sosSiteHref('/munkat-keresok') ?>">Arbeitssuchende</a>
      <a href="<?= $sosSiteHref('/tippek-trukkok') ?>">Tipps und Tricks</a>
      <a href="<?= $sosSiteHref('/kontakt') ?>">Kontakt</a>
      <a href="<?= $sosSiteHref('/mesterek-hirdetesei') ?>">Handwerkeranzeigen</a>
      <a href="<?= $sosSiteHref('/webshop') ?>">Webshop</a>
      <a class="sos-site-navigation-current" href="<?= $sosSiteHref('/sos-notdienst.php') ?>" aria-current="page">SOS 0–24</a>
    </nav>
    <details class="sos-mobile-navigation">
      <summary aria-controls="sos-mobile-menu">Menü <span aria-hidden="true">+</span></summary>
      <nav id="sos-mobile-menu" aria-label="Mobile Hauptnavigation">
        <a href="<?= $sosSiteHref('/') ?>">Startseite</a>
        <a href="<?= $sosSiteHref('/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester') ?>">Fachhandwerkersuche</a>
        <a href="<?= $sosSiteHref('/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok') ?>">Stellenbörse</a>
        <a href="<?= $sosSiteHref('/munkat-keresok') ?>">Arbeitssuchende</a>
        <a href="<?= $sosSiteHref('/tippek-trukkok') ?>">Tipps und Tricks</a>
        <a href="<?= $sosSiteHref('/kontakt') ?>">Kontakt</a>
        <a href="<?= $sosSiteHref('/mesterek-hirdetesei') ?>">Handwerkeranzeigen</a>
        <a href="<?= $sosSiteHref('/webshop') ?>">Webshop</a>
        <a href="<?= $sosSiteHref('/sos-notdienst.php') ?>" aria-current="page">SOS 0–24</a>
        <a href="<?= $sosSiteHref('/belepés') ?>">Anmelden</a>
        <a href="<?= $sosSiteHref('/regisztracio/mester') ?>">Ich bin Fachkraft · Registrierung</a>
        <a href="<?= $sosSiteHref('/regisztracio/munkas') ?>">Ich suche Arbeit · Registrierung</a>
        <a href="<?= $sosSiteHref('/regisztracio/megrendelo') ?>">Ich biete Arbeit an · Registrierung</a>
        <a href="#sos-master-area">Meister-Anmeldung</a>
      </nav>
    </details>

    <section class="sos-hero" aria-labelledby="sos-title">
      <div class="sos-hero-copy">
        <p class="sos-eyebrow"><span class="sos-eyebrow-line"></span> Wenn Sie jetzt nicht warten können</p>
        <h1 id="sos-title">Wo das Problem liegt.<br><em>Der nächste Schritt.</em></h1>
        <p class="sos-intro">Beschreiben Sie kurz, was passiert ist. Sie können Unterstützung durch direkte Weitergabe anfordern oder die Meldung an die interne Oberfläche der in der Nähe Bereitschaft leistenden Handwerker senden.</p>
        <div class="sos-hero-foot">
          <span class="sos-index">01 <i></i> 03</span>
          <span class="sos-hero-foot-text">Ort · Fehler · Kontakt</span>
        </div>
      </div>
      <aside class="sos-safety" aria-label="Notfallinformation">
        <div class="sos-safety-top"><span class="sos-safety-symbol" aria-hidden="true">!</span><span>Wichtige Sicherheitshinweise</span></div>
        <p>Bei Lebensgefahr, Feuer, Verletzungen, Gasleckagen oder unmittelbarer Gefahr durch Stromschlag nutzen Sie diese Seite nicht.</p>
        <div class="sos-safety-bottom"><strong>Rufen Sie die 112 an</strong><span>Dieser Notrufdienst ist keine Handwerkersuche.</span></div>
      </aside>
    </section>

    <figure class="sos-illustration sos-story-strip" aria-label="Die drei Szenen der SOS-Geschichte in einem Bildstreifen">
      <img src="<?= $sosEsc($sosImage) ?>.webp"
           srcset="<?= $sosEsc($sosImage) ?>-small.webp 832w, <?= $sosEsc($sosImage) ?>.webp 1664w"
           sizes="(max-width: 1440px) calc(100vw - 32px), 1360px" width="1664" height="640" decoding="async"
           alt="Drei zusammenhängende Szenen: Der Klempner stimmt sich telefonisch ab, das Ehepaar bittet wegen des laufenden Wasserhahns um Hilfe, und nach erfolgreicher Reparatur klatscht der Ehemann, und die Ehefrau schüttelt dem Meister die Hand. In der letzten Szene ist der reparierte Wasserhahn geschlossen und trocken.">
      <figcaption>Illustration · Die ersten beiden Szenen zeigen die Bitte um Hilfe und die Situation vor der Reparatur. Sie wählen den Empfänger der direkten Weitergabe; ein automatischer Anruf oder eine garantierte Einsatzfahrt erfolgt nicht. In der dritten Szene nach der Reparatur ist der reparierte Wasserhahn geschlossen und trocken. Die Bilder garantieren weder einen Anruf noch eine Einsatzfahrt.</figcaption>
    </figure>

    <div class="sos-mode-legend" aria-label="Der Unterschied zwischen den drei Optionen">
      <div class="sos-legend-item"><span class="sos-legend-number">A</span><span><b>Meldung</b><small>Interner Meister-Posteingang</small></span></div>
      <div class="sos-legend-divider" aria-hidden="true"></div>
      <div class="sos-legend-item"><span class="sos-legend-number sos-legend-number-outline">B</span><span><b>Weitergeben</b><small>Sie wählen den Empfänger aus</small></span></div>
      <div class="sos-legend-divider" aria-hidden="true"></div>
      <div class="sos-legend-item"><span class="sos-legend-number sos-legend-number-outline">C</span><span><b>Meister-Bereitschaft</b><small>Optional, 12-stündige Aktivierung</small></span></div>
    </div>

    <div class="sos-main-grid">
      <section class="sos-panel sos-request-panel" aria-labelledby="sos-form-title">
        <div class="sos-panel-heading">
          <div><p class="sos-kicker">01 / Hilfeanfrage</p><h2 id="sos-form-title">Was ist passiert?</h2></div>
          <span class="sos-private-tag"><span aria-hidden="true"></span> Sichere Datenverarbeitung</span>
        </div>
        <p class="sos-panel-lead">Die Meldung leitet das System an den entsprechenden aktiven Meister-Posteingang weiter. Es werden kein Telefonanruf, keine SMS und keine E-Mail ausgelöst.</p>

        <form id="sos-request-form" novalidate>
          <div class="sos-field">
            <label for="sos-category">Fehlertyp <span class="sos-required">Pflichtfeld</span></label>
            <select id="sos-category" name="category" required>
              <option value="">Wählen Sie eine Kategorie</option>
              <?php foreach ($sosCategoryList as $sosKey => $sosCategory): ?>
                <?php $sosTitle = is_array($sosCategory) ? ($sosCategory['title'] ?? $sosKey) : $sosCategory; ?>
                <option value="<?= $sosEsc($sosKey) ?>"><?= $sosEsc($sosTitle) ?></option>
              <?php endforeach; ?>
            </select>
          </div>

          <div class="sos-field-row">
            <div class="sos-field"><label for="sos-province">Bundesland</label><input id="sos-province" name="province" type="text" maxlength="100" autocomplete="address-level1" placeholder="<?= $sosCountry === 'de' ? 'Beispiel: Bayern' : 'Beispiel: Niederösterreich' ?>"></div>
            <div class="sos-field"><label for="sos-city">Ort <span class="sos-required">Pflichtfeld</span></label><input id="sos-city" name="city" type="text" maxlength="120" autocomplete="address-level2" required placeholder="<?= $sosCountry === 'de' ? 'Beispiel: Berlin' : 'Beispiel: Wien' ?>"></div>
          </div>

          <div class="sos-field">
            <label for="sos-description">Kurze Beschreibung <span class="sos-required">Pflichtfeld</span></label>
            <textarea id="sos-description" name="description" rows="3" maxlength="1800" required placeholder="Was ist kaputtgegangen, und welche Maßnahme ist am dringendsten?"></textarea>
            <div class="sos-field-hint"><span>Geben Sie keine Bankkartendaten oder andere sensible Informationen ein.</span><span id="sos-description-count">0 / 1800</span></div>
          </div>

          <div class="sos-location-box">
            <div class="sos-location-title"><span class="sos-location-pin" aria-hidden="true"></span><div><b>Genaue Position für die Distanz</b><small>Der Name der Ortschaft allein reicht nicht aus, um die Entfernung zum Handwerker zu berechnen.</small></div></div>
            <button class="sos-button sos-button-location" id="sos-locate" type="button"><span aria-hidden="true">⌖</span>Meine Position feststellen</button>
            <div class="sos-coordinate-fields">
              <div class="sos-field"><label for="sos-lat">Breitengrad</label><input id="sos-lat" name="lat" type="number" step="any" min="-90" max="90" inputmode="decimal" placeholder="<?= $sosCountry === 'de' ? 'Zum Beispiel: 52.5200' : 'Zum Beispiel: 48.2082' ?>"></div>
              <div class="sos-field"><label for="sos-lng">Längengrad</label><input id="sos-lng" name="lng" type="number" step="any" min="-180" max="180" inputmode="decimal" placeholder="<?= $sosCountry === 'de' ? 'Zum Beispiel: 13.4050' : 'Zum Beispiel: 16.3738' ?>"></div>
            </div>
            <p class="sos-location-status" id="sos-location-status" aria-live="polite">Die Positionsbestimmung startet nur beim Drücken der Schaltfläche. Ohne Erlaubnis können die Koordinaten auch manuell eingegeben werden.</p>
          </div>

          <div class="sos-field-row sos-contact-row">
            <div class="sos-field"><label for="sos-contact-name">Ihr Name</label><input id="sos-contact-name" name="contactName" type="text" maxlength="120" autocomplete="name" placeholder="Name der Kontaktperson"></div>
            <div class="sos-field"><label for="sos-contact-phone">Ihre Telefonnummer</label><input id="sos-contact-phone" name="contactPhone" type="tel" maxlength="40" autocomplete="tel" placeholder="<?= $sosCountry === 'de' ? '+49 ...' : '+43 ...' ?>"></div>
          </div>
          <label class="sos-consent"><input id="sos-consent" name="consent" type="checkbox" required><span>Ich erlaube, dass meine angegebene Kontaktmöglichkeit und die Details der Meldung an geeignete Handwerker übermittelt werden, um bei der Hilfeleistung zu unterstützen.</span></label>

          <div class="sos-form-error" id="sos-form-error" role="alert" hidden></div>
          <button class="sos-button sos-button-primary" id="sos-dispatch" type="submit"><span class="sos-button-label">Meldung an Handwerker senden</span><span class="sos-button-arrow" aria-hidden="true">→</span></button>
          <p class="sos-button-note">Benachrichtigungen werden nur an Handwerker mit übereinstellender, aktiver Bereitschaftseinstellung im System gesendet.</p>
          <div class="sos-result" id="sos-dispatch-result" role="status" aria-live="polite" hidden></div>
        </form>
      </section>

      <aside class="sos-side-column">
        <section class="sos-panel sos-share-panel" aria-labelledby="sos-share-title">
          <div class="sos-panel-heading sos-panel-heading-compact"><div><p class="sos-kicker">02 / Direkte Freigabe</p><h2 id="sos-share-title">Sie wählen den Empfänger aus</h2></div></div>
          <p class="sos-panel-lead">Die Schaltflächen öffnen nur vorgefertigte Nachrichten. Den Empfänger wählen Sie, das Senden bestätigen Sie in der App.</p>
          <div class="sos-share-actions">
            <button class="sos-button sos-button-share" type="button" data-share="whatsapp"><span class="sos-share-mark">W</span> WhatsApp-Nachricht erstellen <span aria-hidden="true">↗</span></button>
            <button class="sos-button sos-button-share" type="button" data-share="viber"><span class="sos-share-mark sos-viber-mark">V</span> Viber-Nachricht erstellen <span aria-hidden="true">↗</span></button>
            <button class="sos-button sos-button-native" id="sos-native-share" type="button" hidden>Mit anderer App teilen <span aria-hidden="true">↗</span></button>
          </div>
          <div class="sos-share-status" id="sos-share-status" aria-live="polite"></div>
          <div class="sos-divider-label"><span></span><small>Koordinaten nicht erforderlich</small><span></span></div>
          <p class="sos-share-foot">Der geteilte Text enthält die eingegebenen Daten und erreicht nur dann jemandem, wenn Sie ihn absenden.</p>
        </section>

        <section class="sos-panel sos-inbox-panel" id="sos-master-area" aria-labelledby="sos-master-title">
          <div class="sos-master-topline"><p class="sos-kicker">03 / Handwerker-Oberfläche</p><span class="sos-inbox-status" id="sos-master-status"><i></i> Verbindung wird hergestellt…</span></div>
          <h2 id="sos-master-title">Bereitschaft und eingehende Meldungen</h2>
          <p class="sos-panel-lead">Das Aktivieren der Bereitschaft ist zustimmungspflichtig und maximal 12 Stunden gültig. Eingehende Meldungen werden nur im internen Posteingang angezeigt.</p>

          <div id="sos-master-guest" class="sos-master-guest" hidden>
            <p>Melden Sie sich mit Ihrem bestehenden Handwerkerkonto an, um den Posteingang einzusehen. Allein das Einloggen bedeutet nicht, dass das Profil genehmigt oder aktiv ist.</p>
            <form id="sos-login-form" class="sos-field">
              <label for="sos-login-email">E-Mail-Adresse des Handwerkerkontos</label>
              <input id="sos-login-email" type="email" autocomplete="username" required>
              <label for="sos-login-password">Passwort</label>
              <input id="sos-login-password" type="password" autocomplete="current-password" required>
              <button class="sos-button sos-button-login" type="submit">Mit bestehendem Konto anmelden</button>
              <p id="sos-login-error" role="alert" hidden></p>
            </form>
          </div>

          <div id="sos-master-auth" hidden>
            <div class="sos-master-welcome"><span class="sos-master-avatar" id="sos-master-avatar">M</span><span><small>Angemeldet</small><b id="sos-master-name">Handwerkerkonto</b></span><button type="button" id="sos-logout">Abmelden</button></div>
            <div class="sos-standby-block">
              <div class="sos-standby-label"><div><b>Bereitschaftsempfang</b><small id="sos-standby-expiry">Derzeit deaktiviert</small></div><label class="sos-switch"><input id="sos-standby-toggle" type="checkbox" disabled><span aria-hidden="true"></span><span class="sos-sr-only">Bereitschaftsempfang ein- oder ausschalten</span></label></div>
              <p class="sos-approval-note" id="sos-approval-note" hidden>Dazu ist ein genehmigtes, aktives und verknüpftes Handwerkerprofil erforderlich. Das Einloggen ins Konto weist dies nicht automatisch nach.</p>
              <div class="sos-standby-categories" id="sos-standby-categories">
                <p class="sos-field-label">Übernommene Kategorien</p>
                <?php foreach ($sosCategoryList as $sosKey => $sosCategory): ?>
                  <?php $sosTitle = is_array($sosCategory) ? ($sosCategory['title'] ?? $sosKey) : $sosCategory; ?>
                  <label class="sos-category-option"><input type="checkbox" name="standbyCategory" value="<?= $sosEsc($sosKey) ?>"><span><?= $sosEsc($sosTitle) ?></span></label>
                <?php endforeach; ?>
              </div>
              <div class="sos-coordinate-fields sos-master-coordinates">
                <div class="sos-field"><label for="sos-master-lat">Breitengrad</label><input id="sos-master-lat" type="number" step="any" min="-90" max="90" inputmode="decimal" placeholder="Koordinate"></div>
                <div class="sos-field"><label for="sos-master-lng">Längengrad</label><input id="sos-master-lng" type="number" step="any" min="-180" max="180" inputmode="decimal" placeholder="Koordinate"></div>
              </div>
              <button class="sos-button sos-button-standby" id="sos-save-standby" type="button" disabled>Bereitschaftseinstellung speichern<span aria-hidden="true">→</span></button>
              <div class="sos-master-error" id="sos-master-error" role="alert" hidden></div>
            </div>

            <div class="sos-inbox-heading"><div><b>Eingehende Meldungen</b><small id="sos-inbox-updated">Aktualisierung wird geladen…</small></div><button class="sos-refresh-button" id="sos-inbox-refresh" type="button" aria-label="Eingehende Meldungen aktualisieren">Aktualisierung</button></div>
            <div class="sos-notification-optin" id="sos-notification-optin" hidden><span>Benachrichtigung auf der Seite über neue Inbox-Meldungen</span><button id="sos-notification-enable" type="button">Erlauben</button></div>
            <div class="sos-inbox-list" id="sos-inbox-list" aria-live="polite"><div class="sos-inbox-skeleton"><span></span><span></span><span></span></div></div>
          </div>
          <div class="sos-context-error" id="sos-context-error" role="status" hidden>
            <p>Ihre Kontodaten konnten jetzt nicht geladen werden.</p><button type="button" id="sos-context-retry">Erneut versuchen</button>
          </div>
        </section>
      </aside>
    </div>

    <?php require __DIR__.'/master-suite-footer-view.php'; ?>
    <footer class="sos-footer">
      <div class="sos-footer-grid">
        <div class="sos-footer-about">
          <a class="sos-footer-brand" href="<?= $sosSiteHref('/') ?>" aria-label="Startseite von Fachmeister.eu"><span class="sos-brand-name"><span class="sos-brand-first">FACH</span><b>MEISTER</b><small>.EU</small></span></a>
          <p>Das Handwerkerportal für <?= $sosCountry === 'de' ? 'Deutschland' : 'Österreich' ?>. Finden Sie passende Fachbetriebe oder registrieren Sie Ihren Betrieb!</p>
          <p class="sos-footer-sos-tagline">Lokale handwerkliche Hilfe anfordern, klar und eindeutig.</p>
        </div>
        <div class="sos-footer-column">
          <h2>Navigation</h2>
          <a href="<?= $sosSiteHref('/') ?>">Startseite</a>
          <a href="<?= $sosSiteHref('/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester') ?>">Fachhandwerkersuche</a>
          <a href="<?= $sosSiteHref('/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok') ?>">Stellenbörse</a>
          <a href="<?= $sosSiteHref('/munkat-keresok') ?>">Arbeitssuchende</a>
          <a href="<?= $sosSiteHref('/tippek-trukkok') ?>">Tipps und Tricks</a>
          <a href="<?= $sosSiteHref('/szakember-kategoria-mester-kategoriak-mestersegek-leirasai') ?>">Beschreibungen der Gewerke</a>
          <a href="<?= $sosSiteHref('/hirdetes-feladasa') ?>">Anzeige aufgeben</a>
          <a href="<?= $sosSiteHref('/mesterek-hirdetesei') ?>">Handwerkeranzeigen</a>
          <a href="<?= $sosSiteHref('/webshop') ?>">Webshop</a>
          <a href="<?= $sosSiteHref('/kontakt') ?>">Kontakt</a>
          <a href="<?= $sosSiteHref('/master/dashboard.php') ?>">Bereich für Meister</a>
        </div>
        <div class="sos-footer-column">
          <h2>Rechtliche Informationen</h2>
          <a href="<?= $sosSiteHref('/aszf') ?>">AGB</a>
          <a href="<?= $sosSiteHref('/adatvedelem') ?>">Datenschutz (DSGVO)</a>
          <a href="<?= $sosSiteHref('/cookie-kezeles') ?>">Cookie-Verwaltung</a>
          <a href="<?= $sosSiteHref('/arjegyzek') ?>">Preisliste</a>
          <a href="<?= $sosSiteHref('/impresszum') ?>">Impresszum</a>
          <a href="<?= $sosSiteHref('/rolunk') ?>">Über uns</a>
          <a href="<?= $sosSiteHref('/szabalyzat') ?>">Richtlinien</a>
        </div>
        <div class="sos-footer-column sos-footer-contact">
          <h2>Kontakt</h2>
          <a href="<?= $sosSiteHref('/kontakt') ?>">Kontaktaufnahme mit Fachmeister.eu</a>
        </div>
      </div>
      <div class="sos-footer-bottom">
        <span>© <?= date('Y') ?> FACHMEISTER.EU — Alle Rechte vorbehalten.</span>
        <span>Zuverlässige Dienstleisterplattform für <?= $sosCountry === 'de' ? 'Deutschland' : 'Österreich' ?></span>
        <span class="sos-footer-domain">fachmeister.eu</span>
      </div>
    </footer>
  </div>
</main>
<script src="<?= $sosEsc($sosBasePath) ?>/js/sos.js?v=sos-20261009" defer></script>
</body>
</html>
