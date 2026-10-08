<?php
declare(strict_types=1);
require_once __DIR__ . '/ImageOptimizer.php';
// Internal server process only: metadata arrives on stdin, never in shell arguments.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
try {
    $input = json_decode((string)stream_get_contents(STDIN, 65537), true, 32, JSON_THROW_ON_ERROR);
    if (!is_array($input)) throw new InvalidArgumentException('Invalid optimizer request.');
    $context = ImageOptimizer::context($input['record'], $input['countries']);
    $filename = ImageOptimizer::filename($input['role'], $context);
    $bytes = ImageOptimizer::encode($input['source']);
    $folder = realpath($input['directory']);
    if ($folder === false || is_link($input['directory'])) throw new RuntimeException('Invalid image directory.');
    $temporary = tempnam($folder, '.image-');
    if ($temporary === false) throw new RuntimeException('Image storage unavailable.');
    try {
        if (file_put_contents($temporary, $bytes) !== strlen($bytes)) throw new RuntimeException('Cannot save image.');
        chmod($temporary, 0640);
        if (!rename($temporary, $folder.'/'.$filename)) throw new RuntimeException('Cannot activate image.');
    } finally { if (is_file($temporary)) unlink($temporary); }
    echo json_encode(['filename'=>$filename], JSON_THROW_ON_ERROR);
} catch (Throwable $e) { fwrite(STDERR, "Image processing failed.\n"); exit(1); }
