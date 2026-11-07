<?php

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('isAdmin') || !isAdmin()) {http_response_code(403);return;}
$ownerInvites=registrationWithStore(static fn(array &$state):array=>[array_reverse(array_values($state['ownerInvitations']??[])),false]);
$oe=static fn($value)=>htmlspecialchars((string)$value,ENT_QUOTES,'UTF-8');
?>
<section class="card p-4 mb-4" aria-labelledby="owner-invite-heading">
 <h2 id="owner-invite-heading" class="h4">Tulajdonosi meghívók – 1 év ajándék Profi</h2>
 <p>A tulajdonosi e-mailről vagy telefonról meghívott személy regisztrációhoz használt e-mail-címét rögzítse. A rendszer ezt az igazolt e-mail-címmel egyezteti; nem a látogató által beírt meghívói adatokkal.</p>
 <p>Mesternél 12 hónap Profi jár a jóváhagyott aktiválástól, automatikus fizetős hosszabbítás nélkül. Munkakeresőnél és munkafeladónál nincs automatikus hirdetési lejárat.</p>
 <form method="post" action="?tab=master-registration" class="row g-3">
  <input type="hidden" name="csrf_token" value="<?= $oe($mrCsrf) ?>"><input type="hidden" name="mr-action" value="owner-invite">
  <div class="col-md-4"><label class="form-label">A meghívott regisztrációs e-mail-címe<input required type="email" maxlength="254" name="invite_email" class="form-control"></label></div>
  <div class="col-md-3"><label class="form-label">Szerep<select name="invite_role" class="form-select"><option value="master">Szakmester – 1 év Profi</option><option value="worker">Munkát / állást kereső</option><option value="megrendelo">Munkát feladó</option></select></label></div>
  <div class="col-md-5"><label class="form-label">Tulajdonosi meghívás módja<select name="invite_channel" class="form-select"><option value="owner-email">E-mail: mesrosl@gmail.com</option><option value="owner-phone">Telefon: +43 667 785 5141</option></select></label></div>
  <div class="col-12"><label><input type="checkbox" name="invite_send" value="1"> Egyszeri meghívó e-mail küldése a Szakmester.hu levelezésével</label></div>
  <div class="col-12"><button class="btn btn-orange" type="submit">Tulajdonosi meghívó rögzítése</button></div>
 </form>
 <p class="small mt-3">Telefonos meghívásnál is a leendő regisztráció e-mail-címét adja meg. A levél a Szakmester.hu rendszeréből érkezik, nem a Gmail-fiókból. Ismételt rögzítés nem indít újabb évet.</p>
 <div class="table-responsive"><table class="table"><thead><tr><th>Meghívott e-mail</th><th>Szerep</th><th>Állapot</th><th>Regisztrációs hivatkozás</th></tr></thead><tbody>
 <?php foreach(array_slice($ownerInvites,0,100) as $inv): ?>
 <tr><td><?= $oe($inv['email']) ?></td><td><?= $oe(['master'=>'Szakmester – Profi','worker'=>'Munkakereső','megrendelo'=>'Munkafeladó'][$inv['role']]??'') ?></td><td><?= isset($inv['activatedFor'])?'Aktiválva':'Regisztrációra / aktiválásra vár' ?></td>
 <td><a href="/registration.php?country=hu&amp;role=<?= $oe($inv['role']) ?>" target="_blank" rel="noopener">Regisztráció megnyitása</a></td></tr>
 <?php endforeach; ?>
 </tbody></table></div>
</section>
