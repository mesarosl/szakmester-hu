<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/ad-slider.php';

function networkSurfaceStore(string $market, string $root): string {
    return substr(networkAdStore($market, $root), 0, -5).'-surface.json';
}
function networkSurfaceLoad(string $market, string $root): array {
    $file = networkSurfaceStore($market, $root);
    if (!is_file($file)) return ['record'=>null, 'revision'=>'missing'];
    $raw = file_get_contents($file);
    if ($raw === false) throw new RuntimeException('A reklámfelület nem olvasható.');
    $data = json_decode($raw, true, 32, JSON_THROW_ON_ERROR);
    if (!is_array($data) || !isset($data['record']) || !is_array($data['record'])) throw new RuntimeException('Sérült reklámfelület.');
    return ['record'=>$data['record'], 'revision'=>hash('sha256', $raw)];
}
function networkSurfaceInherited(string $market, string $root): array {
    $directory = dirname(networkAdStore($market, $root));
    // Central countries must never inherit Hungarian advertising data.
    if (networkAdHost() === 'szakmester.hu' && $market !== 'hu') return [];
    $file = $directory.'/banners.json';
    if (!is_file($file)) return [];
    $rows = json_decode((string)file_get_contents($file), true, 32, JSON_THROW_ON_ERROR);
    foreach (is_array($rows) ? $rows : [] as $row) {
        if (is_array($row) && ($row['page'] ?? '') === '/' && (($row['slot'] ?? '') === 'middle' || (($row['slot'] ?? '') === 'studio' && (int)($row['studioPosition'] ?? 0) === 2)) && !empty($row['active'])) return $row;
    }
    return [];
}
function networkSurfaceClean(array $post): array {
    $record = [];
    foreach (['title','body','imageUrl','altText','linkUrl','studioCta'] as $key) {
        if (isset($post[$key]) && !is_string($post[$key])) throw new RuntimeException('Hibás szövegmező.');
        $record[$key] = trim($post[$key] ?? '');
        if (strlen($record[$key]) > ($key === 'body' ? 4000 : 1000)) throw new RuntimeException('Túl hosszú szöveg.');
    }
    if (!networkAdUrl($record['imageUrl']) || !networkAdUrl($record['linkUrl'])) throw new RuntimeException('Csak biztonságos HTTP(S) vagy belső hivatkozás engedélyezett.');
    if ($record['title'] === '' && $record['imageUrl'] === '' && empty($post['_uploadPending'])) throw new RuntimeException('Cím vagy reklámkép szükséges.');
    return $record + ['active'=>true, 'slot'=>'studio', 'studioPosition'=>2, 'page'=>'/', 'studioDesign'=>'editorial', 'placement'=>'leaderboard', 'studioAlign'=>'left'];
}
function networkSurfaceWrite(string $market, string $root, string $revision, array $record): void {
    $target = networkSurfaceStore($market, $root);
    $directory = dirname($target);
    if (!is_dir($directory) && !mkdir($directory, 0750, true) && !is_dir($directory)) throw new RuntimeException('Az adattár nem hozható létre.');
    if (!is_file($directory.'/.htaccess') && file_put_contents($directory.'/.htaccess', "Require all denied\n") === false) throw new RuntimeException('Az adattár nem védhető.');
    $lock = fopen($target.'.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('Az adattár foglalt.');
    $temp = null;
    try {
        if (networkSurfaceLoad($market, $root)['revision'] !== $revision) throw new RuntimeException('Másik ablakban módosult a reklám. Frissítse az oldalt; a mentés nem írta felül.');
        $temp = tempnam($directory, '.surface-');
        if ($temp === false) throw new RuntimeException('A mentés nem indítható.');
        chmod($temp, 0640);
        $bytes = json_encode(['record'=>$record], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        if (file_put_contents($temp, $bytes) !== strlen($bytes) || !rename($temp, $target)) throw new RuntimeException('A reklám nem menthető.');
        $temp = null;
    } finally {
        if ($temp && is_file($temp)) unlink($temp);
        flock($lock, LOCK_UN); fclose($lock);
    }
}

if (realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('Access-Control-Allow-Origin: *');
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') { http_response_code(405); echo '{"error":"Read only"}'; exit; }
    try {
        $market = (string)($_GET['market'] ?? 'hu');
        $data = networkSurfaceLoad($market, dirname(__DIR__));
        echo json_encode(['record'=>$data['record']], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    } catch (Throwable $error) {
        http_response_code(503); echo '{"error":"Advertisement unavailable"}';
    }
}