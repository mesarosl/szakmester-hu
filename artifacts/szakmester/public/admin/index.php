<?php
// ── Konfiguráció ─────────────────────────────────────────────────────────────
define('ADMIN_PASSWORD', 'szakmester2024');
define('AUTH_COOKIE',   'sz_admin');
define('AUTH_TOKEN',    hash('sha256', 'szakmester2024_szak_salt_v2'));
define('DATA_DIR',      __DIR__ . '/../data/');
define('MASTERS_FILE',  DATA_DIR . 'masters.json');
define('JOBS_FILE',     DATA_DIR . 'jobs-munkaborze.json');
define('WORKERS_FILE',  DATA_DIR . 'jobs.json');
define('SITE_URL',      'https://www.szakmester.hu');

// ── Cookie-alapú auth (SameSite=Lax + Secure, header() direkt) ───────────────
function isLoggedIn(): bool {
    return isset($_COOKIE[AUTH_COOKIE]) && $_COOKIE[AUTH_COOKIE] === AUTH_TOKEN;
}

function setAuthCookie(bool $clear = false): void {
    if ($clear) {
        header("Set-Cookie: " . AUTH_COOKIE . "=; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Max-Age=0; Path=/; HttpOnly; SameSite=Lax; Secure");
    } else {
        $exp = gmdate('D, d-M-Y H:i:s T', time() + 86400 * 30);
        header("Set-Cookie: " . AUTH_COOKIE . "=" . AUTH_TOKEN . "; Expires={$exp}; Max-Age=2592000; Path=/; HttpOnly; SameSite=Lax; Secure");
    }
}

if (isset($_POST['logout'])) {
    setAuthCookie(true);
    header('Location: ' . SITE_URL . '/admin/');
    exit;
}

if (isset($_POST['password'])) {
    if ($_POST['password'] === ADMIN_PASSWORD) {
        setAuthCookie(false);
        header('Location: ' . SITE_URL . '/admin/');
        exit;
    } else {
        $loginError = 'Helytelen jelszó!';
    }
}

if (!isLoggedIn()) {
    showLoginPage(isset($loginError) ? $loginError : null);
    exit;
}

// ── JSON helpers ──────────────────────────────────────────────────────────────
function readJson(string $file): array {
    if (!file_exists($file)) return [];
    $data = json_decode(file_get_contents($file), true);
    return is_array($data) ? $data : [];
}

function writeJson(string $file, array $data): void {
    file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

function nextId(array $items): int {
    if (empty($items)) return 1;
    return max(array_column($items, 'id')) + 1;
}

function h(string $s): string {
    return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
}

// ── Actions ───────────────────────────────────────────────────────────────────
$tab    = $_GET['tab']    ?? 'dashboard';
$action = $_GET['action'] ?? '';
$id     = isset($_GET['id']) ? (int)$_GET['id'] : null;
$msg    = '';

// ── MASTERS CRUD ──────────────────────────────────────────────────────────────
if ($tab === 'masters') {
    $masters = readJson(MASTERS_FILE);

    if ($action === 'delete' && $id) {
        $masters = array_values(array_filter($masters, fn($m) => $m['id'] !== $id));
        writeJson(MASTERS_FILE, $masters);
        $msg = '✅ Mester törölve.';
        $action = '';
    }

    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $existing = [];
        if ($id) {
            foreach ($masters as $m) { if ($m['id'] === $id) { $existing = $m; break; } }
        }
        $item = array_merge($existing, [
            'id'          => $id ?? nextId($masters),
            'name'        => trim($_POST['name'] ?? ''),
            'category'    => trim($_POST['category'] ?? ''),
            'city'        => trim($_POST['city'] ?? ''),
            'county'      => trim($_POST['county'] ?? ''),
            'zip_code'    => trim($_POST['zip_code'] ?? '') ?: null,
            'phone'       => trim($_POST['phone'] ?? ''),
            'email'       => trim($_POST['email'] ?? ''),
            'description' => trim($_POST['description'] ?? ''),
            'rating'      => (float)($_POST['rating'] ?? 5.0),
            'views'       => (int)($_POST['views'] ?? 0),
            'facebook'    => trim($_POST['facebook'] ?? '') ?: null,
            'instagram'   => trim($_POST['instagram'] ?? '') ?: null,
            'tiktok'      => trim($_POST['tiktok'] ?? '') ?: null,
            'whatsapp'    => trim($_POST['whatsapp'] ?? '') ?: null,
        ]);
        if ($id) {
            foreach ($masters as &$m) { if ($m['id'] === $id) { $m = $item; break; } }
        } else {
            $masters[] = $item;
        }
        writeJson(MASTERS_FILE, $masters);
        $msg = $id ? '✅ Mester módosítva.' : '✅ Új mester hozzáadva.';
        $id = null; $action = '';
    }
}

