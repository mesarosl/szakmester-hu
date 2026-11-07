<?php
if (!function_exists('isAdmin') || !isAdmin()) {http_response_code(403);exit;}
require_once __DIR__.'/../php/ibox-history.php';
$aiHistory=$aiHistory ?? iboxHistory();
$aiFrequent=array_values($aiHistory['frequent']);
usort($aiFrequent,static fn($a,$b)=>($b['count']<=>$a['count']) ?: strcmp($b['lastAt'],$a['lastAt']));
$aiReviewId=is_string($_GET['review'] ?? null)?$_GET['review']:'';
if (in_array($_POST['ai_action'] ?? '',['history_save','history_publish'],true)) $aiReviewId=(string)($_POST['history_id'] ?? '');
$aiReview=$aiHistory['frequent'][$aiReviewId] ?? null;
?>
<section class="card p-3 mb-3" id="ai-question-history" data-ai-history>
<h2 class="h4">Látogatói kérdések és javítható válaszok</h2>
<p>A gyűjtés ettől a frissítéstől indul; a korábbi, nem naplózott beszélgetéseket nem lehet visszamenőleg megjeleníteni. A látogatói felületről rögzített szöveg nem ellenőrzött tudásanyag. Csak külön főadminmentéssel lesz a tudástár része.</p>
<h3 class="h5">Leggyakoribb kérdések</h3>
<?php if (!$aiFrequent): ?><p>Még nincs beküldött kérdés a naplóban.</p><?php else: ?>
<div class="table-responsive"><table class="table table-sm" data-ai-frequent><thead><tr><th>Kérdés</th><th>Előfordulás</th><th>Utolsó kérdezés</th><th>Javítás</th></tr></thead><tbody>
<?php foreach (array_slice($aiFrequent,0,20) as $group): ?>
<tr><td><?=h($group['question'])?></td><td><?=(int)$group['count']?></td><td><?=h($group['lastAt'])?></td><td><a href="?tab=ai&amp;review=<?=h($group['id'])?>#ai-review">Válasz javítása</a></td></tr>
<?php endforeach; ?></tbody></table></div><?php endif; ?>
<?php if ($aiReview):
    $edit=['question'=>$aiReview['correctedQuestion'] ?? $aiReview['question'],
        'answer'=>$aiReview['correctedAnswer'] ?? $aiReview['answer'],
        'keys'=>array_slice(array_values(array_filter(explode(' ',(string)preg_replace('/[^\p{L}\p{N}]+/u',' ',iboxNorm($aiReview['question']))),static fn($k)=>strlen($k)>=3)),0,8),
        'who'=>'anna','active'=>!isset($aiReview['correctedAnswer']),'label'=>'','path'=>''];
    foreach ($aiState['items'] as $known) if ($known['id']===($aiReview['knowledgeId'] ?? '')) {$edit=array_merge($known,['question'=>$edit['question'],'answer'=>$edit['answer']]);break;}
    if (isset($aiReview['reviewFields']) && is_array($aiReview['reviewFields'])) $edit=array_replace($edit,$aiReview['reviewFields']);
    if ($aiError && in_array($_POST['ai_action'] ?? '',['history_save','history_publish'],true)) {
        foreach (['question','answer','who','label','path'] as $key) if (is_string($_POST[$key] ?? null)) $edit[$key]=$_POST[$key];
        if (is_string($_POST['keywords'] ?? null)) $edit['keys']=explode(',',$_POST['keywords']);
        $edit['active']=isset($_POST['active']);
    }
?>
<section class="border rounded p-3 mb-3" id="ai-review" data-ai-review>
<h3 class="h5">Kérdés és válasz javítása</h3>
<p><strong>Eredeti megjelenített válasz:</strong> <?=h($aiReview['answer'])?></p>
<form method="post" action="?tab=ai&amp;review=<?=h($aiReviewId)?>#ai-review">
<input type="hidden" name="ai_csrf" value="<?=h($aiCsrf)?>">
<input type="hidden" name="history_id" value="<?=h($aiReviewId)?>">
<input type="hidden" name="history_revision" value="<?=h($aiError?($_POST['history_revision'] ?? $aiReview['revision']):$aiReview['revision'])?>">
<input type="hidden" name="revision" value="<?=h($aiError?($_POST['revision'] ?? $aiState['revision']):$aiState['revision'])?>">
<?php iboxAdminFields($edit); ?>
<button class="btn btn-outline-primary mb-2" name="ai_action" value="history_save">Javítás mentése privát piszkozatként</button>
<button class="btn btn-primary mb-2" name="ai_action" value="history_publish">Mentés és hozzáadás a kérdés–válasz tudástárhoz</button>
<p class="small text-muted mb-0">Az „Aktív” jelöléssel mentett tudásanyagot a segítő a következő kérdésnél használja. A piszkozatmentés önmagában nem módosít nyilvános választ.</p>
</form></section>
<?php endif; ?>
<h3 class="h5">Utolsó 100 beküldött kérdés (<?=count($aiHistory['recent'])?>)</h3>
<?php foreach (array_reverse($aiHistory['recent']) as $entry): ?>
<details class="border rounded p-2 mb-2" data-ai-question="<?=h($entry['id'])?>">
<summary><?=h($entry['at'])?> · <?=h($entry['question'])?></summary>
<p class="mt-2"><strong>A megjelenített válasz:</strong> <?=h($entry['answer'])?></p>
<p class="small text-muted">Válasz típusa: <?=h(['approved'=>'Jóváhagyott tudástár','groq'=>'Külső AI','context'=>'Tudásanyagból keresett válasz','social'=>'Társalgás / időjárás','fallback'=>'Nem biztos válasz'][$entry['source']] ?? 'Ismeretlen')?></p>
<?php if (isset($aiHistory['frequent'][$entry['group']])): ?><a class="btn btn-outline-primary btn-sm" href="?tab=ai&amp;review=<?=h($entry['group'])?>#ai-review">Kérdés és válasz javítása</a><?php endif; ?>
</details><?php endforeach; ?>
</section>
