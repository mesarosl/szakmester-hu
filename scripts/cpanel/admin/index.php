<?php
require_once __DIR__ . '/config.php';
session_start();

$loggedIn  = !empty($_SESSION['admin_logged_in']);
$loginError = '';

// Bejelentkezés
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['password'])) {
    if ($_POST['password'] === ADMIN_PASSWORD) {
        $_SESSION['admin_logged_in'] = true;
        $loggedIn = true;
    } else {
        $loginError = 'Hibás jelszó.';
    }
}
// Kijelentkezés
if (isset($_GET['logout'])) {
    session_destroy();
    header('Location: index.php');
    exit;
}

$dataDir    = __DIR__ . '/../data/';
$imgBaseDir = __DIR__ . '/../images/';

function readJson($file) {
    return file_exists($file) ? (json_decode(file_get_contents($file), true) ?: []) : [];
}
function writeJson($file, $data) {
    file_put_contents($file, json_encode(array_values($data), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}

$action  = $_GET['action']  ?? '';
$section = $_GET['section'] ?? 'dashboard';
$msg     = '';

if ($loggedIn) {
    /* ── Üzletek CRUD ─────────────────────────────────────────────────────── */
    if ($section === 'stores') {
        $storeFile = $dataDir . 'stores.json';
        $stores    = readJson($storeFile);

        if ($action === 'delete' && isset($_GET['id'])) {
            $id     = (int)$_GET['id'];
            $stores = array_filter($stores, fn($s) => $s['id'] !== $id);
            writeJson($storeFile, $stores);
            $msg = 'Üzlet törölve.';
        }

        if ($action === 'save' && $_SERVER['REQUEST_METHOD'] === 'POST') {
            $id   = isset($_POST['id']) && $_POST['id'] !== '' ? (int)$_POST['id'] : null;
            $name = trim($_POST['name'] ?? '');
            if (!$name) { $msg = 'A név kötelező.'; } else {
                $entry = [
                    'id'          => $id ?? (count($stores) ? max(array_column($stores, 'id')) + 1 : 1),
                    'name'        => $name,
                    'county'      => trim($_POST['county'] ?? ''),
                    'city'        => trim($_POST['city'] ?? ''),
                    'address'     => trim($_POST['address'] ?? ''),
                    'phone'       => trim($_POST['phone'] ?? '') ?: null,
                    'email'       => trim($_POST['email'] ?? '') ?: null,
                    'website'     => trim($_POST['website'] ?? '') ?: null,
                    'facebook'    => trim($_POST['facebook'] ?? '') ?: null,
                    'instagram'   => trim($_POST['instagram'] ?? '') ?: null,
                    'description' => trim($_POST['description'] ?? ''),
                    'rating'      => $_POST['rating'] !== '' ? (float)$_POST['rating'] : null,
                    'hours'       => trim($_POST['hours'] ?? '') ?: null,
                    'image'       => trim($_POST['existing_image'] ?? '') ?: null,
                ];
                // Kép feltöltés
                if (!empty($_FILES['image']['name'])) {
                    $file = $_FILES['image'];
                    if (in_array($file['type'], ALLOWED_TYPES) && $file['size'] <= MAX_UPLOAD_MB * 1024 * 1024) {
                        $dir = $imgBaseDir . 'stores/';
                        if (!is_dir($dir)) mkdir($dir, 0755, true);
                        $ext      = pathinfo($file['name'], PATHINFO_EXTENSION) ?: 'jpg';
                        $filename = 'store-' . $entry['id'] . '-' . time() . '.' . $ext;
                        move_uploaded_file($file['tmp_name'], $dir . $filename);
                        $entry['image'] = '/images/stores/' . $filename;
                    }
                }
                if ($id !== null) {
                    foreach ($stores as &$s) { if ($s['id'] === $id) { $s = $entry; break; } }
                    unset($s);
                } else {
                    $stores[] = $entry;
                }
                writeJson($storeFile, $stores);
                $msg = 'Üzlet mentve.';
            }
        }

        $stores = readJson($storeFile);
        $editStore = null;
        if ($action === 'edit' && isset($_GET['id'])) {
            foreach ($stores as $s) { if ($s['id'] === (int)$_GET['id']) { $editStore = $s; break; } }
        }
    }

    /* ── Bannerek CRUD ────────────────────────────────────────────────────── */
    if ($section === 'banners') {
        $bannerFile = $dataDir . 'banners.json';
        $banners    = readJson($bannerFile);

        if ($action === 'delete' && isset($_GET['id'])) {
            $bid  = $_GET['id'];
            foreach ($banners as $b) {
                if ($b['id'] === $bid && !empty($b['image'])) {
                    $lp = __DIR__ . '/../' . ltrim($b['image'], '/');
                    if (file_exists($lp)) @unlink($lp);
                }
            }
            $banners = array_filter($banners, fn($b) => $b['id'] !== $bid);
            writeJson($bannerFile, $banners);
            $msg = 'Banner törölve.';
        }

        if ($action === 'toggle' && isset($_GET['id'])) {
            $bid = $_GET['id'];
            foreach ($banners as &$b) {
                if ($b['id'] === $bid) { $b['active'] = !($b['active'] ?? true); break; }
            }
            unset($b);
            writeJson($bannerFile, $banners);
            $msg = 'Banner állapot módosítva.';
        }

        if ($action === 'upload' && $_SERVER['REQUEST_METHOD'] === 'POST') {
            $type  = $_POST['type'] ?? 'rectangle';
            $link  = trim($_POST['link'] ?? '') ?: null;
            $alt   = trim($_POST['alt'] ?? '') ?: null;
            $days  = (int)($_POST['durationDays'] ?? 0);
            if (!empty($_FILES['image']['name'])) {
                $file = $_FILES['image'];
                if (in_array($file['type'], ALLOWED_TYPES) && $file['size'] <= MAX_UPLOAD_MB * 1024 * 1024) {
                    $dir = $imgBaseDir . 'banners/';
                    if (!is_dir($dir)) mkdir($dir, 0755, true);
                    $ext      = pathinfo($file['name'], PATHINFO_EXTENSION) ?: 'jpg';
                    $filename = 'banner-' . time() . '.' . $ext;
                    move_uploaded_file($file['tmp_name'], $dir . $filename);
                    $banner = [
                        'id'        => 'banner-' . time(),
                        'type'      => $type,
                        'image'     => '/images/banners/' . $filename,
                        'link'      => $link,
                        'alt'       => $alt,
                        'active'    => true,
                        'createdAt' => date('c'),
                        'expiresAt' => $days > 0 ? date('c', strtotime("+{$days} days")) : null,
                    ];
                    $banners[] = $banner;
                    writeJson($bannerFile, $banners);
                    $msg = 'Banner feltöltve.';
                } else {
                    $msg = 'Hibás fájlformátum vagy túl nagy fájl.';
                }
            }
        }

        $banners = readJson($bannerFile);
    }

    /* ── Hírlevél ─────────────────────────────────────────────────────────── */
    if ($section === 'newsletter') {
        $csvFile     = $dataDir . 'newsletter.csv';
        $subscribers = [];
        if (file_exists($csvFile)) {
            $lines = file($csvFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            foreach ($lines as $line) {
                $parts = str_getcsv($line);
                $subscribers[] = ['email' => $parts[0] ?? '', 'name' => $parts[1] ?? '', 'date' => $parts[2] ?? ''];
            }
        }
    }
}

$COUNTIES = ["Budapest","Baranya","Bács-Kiskun","Békés","Borsod-Abaúj-Zemplén","Csongrád-Csanád",
    "Fejér","Győr-Moson-Sopron","Hajdú-Bihar","Heves","Jász-Nagykun-Szolnok","Komárom-Esztergom",
    "Nógrád","Pest","Somogy","Szabolcs-Szatmár-Bereg","Tolna","Vas","Veszprém","Zala"];
$BANNER_TYPES = ['leaderboard' => 'Leaderboard (728×90)', 'rectangle' => 'Rectangle (300×250)',
    'mobile_banner' => 'Mobil banner (320×50)', 'half_page' => 'Half-page (300×600)',
    'billboard' => 'Billboard (970×250)'];
?>
<!DOCTYPE html>
<html lang="hu">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>fagyi.com Admin</title>
<style>
  :root{--bg:#0f0f0f;--card:#1a1a1a;--border:#2a2a2a;--primary:#f97316;--primary-hover:#ea6c0f;--text:#f5f5f5;--muted:#888;--red:#ef4444;--green:#22c55e}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;min-height:100vh}
  a{color:var(--primary);text-decoration:none}a:hover{text-decoration:underline}
  input,select,textarea{background:#222;border:1px solid var(--border);color:var(--text);padding:8px 12px;border-radius:8px;width:100%;font-size:14px}
  input:focus,select:focus,textarea:focus{outline:2px solid var(--primary);border-color:transparent}
  textarea{min-height:80px;resize:vertical}
  .btn{display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:8px;border:none;cursor:pointer;font-size:14px;font-weight:600;transition:opacity .15s}
  .btn-primary{background:var(--primary);color:#fff}.btn-primary:hover{background:var(--primary-hover)}
  .btn-danger{background:var(--red);color:#fff}.btn-sm{padding:5px 10px;font-size:12px}
  .btn-ghost{background:transparent;color:var(--muted);border:1px solid var(--border)}.btn-ghost:hover{color:var(--text)}
  .card{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:24px}
  .nav{background:#111;border-bottom:1px solid var(--border);padding:12px 24px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .nav-brand{font-weight:700;font-size:16px;color:var(--primary);margin-right:16px}
  .nav a{padding:6px 14px;border-radius:8px;font-size:14px;color:var(--muted)}
  .nav a.active,.nav a:hover{background:var(--border);color:var(--text)}
  .container{max-width:1100px;margin:0 auto;padding:24px}
  .msg{padding:10px 16px;border-radius:8px;margin-bottom:16px;font-size:14px;background:#1e3a1e;color:var(--green);border:1px solid #166534}
  table{width:100%;border-collapse:collapse;font-size:14px}
  th{text-align:left;padding:10px 12px;border-bottom:1px solid var(--border);color:var(--muted);font-weight:600;font-size:12px;text-transform:uppercase}
  td{padding:10px 12px;border-bottom:1px solid var(--border)/50;vertical-align:middle}
  tr:hover td{background:#ffffff08}
  .badge{display:inline-block;padding:2px 8px;border-radius:20px;font-size:11px;font-weight:600}
  .badge-green{background:#16532420;color:var(--green);border:1px solid #166534}
  .badge-red{background:#7f1d1d20;color:var(--red);border:1px solid #991b1b}
  .form-row{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .form-group{display:flex;flex-direction:column;gap:6px}
  .form-group label{font-size:13px;color:var(--muted);font-weight:500}
  .section-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}
  img.thumb{width:48px;height:48px;object-fit:cover;border-radius:6px;border:1px solid var(--border)}
  .login-wrap{display:flex;align-items:center;justify-content:center;min-height:100vh}
  .login-box{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:40px 36px;width:100%;max-width:380px;text-align:center}
  .login-box h1{font-size:28px;margin-bottom:8px}
  .login-box p{color:var(--muted);font-size:14px;margin-bottom:28px}
  .error-msg{color:var(--red);font-size:13px;margin-top:10px}
  .stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px;margin-bottom:24px}
  .stat-card{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:20px;text-align:center}
  .stat-card .val{font-size:36px;font-weight:700;color:var(--primary)}
  .stat-card .lbl{color:var(--muted);font-size:13px;margin-top:4px}
  @media(max-width:640px){.form-row{grid-template-columns:1fr}.container{padding:16px}}
</style>
</head>
<body>

<?php if (!$loggedIn): ?>
<div class="login-wrap">
  <div class="login-box">
    <div style="font-size:48px;margin-bottom:8px">🍦</div>
    <h1>fagyi.com</h1>
    <p>Admin belépési felület</p>
    <form method="POST">
      <div class="form-group" style="text-align:left;margin-bottom:16px">
        <label>Jelszó</label>
        <input type="password" name="password" placeholder="••••••••••" autofocus required>
      </div>
      <button class="btn btn-primary" type="submit" style="width:100%;justify-content:center">Belépés</button>
    </form>
    <?php if ($loginError): ?><p class="error-msg"><?= htmlspecialchars($loginError) ?></p><?php endif; ?>
  </div>
</div>
<?php exit; endif; ?>

<nav class="nav">
  <span class="nav-brand">🍦 fagyi.com Admin</span>
  <a href="?section=dashboard" class="<?= $section==='dashboard'?'active':'' ?>">Áttekintés</a>
  <a href="?section=stores"    class="<?= $section==='stores'?'active':'' ?>">🏪 Üzletek</a>
  <a href="?section=banners"   class="<?= $section==='banners'?'active':'' ?>">🖼️ Bannerek</a>
  <a href="?section=newsletter" class="<?= $section==='newsletter'?'active':'' ?>">📧 Hírlevél</a>
  <a href="?logout=1" style="margin-left:auto;color:var(--muted)">Kilépés</a>
</nav>

<div class="container">
<?php if ($msg): ?><div class="msg"><?= htmlspecialchars($msg) ?></div><?php endif; ?>

<?php /* ─── DASHBOARD ─────────────────────────────────────────────────── */ ?>
<?php if ($section === 'dashboard'): 
  $storeCount  = count(readJson($dataDir.'stores.json'));
  $bannerCount = count(readJson($dataDir.'banners.json'));
  $csvFile     = $dataDir.'newsletter.csv';
  $nlCount     = file_exists($csvFile) ? count(file($csvFile, FILE_IGNORE_NEW_LINES|FILE_SKIP_EMPTY_LINES)) : 0;
?>
  <h2 style="margin-bottom:20px;font-size:22px">Áttekintés</h2>
  <div class="stat-grid">
    <div class="stat-card"><div class="val"><?= $storeCount ?></div><div class="lbl">Üzlet</div></div>
    <div class="stat-card"><div class="val"><?= $bannerCount ?></div><div class="lbl">Banner</div></div>
    <div class="stat-card"><div class="val"><?= $nlCount ?></div><div class="lbl">Feliratkozó</div></div>
  </div>
  <div class="card">
    <h3 style="margin-bottom:12px">Gyorslinks</h3>
    <ul style="color:var(--muted);font-size:14px;line-height:2;list-style:none">
      <li>🏪 <a href="?section=stores&action=edit">Üzlet hozzáadása</a></li>
      <li>🖼️ <a href="?section=banners">Banner feltöltése</a></li>
      <li>📧 <a href="?section=newsletter">Hírlevél feliratkozók</a></li>
    </ul>
  </div>

<?php /* ─── STORES ────────────────────────────────────────────────────── */ ?>
<?php elseif ($section === 'stores'): ?>
  <?php if ($action === 'edit' || $action === 'new'): ?>
    <div class="section-header">
      <h2><?= $editStore ? 'Üzlet szerkesztése' : 'Új üzlet' ?></h2>
      <a href="?section=stores" class="btn btn-ghost">← Vissza</a>
    </div>
    <div class="card">
      <form method="POST" action="?section=stores&action=save" enctype="multipart/form-data">
        <?php if ($editStore): ?><input type="hidden" name="id" value="<?= $editStore['id'] ?>"><?php endif; ?>
        <input type="hidden" name="existing_image" value="<?= htmlspecialchars($editStore['image'] ?? '') ?>">
        <div class="form-row" style="margin-bottom:16px">
          <div class="form-group">
            <label>Üzlet neve *</label>
            <input name="name" required value="<?= htmlspecialchars($editStore['name'] ?? '') ?>">
          </div>
          <div class="form-group">
            <label>Megye</label>
            <select name="county">
              <option value="">— Válassz —</option>
              <?php foreach ($COUNTIES as $c): ?>
                <option value="<?= $c ?>" <?= ($editStore['county'] ?? '') === $c ? 'selected' : '' ?>><?= $c ?></option>
              <?php endforeach; ?>
            </select>
          </div>
        </div>
        <div class="form-row" style="margin-bottom:16px">
          <div class="form-group">
            <label>Város</label>
            <input name="city" value="<?= htmlspecialchars($editStore['city'] ?? '') ?>">
          </div>
          <div class="form-group">
            <label>Cím</label>
            <input name="address" value="<?= htmlspecialchars($editStore['address'] ?? '') ?>">
          </div>
        </div>
        <div class="form-row" style="margin-bottom:16px">
          <div class="form-group">
            <label>Telefon</label>
            <input name="phone" value="<?= htmlspecialchars($editStore['phone'] ?? '') ?>">
          </div>
          <div class="form-group">
            <label>E-mail</label>
            <input name="email" type="email" value="<?= htmlspecialchars($editStore['email'] ?? '') ?>">
          </div>
        </div>
        <div class="form-row" style="margin-bottom:16px">
          <div class="form-group">
            <label>Weboldal URL</label>
            <input name="website" value="<?= htmlspecialchars($editStore['website'] ?? '') ?>">
          </div>
          <div class="form-group">
            <label>Facebook URL</label>
            <input name="facebook" value="<?= htmlspecialchars($editStore['facebook'] ?? '') ?>">
          </div>
        </div>
        <div class="form-row" style="margin-bottom:16px">
          <div class="form-group">
            <label>Instagram URL</label>
            <input name="instagram" value="<?= htmlspecialchars($editStore['instagram'] ?? '') ?>">
          </div>
          <div class="form-group">
            <label>Értékelés (1–5)</label>
            <input name="rating" type="number" min="1" max="5" step="0.1" value="<?= htmlspecialchars($editStore['rating'] ?? '') ?>">
          </div>
        </div>
        <div class="form-group" style="margin-bottom:16px">
          <label>Nyitvatartás</label>
          <input name="hours" value="<?= htmlspecialchars($editStore['hours'] ?? '') ?>" placeholder="H–P: 10:00–18:00">
        </div>
        <div class="form-group" style="margin-bottom:16px">
          <label>Leírás</label>
          <textarea name="description"><?= htmlspecialchars($editStore['description'] ?? '') ?></textarea>
        </div>
        <div class="form-group" style="margin-bottom:20px">
          <label>Kép (400×400 px, max <?= MAX_UPLOAD_MB ?>MB)</label>
          <?php if (!empty($editStore['image'])): ?>
            <img src="<?= htmlspecialchars($editStore['image']) ?>" class="thumb" style="margin-bottom:8px"><br>
          <?php endif; ?>
          <input type="file" name="image" accept="image/*">
        </div>
        <button type="submit" class="btn btn-primary">💾 Mentés</button>
      </form>
    </div>
  <?php else: ?>
    <div class="section-header">
      <h2>Üzletek (<?= count($stores) ?>)</h2>
      <a href="?section=stores&action=edit" class="btn btn-primary">+ Új üzlet</a>
    </div>
    <div class="card" style="padding:0;overflow:hidden">
      <?php if (empty($stores)): ?>
        <p style="padding:24px;color:var(--muted);text-align:center">Még nincs üzlet felvéve.</p>
      <?php else: ?>
        <table>
          <thead><tr><th>Kép</th><th>Név</th><th>Megye / Város</th><th>Értékelés</th><th>Műveletek</th></tr></thead>
          <tbody>
          <?php foreach ($stores as $s): ?>
            <tr>
              <td><?php if (!empty($s['image'])): ?><img src="<?= htmlspecialchars($s['image']) ?>" class="thumb"><?php else: ?>—<?php endif; ?></td>
              <td><strong><?= htmlspecialchars($s['name']) ?></strong><br><small style="color:var(--muted)"><?= htmlspecialchars($s['address'] ?? '') ?></small></td>
              <td><?= htmlspecialchars($s['county'] ?? '') ?><?= !empty($s['city']) ? ' / '.$s['city'] : '' ?></td>
              <td><?= $s['rating'] ? '⭐ '.$s['rating'] : '—' ?></td>
              <td style="white-space:nowrap">
                <a href="?section=stores&action=edit&id=<?= $s['id'] ?>" class="btn btn-ghost btn-sm">✏️ Szerkeszt</a>
                <a href="?section=stores&action=delete&id=<?= $s['id'] ?>" class="btn btn-danger btn-sm" onclick="return confirm('Biztosan törlöd?')">🗑️</a>
              </td>
            </tr>
          <?php endforeach; ?>
          </tbody>
        </table>
      <?php endif; ?>
    </div>
  <?php endif; ?>

<?php /* ─── BANNERS ───────────────────────────────────────────────────── */ ?>
<?php elseif ($section === 'banners'): ?>
  <div class="section-header">
    <h2>Bannerek (<?= count($banners) ?>)</h2>
  </div>

  <div class="card" style="margin-bottom:24px">
    <h3 style="margin-bottom:16px">Új banner feltöltése</h3>
    <form method="POST" action="?section=banners&action=upload" enctype="multipart/form-data">
      <div class="form-row" style="margin-bottom:16px">
        <div class="form-group">
          <label>Hirdetési hely</label>
          <select name="type">
            <?php foreach ($BANNER_TYPES as $k => $v): ?>
              <option value="<?= $k ?>"><?= $v ?></option>
            <?php endforeach; ?>
          </select>
        </div>
        <div class="form-group">
          <label>Lejárat</label>
          <select name="durationDays">
            <option value="0">Soha nem jár le</option>
            <option value="10">10 nap</option>
            <option value="30">1 hónap</option>
            <option value="90">3 hónap</option>
            <option value="180">6 hónap</option>
            <option value="365">1 év</option>
          </select>
        </div>
      </div>
      <div class="form-row" style="margin-bottom:16px">
        <div class="form-group">
          <label>Kép feltöltése *</label>
          <input type="file" name="image" accept="image/*" required>
        </div>
        <div class="form-group">
          <label>Hivatkozás URL</label>
          <input name="link" placeholder="https://...">
        </div>
      </div>
      <div class="form-group" style="margin-bottom:16px">
        <label>Alt szöveg (keresőknek)</label>
        <input name="alt" placeholder="Fagyi reklám leírása">
      </div>
      <button class="btn btn-primary" type="submit">📤 Feltöltés</button>
    </form>
  </div>

  <div class="card" style="padding:0;overflow:hidden">
    <?php if (empty($banners)): ?>
      <p style="padding:24px;color:var(--muted);text-align:center">Még nincs banner feltöltve.</p>
    <?php else: ?>
      <table>
        <thead><tr><th>Kép</th><th>Típus</th><th>Állapot</th><th>Lejárat</th><th>Műveletek</th></tr></thead>
        <tbody>
        <?php foreach ($banners as $b): ?>
          <?php
          $active = !empty($b['active']);
          $expired = !empty($b['expiresAt']) && strtotime($b['expiresAt']) < time();
          ?>
          <tr>
            <td><img src="<?= htmlspecialchars($b['image']) ?>" style="max-width:100px;max-height:48px;object-fit:contain;border-radius:4px;border:1px solid var(--border)"></td>
            <td><?= htmlspecialchars($BANNER_TYPES[$b['type']] ?? $b['type']) ?></td>
            <td>
              <?php if ($expired): ?>
                <span class="badge badge-red">Lejárt</span>
              <?php elseif ($active): ?>
                <span class="badge badge-green">Aktív</span>
              <?php else: ?>
                <span class="badge badge-red">Inaktív</span>
              <?php endif; ?>
            </td>
            <td style="font-size:12px;color:var(--muted)">
              <?= !empty($b['expiresAt']) ? date('Y.m.d', strtotime($b['expiresAt'])) : '—' ?>
            </td>
            <td style="white-space:nowrap">
              <a href="?section=banners&action=toggle&id=<?= urlencode($b['id']) ?>" class="btn btn-ghost btn-sm"><?= $active ? 'Kikapcs.' : 'Bekapcs.' ?></a>
              <a href="?section=banners&action=delete&id=<?= urlencode($b['id']) ?>" class="btn btn-danger btn-sm" onclick="return confirm('Biztosan törlöd a bannert?')">🗑️</a>
            </td>
          </tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>

<?php /* ─── NEWSLETTER ─────────────────────────────────────────────────── */ ?>
<?php elseif ($section === 'newsletter'): ?>
  <div class="section-header">
    <h2>Hírlevél feliratkozók (<?= count($subscribers) ?>)</h2>
    <?php if (!empty($subscribers)): ?>
      <a href="?section=newsletter&export=csv" class="btn btn-ghost btn-sm">⬇️ CSV letöltés</a>
    <?php endif; ?>
  </div>
  <?php
  // CSV export
  if (isset($_GET['export']) && $_GET['export'] === 'csv') {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="feliratkozok.csv"');
    echo "\xEF\xBB\xBF"; // BOM for Excel
    echo "E-mail;Név;Feliratkozás dátuma\n";
    foreach ($subscribers as $s) {
        echo implode(';', array_map('htmlspecialchars', [$s['email'], $s['name'], $s['date']])) . "\n";
    }
    exit;
  }
  ?>
  <div class="card" style="padding:0;overflow:hidden">
    <?php if (empty($subscribers)): ?>
      <p style="padding:24px;color:var(--muted);text-align:center">Még nincs feliratkozó.</p>
    <?php else: ?>
      <table>
        <thead><tr><th>E-mail</th><th>Név</th><th>Dátum</th></tr></thead>
        <tbody>
          <?php foreach (array_reverse($subscribers) as $s): ?>
            <tr>
              <td><?= htmlspecialchars($s['email']) ?></td>
              <td><?= htmlspecialchars($s['name']) ?></td>
              <td style="color:var(--muted);font-size:13px"><?= htmlspecialchars($s['date']) ?></td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    <?php endif; ?>
  </div>
<?php endif; ?>
</div>
</body>
</html>