// ── JOBS CRUD ─────────────────────────────────────────────────────────────────
if ($tab === 'jobs') {
    $jobs = readJson(JOBS_FILE);

    if ($action === 'delete' && $id) {
        $jobs = array_values(array_filter($jobs, fn($j) => $j['id'] !== $id));
        writeJson(JOBS_FILE, $jobs);
        $msg = '✅ Hirdetés törölve.';
        $action = '';
    }

    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $existing = [];
        if ($id) {
            foreach ($jobs as $j) { if ($j['id'] === $id) { $existing = $j; break; } }
        }
        $item = array_merge($existing, [
            'id'          => $id ?? nextId($jobs),
            'title'       => trim($_POST['title'] ?? ''),
            'description' => trim($_POST['description'] ?? ''),
            'category'    => trim($_POST['category'] ?? ''),
            'city'        => trim($_POST['city'] ?? ''),
            'county'      => trim($_POST['county'] ?? ''),
            'start_date'  => trim($_POST['start_date'] ?? ''),
            'deadline'    => trim($_POST['deadline'] ?? ''),
            'poster_name' => trim($_POST['poster_name'] ?? ''),
            'phone'       => trim($_POST['phone'] ?? ''),
            'email'       => trim($_POST['email'] ?? '') ?: null,
            'images'      => [],
        ]);
        if ($id) {
            foreach ($jobs as &$j) { if ($j['id'] === $id) { $j = $item; break; } }
        } else {
            $jobs[] = $item;
        }
        writeJson(JOBS_FILE, $jobs);
        $msg = $id ? '✅ Hirdetés módosítva.' : '✅ Új hirdetés hozzáadva.';
        $id = null; $action = '';
    }
}

// ── WORKERS CRUD ─────────────────────────────────────────────────────────────
if ($tab === 'workers') {
    $workers = readJson(WORKERS_FILE);

    if ($action === 'delete' && $id) {
        $workers = array_values(array_filter($workers, fn($w) => $w['id'] !== $id));
        writeJson(WORKERS_FILE, $workers);
        $msg = '✅ Munkás törölve.';
        $action = '';
    }

    if ($action === 'approve' && $id) {
        foreach ($workers as &$w) {
            if ($w['id'] === $id) { $w['isApproved'] = true; break; }
        }
        writeJson(WORKERS_FILE, $workers);
        $msg = '✅ Munkás jóváhagyva.';
        $action = '';
    }
}

// ── Adatok betöltése ──────────────────────────────────────────────────────────
$masters = readJson(MASTERS_FILE);
$jobs    = readJson(JOBS_FILE);
$workers = readJson(WORKERS_FILE);

$editMaster = null;
if ($tab === 'masters' && $action === 'edit' && $id) {
    foreach ($masters as $m) { if ($m['id'] === $id) { $editMaster = $m; break; } }
}
$editJob = null;
if ($tab === 'jobs' && $action === 'edit' && $id) {
    foreach ($jobs as $j) { if ($j['id'] === $id) { $editJob = $j; break; } }
}

