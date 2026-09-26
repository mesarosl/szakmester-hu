<?php
declare(strict_types=1);

// Isolated regression check for the Loopia admin's category save handler.
// Uses temporary JSON fixtures; never touches the production catalogue.
$dir = sys_get_temp_dir() . '/szak-category-' . bin2hex(random_bytes(6));
mkdir($dir, 0700);
define('CATEGORIES_DATA_FILE', $dir . '/categories.json');
define('CATEGORY_PAGES_FILE', $dir . '/category-pages.json');
define('SUBCATEGORIES_FILE', $dir . '/subcategories.json');
function readJson(string $file): array { return is_file($file) ? json_decode((string)file_get_contents($file), true) ?? [] : []; }
function readCategoryPages(): array { return readJson(CATEGORY_PAGES_FILE); }
function readSubcategories(): ?array { return readJson(SUBCATEGORIES_FILE); }
function nextId(array $items): int { return $items ? max(array_column($items, 'id')) + 1 : 1; }
function nowStr(): string { return '2026-09-26T00:00:00+00:00'; }
function isAdmin(): bool { return true; }
$failFile = null;
function writeCategoryJson(string $file, array $rows): bool {
    global $failFile;
    if ($file === $failFile) return false;
    return file_put_contents($file, json_encode($rows, JSON_UNESCAPED_UNICODE)) !== false;
}
function writeSubcategories(array $rows): bool { return writeCategoryJson(SUBCATEGORIES_FILE, $rows); }
function check(bool $value, string $message): void { if (!$value) throw new RuntimeException($message); }

$source = (string)file_get_contents(__DIR__ . '/../../artifacts/szakmester/public/admin/index.php');
$start = strpos($source, '// ── KATEGÓRIÁK ──');
$end = strpos($source, '// ── ALKATEGÓRIÁK ──', $start);
check($start !== false && $end !== false, 'Category handler not found');
$handler = substr($source, $start, $end - $start);
$originalCats = [
    ['id' => 1, 'name' => 'Villanyszerelő', 'slug' => 'villanyszerelo', 'icon' => '⚡', 'group' => 'haz', 'sortOrder' => 1, 'isActive' => true],
    ['id' => 2, 'name' => 'Kőműves', 'slug' => 'komuves', 'icon' => '🧱', 'group' => 'haz', 'sortOrder' => 2, 'isActive' => true],
];
$originalPages = [
    ['id' => 4, 'slug' => 'villanyszerelo', 'name' => 'Villanyszerelő', 'description' => 'Korábbi leírás', 'metaTitle' => 'Régi cím', 'customField' => 'megmarad'],
];
$originalChildren = [
    ['id' => 9, 'parentSlug' => 'villanyszerelo', 'slug' => 'konnektor', 'name' => 'Konnektor'],
];
function resetFixtures(): void {
    global $originalCats, $originalPages, $originalChildren, $failFile;
    $failFile = null;
    file_put_contents(CATEGORIES_DATA_FILE, json_encode($originalCats, JSON_UNESCAPED_UNICODE));
    file_put_contents(CATEGORY_PAGES_FILE, json_encode($originalPages, JSON_UNESCAPED_UNICODE));
    file_put_contents(SUBCATEGORIES_FILE, json_encode($originalChildren, JSON_UNESCAPED_UNICODE));
}
function saveCategory(array $fields): array {
    global $handler;
    $_GET = ['id' => 1];
    $_POST = array_merge([
        'name' => 'Villanyszerelő', 'slug' => 'villanyszerelo', 'icon' => '⚡',
        'group' => 'haz', 'sortOrder' => '1', 'isActive' => 'on',
        'shortDescription' => '', 'description' => 'Korábbi leírás',
        'servicesOffered' => '', 'avgPrice' => '', 'metaTitle' => 'Régi cím',
        'metaDescription' => '', 'keywords' => '',
    ], $fields);
    $_SERVER['REQUEST_METHOD'] = 'POST';
    $tab = 'categories'; $action = 'save'; $msg = ''; $msgType = 'success';
    eval($handler);
    return [$msgType, $action, $msg];
}
try {
    resetFixtures();
    [$status, $action] = saveCategory([
        'slug' => 'villanyszereles', 'description' => 'Friss részletes leírás',
        'metaTitle' => 'Friss Google cím', 'metaDescription' => 'Friss Google leírás',
    ]);
    $cats = readJson(CATEGORIES_DATA_FILE);
    $pages = readCategoryPages();
    $children = readSubcategories();
    check($status === 'success' && $action === '', 'Rename/save was rejected');
    check($cats[0]['slug'] === 'villanyszereles' && $cats[0]['aliases'] === ['villanyszerelo'], 'Legacy URL was not kept');
    check($cats[1] === $originalCats[1], 'Unrelated category was changed');
    check($pages[0]['slug'] === 'villanyszereles' && $pages[0]['description'] === 'Friss részletes leírás'
        && $pages[0]['metaTitle'] === 'Friss Google cím' && $pages[0]['customField'] === 'megmarad', 'SEO data lost');
    check($children[0]['parentSlug'] === 'villanyszereles', 'Child category was orphaned');

    resetFixtures();
    [$status, $action] = saveCategory(['slug' => 'komuves']);
    check($status === 'error' && $action === 'edit' && readJson(CATEGORIES_DATA_FILE) === $originalCats, 'Duplicate slug was saved');

    resetFixtures();
    unlink(CATEGORY_PAGES_FILE);
    [$status] = saveCategory(['description' => 'Első részletes leírás', 'metaTitle' => 'Első Google cím']);
    check($status === 'success' && readCategoryPages()[0]['slug'] === 'villanyszerelo'
        && readCategoryPages()[0]['description'] === 'Első részletes leírás', 'First description was not saved');

    resetFixtures();
    global $failFile;
    $failFile = CATEGORIES_DATA_FILE;
    [$status] = saveCategory(['slug' => 'villanyszereles']);
    check($status === 'error' && readJson(CATEGORIES_DATA_FILE) === $originalCats
        && readCategoryPages() === $originalPages && readSubcategories() === $originalChildren, 'Failed save was not rolled back');
    echo "Category admin save/rename/rollback checks passed.\n";
} finally {
    foreach ([CATEGORIES_DATA_FILE, CATEGORY_PAGES_FILE, SUBCATEGORIES_FILE] as $file) @unlink($file);
    rmdir($dir);
}