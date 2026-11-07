<?php
// Shared validation for administrator uploads and public article rendering.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function articleYouTubeId(string $url): ?string {
    $url = trim($url);
    if ($url === '' || strlen($url) > 500) return null;
    if (str_starts_with($url, 'www.youtube.com/') || str_starts_with($url, 'youtu.be/')) $url = 'https://' . $url;
    $parts = parse_url($url);
    if (!is_array($parts) || strtolower((string)($parts['scheme'] ?? '')) !== 'https'
        || isset($parts['user']) || isset($parts['pass']) || isset($parts['port'])) return null;
    $host = strtolower((string)($parts['host'] ?? ''));
    $path = (string)($parts['path'] ?? '');
    $id = null;
    if (in_array($host, ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'], true)) {
        if ($path === '/watch') {
            parse_str((string)($parts['query'] ?? ''), $params);
            $id = $params['v'] ?? null;
        } elseif (preg_match('~^/(?:shorts|embed|live)/([a-zA-Z0-9_-]{11})/?$~D', $path, $match)) {
            $id = $match[1];
        }
    } elseif ($host === 'youtu.be' && preg_match('~^/([a-zA-Z0-9_-]{11})/?$~D', $path, $match)) {
        $id = $match[1];
    }
    return is_string($id) && preg_match('/^[a-zA-Z0-9_-]{11}$/D', $id) ? $id : null;
}

function articleSafeLinkUrl(string $url): ?string {
    $url = trim($url);
    if ($url === '' || strlen($url) > 500 || preg_match('/[\x00-\x20\x7f]/', $url)) return null;
    if ($url[0] === '/') {
        return str_starts_with($url, '//') || str_contains($url, '..') ? null : $url;
    }
    $parts = parse_url($url);
    return is_array($parts) && strtolower((string)($parts['scheme'] ?? '')) === 'https'
        && !empty($parts['host']) && !isset($parts['user']) && !isset($parts['pass'])
        && !isset($parts['port']) ? $url : null;
}

function articleSafeImageUrl(string $url): ?string {
    $url = trim($url);
    if (strlen($url) > 1000 || !filter_var($url, FILTER_VALIDATE_URL)) return null;
    $parts = parse_url($url);
    return is_array($parts) && strtolower((string)($parts['scheme'] ?? '')) === 'https'
        && !empty($parts['host']) && !isset($parts['user']) && !isset($parts['pass'])
        && !isset($parts['port']) ? $url : null;
}

function saveArticleWebp(array $upload, string $newName): string {
    $error = (int)($upload['error'] ?? UPLOAD_ERR_NO_FILE);
    if ($error !== UPLOAD_ERR_OK) {
        throw new RuntimeException(in_array($error, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)
            ? 'A kép túllépi a szerver feltöltési korlátját.'
            : 'A kép feltöltése nem sikerült.');
    }
    $tmp = $upload['tmp_name'] ?? '';
    if (!is_string($tmp) || !is_uploaded_file($tmp) || (int)($upload['size'] ?? 0) < 1
        || (int)$upload['size'] > 8 * 1024 * 1024) {
        throw new RuntimeException('Csak érvényes, legfeljebb 8 MB méretű képet tölthet fel.');
    }
    $newName = trim($newName);
    $slug = strtolower(trim(preg_replace('/[^a-z0-9]+/i', '-', iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $newName) ?: ''), '-'));
    $original = pathinfo((string)($upload['name'] ?? ''), PATHINFO_FILENAME);
    $originalSlug = strtolower(trim(preg_replace('/[^a-z0-9]+/i', '-', iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $original) ?: ''), '-'));
    if ($newName === '' || !preg_match('/^[a-z0-9][a-z0-9-]{2,59}$/D', $slug) || $slug === $originalSlug) {
        throw new RuntimeException('Adjon a feltöltött képnek egy új, az eredetitől eltérő nevet (legalább 3 betű vagy szám).');
    }
    if (!function_exists('imagewebp') || !function_exists('imagecreatetruecolor')) {
        throw new RuntimeException('A szerveren a WebP képfeldolgozás nem érhető el; a cikk nem lett mentve.');
    }
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp);
    $info = @getimagesize($tmp);
    if (!is_array($info) || !in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true)
        || ($info['mime'] ?? '') !== $mime || $info[0] < 1 || $info[1] < 1
        || $info[0] * $info[1] > 8000000) {
        throw new RuntimeException('Csak valódi JPG, PNG vagy WebP kép tölthető fel, legfeljebb 8 millió képponttal.');
    }
    $source = match ($mime) {
        'image/jpeg' => @imagecreatefromjpeg($tmp),
        'image/png' => @imagecreatefrompng($tmp),
        default => @imagecreatefromwebp($tmp),
    };
    if (!$source) throw new RuntimeException('A kép nem dolgozható fel.');
    try {
        if ($mime === 'image/jpeg' && function_exists('exif_read_data')) {
            $orientation = @exif_read_data($tmp)['Orientation'] ?? 1;
            if (in_array($orientation, [3, 6, 8], true)) {
                $rotated = @imagerotate($source, [3 => 180, 6 => -90, 8 => 90][$orientation], 0);
                if ($rotated) { imagedestroy($source); $source = $rotated; }
            }
        }
        $width = imagesx($source); $height = imagesy($source);
        $scale = min(1, 1400 / $width, 1000 / $height);
        $target = imagecreatetruecolor(max(1, (int)round($width * $scale)), max(1, (int)round($height * $scale)));
        if (!$target) throw new RuntimeException('A kép átméretezése nem sikerült.');
        try {
            imagealphablending($target, false);
            imagesavealpha($target, true);
            imagefill($target, 0, 0, imagecolorallocatealpha($target, 0, 0, 0, 127));
            if (!imagecopyresampled($target, $source, 0, 0, 0, 0, imagesx($target), imagesy($target), $width, $height)) {
                throw new RuntimeException('A kép átméretezése nem sikerült.');
            }
            $dir = __DIR__ . '/../images/tippek/';
            if (!is_dir($dir) && !@mkdir($dir, 0755, true)) throw new RuntimeException('A képmappa nem írható.');
            $path = $dir . $slug . '.webp';
            // Exclusive creation prevents replacing either an older article's image or another editor's upload.
            $file = @fopen($path, 'x+b');
            if ($file === false) throw new RuntimeException('Ez a képfájlnév már foglalt. Adjon meg másik új nevet.');
            $ok = false;
            try {
                foreach ([78, 68, 58, 48] as $quality) {
                    rewind($file); ftruncate($file, 0);
                    if (!imagewebp($target, $file, $quality)) break;
                    fflush($file);
                    if (ftell($file) <= 550000) { $ok = true; break; }
                }
            } finally {
                fclose($file);
                if (!$ok) @unlink($path);
            }
            if (!$ok) throw new RuntimeException('A kép nem tömöríthető 550 KB alá. Próbáljon kisebb képet.');
            @chmod($path, 0644);
            return '/images/tippek/' . $slug . '.webp';
        } finally { imagedestroy($target); }
    } finally { imagedestroy($source); }
}