$CATEGORIES = [
    'Villanyszerelő','Vízvezetékszerelő','Gázszerelő-fűtésszerelő','Kőműves','Vakoló',
    'Gipszkartonozó','Festő-mázoló','Burkoló-csempéző','Ács-tetőfedő','Asztalos',
    'Lakatos','Klíma-hőszivattyú','Kertész-tájrendező','Takarítás','Autószerelő',
    'Autófényező-karosszériás','Gumiszerelő','Fodrász','Körmös-manikűr','Kutyaszalon',
    'Informatikus','Könyvelő','Egyéb'
];
$COUNTIES = [
    'Budapest','Pest','Fejér','Komárom-Esztergom','Veszprém',
    'Győr-Moson-Sopron','Vas','Zala','Somogy','Tolna','Baranya',
    'Bács-Kiskun','Csongrád-Csanád','Békés','Jász-Nagykun-Szolnok',
    'Hajdú-Bihar','Szabolcs-Szatmár-Bereg','Borsod-Abaúj-Zemplén','Heves','Nógrád'
];

function selField(array $options, string $name, string $selected, string $label): void {
    echo "<label class='form-label fw-bold'>$label</label>";
    echo "<select name='$name' class='form-select mb-3' required><option value=''>Válasszon…</option>";
    foreach ($options as $opt) {
        $s = ($opt === $selected) ? ' selected' : '';
        echo "<option value='" . h($opt) . "'$s>" . h($opt) . "</option>";
    }
    echo "</select>";
}
?>
<!DOCTYPE html>
<html lang="hu">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SZAKMESTER Admin</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<style>
  :root{--navy:#0f1f4a;--orange:#f97316;--gold:#fbbf24}
  body{background:#f1f5f9;font-family:'Segoe UI',sans-serif;font-size:.93rem}
  .sidebar{width:230px;min-height:100vh;background:var(--navy);color:#fff;position:fixed;top:0;left:0;z-index:100;overflow-y:auto}
  .sidebar .brand{padding:1.4rem 1.2rem;border-bottom:1px solid rgba(255,255,255,.1)}
  .brand .szak{color:var(--orange);font-weight:900;font-size:1.35rem;letter-spacing:-.5px}
  .brand .mester{color:#fff;font-weight:900;font-size:1.1rem}
  .sidebar nav a{display:flex;align-items:center;gap:.7rem;padding:.7rem 1.2rem;color:rgba(255,255,255,.7);text-decoration:none;border-left:3px solid transparent;transition:all .15s;font-weight:600;font-size:.88rem}
  .sidebar nav a:hover,.sidebar nav a.active{color:#fff;background:rgba(255,255,255,.09);border-left-color:var(--orange)}
  .sidebar nav a .ic{font-size:1rem;min-width:20px}
  .main{margin-left:230px;padding:1.8rem}
  .topbar{background:#fff;border-radius:1rem;padding:.85rem 1.3rem;margin-bottom:1.4rem;box-shadow:0 1px 6px rgba(0,0,0,.06);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:.5rem}
  .stat-card{background:#fff;border-radius:1rem;padding:1.2rem 1.4rem;box-shadow:0 1px 8px rgba(0,0,0,.07)}
  .stat-card .num{font-size:2.1rem;font-weight:900;color:var(--navy)}
  .stat-card .lbl{font-size:.75rem;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:.05em}
  .stat-card .ic{font-size:2rem;opacity:.15}
  .table-card{background:#fff;border-radius:1rem;padding:1.2rem;box-shadow:0 1px 8px rgba(0,0,0,.07)}
  .form-card{background:#fff;border-radius:1rem;padding:1.6rem;box-shadow:0 1px 8px rgba(0,0,0,.07);max-width:720px}
  .btn-orange{background:var(--orange)!important;border:none!important;color:#fff!important;font-weight:700}
  .btn-orange:hover{background:#ea6c0a!important}
  .badge-cat{font-size:.7rem;font-weight:700;padding:.28em .65em;border-radius:.4rem;background:#eff6ff;color:#1e3a8a}
  .badge-ok{background:#dcfce7;color:#166534}
  .badge-pend{background:#fef9c3;color:#854d0e}
  .search-box{max-width:300px}
  .sidebar-footer{padding:1rem;border-top:1px solid rgba(255,255,255,.1)}
  @media(max-width:768px){.sidebar{width:100%;min-height:auto;position:relative}.main{margin-left:0}}
</style>
</head>
<body>

<div class="sidebar">
  <div class="brand">
    <span class="szak">SZAK</span><span class="mester">MESTER</span>
    <div style="font-size:.68rem;color:rgba(255,255,255,.4);margin-top:.15rem">Admin Panel</div>
  </div>
  <nav class="mt-1 pb-2">
    <a href="?tab=dashboard" class="<?= $tab==='dashboard'?'active':'' ?>"><span class="ic">📊</span> Dashboard</a>
    <a href="?tab=masters" class="<?= $tab==='masters'?'active':'' ?>"><span class="ic">👷</span> Mesterek <span class="badge bg-secondary ms-auto"><?= count($masters) ?></span></a>
    <a href="?tab=workers" class="<?= $tab==='workers'?'active':'' ?>"><span class="ic">🔧</span> Munkások <span class="badge bg-secondary ms-auto"><?= count($workers) ?></span></a>
    <a href="?tab=jobs" class="<?= $tab==='jobs'?'active':'' ?>"><span class="ic">📋</span> Munkabörze <span class="badge bg-secondary ms-auto"><?= count($jobs) ?></span></a>
    <div style="padding:.5rem 1.2rem;font-size:.68rem;font-weight:700;color:rgba(255,255,255,.3);text-transform:uppercase;letter-spacing:.08em;margin-top:.5rem">Gyors linkek</div>
    <a href="https://www.szakmester.hu" target="_blank"><span class="ic">🌐</span> Oldal megtekintése</a>
  </nav>
  <div class="sidebar-footer">
    <form method="post">
      <button name="logout" class="btn btn-sm btn-outline-light w-100">🚪 Kilépés</button>
    </form>
  </div>
</div>

<div class="main">

<?php if ($msg): ?>
<div class="alert alert-success alert-dismissible fade show rounded-3 shadow-sm">
  <?= h($msg) ?> <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
</div>
<?php endif; ?>

<?php // ═══════════════════════════════════════════════════════════════════════
      // DASHBOARD
      // ═══════════════════════════════════════════════════════════════════════
if ($tab === 'dashboard'): ?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">📊 Dashboard</h5>
  <span class="text-muted small"><?= date('Y. F j.') ?></span>
</div>
<div class="row g-3 mb-4">
  <div class="col-6 col-md-3">
    <div class="stat-card d-flex justify-content-between align-items-center">
      <div><div class="num"><?= count($masters) ?></div><div class="lbl">Mesterek</div></div>
      <div class="ic">👷</div>
    </div>
  </div>
  <div class="col-6 col-md-3">
    <div class="stat-card d-flex justify-content-between align-items-center">
      <div><div class="num"><?= count($workers) ?></div><div class="lbl">Munkások</div></div>
      <div class="ic">🔧</div>
    </div>
  </div>
  <div class="col-6 col-md-3">
    <div class="stat-card d-flex justify-content-between align-items-center">
      <div><div class="num"><?= count($jobs) ?></div><div class="lbl">Munkabörze</div></div>
      <div class="ic">📋</div>
    </div>
  </div>
  <div class="col-6 col-md-3">
    <div class="stat-card d-flex justify-content-between align-items-center">
      <div><div class="num"><?= count(array_unique(array_column($masters,'city'))) ?></div><div class="lbl">Városok</div></div>
      <div class="ic">📍</div>
    </div>
  </div>
</div>
<div class="row g-3">
  <div class="col-md-6">
    <div class="table-card">
      <h6 class="fw-black mb-3" style="color:var(--navy)">👷 Utolsó 5 mester</h6>
      <table class="table table-sm table-hover mb-2">
        <thead><tr><th>Név</th><th>Kategória</th><th>Város</th></tr></thead>
        <tbody>
          <?php foreach (array_slice(array_reverse($masters),0,5) as $m): ?>
          <tr><td class="fw-bold"><?= h($m['name']) ?></td><td><span class="badge-cat"><?= h($m['category']) ?></span></td><td><?= h($m['city']) ?></td></tr>
          <?php endforeach; ?>
        </tbody>
      </table>
      <a href="?tab=masters&action=add" class="btn btn-orange btn-sm">+ Új mester</a>
    </div>
  </div>
  <div class="col-md-6">
    <div class="table-card">
      <h6 class="fw-black mb-3" style="color:var(--navy)">🔧 Utolsó 5 munkás</h6>
      <table class="table table-sm table-hover mb-2">
        <thead><tr><th>Név</th><th>Szakma</th><th>Város</th></tr></thead>
        <tbody>
          <?php foreach (array_slice(array_reverse($workers),0,5) as $w): ?>
          <tr><td class="fw-bold"><?= h($w['name'] ?? '') ?></td><td><span class="badge-cat"><?= h($w['specialty'] ?? $w['workHistory'] ?? '') ?></span></td><td><?= h($w['city'] ?? '') ?></td></tr>
          <?php endforeach; ?>
        </tbody>
      </table>
      <a href="?tab=workers" class="btn btn-orange btn-sm">Összes munkás</a>
    </div>
  </div>
</div>

<?php // ═══════════════════════════════════════════════════════════════════════
      // MESTEREK
      // ═══════════════════════════════════════════════════════════════════════
elseif ($tab === 'masters'): ?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">👷 Mesterek (<?= count($masters) ?>)</h5>
  <a href="?tab=masters&action=add" class="btn btn-orange btn-sm">+ Új mester</a>
</div>

<?php if ($action === 'edit' || $action === 'add'): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editMaster ? '✏️ Mester szerkesztése' : '➕ Új mester' ?></h5>
  <form method="post" action="?tab=masters&action=save<?= $id ? "&id=$id" : '' ?>">
    <div class="row g-2">
      <div class="col-md-6">
        <label class="form-label fw-bold">Név *</label>
        <input type="text" name="name" class="form-control mb-2" required value="<?= h($editMaster['name'] ?? '') ?>">
      </div>
      <div class="col-md-6">
        <?php selField($CATEGORIES,'category',$editMaster['category'] ?? '','Kategória *'); ?>
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Város *</label>
        <input type="text" name="city" class="form-control mb-2" required value="<?= h($editMaster['city'] ?? '') ?>">
      </div>
      <div class="col-md-6">
        <?php selField($COUNTIES,'county',$editMaster['county'] ?? '','Megye *'); ?>
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Irányítószám</label>
        <input type="text" name="zip_code" class="form-control mb-2" value="<?= h($editMaster['zip_code'] ?? '') ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Telefon *</label>
        <input type="text" name="phone" class="form-control mb-2" required value="<?= h($editMaster['phone'] ?? '') ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Email</label>
        <input type="email" name="email" class="form-control mb-2" value="<?= h($editMaster['email'] ?? '') ?>">
      </div>
      <div class="col-12">
        <label class="form-label fw-bold">Bemutatkozás *</label>
        <textarea name="description" class="form-control mb-2" rows="3" required><?= h($editMaster['description'] ?? '') ?></textarea>
      </div>
      <div class="col-md-3">
        <label class="form-label fw-bold">Értékelés</label>
        <input type="number" name="rating" step="0.1" min="1" max="5" class="form-control mb-2" value="<?= h((string)($editMaster['rating'] ?? '5.0')) ?>">
      </div>
      <div class="col-md-3">
        <label class="form-label fw-bold">Megtekintések</label>
        <input type="number" name="views" class="form-control mb-2" value="<?= h((string)($editMaster['views'] ?? 0)) ?>">
      </div>
      <div class="col-md-3">
        <label class="form-label fw-bold">WhatsApp</label>
        <input type="text" name="whatsapp" class="form-control mb-2" value="<?= h($editMaster['whatsapp'] ?? '') ?>">
      </div>
      <div class="col-md-3">
        <label class="form-label fw-bold">TikTok</label>
        <input type="text" name="tiktok" class="form-control mb-2" value="<?= h($editMaster['tiktok'] ?? '') ?>">
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Facebook</label>
        <input type="text" name="facebook" class="form-control mb-2" value="<?= h($editMaster['facebook'] ?? '') ?>">
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Instagram</label>
        <input type="text" name="instagram" class="form-control mb-2" value="<?= h($editMaster['instagram'] ?? '') ?>">
      </div>
    </div>
    <div class="d-flex gap-2 mt-2">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=masters" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>

<?php else: ?>
<div class="table-card">
  <div class="d-flex gap-2 mb-3 flex-wrap">
    <input type="text" id="searchInput" class="form-control search-box" placeholder="🔍 Keresés név, város, kategória…">
  </div>
  <div class="table-responsive">
    <table class="table table-hover align-middle" id="dataTable">
      <thead class="table-light">
        <tr><th>#</th><th>Név</th><th>Kategória</th><th>Város</th><th>Megye</th><th>Telefon</th><th>👁️</th><th>Műveletek</th></tr>
      </thead>
      <tbody>
        <?php foreach ($masters as $m): ?>
        <tr>
          <td class="text-muted small"><?= $m['id'] ?></td>
          <td class="fw-bold"><?= h($m['name']) ?></td>
          <td><span class="badge-cat"><?= h($m['category']) ?></span></td>
          <td><?= h($m['city']) ?></td>
          <td><?= h($m['county']) ?></td>
          <td><?= h($m['phone'] ?? '') ?></td>
          <td class="text-muted small"><?= number_format((int)($m['views'] ?? 0),0,',',' ') ?></td>
          <td class="text-nowrap">
            <a href="?tab=masters&action=edit&id=<?= $m['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <a href="?tab=masters&action=delete&id=<?= $m['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törli ezt a mestert?')">🗑️</a>
          </td>
        </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endif; ?>

<?php // ═══════════════════════════════════════════════════════════════════════
      // MUNKÁSOK
      // ═══════════════════════════════════════════════════════════════════════
elseif ($tab === 'workers'): ?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">🔧 Munkások (<?= count($workers) ?>)</h5>
</div>
<div class="table-card">
  <div class="d-flex gap-2 mb-3 flex-wrap">
    <input type="text" id="searchInput" class="form-control search-box" placeholder="🔍 Keresés név, szakma, város…">
    <select id="filterApproved" class="form-select" style="max-width:200px">
      <option value="">Összes</option>
      <option value="1">Jóváhagyott</option>
      <option value="0">Függőben</option>
    </select>
  </div>
  <div class="table-responsive">
    <table class="table table-hover align-middle" id="dataTable">
      <thead class="table-light">
        <tr><th>#</th><th>Név</th><th>Szakma</th><th>Megye</th><th>Város</th><th>Típus</th><th>Állapot</th><th>Műveletek</th></tr>
      </thead>
      <tbody>
        <?php foreach ($workers as $w):
          $approved = !empty($w['isApproved']);
        ?>
        <tr data-approved="<?= $approved ? '1' : '0' ?>">
          <td class="text-muted small"><?= $w['id'] ?></td>
          <td class="fw-bold"><?= h($w['name'] ?? '') ?></td>
          <td><span class="badge-cat"><?= h($w['specialty'] ?? $w['workHistory'] ?? '') ?></span></td>
          <td><?= h($w['county'] ?? '') ?></td>
          <td><?= h($w['city'] ?? '') ?></td>
          <td class="small"><?= h($w['workType'] ?? 'full') === 'full' ? 'Teljes munkaidő' : 'Részmunkaidő' ?></td>
          <td>
            <?php if ($approved): ?>
              <span class="badge badge-ok px-2 py-1">✅ Jóváhagyva</span>
            <?php else: ?>
              <span class="badge badge-pend px-2 py-1">⏳ Függőben</span>
            <?php endif; ?>
          </td>
          <td class="text-nowrap">
            <?php if (!$approved): ?>
            <a href="?tab=workers&action=approve&id=<?= $w['id'] ?>" class="btn btn-sm btn-success me-1" onclick="return confirm('Jóváhagyja?')">✅</a>
            <?php endif; ?>
            <a href="?tab=workers&action=delete&id=<?= $w['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törli ezt a munkást?')">🗑️</a>
          </td>
        </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>

<?php // ═══════════════════════════════════════════════════════════════════════
      // MUNKABÖRZE
      // ═══════════════════════════════════════════════════════════════════════
elseif ($tab === 'jobs'): ?>
<div class="topbar">
  <h5 class="mb-0 fw-black" style="color:var(--navy)">📋 Munkabörze hirdetések (<?= count($jobs) ?>)</h5>
  <a href="?tab=jobs&action=add" class="btn btn-orange btn-sm">+ Új hirdetés</a>
</div>

<?php if ($action === 'edit' || $action === 'add'): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editJob ? '✏️ Hirdetés szerkesztése' : '➕ Új hirdetés' ?></h5>
  <form method="post" action="?tab=jobs&action=save<?= $id ? "&id=$id" : '' ?>">
    <div class="row g-2">
      <div class="col-12">
        <label class="form-label fw-bold">Munka megnevezése *</label>
        <input type="text" name="title" class="form-control mb-2" required value="<?= h($editJob['title'] ?? '') ?>">
      </div>
      <div class="col-12">
        <label class="form-label fw-bold">Leírás *</label>
        <textarea name="description" class="form-control mb-2" rows="3" required><?= h($editJob['description'] ?? '') ?></textarea>
      </div>
      <div class="col-md-6">
        <?php selField($CATEGORIES,'category',$editJob['category'] ?? '','Kategória *'); ?>
      </div>
      <div class="col-md-6">
        <?php selField($COUNTIES,'county',$editJob['county'] ?? '','Megye *'); ?>
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Város *</label>
        <input type="text" name="city" class="form-control mb-2" required value="<?= h($editJob['city'] ?? '') ?>">
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Hirdető neve *</label>
        <input type="text" name="poster_name" class="form-control mb-2" required value="<?= h($editJob['poster_name'] ?? '') ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Telefon *</label>
        <input type="text" name="phone" class="form-control mb-2" required value="<?= h($editJob['phone'] ?? '') ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Kezdés</label>
        <input type="date" name="start_date" class="form-control mb-2" value="<?= h($editJob['start_date'] ?? '') ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Határidő *</label>
        <input type="date" name="deadline" class="form-control mb-2" required value="<?= h($editJob['deadline'] ?? '') ?>">
      </div>
      <div class="col-12">
        <label class="form-label fw-bold">Email</label>
        <input type="email" name="email" class="form-control mb-2" value="<?= h($editJob['email'] ?? '') ?>">
      </div>
    </div>
    <div class="d-flex gap-2 mt-2">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=jobs" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>

<?php else: ?>
<div class="table-card">
  <div class="d-flex gap-2 mb-3">
    <input type="text" id="searchInput" class="form-control search-box" placeholder="🔍 Keresés…">
  </div>
  <div class="table-responsive">
    <table class="table table-hover align-middle" id="dataTable">
      <thead class="table-light">
        <tr><th>#</th><th>Cím</th><th>Kategória</th><th>Város</th><th>Hirdető</th><th>Határidő</th><th>Műveletek</th></tr>
      </thead>
      <tbody>
        <?php foreach ($jobs as $j): ?>
        <tr>
          <td class="text-muted small"><?= $j['id'] ?></td>
          <td class="fw-bold"><?= h($j['title']) ?></td>
          <td><span class="badge-cat"><?= h($j['category']) ?></span></td>
          <td><?= h($j['city']) ?></td>
          <td><?= h($j['poster_name']) ?></td>
          <td><?= h($j['deadline']) ?></td>
          <td class="text-nowrap">
            <a href="?tab=jobs&action=edit&id=<?= $j['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <a href="?tab=jobs&action=delete&id=<?= $j['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törli ezt a hirdetést?')">🗑️</a>
          </td>
        </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endif; ?>

<?php endif; ?>
</div><!-- /main -->

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
<script>
// Keresés + szűrő
const si = document.getElementById('searchInput');
const fa = document.getElementById('filterApproved');
const tbl = document.getElementById('dataTable');
function filterTable() {
  if (!tbl) return;
  const q = si ? si.value.toLowerCase() : '';
  const fv = fa ? fa.value : '';
  tbl.querySelectorAll('tbody tr').forEach(r => {
    const textOk = !q || r.textContent.toLowerCase().includes(q);
    const apprOk = !fv || r.dataset.approved === fv;
    r.style.display = (textOk && apprOk) ? '' : 'none';
  });
}
if (si) si.addEventListener('input', filterTable);
if (fa) fa.addEventListener('change', filterTable);
</script>
</body>
</html>
<?php

// ═══════════════════════════════════════════════════════════════════════════════
// LOGIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
function showLoginPage(?string $err): void { ?>
<!DOCTYPE html>
<html lang="hu">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SZAKMESTER Admin – Belépés</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<style>
  body{background:linear-gradient(135deg,#0f1f4a 0%,#1e3a8a 100%);min-height:100vh;display:flex;align-items:center;justify-content:center}
  .card{border-radius:1.5rem;border:none;box-shadow:0 20px 60px rgba(0,0,0,.35);width:360px}
  .szak{color:#f97316;font-weight:900;font-size:2.1rem;letter-spacing:-.5px}
  .mester{color:#0f1f4a;font-weight:900;font-size:1.7rem}
  .btn-orange{background:#f97316;border:none;color:#fff;font-weight:700;padding:.75rem}
  .btn-orange:hover{background:#ea6c0a;color:#fff}
  .form-control:focus{border-color:#f97316;box-shadow:0 0 0 .25rem rgba(249,115,22,.2)}
</style>
</head>
<body>
<div class="card p-5">
  <div class="text-center mb-4">
    <div><span class="szak">SZAK</span><span class="mester">MESTER</span></div>
    <div class="text-muted small mt-1 fw-bold">ADMIN PANEL</div>
  </div>
  <?php if ($err): ?>
  <div class="alert alert-danger rounded-3 py-2 text-center"><?= htmlspecialchars($err, ENT_QUOTES) ?></div>
  <?php endif; ?>
  <form method="post" action="">
    <label class="form-label fw-bold">Jelszó</label>
    <input type="password" name="password" class="form-control form-control-lg mb-3"
           placeholder="Admin jelszó" autofocus required autocomplete="current-password">
    <button type="submit" class="btn btn-orange w-100 fs-6">🔐 Belépés</button>
  </form>
  <div class="text-center mt-3">
    <small class="text-muted">www.szakmester.hu admin felület</small>
  </div>
</div>
</body>
</html>
<?php }
