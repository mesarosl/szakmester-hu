<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('getAuthUser') || !function_exists('canDo') || !getAuthUser() || !canDo('banners') || !isset($networkMarket, $networkAllowed) || !in_array($networkMarket, $networkAllowed, true)) return;
require_once dirname(__DIR__).'/php/ad-surface.php';
$surfaceError = ''; $surfaceSuccess = '';
$surfaceData = networkSurfaceLoad($networkMarket, $networkRoot);
$surfaceValues = $surfaceData['record'] ?? networkSurfaceInherited($networkMarket, $networkRoot);
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST' && ($_GET['action'] ?? '') === 'surface-save') {
    $uploadedPath = null;
    try {
        if (!is_string($_POST['surface_csrf'] ?? null) || !hash_equals($_SESSION['network_ad_csrf'], $_POST['surface_csrf'])) throw new RuntimeException('Érvénytelen biztonsági token.');
        if (($_POST['surface_market'] ?? '') !== $networkMarket) throw new RuntimeException('Az ország nem egyezik a megnyitott adminnal.');
        if (!is_string($_POST['surface_revision'] ?? null)) throw new RuntimeException('Hiányzó verzió.');
        $incoming = $_POST;
        $upload = $_FILES['surface_image'] ?? [];
        $pending = ($upload['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE;
        $incoming['_uploadPending'] = $pending;
        $record = networkSurfaceClean($incoming);
        if ($pending) {
            $tmp = $upload['tmp_name'] ?? '';
            if (($upload['error'] ?? null) !== UPLOAD_ERR_OK || !is_string($tmp) || !is_uploaded_file($tmp) || ($upload['size'] ?? 0) < 1 || ($upload['size'] ?? 0) > 8*1024*1024) throw new RuntimeException('A kép feltöltése sikertelen; legfeljebb 8 MB lehet.');
            $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp);
            $extension = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp','image/gif'=>'gif'][$mime] ?? null;
            $info = getimagesize($tmp);
            if (!$extension || !$info || $info[0]*$info[1] > 24000000) throw new RuntimeException('Valódi JPG, PNG, WEBP vagy GIF kép szükséges, legfeljebb 24 megapixel.');
            $directory = $networkRoot.'/images/ad-slider';
            if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) throw new RuntimeException('A képtár nem írható.');
            $filename = bin2hex(random_bytes(16)).'.'.$extension;
            $uploadedPath = $directory.'/'.$filename;
            if (!move_uploaded_file($tmp, $uploadedPath)) throw new RuntimeException('A kép nem menthető.');
            $record['imageUrl'] = 'https://www.'.networkAdHost().'/images/ad-slider/'.$filename;
        }
        networkSurfaceWrite($networkMarket, $networkRoot, $_POST['surface_revision'], $record);
        $uploadedPath = null;
        $surfaceData = networkSurfaceLoad($networkMarket, $networkRoot);
        $surfaceValues = $surfaceData['record'];
        $surfaceSuccess = 'A 2-es reklámfelület mentve. Az oldal frissítése után az új hirdetés jelenik meg.';
    } catch (Throwable $error) {
        if ($uploadedPath && is_file($uploadedPath)) unlink($uploadedPath);
        $surfaceError = $error->getMessage();
        foreach (['title','body','imageUrl','altText','linkUrl','studioCta'] as $key) if (is_string($_POST[$key] ?? null)) $surfaceValues[$key] = $_POST[$key];
    }
}
$surfaceEscape = static fn($text) => htmlspecialchars((string)$text, ENT_QUOTES, 'UTF-8');
$surfaceLocales = [
  'hu'=>['Reklám felület – 2-es hely','A főoldal térképes szekciója utáni, teljes szélességű reklám. Itt módosíthatja vagy lecserélheti; a felső háromdiás hirdetés nem változik.','Cím','Szöveg','Kép URL','Kép leírása','Hivatkozás','Gomb felirata','Új reklámkép feltöltése','Reklám felület mentése'],
  'de'=>['Werbefläche – Position 2','Die Anzeige in voller Breite nach der Karte auf der Startseite. Hier bearbeiten oder ersetzen; die obere Anzeige mit drei Folien bleibt unverändert.','Titel','Text','Bild-URL','Bildbeschreibung','Link','Schaltflächentext','Neues Werbebild hochladen','Werbefläche speichern'],
  'sl'=>['Oglaševalski prostor – mesto 2','Oglas po celotni širini za zemljevidom na domači strani. Tukaj ga uredite ali zamenjajte; zgornji oglas s tremi diapozitivi ostane nespremenjen.','Naslov','Besedilo','URL slike','Opis slike','Povezava','Besedilo gumba','Naloži novo oglasno sliko','Shrani oglas'],
  'hr'=>['Reklamni prostor – mjesto 2','Oglas pune širine nakon karte na naslovnici. Ovdje ga uredite ili zamijenite; gornji oglas s tri slajda ostaje nepromijenjen.','Naslov','Tekst','URL slike','Opis slike','Poveznica','Tekst gumba','Učitaj novu reklamnu sliku','Spremi reklamu'],
  'sr'=>['Reklamni prostor – mesto 2','Oglas pune širine nakon karte na početnoj stranici. Ovde ga uredite ili zamenite; gornji oglas sa tri slajda ostaje nepromenjen.','Naslov','Tekst','URL slike','Opis slike','Link','Tekst dugmeta','Otpremi novu reklamnu sliku','Sačuvaj reklamu'],
  'sr-cyr'=>['Рекламни простор – место 2','Оглас пуне ширине након карте на почетној страници. Овде га уредите или замените; горњи оглас са три слајда остаје непромењен.','Наслов','Текст','URL слике','Опис слике','Линк','Текст дугмета','Отпреми нову рекламну слику','Сачувај рекламу'],
  'mk'=>['Рекламен простор – место 2','Реклама со целосна ширина по картата на почетната страница. Уредете ја или заменете ја тука; горната реклама со три слајда останува непроменета.','Наслов','Текст','URL на слика','Опис на слика','Врска','Текст на копче','Прикачи нова рекламна слика','Зачувај реклама'],
  'nl'=>['Advertentieruimte – positie 2','De advertentie over de volle breedte na de kaart op de homepage. Hier bewerken of vervangen; de bovenste advertentie met drie dia’s blijft ongewijzigd.','Titel','Tekst','Afbeeldings-URL','Afbeeldingsbeschrijving','Link','Knoptekst','Nieuwe advertentieafbeelding uploaden','Advertentie opslaan'],
  'ro'=>['Spațiu publicitar – poziția 2','Reclama pe toată lățimea după harta de pe pagina principală. Editați sau înlocuiți aici; reclama de sus cu trei diapozitive rămâne neschimbată.','Titlu','Text','URL imagine','Descriere imagine','Link','Text buton','Încărcați o nouă imagine publicitară','Salvați reclama'],
  'pl'=>['Powierzchnia reklamowa – miejsce 2','Reklama na całą szerokość za mapą na stronie głównej. Tutaj możesz ją edytować lub zastąpić; górna reklama z trzema slajdami pozostaje bez zmian.','Tytuł','Tekst','URL obrazu','Opis obrazu','Link','Tekst przycisku','Prześlij nowy obraz reklamy','Zapisz reklamę'],
  'it'=>['Spazio pubblicitario – posizione 2','La pubblicità a tutta larghezza dopo la mappa nella homepage. Modifica o sostituisci qui; la pubblicità superiore con tre diapositive resta invariata.','Titolo','Testo','URL immagine','Descrizione immagine','Link','Testo pulsante','Carica una nuova immagine pubblicitaria','Salva pubblicità'],
];
$surfaceText = $surfaceLocales[networkAdMarkets()[$networkMarket][2]];
?>
<section id="networkSurfaceEditor" class="form-card mb-4">
  <h2><?= $surfaceEscape($surfaceText[0]) ?></h2>
  <p><?= $surfaceEscape($surfaceText[1]) ?></p>
  <?php if ($surfaceError): ?><p role="alert" class="alert alert-danger"><?= $surfaceEscape($surfaceError) ?></p><?php endif; ?>
  <?php if ($surfaceSuccess): ?><p role="status" class="alert alert-success"><?= $surfaceEscape($surfaceSuccess) ?></p><?php endif; ?>
  <form method="post" enctype="multipart/form-data" action="?tab=banners&amp;action=surface-save&amp;market=<?= $surfaceEscape($networkMarket) ?>#networkSurfaceEditor">
    <input type="hidden" name="surface_csrf" value="<?= $surfaceEscape($_SESSION['network_ad_csrf']) ?>">
    <input type="hidden" name="surface_market" value="<?= $surfaceEscape($networkMarket) ?>">
    <input type="hidden" name="surface_revision" value="<?= $surfaceEscape($surfaceData['revision']) ?>">
    <?php foreach (array_combine(['title','body','imageUrl','altText','linkUrl','studioCta'], array_slice($surfaceText,2,6)) as $key=>$label): ?>
      <label class="form-label" for="surface-<?= $key ?>"><?= $surfaceEscape($label) ?></label>
      <?php if ($key === 'body'): ?><textarea class="form-control mb-2" id="surface-body" name="body" rows="3" maxlength="4000"><?= $surfaceEscape($surfaceValues[$key] ?? '') ?></textarea>
      <?php else: ?><input class="form-control mb-2" id="surface-<?= $key ?>" name="<?= $key ?>" maxlength="1000" value="<?= $surfaceEscape($surfaceValues[$key] ?? '') ?>"><?php endif; ?>
    <?php endforeach; ?>
    <label class="form-label" for="surface-image"><?= $surfaceEscape($surfaceText[8]) ?> (JPG, PNG, WEBP, GIF; max. 8 MB)</label>
    <input class="form-control mb-3" id="surface-image" type="file" name="surface_image" accept="image/jpeg,image/png,image/webp,image/gif">
    <button type="submit" class="btn btn-orange"><?= $surfaceEscape($surfaceText[9]) ?></button>
  </form>
</section>