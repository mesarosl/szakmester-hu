<?php
// ── Konfiguráció ────────────────────────────────────────────────
define('ADMIN_PASSWORD', 'szakmester2024');
define('AUTH_COOKIE',   'sz_admin');
define('AUTH_TOKEN',    hash('sha256', 'szakmester2024' . 'szak_salt_2024'));
define('DATA_DIR',      __DIR__ . '/../data/');
define('MASTERS_FILE',  DATA_DIR . 'masters.json');
define('JOBS_FILE',     DATA_DIR . 'jobs-munkaborze.json');

// ── Cookie-alapú auth (PHP session nélkül — shared hosting kompatibilis) ──
function isLoggedIn(): bool {
    return isset($_COOKIE[AUTH_COOKIE]) && $_COOKIE[AUTH_COOKIE] === AUTH_TOKEN;
}

if (isset($_POST['logout'])) {
    setcookie(AUTH_COOKIE, '', time() - 3600, '/', '', false, true);
    header('Location: index.php');
    exit;
}

if (isset($_POST['password'])) {
    if ($_POST['password'] === ADMIN_PASSWORD) {
        setcookie(AUTH_COOKIE, AUTH_TOKEN, time() + 86400 * 30, '/', '', false, true);
        header('Location: index.php');
        exit;
    } else {
        $error = 'Helytelen jelszó!';
    }
}

if (!isLoggedIn()) {
    loginPage(isset($error) ? $error : null);
    exit;
}

// ── JSON helpers ──────────────────────────────────────────────────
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

// ── Actions ──────────────────────────────────────────────────────
$tab    = $_GET['tab']    ?? 'masters';
$action = $_GET['action'] ?? '';
$id     = isset($_GET['id']) ? (int)$_GET['id'] : null;
$msg    = '';

