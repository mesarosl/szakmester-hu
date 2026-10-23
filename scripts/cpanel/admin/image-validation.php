<?php
declare(strict_types=1);

/**
 * Validate bytes, never the browser's MIME type or original filename.
 * Existing GIF uploads remain GIFs; this does not flatten animated images.
 */
function cpanelValidatedImageExtension(string $temporary, int $maxBytes): string
{
    $size = is_file($temporary) ? filesize($temporary) : false;
    if ($size === false || $size < 1 || $size > $maxBytes) {
        throw new InvalidArgumentException('A képfájl üres vagy túl nagy.');
    }
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($temporary);
    $extensions = [
        'image/jpeg' => 'jpg', 'image/png' => 'png',
        'image/webp' => 'webp', 'image/gif' => 'gif',
    ];
    if (!isset($extensions[$mime])) {
        throw new InvalidArgumentException('Nem engedélyezett képfájl.');
    }
    $info = @getimagesize($temporary);
    if (!$info || $info[0] < 1 || $info[1] < 1 || $info[0] > 12000
        || $info[1] > 12000 || $info[0] * $info[1] > 24000000
        || ($info['mime'] ?? '') !== $mime) {
        throw new InvalidArgumentException('Hibás vagy túl nagy felbontású kép.');
    }
    $bytes = file_get_contents($temporary);
    if ($bytes === false || preg_match('/<\?php\b|<\?=[\x09\x0a\x0d\x20-\x7e]{1,2048}(?:\?>|$)/i', $bytes)) {
        throw new InvalidArgumentException('A képfájl tiltott programkódot tartalmaz.');
    }
    if (!function_exists('imagecreatefromstring')) {
        throw new RuntimeException('A biztonságos képfeldolgozás nem érhető el.');
    }
    $image = @imagecreatefromstring($bytes);
    if ($image === false) {
        throw new InvalidArgumentException('A kép nem dolgozható fel.');
    }
    imagedestroy($image);
    return $extensions[$mime];
}
