<?php if (!function_exists('isAdmin') || !isAdmin()) {http_response_code(403);exit;} ?>
<h1>AI</h1>
<p>Kérdések és válaszok · Illés bátyja és Anna néne jóváhagyott tudásanyaga</p>
<?php if ($aiError): ?><div class="alert alert-danger" role="alert"><?=h($aiError)?></div><?php endif; ?>
<?php if ($aiMessage): ?><div class="alert alert-success" role="status"><?=h($aiMessage)?></div><?php endif; ?>
<section class="card p-3 mb-3" data-ai-settings>
<h2 class="h5">Külső AI – Groq</h2>
<p><strong><?=$aiConfigured?'API-kulcs csatlakoztatva':'Még nincs szolgáltatói API-kulcs csatlakoztatva'?></strong></p>
<p>Modell: openai/gpt-oss-20b. Kizárólag a Groq Free Plan fiók kulcsával használja. Az alkalmazás nem vált fizetős csomagra; a szolgáltatói fiók díjazását itt nem tudjuk megváltoztatni. A napi korlát elérésekor a saját tudásbázis válaszol.</p>
<p>A látogató külön engedélyezi a külső AI-t. A segítőnek elküldött utolsó 100 kérdést és megjelenített választ privát naplóban, a kérdések gyakoriságát legfeljebb 500 kérdéscsoportban tároljuk. A napló nem tartalmaz IP-címet vagy fiókazonosítót; a felismerhető e-mail-, telefon- és titokmintákat kitakarjuk. A „tanulás” kizárólag főadmin által jóváhagyott tudástárbővítés, nem automatikus modellbetanítás.</p>
<form method="post" action="?tab=ai">
<input type="hidden" name="ai_csrf" value="<?=h($aiCsrf)?>"><input type="hidden" name="revision" value="<?=$aiState['revision']?>"><input type="hidden" name="ai_action" value="settings">
<label class="d-block mb-2"><input type="checkbox" name="aiEnabled" <?=!empty($aiState['settings']['aiEnabled'])?'checked':''?>> Külső AI engedélyezése, ha a biztonságos kulcs be van állítva</label>
<label>Napi AI-kéréskorlát <input class="form-control" name="dailyLimit" type="number" min="1" max="200" required value="<?=$aiState['settings']['dailyLimit']?>"></label>
<button class="btn btn-primary mt-2">AI-beállítások mentése</button>
</form></section>
<?php
function iboxAdminVersion(string $id): int {
    global $aiState,$aiError;
    return $aiError && ($_POST['ai_action'] ?? '')==='save' && (string)($_POST['id'] ?? '')===$id
        ? (int)($_POST['revision'] ?? -1) : (int)$aiState['revision'];
}
function iboxAdminFields(array $a): void {
    global $aiError;
    if ($aiError && ($_POST['ai_action'] ?? '')==='save' && (string)($_POST['id'] ?? '')===(string)($a['id'] ?? '')) {
        foreach (['question','answer','label','path','who'] as $key) if (is_string($_POST[$key] ?? null)) $a[$key]=$_POST[$key];
        if (is_string($_POST['keywords'] ?? null)) $a['keys']=explode(',',$_POST['keywords']);
        $a['active']=isset($_POST['active']);
        echo '<p class="alert alert-warning">A beírt szöveg megmaradt. Ütköző mentésnél másolja ki, majd frissítse az oldalt.</p>';
    }
?>
<label class="d-block mb-2">Kérdés<input class="form-control" name="question" required maxlength="500" value="<?=h($a['question'] ?? '')?>"></label>
<label class="d-block mb-2">Válasz<textarea class="form-control" name="answer" rows="4" required maxlength="4000"><?=h($a['answer'] ?? '')?></textarea></label>
<label class="d-block mb-2">Keresőkifejezések, vesszővel elválasztva<input class="form-control" name="keywords" required maxlength="500" value="<?=h(implode(', ',$a['keys'] ?? []))?>"></label>
<label class="d-block mb-2">Ki válaszoljon?<select class="form-select" name="who"><option value="illes" <?=($a['who'] ?? '')==='illes'?'selected':''?>>Illés bátyja</option><option value="anna" <?=($a['who'] ?? 'anna')==='anna'?'selected':''?>>Anna néne</option></select></label>
<label class="d-block mb-2">Belső link felirata, opcionális<input class="form-control" name="label" maxlength="120" value="<?=h($a['label'] ?? '')?>"></label>
<label class="d-block mb-2">Belső útvonal, opcionális<input class="form-control" name="path" maxlength="180" placeholder="például: tippek-trukkok" value="<?=h($a['path'] ?? '')?>"></label>
<label class="d-block mb-2"><input type="checkbox" name="active" <?=!empty($a['active'])?'checked':''?>> Aktív, nyilvános tudásanyag</label>
<?php } ?>
<?php require __DIR__.'/ai-history-panel.php'; ?>
<section class="card p-3 mb-3"><h2 class="h5">Új kérdés és válasz</h2>
<form method="post" action="?tab=ai" data-ai-create>
<input type="hidden" name="ai_csrf" value="<?=h($aiCsrf)?>"><input type="hidden" name="revision" value="<?=iboxAdminVersion('')?>"><input type="hidden" name="id" value="">
<?php iboxAdminFields(['active'=>true]); ?>
<button class="btn btn-primary" name="ai_action" value="save">Új kérdés–válasz hozzáadása</button>
</form></section>
<h2 class="h4">Meglévő kérdések és válaszok (<?=count($aiState['items'])?>)</h2>
<?php foreach ($aiState['items'] as $a): ?>
<details class="card p-3 mb-2" data-ai-item="<?=h($a['id'])?>"><summary><?=h($a['question'])?> · <?=!empty($a['active'])?'aktív':'piszkozat'?></summary>
<form method="post" action="?tab=ai" class="mt-3">
<input type="hidden" name="ai_csrf" value="<?=h($aiCsrf)?>"><input type="hidden" name="revision" value="<?=iboxAdminVersion($a['id'])?>"><input type="hidden" name="id" value="<?=h($a['id'])?>">
<?php iboxAdminFields($a); ?>
<button class="btn btn-primary" name="ai_action" value="save">Változtatások mentése</button>
<div class="mt-3 border-top pt-2"><label><input type="checkbox" name="confirm_delete" value="yes"> Megerősítem ennek a kérdésnek a végleges törlését.</label>
<button class="btn btn-outline-danger btn-sm" name="ai_action" value="delete">Kérdés törlése</button></div>
</form></details>
<?php endforeach; ?>
