<?php
declare(strict_types=1);
require_once __DIR__ . '/LogoFactory.php';
$source = __DIR__ . '/../../artifacts/szakmester/public/assets/logos';
$directory = sys_get_temp_dir() . '/uppercase-logo-integrity-' . bin2hex(random_bytes(8));
mkdir($directory, 0700);
function requireCheck(bool $ok, string $reason): void {
    if (!$ok) throw new RuntimeException($reason);
}
try {
    $manifest = json_decode((string)file_get_contents($source . '/manifest.json'), true, 512, JSON_THROW_ON_ERROR);
    foreach (array_keys($manifest['files']) as $file) copy($source . '/' . $file, $directory . '/' . $file);
    $original = (string)file_get_contents($source . '/manifest.json');
    file_put_contents($directory . '/manifest.json', $original);
    $factory = new LogoFactory($directory);
    requireCheck(count(array_filter($factory->assets(), fn($row) => $row['exists'])) === 60, 'Initial verified catalog');
    $file = $manifest['catalog'][0]['file'];
    $bytes = (string)file_get_contents($directory . '/' . $file);
    file_put_contents($directory . '/' . $file, $bytes . 'changed');
    requireCheck(getimagesize($directory . '/' . $file)[0] === 4200, 'Same-size stale PNG test fixture');
    requireCheck(!$factory->assets()[0]['exists'], 'Tampered same-size PNG must never be downloadable');
    file_put_contents($directory . '/' . $file, $bytes);
    $manifest['version']--;
    file_put_contents($directory . '/manifest.json', json_encode($manifest, JSON_THROW_ON_ERROR));
    requireCheck(!array_filter($factory->assets(), fn($row) => $row['exists']), 'Old manifest must fail closed');
    $broken = new LogoFactory($directory, '/nonexistent-uppercase-font.ttf');
    try { $broken->generateAll(); throw new RuntimeException('Expected regeneration failure'); }
    catch (RuntimeException $error) {
        requireCheck($error->getMessage() !== 'Expected regeneration failure', 'Regeneration must actually fail');
    }
    requireCheck(!array_filter($broken->assets(), fn($row) => $row['exists']), 'Failure must not expose stale PNGs');
    file_put_contents($directory . '/manifest.json', $original);
    requireCheck(count(array_filter($factory->assets(), fn($row) => $row['exists'])) === 60, 'Verified assets restored');
    echo "PASS: all 60 verified assets available; same-size mutation, old manifest and failed regeneration disable stale downloads.\n";
} finally {
    foreach (glob($directory . '/*') as $file) unlink($file);
    foreach (glob($directory . '/.*') as $file) if (is_file($file)) unlink($file);
    rmdir($directory);
}
