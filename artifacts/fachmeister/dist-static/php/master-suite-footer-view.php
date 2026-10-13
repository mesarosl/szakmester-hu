<?php
$suiteFooterBase=rtrim((string)($suiteBasePath ?? $sosBasePath ?? '.'),'/');
$suiteFooterEsc=static fn($s):string=>htmlspecialchars((string)$s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
?>
<section class="master-suite-footer-explainer" data-master-suite="footer-explainer" aria-label="SOS, Einsatzteams und Maschinenvermietung">
  <section><h2>Was bedeutet der SOS 0–24-Notdienst?</h2>
    <p>Sie können jederzeit eine handwerkliche Hilfsanfrage absenden. Das System benachrichtigt die Privatkonten der zugelassenen Meister, die Bereitschaft innerhalb eines Umkreises von 60 Kilometern übernehmen. Die Bereitschaft kann höchstens für 12 Stunden übernommen werden; die Meldung garantiert keine Antwort oder Anfahrt. Den Empfänger der manuellen Viber-/WhatsApp-Freigabe wählen Sie selbst. Es gibt keine automatische Telefonanrufe, SMS oder Nachrichten über soziale Netzwerke. Bei Lebensgefahr rufen Sie die 112 an!</p>
    <p><a class="master-suite-footer-links" href="<?= $suiteFooterEsc($suiteFooterBase) ?>/sos-notdienst.php">SOS-Hilfsanfrage</a></p>
  </section>
  <section><h2>Provisionsfreie Maschinenvermietung und Brigaden</h2>
    <p>Die Maximalista-Fachhandwerker können eigene Meisterteams gründen und andere genehmigte Meister einladen, die die Einladung freiwillig annehmen. Sie können ihre verkauften Produkte sowie mietbare Maschinen und Werkzeuge inserieren; die Mietpreise sind Tagespreise. Die Plattform erhebt keine Vermittlungsprovision. Abstimmung und Bezahlung erfolgen direkt mit dem Inserenten gemäß gesonderter Vereinbarung; Online-Zahlung ist nicht verfügbar.</p>
    <p><a class="master-suite-footer-links" href="<?= $suiteFooterEsc($suiteFooterBase) ?>/master/dashboard.php">Handwerkerkonto</a> · <a class="master-suite-footer-links" href="<?= $suiteFooterEsc($suiteFooterBase) ?>/premium-shop/index.php?type=rental">Mietbare Maschinen</a></p>
  </section>
</section>
