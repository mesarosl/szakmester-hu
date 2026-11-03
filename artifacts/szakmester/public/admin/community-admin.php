<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('getAuthUser') || !function_exists('canDo') || !getAuthUser() || !canDo('masters')) return;
require_once dirname(__DIR__).'/php/community-store.php';
$communityOwn=defined('COUNTRY')?(string)COUNTRY:'hu';
$communityAllowed=[$communityOwn];
if($communityOwn==='rs')$communityAllowed[]='rs-cyr';
if($communityOwn==='hu' && (getAuthUser()['role']??'')==='admin')$communityAllowed=['hu','nl','ro','pl','it'];
$communityMarket=(string)($_GET['suggest_market']??$communityOwn);
if(!in_array($communityMarket,$communityAllowed,true)){echo '<p role="alert">Ehhez az országhoz nincs jogosultsága.</p>';return;}
if(empty($_SESSION['community_csrf']))$_SESSION['community_csrf']=bin2hex(random_bytes(32));
$communityStatus='';
try {
    if(($_SERVER['REQUEST_METHOD']??'GET')==='POST' && ($_GET['action']??'')==='community-review') {
        if(!is_string($_POST['community_csrf']??null) || !hash_equals($_SESSION['community_csrf'],$_POST['community_csrf'])
            || ($_POST['community_market']??null)!==$communityMarket)throw new RuntimeException('Érvénytelen biztonsági token vagy ország.');
        $recordId=$_POST['community_id']??'';
        $operation=$_POST['community_operation']??'';
        if(!is_string($recordId) || !preg_match('/^[a-f0-9]{32}$/D',$recordId) || !in_array($operation,['review','delete'],true))throw new RuntimeException('Érvénytelen művelet.');
        communityMutate($communityMarket,dirname(__DIR__),static function(array $rows)use($recordId,$operation):array {
            $found=false;
            foreach($rows as $index=>&$row)if(($row['id']??'')===$recordId){
                $found=true;
                if($operation==='delete')unset($rows[$index]);else{$row['status']='reviewed';$row['reviewedAt']=gmdate('c');}
                break;
            }
            unset($row);
            if(!$found)throw new RuntimeException('A javaslat már nem található.');
            return array_values($rows);
        });
        $communityStatus=$operation==='delete'?'A javaslat törölve.':'A javaslat átnézettként jelölve. Kategória nem került közzétételre.';
    }
    $communityRows=communityRead(communityPath($communityMarket,dirname(__DIR__)));
}catch(Throwable $e){$communityRows=[];$communityStatus='A javaslatok kezelése nem sikerült. Kérjük, frissítse az oldalt.';}
$communityEscape=static fn($s)=>htmlspecialchars((string)$s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
?>
<section class="tbl-card mb-4" aria-labelledby="community-admin-heading">
  <h2 id="community-admin-heading" class="h5">Főoldali ajánlások és kategóriajavaslatok</h2>
  <p class="text-muted small">Privát beérkező javaslatok. Az átnézés nem hoz létre kategóriát, regisztrációt vagy nyilvános profilt.</p>
  <?php if(count($communityAllowed)>1): ?>
  <form method="get" class="mb-3"><input type="hidden" name="tab" value="pending">
    <label for="community-country">Ország</label><select name="suggest_market" id="community-country">
      <?php foreach($communityAllowed as $m): ?><option value="<?= $communityEscape($m) ?>"<?= $m===$communityMarket?' selected':'' ?>><?= $communityEscape(networkAdMarkets()[$m][1]) ?></option><?php endforeach; ?>
    </select><button type="submit" class="btn btn-sm btn-outline-secondary">Megnyitás</button>
  </form>
  <?php endif; ?>
  <?php if($communityStatus): ?><p role="status"><?= $communityEscape($communityStatus) ?></p><?php endif; ?>
  <?php if(!$communityRows): ?><p>Még nincs beérkezett javaslat ebben az országban.</p><?php else: ?>
  <div class="table-responsive"><table class="table align-middle"><thead><tr><th>Típus / időpont</th><th>Javaslat</th><th>Állapot / művelet</th></tr></thead><tbody>
  <?php foreach(array_reverse($communityRows) as $row): ?>
  <tr><td><?= ($row['purpose']??'')==='invitation' ? (($row['kind']??'')==='worker'?'Álláskereső meghívása':'Mester meghívása') : match($row['kind']??'') {'master'=>'Mesterajánlás','worker'=>'Álláskereső-ajánlás',default=>'Kategóriajavaslat'} ?><br><small><?= $communityEscape($row['createdAt']??'') ?></small></td>
    <td><?php foreach(['name'=>'Név','phone'=>'Telefon','company'=>'Cégnév','email'=>'E-mail','mailStatus'=>'Meghívó levélállapota','channel'=>'Választott üzenetküldő','category'=>'Kategória','subcategory'=>'Alkategória','message'=>'Megjegyzés'] as $key=>$label): if(!empty($row[$key])): ?>
      <div><strong><?= $label ?>:</strong> <?= nl2br($communityEscape($row[$key])) ?></div>
    <?php endif;endforeach; ?></td>
    <td><?= ($row['status']??'pending')==='reviewed'?'Átnézve':'Új' ?>
      <form method="post" action="?tab=pending&amp;action=community-review&amp;suggest_market=<?= $communityEscape($communityMarket) ?>">
        <input type="hidden" name="community_csrf" value="<?= $communityEscape($_SESSION['community_csrf']) ?>">
        <input type="hidden" name="community_market" value="<?= $communityEscape($communityMarket) ?>">
        <input type="hidden" name="community_id" value="<?= $communityEscape($row['id']) ?>">
        <button type="submit" name="community_operation" value="review" class="btn btn-sm btn-outline-success">Átnézve</button>
        <button type="submit" name="community_operation" value="delete" class="btn btn-sm btn-outline-danger" onclick="return confirm('Törli ezt a privát javaslatot?')">Törlés</button>
      </form>
    </td></tr>
  <?php endforeach; ?>
  </tbody></table></div><?php endif; ?>
</section>