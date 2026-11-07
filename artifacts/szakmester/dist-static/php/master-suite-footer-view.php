<?php

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
$suiteFooterBase=rtrim((string)($suiteBasePath ?? $sosBasePath ?? '.'),'/');
$suiteFooterEsc=static fn($s):string=>htmlspecialchars((string)$s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
?>
<section class="master-suite-footer-explainer" data-master-suite="footer-explainer" aria-label="SOS, brigádok és gépbérlet">
  <section><h2>Mit jelent az SOS 0–24 Mentőszolgálat?</h2>
    <p>Szakipari segítségkérést bármikor be lehet küldeni. A rendszer a 60 kilométeres körzetben készenlétet vállaló, jóváhagyott mesterek privát fiókját értesíti. A készenlét legfeljebb 12 órára vállalható; a bejelentés nem garantál választ vagy kiszállást. A kézi Viber/WhatsApp-megosztás címzettjét Ön választja ki. Automatikus telefonhívás, SMS vagy közösségi üzenetküldés nincs. Életveszély esetén hívja a 112-t!</p>
    <p><a class="master-suite-footer-links" href="<?= $suiteFooterEsc($suiteFooterBase) ?>/sos-mentoszolgalat.php">SOS segítségkérés</a></p>
  </section>
  <section><h2>Jutalékmentes gépbérlet és brigádok</h2>
    <p>A Maximalista szakmesterek saját mestercsapatot alapíthatnak, más jóváhagyott mestereket hívhatnak meg, akik önként fogadják el a meghívót. Eladó termékeiket és bérelhető gépeiket, szerszámaikat is meghirdethetik; a bérleti árak napi díjak. A platform közvetítői jutalékot nem számít fel. Az egyeztetés és fizetés közvetlenül a hirdetővel, külön megállapodás szerint zajlik; online fizetés nincs.</p>
    <p><a class="master-suite-footer-links" href="<?= $suiteFooterEsc($suiteFooterBase) ?>/master/dashboard.php">Mesterfiók</a> · <a class="master-suite-footer-links" href="<?= $suiteFooterEsc($suiteFooterBase) ?>/premium-shop/index.php?type=rental">Bérelhető gépek</a></p>
  </section>
</section>
