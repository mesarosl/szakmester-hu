<?php
declare(strict_types=1);
// Development-only preview; NOT included in the build/release allowlist.
if (PHP_SAPI !== 'cli-server' || !getenv('SOS_PREVIEW_ROOT')) {
    http_response_code(404);
    exit;
}
function getAuthUser(): ?array {
    $role = $_GET['role'] ?? 'admin';
    return in_array($role, ['admin','moderator'], true) ? ['role'=>$role,'name'=>'Fejlesztői előnézet'] : null;
}
if (!getAuthUser()) { http_response_code(403); exit; }
?>
<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Logótár — fejlesztői előnézet</title>
<style>body{margin:0;font:16px system-ui;background:#f4f6f9}.sidebar{position:fixed;width:230px;height:100vh;background:#0f1f4a;color:white;padding:24px;box-sizing:border-box}.sidebar a{color:#fff;display:block;padding:14px 0}.main{margin-left:230px;padding:24px}p.preview{color:#555;font-size:13px}</style></head>
<body data-logo-media-page="true"><aside class="sidebar"><h2>SZAKMESTER</h2><p>Admin előnézet</p><a href="?role=admin">Főadmin nézet</a><a href="?role=moderator">Moderátor nézet</a></aside><main class="main"><p class="preview">Fejlesztői előnézet · Nem éles admin-munkamenet. A PNG-fájlok az elkészült valódi logók.</p>
<?php require __DIR__.'/../../artifacts/szakmester/public/admin/logo-media-admin.php'; ?>
</main></body></html>
