<?php
/**
 * Expanded owner review view. The controller supplies a single $mrDetail record.
 * This view deliberately edits only the private draft; approval/package state and
 * consent are controlled by their dedicated server-side workflows.
 */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (!function_exists('isAdmin') || !isAdmin()) {
    http_response_code(403);
    echo '<section class="alert alert-danger" role="alert">Ehhez a tulajdonosi felülethez nincs hozzáférése.</section>';
    return;
}
if (!function_exists('mrDetailLabel')) {
    function mrDetailLabel(string $key): string
    {
        $originalKey=$key;
        $key = preg_replace('/([a-z])([A-Z])/', '$1 $2', $key);
        $key = str_replace(['_', '-'], ' ', (string)$key);
        $special = [
            'companyName' => 'Cégnév', 'taxNumber' => 'Adószám', 'registeredAddress' => 'Bejegyzett cím',
            'officialPhone' => 'Hivatalos telefon', 'billingAddress' => 'Számlázási cím',
            'billingEmail' => 'Számlázási e-mail', 'displayName' => 'Megjelenő név', 'houseNumber' => 'Házszám',
            'businessRelationship' => 'Vállalkozási kapcsolat', 'categorySlugs' => 'Kategóriák',
            'shortBio' => 'Rövid bemutatkozás', 'longBio' => 'Részletes bemutatkozás',
            'messageEmail' => 'Kapcsolati e-mail', 'mediaIds' => 'Csatolt média azonosítók',
            'musicStyle' => 'Zenei stílus', 'workingHours' => 'Nyitvatartás / munkaidő',
        ];
        $title = function_exists('mb_convert_case')
            ? mb_convert_case($key, MB_CASE_TITLE, 'UTF-8')
            : ucwords($key);
        return $special[$originalKey] ?? $title;
    }
}
if (!function_exists('mrReadOnlyFields')) {
    function mrReadOnlyFields(array $data): void {
        echo '<dl class="mr-human-fields">';
        foreach ($data as $key=>$value) {
            echo '<div class="mr-human-field"><dt>'.masterRegistrationEscape(mrDetailLabel((string)$key)).'</dt><dd>';
            if (is_array($value)) mrReadOnlyFields($value);
            else echo nl2br(masterRegistrationEscape(is_bool($value) ? ($value ? 'Igen':'Nem') : (string)$value));
            echo '</dd></div>';
        }
        echo '</dl>';
    }
}
if (!function_exists('mrRenderDraftFields')) {
    function mrRenderDraftFields(array $value, string $path = 'draft', array $omit = []): void
    {
        foreach ($value as $key => $item) {
            if ($path === 'draft' && in_array((string)$key, ['version', 'plan', 'terms', 'video'], true)) continue;
            $fieldPath = $path . '[' . $key . ']';
            $fieldLabel = mrDetailLabel((string)$key);
            if (is_array($item)) {
                echo '<fieldset class="mr-edit-group"><legend>' . masterRegistrationEscape($fieldLabel) . '</legend>';
                if ($item === []) {
                    echo '<label class="mr-field"><span>' . masterRegistrationEscape($fieldLabel) . ' · első érték</span><input class="form-control" type="text" name="' . masterRegistrationEscape($fieldPath . '[0]') . '" value=""></label>';
                } else {
                    mrRenderDraftFields($item, $fieldPath, $omit);
                }
                echo '</fieldset>';
                continue;
            }
            if (is_object($item) || is_resource($item)) continue;
            $inputName = masterRegistrationEscape($fieldPath);
            $id = 'mr-edit-' . substr(sha1($fieldPath), 0, 12);
            echo '<label class="mr-field" for="' . $id . '"><span>' . masterRegistrationEscape($fieldLabel) . '</span>';
            if (is_bool($item)) {
                echo '<select class="form-select" id="' . $id . '" name="' . $inputName . '"><option value="1"' . ($item ? ' selected' : '') . '>Igen</option><option value="0"' . (!$item ? ' selected' : '') . '>Nem</option></select>';
            } elseif (is_string($item) && (preg_match('/bio|comment|address|description|introduction/i', (string)$key) || str_contains($item, "\n"))) {
                echo '<textarea class="form-control" id="' . $id . '" name="' . $inputName . '" rows="3">' . masterRegistrationEscape($item) . '</textarea>';
            } else {
                echo '<input class="form-control" type="text" id="' . $id . '" name="' . $inputName . '" value="' . masterRegistrationEscape($item) . '">';
            }
            echo '</label>';
        }
    }
}

