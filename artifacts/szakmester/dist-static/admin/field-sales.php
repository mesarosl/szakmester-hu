<?php
/**
 * Field-sales message editor. This partial is intended to be included by the
 * authenticated admin router after its field-sales permission check.
 */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
$fieldSalesAllowed = function_exists('loggedIn')
    && function_exists('canDo')
    && loggedIn()
    && canDo('field-sales');
if (!$fieldSalesAllowed) {
    http_response_code(404);
    exit;
}

$fieldSalesSiteUrl = defined('SITE_URL') ? (string) SITE_URL : '';
$fieldSalesHost = strtolower((string) parse_url($fieldSalesSiteUrl, PHP_URL_HOST));
$fieldSalesBrandByHost = [
    'szakmester.hu' => 'Szakmester.hu',
    'www.szakmester.hu' => 'Szakmester.hu',
    'fachmeister.eu' => 'Fachmeister.eu',
    'www.fachmeister.eu' => 'Fachmeister.eu',
    'mojmajstor.eu' => 'MojMajstor.eu',
    'www.mojmajstor.eu' => 'MojMajstor.eu',
    'werkbijons.eu' => 'WerkBijOns.eu',
    'www.werkbijons.eu' => 'WerkBijOns.eu',
    'mastrolavoro.it' => 'MastroLavoro.it',
    'www.mastrolavoro.it' => 'MastroLavoro.it',
    'masterbun.ro' => 'MasterBun.ro',
];
$fieldSalesSiteName = defined('SITE_NAME')
    ? (string) SITE_NAME
    : ($fieldSalesBrandByHost[$fieldSalesHost] ?? ($fieldSalesHost !== '' ? $fieldSalesHost : 'Szakmester.hu'));
$fieldSalesEscape = static function ($value): string {
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
};
$fieldSalesTemplateJson = file_get_contents(__DIR__ . '/field-sales-templates.json');
$fieldSalesTemplates = json_decode($fieldSalesTemplateJson ?: '[]', true);
if (!is_array($fieldSalesTemplates) || count($fieldSalesTemplates) !== 10) {
    $fieldSalesTemplates = [];
}
$fieldSalesUrlLine = $fieldSalesSiteUrl !== '' ? "\n" . $fieldSalesSiteUrl : '';
foreach ($fieldSalesTemplates as &$fieldSalesTemplate) {
    $fieldSalesTemplate['body'] = strtr((string) ($fieldSalesTemplate['body'] ?? ''), [
        '{{SITE_NAME}}' => $fieldSalesSiteName,
        '{{SITE_URL_LINE}}' => $fieldSalesUrlLine,
    ]);
}
unset($fieldSalesTemplate);
$fieldSalesTemplatesJson = json_encode(
    $fieldSalesTemplates,
    JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE
);
?>
<section class="container-fluid py-3 field-sales-editor" aria-labelledby="field-sales-title">
    <div class="row justify-content-center">
        <div class="col-12 col-xl-10">
            <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                <div>
                    <div class="text-uppercase small text-muted font-weight-bold mb-1">Személyes megkeresések</div>
                    <h1 class="h3 mb-1" id="field-sales-title">Terepi értékesítési üzenetek</h1>
                    <p class="text-muted mb-0">Válassz egy kiinduló szöveget, szerkeszd szabadon, majd nyisd meg a kívánt csatornát.</p>
                </div>
                <span class="badge badge-light border px-3 py-2">Privát szerkesztő</span>
            </div>

            <div class="card shadow-sm border-0">
                <div class="card-body p-3 p-md-4">
                    <div class="form-group mb-4">
                        <label for="field-sales-template" class="font-weight-bold">Üzenetsablon</label>
                        <select class="form-control" id="field-sales-template">
                            <?php foreach ($fieldSalesTemplates as $index => $template): ?>
                                <option value="<?= $fieldSalesEscape($template['id']) ?>"<?= $index === 0 ? ' selected' : '' ?>>
                                    <?= $fieldSalesEscape($template['name']) ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                        <small class="form-text text-muted">A választás betölti a szöveget. Ezután minden karakter szabadon módosítható.</small>
                    </div>

                    <div class="form-group mb-4">
                        <label for="editable-message" class="font-weight-bold">Szerkeszthető üzenet</label>
                        <textarea class="form-control field-sales-message" id="editable-message" rows="10" spellcheck="true" aria-describedby="message-help"></textarea>
                        <small class="form-text text-muted" id="message-help"><span id="message-count">0 karakter</span> · A mező üresen is hagyható.</small>
                    </div>

                    <div class="row">
                        <div class="col-12 col-md-6">
                            <div class="form-group">
                                <label for="field-sales-phone" class="font-weight-bold">Telefonszám</label>
                                <input class="form-control" id="field-sales-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+36 30 123 4567" aria-describedby="phone-help phone-error">
                                <small class="form-text text-muted" id="phone-help">WhatsApphoz szükséges; országkóddal add meg.</small>
                                <div class="invalid-feedback" id="phone-error" role="alert"></div>
                            </div>
                        </div>
                        <div class="col-12 col-md-6">
                            <div class="form-group">
                                <label for="field-sales-email" class="font-weight-bold">E-mail-cím</label>
                                <input class="form-control" id="field-sales-email" type="email" inputmode="email" autocomplete="email" placeholder="nev@example.hu" aria-describedby="email-help email-error">
                                <small class="form-text text-muted" id="email-help">E-mail megnyitásakor az eszköz levelezőalkalmazása indul.</small>
                                <div class="invalid-feedback" id="email-error" role="alert"></div>
                            </div>
                        </div>
                    </div>

                    <div class="alert alert-warning py-2 mb-4" role="note">
                        Az ajánlásra, ügyfél-visszajelzésre vagy terepen látott munkára / autóra utaló állításokat csak tényszerű ellenőrzés után használja. Árat kizárólag aktuális, érvényes díjszabás alapján közöljön.
                    </div>

                    <div class="d-flex flex-column flex-sm-row flex-wrap gap-2 field-sales-actions">
                        <button type="button" class="btn btn-success" id="launch-whatsapp">Megnyitás WhatsAppban</button>
                        <button type="button" class="btn btn-outline-primary" id="launch-viber">Megnyitás Viberben</button>
                        <button type="button" class="btn btn-outline-secondary" id="launch-email">E-mail megírása</button>
                    </div>
                    <p class="small text-muted mt-3 mb-0" id="launch-status" aria-live="polite"></p>
                    <p class="small text-muted mt-2 mb-0">Az üzenet csak a választott alkalmazásban nyílik meg. Nincs automatikus küldés, mentés vagy címzett-naplózás.</p>
                </div>
            </div>
        </div>
    </div>
</section>
<style>
    .field-sales-editor .field-sales-message { min-height: 230px; resize: vertical; line-height: 1.55; }
    .field-sales-editor .form-control { font-size: 16px; }
    .field-sales-editor .field-sales-actions { gap: .65rem; }
    .field-sales-editor .field-sales-actions .btn { min-height: 48px; padding: .7rem 1rem; font-size: 16px; }
    @media (max-width: 575.98px) {
        .field-sales-editor .field-sales-actions .btn { width: 100%; }
    }
</style>
<script>
    window.FIELD_SALES_TEMPLATES = <?= $fieldSalesTemplatesJson ?: '[]' ?>;
    window.FIELD_SALES_SITE_NAME = <?= json_encode($fieldSalesSiteName, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE) ?>;
</script>
<script src="field-sales.js"></script>
