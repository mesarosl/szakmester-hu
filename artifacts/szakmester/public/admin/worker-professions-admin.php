<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/../php/worker-professions-core.php';
function workerProfessionAdminFields(array $worker): void {
    $selected = is_array($worker['categorySlugs'] ?? null) ? $worker['categorySlugs'] : [];
    $experience = is_array($worker['experienceCategorySlugs'] ?? null) ? $worker['experienceCategorySlugs'] : [];
    $children = array_map(static fn($c) => ($c['parentSlug'] ?? '') . '/' . ($c['slug'] ?? ''),
        is_array($worker['subcategories'] ?? null) ? $worker['subcategories'] : []);
    $escape = static fn($s) => htmlspecialchars((string)$s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    echo '<input type="hidden" name="worker_professions_present" value="1">';
    echo '<input type="hidden" name="worker_professions_csrf" value="' . $escape(workerApprovalCsrfToken((string)($_COOKIE[AUTH_COOKIE] ?? ''), (int)$worker['id'])) . '">';
    foreach (['worker_professions' => ['Keresett szakmák', $selected],
        'worker_experience_professions' => ['Korábban végzett szakmák', $experience]] as $field => [$label, $chosen]) {
        echo '<div class="col-md-6"><label class="form-label fw-bold">' . $label
            . '</label><select multiple size="8" name="' . $field . '[]" class="form-select">';
        foreach (['haz' => 'Ház', 'auto' => 'Autó', 'egyeb' => 'Egyéb'] as $group => $title) {
            echo '<optgroup label="' . $title . '">';
            foreach (workerProfessionRows() as $row) {
                if ($row['group'] !== $group || (!$row['isActive'] && !in_array($row['slug'], $chosen, true))) continue;
                echo '<option value="' . $escape($row['slug']) . '"' . (in_array($row['slug'], $chosen, true) ? ' selected' : '')
                    . '>' . $escape($row['name']) . '</option>';
            }
            echo '</optgroup>';
        }
        echo '</select></div>';
    }
    echo '<div class="col-12"><label class="form-label fw-bold">Szakmai alirányok</label><select multiple size="6" name="worker_profession_children[]" class="form-select">';
    foreach (workerProfessionChildren() as $child) {
        $key = $child['parentSlug'] . '/' . $child['slug'];
        echo '<option value="' . $escape($key) . '"' . (in_array($key, $children, true) ? ' selected' : '') . '>'
            . $escape(workerProfessionLabel($child['parentSlug']) . ' — ' . $child['name']) . '</option>';
    }
    echo '</select><small class="text-muted">Legfeljebb 20 szakma választható; alirány csak a kijelölt keresett szakmához menthető. A mesterek kategóriái változatlanok.</small></div>';
}
function workerProfessionAdminApply(array &$worker, array $post): void {
    if (!isset($post['worker_professions_present'])) return;
    $token = workerApprovalCsrfToken((string)($_COOKIE[AUTH_COOKIE] ?? ''), (int)$worker['id']);
    if (!is_string($post['worker_professions_csrf'] ?? null) || !hash_equals($token, $post['worker_professions_csrf'])) {
        throw new DomainException('A munkakereső szakmáinak mentéséhez friss adminűrlap szükséges.');
    }
    $parents = $post['worker_professions'] ?? [];
    $requested = $post['worker_profession_children'] ?? [];
    // Older unstructured pending records may still be edited without rewriting them.
    if ($parents === [] && empty($worker['categorySlugs']) && $requested === []) return;
    if (!is_array($requested)) throw new DomainException('Érvénytelen alirány-választás.');
    $children = [];
    foreach ($requested as $key) {
        if (!is_string($key) || count($pair = explode('/', $key)) !== 2) {
            throw new DomainException('Érvénytelen alirány-választás.');
        }
        $children[] = ['parentSlug' => $pair[0], 'slug' => $pair[1]];
    }
    $checked = validatedWorkerSpecialties(['categorySlugs' => $parents, 'subcategories' => $children]);
    $experience = validatedWorkerExperience($post['worker_experience_professions'] ?? []);
    $worker['categorySlugs'] = $checked['categorySlugs'];
    $worker['subcategories'] = $checked['subcategories'];
    $worker['experienceCategorySlugs'] = $experience;
}