$detail = is_array($mrDetail ?? null) ? $mrDetail : [];
$detailApplication = is_array($detail['application'] ?? null) ? $detail['application'] : [];
$detailDraft = is_array($detail['draft'] ?? null) ? $detail['draft'] : [];
$detailBusiness = is_array($detail['business'] ?? null) ? $detail['business'] : (is_array($detailDraft['business'] ?? null) ? $detailDraft['business'] : []);
$detailListings = is_array($detailDraft['listings'] ?? null) ? $detailDraft['listings'] : [];
$detailMedia = is_array($detail['media'] ?? null) ? $detail['media'] : (is_array($detailBusiness['media'] ?? null) ? $detailBusiness['media'] : []);
$detailProfiles = is_array($detail['publicProfiles'] ?? null) ? $detail['publicProfiles'] : [];
$detailId = $detail['id'] ?? $detailApplication['id'] ?? ($_GET['mr-id'] ?? '');
$detailEmail = $detail['email'] ?? ($detail['account']['email'] ?? '');
$detailCompany = $detailBusiness['companyName'] ?? $detail['name'] ?? 'Névtelen vállalkozás';
$detailSubmitted = $detailApplication['submittedAt'] ?? $detailApplication['createdAt'] ?? $detail['submittedAt'] ?? $detail['createdAt'] ?? '';
$detailPackage = is_array($detailApplication['package'] ?? null) ? $detailApplication['package'] : [];
$detailStatus = $detailApplication['status'] ?? $detail['status'] ?? 'pending';
$mediaById = [];
foreach ($detailMedia as $media) {
    if (is_array($media) && isset($media['id'])) $mediaById[(string)$media['id']] = $media;
}
$backQuery = $_GET;
unset($backQuery['mr-id']);
$backQuery['tab'] = 'master-registration';
$detailBackUrl = '?' . http_build_query($backQuery, '', '&', PHP_QUERY_RFC3986);
$countryNames = ['HU' => 'Magyarország', 'AT' => 'Ausztria', 'DE' => 'Németország', 'SI' => 'Szlovénia', 'HR' => 'Horvátország', 'RS' => 'Szerbia', 'BA' => 'Bosznia-Hercegovina', 'ME' => 'Montenegró', 'MK' => 'Észak-Macedónia', 'NL' => 'Hollandia', 'RO' => 'Románia', 'PL' => 'Lengyelország', 'IT' => 'Olaszország'];
?>
<style>
  .mr-detail-page{margin:28px 0 48px;padding:clamp(16px,3vw,32px);border:1px solid #d7d3c9;background:#f5f1e8;color:#183052;box-shadow:0 12px 30px #18305212}
  .mr-detail-page *{box-sizing:border-box}.mr-detail-page h2,.mr-detail-page h3,.mr-detail-page h4{color:#102b50}
  .mr-detail-top{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:2px solid #102b50;padding-bottom:18px;margin-bottom:20px}
  .mr-detail-page .mr-eyebrow{font-size:11px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#d66a20}
  .mr-detail-page h2{margin:5px 0;font:800 clamp(23px,3vw,34px)/1.12 Manrope,sans-serif}
  .mr-meta-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:18px 0}
  .mr-meta{padding:12px;border-left:3px solid #b7c3d1;background:#fffdf9;overflow-wrap:anywhere}.mr-meta small{display:block;color:#617086;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.07em}.mr-meta strong{display:block;margin-top:5px}
  .mr-detail-section{margin:22px 0;padding:18px;background:#fffdf9;border:1px solid #d7d3c9}.mr-detail-section>h3{margin:0 0 14px;font:800 19px/1.2 Manrope,sans-serif}
  .mr-human-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.mr-human-field{padding:10px 12px;background:#f5f1e8;overflow-wrap:anywhere}.mr-human-field small{display:block;color:#617086;font-size:11px;font-weight:800;text-transform:uppercase}.mr-human-field p{white-space:pre-wrap;margin:5px 0 0}
  .mr-advert{margin-top:14px;padding:16px;border:1px solid #d6dbe2;background:#f7f8f8}.mr-advert h4{margin:0 0 12px;font-size:17px}.mr-media-grid{display:flex;flex-wrap:wrap;gap:12px;margin:12px 0}.mr-media-item{width:150px;margin:0}.mr-media-item a{display:block}.mr-media-item img{display:block;width:100%;height:115px;object-fit:cover;border:1px solid #c8ced5;background:#e6e8e8}.mr-media-item figcaption{margin-top:5px;font-size:11px;line-height:1.4;overflow-wrap:anywhere}
  .mr-public-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.mr-public-item{padding:14px;border:1px solid #d7d3c9;background:#f5f1e8}
  .mr-edit-group{min-width:0;margin:0 0 12px;padding:14px;border:1px solid #d7d3c9;background:#f5f1e8}.mr-edit-group legend{float:none;width:auto;padding:0 6px;color:#102b50;font-weight:800}.mr-field{display:block;margin:10px 0;min-width:0}.mr-field>span{display:block;margin-bottom:5px;font-size:12px;font-weight:800;color:#33465f}.mr-edit-group>.mr-edit-group{margin:10px 0}.mr-save-bar{position:sticky;bottom:0;display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:18px;padding:12px;background:#fffdf9;border:1px solid #d7d3c9}
  .mr-readonly-consent{padding:12px;border-left:3px solid #d66a20;background:#fff7ed;font-size:13px}
  @media(max-width:800px){.mr-meta-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.mr-public-grid,.mr-human-fields{grid-template-columns:1fr}.mr-detail-top{flex-direction:column}.mr-save-bar{position:static;align-items:stretch;flex-direction:column}}
</style>
<section class="mr-detail-page" aria-labelledby="mr-detail-title">
  <div class="mr-detail-top">
    <div><span class="mr-eyebrow">SZAKMESTER ® · részletes ellenőrzés</span><h2 id="mr-detail-title"><?= masterRegistrationEscape($detailCompany) ?></h2><div><?= masterRegistrationEscape($detailEmail) ?> · #<?= masterRegistrationEscape($detailId) ?></div></div>
    <a class="btn btn-outline-primary" href="<?= masterRegistrationEscape($detailBackUrl) ?>">Vissza a regisztrációkhoz</a>
  </div>
  <div class="mr-meta-grid">
    <div class="mr-meta"><small>Beküldés</small><strong><?= masterRegistrationEscape($detailSubmitted ?: 'Nincs dátum') ?></strong></div>
    <div class="mr-meta"><small>Állapot</small><strong><?= masterRegistrationEscape($detailStatus) ?></strong></div>
    <div class="mr-meta"><small>Jóváhagyási szám</small><strong><?= masterRegistrationEscape($detailApplication['approvalNumber'] ?? $detailApplication['registrationNumber'] ?? 'Még nincs jóváhagyva') ?></strong></div>
    <div class="mr-meta"><small>Csomag</small><strong><?= masterRegistrationEscape($detailPackage['tier'] ?? $detailDraft['plan'] ?? 'Nincs csomag') ?><?= !empty($detailPackage['endsAt']) ? ' · ' . masterRegistrationEscape($detailPackage['endsAt']) : '' ?></strong></div>
  </div>
  <?php require __DIR__.'/master-sheet-review.php'; ?>
  <p><a class="btn btn-outline-primary" href="?tab=masters#adr-invoice-panel">Meglévő számlázás és mesteradatok megnyitása</a></p>

  <section class="mr-detail-section">
    <details><summary>Hirdető · privát vállalkozási adatok</summary>
    <?php mrReadOnlyFields($detailBusiness); ?></details>
  </section>
  <section class="mr-detail-section">
    <details open>
      <summary>Eredeti beküldés · javítás előtti teljes tartalom</summary>
      <?php mrReadOnlyFields($detail['submittedDraft'] ?? $detailDraft); ?>
    </details>
  </section>

  <section class="mr-detail-section">
    <h3>Teljes hirdetések országonként · aktuális előnézet</h3>
    <?php if (!$detailListings): ?><p>Még nincs beküldött országonkénti hirdetés.</p><?php else: foreach ($detailListings as $listingIndex => $listing): if (!is_array($listing)) continue;
      $countryCode = (string)($listing['country'] ?? '—');
      $listingMedia = is_array($listing['mediaIds'] ?? null) ? $listing['mediaIds'] : [];
      $ownerCaption = (string)($listing['displayName'] ?? $detailCompany);
    ?>
      <article class="mr-advert">
        <h4><?= masterRegistrationEscape($countryNames[$countryCode] ?? $countryCode) ?> · <?= masterRegistrationEscape($ownerCaption) ?></h4>
        <?php mrReadOnlyFields($listing); ?>
        <?php if ($listingMedia): ?><div class="mr-media-grid">
          <?php foreach ($listingMedia as $mediaId): $media = $mediaById[(string)$mediaId] ?? null; if (!is_array($media) || empty($media['url'])) continue; ?>
            <figure class="mr-media-item"><a href="<?= masterRegistrationEscape($media['url']) ?>" target="_blank" rel="noopener noreferrer"><img src="<?= masterRegistrationEscape($media['url']) ?>" alt="<?= masterRegistrationEscape($media['filename'] ?? 'Beküldött kép') ?>"></a><figcaption><?= masterRegistrationEscape($media['filename'] ?? $media['kind'] ?? 'Beküldött média') ?><br><?= masterRegistrationEscape($ownerCaption) ?> · <?= masterRegistrationEscape($detailEmail) ?></figcaption></figure>
          <?php endforeach; ?>
        </div><?php endif; ?>
      </article>
      <?php endforeach; endif; ?>
  </section>

  <section class="mr-detail-section">
    <h3>Beküldött média</h3>
    <?php if (!$detailMedia): ?><p>Nincs megjeleníthető beküldött média.</p><?php else: ?><div class="mr-media-grid">
      <?php foreach ($detailMedia as $media): if (!is_array($media) || empty($media['url'])) continue; ?>
        <figure class="mr-media-item"><a href="<?= masterRegistrationEscape($media['url']) ?>" target="_blank" rel="noopener noreferrer"><img src="<?= masterRegistrationEscape($media['url']) ?>" alt="<?= masterRegistrationEscape($media['filename'] ?? 'Beküldött kép') ?>"></a><figcaption><?= masterRegistrationEscape($media['kind'] ?? 'Média') ?> · <?= masterRegistrationEscape($media['filename'] ?? '') ?><br><?= masterRegistrationEscape($detailCompany) ?> · <?= masterRegistrationEscape($detailEmail) ?></figcaption></figure>
      <?php endforeach; ?>
    </div><?php endif; ?>
  </section>

  <section class="mr-detail-section">
    <h3>Nyilvános adatlapok · külön az igényelt hirdetésektől</h3>
    <?php if (!$detailProfiles): ?><p>A backend nem adott vissza nyilvános adatlapot. A fenti országonkénti hirdetések piszkozatok, nem tekintendők közzétett profilnak.</p>
    <?php else: ?><div class="mr-public-grid"><?php foreach ($detailProfiles as $profile): if (!is_array($profile)) continue; ?>
      <article class="mr-public-item"><strong><?= masterRegistrationEscape($profile['country'] ?? 'Ismeretlen ország') ?> · <?= masterRegistrationEscape($profile['name'] ?? 'Névtelen adatlap') ?></strong>
        <p>Nyilvános rekord · #<?= masterRegistrationEscape($profile['id'] ?? '—') ?> · <?= masterRegistrationEscape($profile['status'] ?? 'Állapot nincs megadva') ?></p>
        <?php if (!empty($profile['url'])): ?><p><a href="<?= masterRegistrationEscape($profile['url']) ?>" target="_blank" rel="noopener noreferrer">Nyilvános adatlap megtekintése</a></p><?php endif; ?>
        <?php if (!empty($profile['editUrl'])): ?><a class="btn btn-sm btn-outline-primary" href="<?= masterRegistrationEscape($profile['editUrl']) ?>">Eredeti admin szerkesztő</a><?php endif; ?>
        <?php if (is_array($profile['record'] ?? null)): ?>
          <details><summary>A megjelent adatlap teljes tárolt tartalma</summary><?php mrReadOnlyFields($profile['record']); ?></details>
        <?php endif; ?>
      </article>
    <?php endforeach; ?></div><?php endif; ?>
  </section>

  <section class="mr-detail-section">
    <h3>Privát piszkozat szerkesztése</h3>
    <p>Az itt végzett javítás a piszkozat mezőit menti. Jóváhagyást, csomagot, regisztrációs számot és felhasználási hozzájárulást ez az űrlap nem módosít.</p>
    <div class="mr-readonly-consent"><strong>Feltételek / hozzájárulások:</strong> a szerver megőrzi az eredeti értékeket; ezen az oldalon új hozzájárulás nem adható.</div>
    <form method="post">
      <input type="hidden" name="csrf_token" value="<?= masterRegistrationEscape($mrToken ?? '') ?>">
      <input type="hidden" name="mr-action" value="save-draft">
      <input type="hidden" name="id" value="<?= masterRegistrationEscape($detailId) ?>">
      <input type="hidden" name="edit_version" value="<?= masterRegistrationEscape($detail['editVersion'] ?? '') ?>">
      <input type="hidden" name="draft[version]" value="1">
      <?php mrRenderDraftFields($detailDraft); ?>
      <div class="mr-save-bar"><label class="mr-field mb-0 flex-grow-1"><span>Admin megjegyzés · a javítás kötelező indoka</span><textarea class="form-control" name="admin_note" rows="2" required minlength="3" placeholder="Írja le, miért és mit javít ezen a piszkozatban."></textarea></label><button type="submit" class="btn btn-primary">Javított piszkozat mentése</button></div>
    </form>
  </section>
</section>
