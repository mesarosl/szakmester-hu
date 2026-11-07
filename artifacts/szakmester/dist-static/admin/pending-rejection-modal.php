<?php 
/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('isAdmin') || !isAdmin()) return; ?>
<div class="approve-modal" id="pendingRejectModal" role="dialog" aria-modal="true" aria-labelledby="pendingRejectHeading">
  <div class="approve-box" style="max-width:500px">
    <h5 id="pendingRejectHeading" class="fw-black mb-1" style="color:#991b1b">Regisztráció elutasítása</h5>
    <p class="text-muted small mb-3" id="pendingRejectName"></p>
    <form method="post" id="pendingRejectForm">
      <input type="hidden" name="moderation_csrf" value="<?= h(huAdminModerationToken((string)($_COOKIE[AUTH_COOKIE]??''))) ?>">
      <p class="fw-bold mb-2">Válasszon indokot, vagy írjon megjegyzést:</p>
      <div class="d-flex flex-column gap-2 mb-3">
        <?php foreach (['kepek'=>'Képek hiányosak vagy nem megfelelőek','szoveg'=>'Hiányos vagy félrevezető szöveg','telefon'=>'Hibás vagy hiányzó telefonszám','helyszin'=>'Hiányos helyadatok','szabalyzat'=>'Szabályzatba ütköző tartalom','duplikat'=>'Duplikált regisztráció'] as $key=>$label): ?>
          <label><input type="checkbox" name="reject_reasons[]" value="<?= h($key) ?>"> <?= h($label) ?></label>
        <?php endforeach; ?>
      </div>
      <label class="form-label" for="pendingRejectReason">Kiegészítő indoklás</label>
      <textarea id="pendingRejectReason" name="reason" class="form-control mb-3" rows="3" maxlength="3000"></textarea>
      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-danger">Elutasítás és értesítés</button>
        <button type="button" class="btn btn-outline-secondary" onclick="closeModals()">Mégse</button>
      </div>
    </form>
  </div>
</div>
