<?php
declare(strict_types=1);
require_once __DIR__ . '/../cpanel/admin/image-validation.php';
$directory = sys_get_temp_dir() . '/image-security-test-' . bin2hex(random_bytes(8));
mkdir($directory, 0700);
$count = 0;
function expectImage(string $bytes, ?string $extension): void {
    global $directory, $count;
    $file = $directory . '/input-' . $count++;
    file_put_contents($file, $bytes);
    try {
        $actual = cpanelValidatedImageExtension($file, 1024 * 1024);
        if ($extension === null || $actual !== $extension) throw new RuntimeException('Unexpected acceptance');
    } catch (InvalidArgumentException) {
        if ($extension !== null) throw new RuntimeException('Unexpected rejection');
    }
}
try {
    expectImage('', null);
    expectImage('<?php echo "not an image";', null);
    expectImage('<svg xmlns="http://www.w3.org/2000/svg"></svg>', null);
    $image = imagecreatetruecolor(2, 2);
    foreach (['png' => 'imagepng', 'jpg' => 'imagejpeg', 'gif' => 'imagegif', 'webp' => 'imagewebp'] as $extension => $encoder) {
        ob_start();
        $encoder($image);
        $bytes = ob_get_clean();
        expectImage($bytes, $extension);
        expectImage($bytes . '<?php echo 1;', null);
    }
    expectImage(str_repeat('x', 1024 * 1024 + 1), null);
    imagedestroy($image);
    echo "$count image security checks passed\n";
} finally {
    foreach (glob($directory . '/*') as $file) unlink($file);
    rmdir($directory);
}