// ── MASTERS CRUD ─────────────────────────────────────────────────
if ($tab === 'masters') {
    $masters = readJson(MASTERS_FILE);

    if ($action === 'delete' && $id) {
        $masters = array_values(array_filter($masters, fn($m) => $m['id'] !== $id));
        writeJson(MASTERS_FILE, $masters);
        $msg = '✅ Mester törölve.';
        $action = '';
    }

    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $item = [
            'id'          => $id ?? nextId($masters),
            'name'        => trim($_POST['name'] ?? ''),
            'category'    => trim($_POST['category'] ?? ''),
            'city'        => trim($_POST['city'] ?? ''),
            'county'      => trim($_POST['county'] ?? ''),
            'zip_code'    => trim($_POST['zip_code'] ?? '') ?: null,
            'phone'       => trim($_POST['phone'] ?? ''),
            'email'       => trim($_POST['email'] ?? ''),
            'description' => trim($_POST['description'] ?? ''),
            'views'       => (int)($_POST['views'] ?? 0),
            'rating'      => trim($_POST['rating'] ?? '5.0'),
        ];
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

// ── JOBS CRUD ────────────────────────────────────────────────────
if ($tab === 'jobs') {
    $jobs = readJson(JOBS_FILE);

    if ($action === 'delete' && $id) {
        $jobs = array_values(array_filter($jobs, fn($j) => $j['id'] !== $id));
        writeJson(JOBS_FILE, $jobs);
        $msg = '✅ Hirdetés törölve.';
        $action = '';
    }

    if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $item = [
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
            'email'       => trim($_POST['email'] ?? ''),
            'images'      => [],
        ];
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

// ── HTML ─────────────────────────────────────────────────────────
$masters = readJson(MASTERS_FILE);
$jobs    = readJson(JOBS_FILE);

$editMaster = null;
if ($tab === 'masters' && $action === 'edit' && $id) {
    foreach ($masters as $m) { if ($m['id'] === $id) { $editMaster = $m; break; } }
}
$editJob = null;
if ($tab === 'jobs' && $action === 'edit' && $id) {
    foreach ($jobs as $j) { if ($j['id'] === $id) { $editJob = $j; break; } }
}

$CATEGORIES = ['Villanyszerelő','Vízszerelő','Vízvezeték-szerelő','Festő-mázoló','Kőműves','Ács-tetőfedő','Burkoló','Asztalos','Gáz-fűtésszerelő','Gipszkartonos','Kertész','Klímaszerelő','Autószerelő','Autófényező','Karosszéria','Gumiszerelő','Lakatos','Tetőfedő','Informatikus'];
$COUNTIES   = ['Budapest','Pest','Fejér','Komárom-Esztergom','Veszprém','Győr-Moson-Sopron','Vas','Zala','Somogy','Tolna','Baranya','Bács-Kiskun','Csongrád-Csanád','Békés','Jász-Nagykun-Szolnok','Hajdú-Bihar','Szabolcs-Szatmár-Bereg','Borsod-Abaúj-Zemplén','Heves','Nógrád'];

function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES); }
function sel(array $options, string $name, string $selected, string $label): void {
    echo "<label class='form-label fw-bold'>$label</label>";
    echo "<select name='$name' class='form-select mb-3' required>";
    echo "<option value=''>Válasszon...</option>";
    foreach ($options as $opt) {
        $s = $opt === $selected ? 'selected' : '';
        echo "<option value='" . h($opt) . "' $s>" . h($opt) . "</option>";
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
  :root { --navy:#0f1f4a; --orange:#f97316; --gold:#fbbf24; }
  body { background:#f1f5f9; font-family:'Segoe UI',sans-serif; }
  .sidebar { width:240px; min-height:100vh; background:var(--navy); color:#fff; position:fixed; top:0; left:0; z-index:100; }
  .sidebar .brand { padding:1.5rem 1.2rem; border-bottom:1px solid rgba(255,255,255,.12); }
  .brand .szak { color:var(--orange); font-weight:900; font-size:1.3rem; letter-spacing:-.5px; }
  .brand .mester { color:#fff; font-weight:900; font-size:1rem; }
  .sidebar nav a { display:flex; align-items:center; gap:.7rem; padding:.75rem 1.2rem; color:rgba(255,255,255,.7); text-decoration:none; border-left:3px solid transparent; transition:all .18s; font-weight:600; }
  .sidebar nav a:hover, .sidebar nav a.active { color:#fff; background:rgba(255,255,255,.08); border-left-color:var(--orange); }
  .sidebar nav a .ic { font-size:1.1rem; }
  .main { margin-left:240px; padding:2rem; }
  .stat-card { background:#fff; border-radius:1rem; padding:1.3rem 1.5rem; border:none; box-shadow:0 1px 8px rgba(0,0,0,.07); }
  .stat-card .num { font-size:2.2rem; font-weight:900; color:var(--navy); }
  .stat-card .lbl { font-size:.8rem; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:.05em; }
  .topbar { background:#fff; border-radius:1rem; padding:.9rem 1.4rem; margin-bottom:1.5rem; box-shadow:0 1px 6px rgba(0,0,0,.06); display:flex; align-items:center; justify-content:space-between; }
  .btn-orange { background:var(--orange); border:none; color:#fff; font-weight:700; }
  .btn-orange:hover { background:#ea6c0a; color:#fff; }
  .table-card { background:#fff; border-radius:1rem; padding:1.3rem; box-shadow:0 1px 8px rgba(0,0,0,.07); }
  .badge-cat { font-size:.72rem; font-weight:700; padding:.3em .7em; border-radius:.5rem; background:#eff6ff; color:#1e3a8a; }
  .form-card { background:#fff; border-radius:1rem; padding:1.8rem; box-shadow:0 1px 8px rgba(0,0,0,.07); max-width:700px; }
  .search-box { max-width:320px; }
</style>
</head>
<body>

<!-- Sidebar -->
<div class="sidebar">
  <div class="brand">
    <span class="szak">SZAK</span><span class="mester">MESTER</span>
    <div style="font-size:.7rem;color:rgba(255,255,255,.4);margin-top:.2rem;">Admin Panel</div>
  </div>
  <nav class="mt-2">
    <a href="?tab=dashboard" class="<?= $tab==='dashboard'?'active':'' ?>"><span class="ic">📊</span> Dashboard</a>
    <a href="?tab=masters" class="<?= $tab==='masters'?'active':'' ?>"><span class="ic">👷</span> Mesterek <span class="badge bg-secondary ms-auto"><?= count($masters) ?></span></a>
    <a href="?tab=jobs" class="<?= $tab==='jobs'?'active':'' ?>"><span class="ic">📋</span> Munkabörze <span class="badge bg-secondary ms-auto"><?= count($jobs) ?></span></a>
  </nav>
  <div style="position:absolute;bottom:0;width:100%;padding:1rem;border-top:1px solid rgba(255,255,255,.1)">
    <form method="post"><button name="logout" class="btn btn-sm btn-outline-light w-100">🚪 Kilépés</button></form>
  </div>
</div>

<!-- Main -->
<div class="main">

<?php if ($msg): ?>
<div class="alert alert-success alert-dismissible fade show rounded-3 shadow-sm" role="alert">
  <?= h($msg) ?> <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
</div>
<?php endif; ?>

<!-- ── DASHBOARD ── -->
<?php if ($tab === 'dashboard'): ?>
<div class="topbar"><h4 class="mb-0 fw-black" style="color:var(--navy)">📊 Dashboard</h4></div>
<div class="row g-3 mb-4">
  <div class="col-md-3"><div class="stat-card"><div class="num"><?= count($masters) ?></div><div class="lbl">Mesterek</div></div></div>
  <div class="col-md-3"><div class="stat-card"><div class="num"><?= count($jobs) ?></div><div class="lbl">Munkahirdetések</div></div></div>
  <div class="col-md-3"><div class="stat-card"><div class="num"><?= count(array_unique(array_column($masters, 'city'))) ?></div><div class="lbl">Városok</div></div></div>
  <div class="col-md-3"><div class="stat-card"><div class="num"><?= count(array_unique(array_column($masters, 'category'))) ?></div><div class="lbl">Kategóriák</div></div></div>
</div>
<div class="row g-3">
  <div class="col-md-6">
    <div class="table-card">
      <h6 class="fw-black mb-3" style="color:var(--navy)">👷 Utolsó 5 mester</h6>
      <table class="table table-sm table-hover">
        <thead><tr><th>Név</th><th>Kategória</th><th>Város</th></tr></thead>
        <tbody>
          <?php foreach (array_slice(array_reverse($masters), 0, 5) as $m): ?>
          <tr><td><?= h($m['name']) ?></td><td><span class="badge-cat"><?= h($m['category']) ?></span></td><td><?= h($m['city']) ?></td></tr>
          <?php endforeach; ?>
        </tbody>
      </table>
      <a href="?tab=masters&action=add" class="btn btn-orange btn-sm">+ Új mester</a>
    </div>
  </div>
  <div class="col-md-6">
    <div class="table-card">
      <h6 class="fw-black mb-3" style="color:var(--navy)">📋 Utolsó 5 hirdetés</h6>
      <table class="table table-sm table-hover">
        <thead><tr><th>Cím</th><th>Kategória</th><th>Város</th></tr></thead>
        <tbody>
          <?php foreach (array_slice(array_reverse($jobs), 0, 5) as $j): ?>
          <tr><td><?= h($j['title']) ?></td><td><span class="badge-cat"><?= h($j['category']) ?></span></td><td><?= h($j['city']) ?></td></tr>
          <?php endforeach; ?>
        </tbody>
      </table>
      <a href="?tab=jobs&action=add" class="btn btn-orange btn-sm">+ Új hirdetés</a>
    </div>
  </div>
</div>

<!-- ── MASTERS ── -->
<?php elseif ($tab === 'masters'): ?>
<div class="topbar">
  <h4 class="mb-0 fw-black" style="color:var(--navy)">👷 Mesterek (<?= count($masters) ?>)</h4>
  <a href="?tab=masters&action=add" class="btn btn-orange btn-sm">+ Új mester</a>
</div>

<?php if ($action === 'edit' || $action === 'add'): ?>
<!-- Edit/Add form -->
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editMaster ? '✏️ Mester szerkesztése' : '➕ Új mester' ?></h5>
  <form method="post" action="?tab=masters&action=save<?= $id ? "&id=$id" : '' ?>">
    <div class="row">
      <div class="col-md-6">
        <label class="form-label fw-bold">Név *</label>
        <input type="text" name="name" class="form-control mb-3" required value="<?= h($editMaster['name'] ?? '') ?>">
      </div>
      <div class="col-md-6">
        <?php sel($CATEGORIES, 'category', $editMaster['category'] ?? '', 'Kategória *'); ?>
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Város *</label>
        <input type="text" name="city" class="form-control mb-3" required value="<?= h($editMaster['city'] ?? '') ?>">
      </div>
      <div class="col-md-6">
        <?php sel($COUNTIES, 'county', $editMaster['county'] ?? '', 'Megye *'); ?>
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Irányítószám</label>
        <input type="text" name="zip_code" class="form-control mb-3" value="<?= h($editMaster['zip_code'] ?? '') ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Telefon *</label>
        <input type="text" name="phone" class="form-control mb-3" required value="<?= h($editMaster['phone'] ?? '') ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Email *</label>
        <input type="email" name="email" class="form-control mb-3" required value="<?= h($editMaster['email'] ?? '') ?>">
      </div>
      <div class="col-12">
        <label class="form-label fw-bold">Bemutatkozás *</label>
        <textarea name="description" class="form-control mb-3" rows="3" required><?= h($editMaster['description'] ?? '') ?></textarea>
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Értékelés</label>
        <input type="text" name="rating" class="form-control mb-3" value="<?= h($editMaster['rating'] ?? '5.0') ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Megtekintések</label>
        <input type="number" name="views" class="form-control mb-3" value="<?= h((string)($editMaster['views'] ?? 0)) ?>">
      </div>
    </div>
    <div class="d-flex gap-2">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=masters" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>
<?php else: ?>
<!-- Masters table -->
<div class="table-card">
  <div class="d-flex gap-3 mb-3">
    <input type="text" id="searchInput" class="form-control search-box" placeholder="🔍 Keresés...">
  </div>
  <div class="table-responsive">
    <table class="table table-hover align-middle" id="mastersTable">
      <thead class="table-light">
        <tr><th>#</th><th>Név</th><th>Kategória</th><th>Város</th><th>Megye</th><th>Telefon</th><th>Nézettség</th><th>Műveletek</th></tr>
      </thead>
      <tbody>
        <?php foreach ($masters as $m): ?>
        <tr>
          <td class="text-muted small"><?= $m['id'] ?></td>
          <td class="fw-bold"><?= h($m['name']) ?></td>
          <td><span class="badge-cat"><?= h($m['category']) ?></span></td>
          <td><?= h($m['city']) ?></td>
          <td><?= h($m['county']) ?></td>
          <td><?= h($m['phone']) ?></td>
          <td><?= number_format($m['views'], 0, ',', '.') ?></td>
          <td>
            <a href="?tab=masters&action=edit&id=<?= $m['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <a href="?tab=masters&action=delete&id=<?= $m['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törli?')">🗑️</a>
          </td>
        </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</div>
<?php endif; ?>

<!-- ── JOBS ── -->
<?php elseif ($tab === 'jobs'): ?>
<div class="topbar">
  <h4 class="mb-0 fw-black" style="color:var(--navy)">📋 Munkabörze (<?= count($jobs) ?>)</h4>
  <a href="?tab=jobs&action=add" class="btn btn-orange btn-sm">+ Új hirdetés</a>
</div>

<?php if ($action === 'edit' || $action === 'add'): ?>
<div class="form-card mb-4">
  <h5 class="fw-black mb-4" style="color:var(--navy)"><?= $editJob ? '✏️ Hirdetés szerkesztése' : '➕ Új hirdetés' ?></h5>
  <form method="post" action="?tab=jobs&action=save<?= $id ? "&id=$id" : '' ?>">
    <div class="row">
      <div class="col-12">
        <label class="form-label fw-bold">Munka megnevezése *</label>
        <input type="text" name="title" class="form-control mb-3" required value="<?= h($editJob['title'] ?? '') ?>">
      </div>
      <div class="col-12">
        <label class="form-label fw-bold">Leírás *</label>
        <textarea name="description" class="form-control mb-3" rows="3" required><?= h($editJob['description'] ?? '') ?></textarea>
      </div>
      <div class="col-md-6">
        <?php sel($CATEGORIES, 'category', $editJob['category'] ?? '', 'Kategória *'); ?>
      </div>
      <div class="col-md-6">
        <?php sel($COUNTIES, 'county', $editJob['county'] ?? '', 'Megye *'); ?>
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Város *</label>
        <input type="text" name="city" class="form-control mb-3" required value="<?= h($editJob['city'] ?? '') ?>">
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Hirdető neve *</label>
        <input type="text" name="poster_name" class="form-control mb-3" required value="<?= h($editJob['poster_name'] ?? '') ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Telefon *</label>
        <input type="text" name="phone" class="form-control mb-3" required value="<?= h($editJob['phone'] ?? '') ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Kezdés dátuma</label>
        <input type="date" name="start_date" class="form-control mb-3" value="<?= h($editJob['start_date'] ?? '') ?>">
      </div>
      <div class="col-md-4">
        <label class="form-label fw-bold">Határidő *</label>
        <input type="date" name="deadline" class="form-control mb-3" required value="<?= h($editJob['deadline'] ?? '') ?>">
      </div>
      <div class="col-md-6">
        <label class="form-label fw-bold">Email</label>
        <input type="email" name="email" class="form-control mb-3" value="<?= h($editJob['email'] ?? '') ?>">
      </div>
    </div>
    <div class="d-flex gap-2">
      <button type="submit" class="btn btn-orange px-4">💾 Mentés</button>
      <a href="?tab=jobs" class="btn btn-outline-secondary px-4">Mégse</a>
    </div>
  </form>
</div>
<?php else: ?>
<div class="table-card">
  <div class="d-flex gap-3 mb-3">
    <input type="text" id="searchInput" class="form-control search-box" placeholder="🔍 Keresés...">
  </div>
  <div class="table-responsive">
    <table class="table table-hover align-middle" id="mastersTable">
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
          <td>
            <a href="?tab=jobs&action=edit&id=<?= $j['id'] ?>" class="btn btn-sm btn-outline-primary me-1">✏️</a>
            <a href="?tab=jobs&action=delete&id=<?= $j['id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Biztosan törli?')">🗑️</a>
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
const si = document.getElementById('searchInput');
const tbl = document.getElementById('mastersTable');
if (si && tbl) {
  si.addEventListener('input', () => {
    const q = si.value.toLowerCase();
    tbl.querySelectorAll('tbody tr').forEach(r => {
      r.style.display = r.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });
}
</script>
</body>
</html>
<?php
function loginPage(?string $err): void { ?>
<!DOCTYPE html>
<html lang="hu">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SZAKMESTER Admin – Belépés</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<style>body{background:linear-gradient(135deg,#0f1f4a,#1e3a8a);min-height:100vh;display:flex;align-items:center;justify-content:center;} .card{border-radius:1.5rem;border:none;box-shadow:0 20px 60px rgba(0,0,0,.3);} .szak{color:#f97316;font-weight:900;font-size:2rem;} .mester{color:#0f1f4a;font-weight:900;font-size:1.6rem;} .btn-orange{background:#f97316;border:none;color:#fff;font-weight:700;} .btn-orange:hover{background:#ea6c0a;color:#fff;}</style>
</head>
<body>
<div class="card p-5" style="width:360px">
  <div class="text-center mb-4">
    <div><span class="szak">SZAK</span><span class="mester">MESTER</span></div>
    <div class="text-muted small mt-1">Admin Panel</div>
  </div>
  <?php if ($err): ?><div class="alert alert-danger rounded-3"><?= htmlspecialchars($err) ?></div><?php endif; ?>
  <form method="post">
    <label class="form-label fw-bold">Jelszó</label>
    <input type="password" name="password" class="form-control form-control-lg mb-3" placeholder="Admin jelszó" autofocus required>
    <button type="submit" class="btn btn-orange w-100 py-2 fs-6">🔐 Belépés</button>
  </form>
</div>
</body></html>
<?php }
