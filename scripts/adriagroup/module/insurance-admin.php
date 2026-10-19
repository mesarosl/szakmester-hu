<?php
declare(strict_types=1);

/** Called only from the owner-authenticated controller, never from a country moderator route. */
function adrInsuranceAdminPage(string $root,string $csrf): never {
    require_once $root.'/php/insurance-routing.php';
    $error=''; $state=null; $value='';
    $escape=static fn(mixed $text): string=>htmlspecialchars((string)$text,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
    try {
        $state=huInsuranceRoutingState($root); $value=$state['email'];
        if (($_SERVER['REQUEST_METHOD']??'GET')==='POST') {
            if (!is_string($_POST['csrf']??null) || !hash_equals($csrf,$_POST['csrf'])) {
                http_response_code(403); $error='Lejárt vagy érvénytelen űrlap. Töltse újra az oldalt.';
            } else {
                $value=is_string($_POST['insurance_email']??null)?$_POST['insurance_email']:'';
                huInsuranceRoutingSave($root,$_POST['insurance_email']??null,$_POST['revision']??null);
                session_write_close();
                header('Location: adriagroup-nexus.php?view=insurance&saved=1',true,303); exit;
            }
        }
    } catch (InvalidArgumentException $exception) {
        http_response_code(422); $error=$exception->getMessage();
    } catch (Throwable $exception) {
        http_response_code(503); $error='A biztosítási beállítás most nem érhető el. A korábbi fogadó cím változatlan maradt.';
        error_log('Nexus insurance settings operation unavailable.');
    }
    session_write_close();
    ?><!doctype html>
<html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Biztosítás – Főadmin</title><meta name="robots" content="noindex,nofollow">
<link rel="stylesheet" href="../services/adriagroup/module/ui.css">
</head><body><main style="max-width:900px;margin:0 auto;padding:28px 20px;background:#f5f3ed;color:#18314d;min-height:100vh">
<p><a href="adriagroup-nexus.php">← Vissza a főadminhoz</a> · <a href="adriagroup-nexus.php?view=owner-overview">Országos főadmin</a></p>
<header><p>FŐADMIN · SZAKMESTER.HU · MAGYARORSZÁG</p><h1>Biztosítási ajánlatkérések</h1>
<p>Itt adhatja meg, melyik e-mail-címre érkezzenek a szakmester.hu biztosítási ajánlatkérő űrlapjának megkeresései.</p></header>
<?php if($error!==''): ?><p role="alert" class="notice notice-error"><?= $escape($error) ?></p><?php endif; ?>
<?php if(($_GET['saved']??'')==='1' && $error===''): ?><p role="status" class="notice">A fogadó e-mail-cím mentve. Az ajánlatkérő űrlap a mentett címet használja.</p><?php endif; ?>
<?php if($state!==null && $state['email']===''): ?><p role="status">Még nincs megadva fogadó e-mail-cím. Az ajánlatkérések fogadásához írja be és mentse a használni kívánt címet.</p><?php endif; ?>
<form id="insurance-settings-form" method="post" action="adriagroup-nexus.php?view=insurance" class="data-panel settings-form">
<input type="hidden" name="csrf" value="<?= $escape($csrf) ?>">
<input type="hidden" name="revision" value="<?= $escape($state['revision']??'') ?>">
<div class="field field-wide"><label for="insurance-email">Biztosítási kérelmek fogadó e-mail-címe</label>
<input type="email" id="insurance-email" name="insurance_email" required maxlength="254" autocomplete="off" value="<?= $escape($value) ?>" <?= $state===null?'disabled':'' ?>>
<p>A mentés után az új kérelmek erre a címre mennek. A mentés nem küld tesztlevelet, és nem módosít más weboldalt vagy kapcsolattartási címet.</p></div>
<div class="form-actions"><button type="submit" class="button button-primary" <?= $state===null?'disabled':'' ?>>Fogadó e-mail-cím mentése</button></div>
</form></main></body></html><?php
    exit;
}
