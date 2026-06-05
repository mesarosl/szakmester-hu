<?php
// auth.php — két szerepben:
//   1. session helpers + requireAuth() amikor include-olják más fájlok
//   2. önálló login/logout/me endpoint amikor közvetlenül hívják (htaccess route)

require_once __DIR__ . '/config.php';

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

function requireAuth() {
    if (empty($_SESSION['admin_logged_in'])) {
        http_response_code(401);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Nem vagy bejelentkezve.']);
        exit;
    }
}

// Ha más fájl include-olja, itt megállunk — csak a fenti funkciókat adjuk
if (basename($_SERVER['SCRIPT_FILENAME']) !== 'auth.php') {
    return;
}

// ── Önálló endpoint logika ────────────────────────────────────────────────────
header('Content-Type: application/json; charset=utf-8');
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $raw = json_decode(file_get_contents('php://input'), true);
    $pw  = $raw['password'] ?? '';
    if ($pw === ADMIN_PASSWORD) {
        $_SESSION['admin_logged_in'] = true;
        echo json_encode(['ok' => true]);
    } else {
        http_response_code(401);
        echo json_encode(['error' => 'Hibás jelszó.']);
    }
    exit;
}

if ($method === 'DELETE' || ($_GET['action'] ?? '') === 'logout') {
    session_destroy();
    echo json_encode(['ok' => true]);
    exit;
}

// GET → /api/admin/me
if (!empty($_SESSION['admin_logged_in'])) {
    echo json_encode(['authenticated' => true]);
} else {
    http_response_code(401);
    echo json_encode(['authenticated' => false]);
}
