<?php
declare(strict_types=1);

// This service is callable from PHP/CLI, never an unauthenticated HTTP generator.
if (PHP_SAPI !== 'cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    http_response_code(404);
    exit;
}

final class LogoFactory
{
    public const VERSION = 1;
    public const WIDTH = 4200;
    public const DPI = 300;
    private const BRANDS = [
        'szakmester' => ['Szak', 'Mester'],
        'beraber' => ['Bera', 'Ber'],
        'manitaspro' => ['Manitas', 'Pro'],
    ];
    private string $directory;
    private string $font;

    public function __construct(?string $directory = null, ?string $font = null)
    {
        $this->directory = $directory ?? dirname(__DIR__) . '/assets/logos';
        $this->font = $font ?? __DIR__ . '/fonts/DejaVuSans-Bold.ttf';
    }

    public static function catalog(): array
    {
        $rows = [];
        foreach (self::BRANDS as $id => $words) {
            foreach ([false, true] as $slogan) {
                foreach (['dark', 'light'] as $variant) {
                    $rows[] = [
                        'file' => $id . ($slogan ? '_slogan' : '') . '_' . $variant . '.png',
                        'brand' => implode('', $words),
                        'pack' => $slogan ? 'slogan' : $variant,
                        'variant' => $variant,
                        'slogan' => $slogan,
                        'width' => self::WIDTH,
                        'height' => $slogan ? 1560 : 1200,
                        'dpi' => self::DPI,
                        'colors' => $variant === 'dark'
                            ? ['#FFFFFF', '#F97316'] : ['#F97316', '#1E3A8A'],
                    ];
                }
            }
        }
        return $rows;
    }

    public function assets(string $baseUrl = '../assets/logos/'): array
    {
        $rows = [];
        foreach (self::catalog() as $row) {
            $file = $this->directory . '/' . $row['file'];
            $size = !is_link($file) && is_file($file) ? @getimagesize($file) : false;
            $row['exists'] = $size && $size[0] === $row['width']
                && $size[1] === $row['height'] && $size[2] === IMAGETYPE_PNG;
            $row['bytes'] = $row['exists'] ? filesize($file) : 0;
            $row['url'] = rtrim($baseUrl, '/') . '/' . $row['file']
                . ($row['exists'] ? '?v=' . substr(hash_file('sha256', $file), 0, 12) : '');
            $rows[] = $row;
        }
        return $rows;
    }

    private function current(): bool
    {
        $file = $this->directory . '/manifest.json';
        if (is_link($file) || !is_file($file) || !is_file($this->font) || is_link($this->font)) return false;
        $manifest = json_decode((string)file_get_contents($file), true);
        if (!is_array($manifest) || ($manifest['version'] ?? null) !== self::VERSION
            || ($manifest['fontSha256'] ?? '') !== hash_file('sha256', $this->font)) return false;
        foreach (self::catalog() as $row) {
            $path = $this->directory . '/' . $row['file'];
            if (!is_file($path) || is_link($path)
                || ($manifest['files'][$row['file']] ?? '') !== hash_file('sha256', $path)) return false;
        }
        return true;
    }

    /** Generate all twelve canonical PNGs, or verify and reuse the existing set. */
    public function generateAll(bool $force = false): array
    {
        if (is_link($this->directory) || (!is_dir($this->directory)
            && !mkdir($this->directory, 0755, true) && !is_dir($this->directory))) {
            throw new RuntimeException('A logótár nem írható vagy nem biztonságos.');
        }
        $lockPath = $this->directory . '/.generation.lock';
        if (is_link($lockPath)) throw new RuntimeException('Hibás logótár-zárolás.');
        $lock = fopen($lockPath, 'c+b');
        if (!$lock) throw new RuntimeException('A logótár nem zárolható.');
        try {
            if (!flock($lock, LOCK_EX)) throw new RuntimeException('A logótár foglalt.');
            if (!$force && $this->current()) return $this->assets();
            if (!extension_loaded('gd') || !function_exists('imagettftext')
                || !function_exists('imageresolution')) {
                throw new RuntimeException('A generáláshoz PHP GD és FreeType támogatás szükséges.');
            }
            if (!is_file($this->font) || is_link($this->font)) {
                throw new RuntimeException('A mellékelt betűtípus nem elérhető.');
            }
            $size = 500;
            while ($size > 80) {
                $fits = true;
                foreach (self::BRANDS as $words) {
                    $box = $this->bounds(implode('', $words), $size);
                    if ($box['width'] > self::WIDTH - 480 || $box['height'] > 720) $fits = false;
                }
                if ($fits) break;
                $size -= 2;
            }
            $staged = [];
            try {
                foreach (self::catalog() as $row) {
                    $target = $this->directory . '/' . $row['file'];
                    if (is_link($target)) throw new RuntimeException('Hibás logófájl.');
                    $tmp = tempnam($this->directory, '.logo-');
                    if (!$tmp) throw new RuntimeException('Ideiglenes kép nem hozható létre.');
                    $staged[$target] = $tmp;
                    $this->render($row, $size, $tmp);
                }
                $hashes = [];
                foreach ($staged as $target => $tmp) {
                    if (!rename($tmp, $target)) throw new RuntimeException('A logó nem menthető.');
                    chmod($target, 0644);
                    $hashes[basename($target)] = hash_file('sha256', $target);
                }
                $manifest = json_encode([
                    'version' => self::VERSION,
                    'fontSha256' => hash_file('sha256', $this->font),
                    'files' => $hashes,
                ], JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR);
                $meta = tempnam($this->directory, '.manifest-');
                if (!$meta) throw new RuntimeException('A logójegyzék nem készíthető el.');
                $staged[$this->directory . '/manifest.json'] = $meta;
                if (file_put_contents($meta, $manifest) !== strlen($manifest)
                    || !rename($meta, $this->directory . '/manifest.json')) {
                    throw new RuntimeException('A logójegyzék nem menthető.');
                }
                chmod($this->directory . '/manifest.json', 0644);
            } finally {
                foreach ($staged as $tmp) if (is_file($tmp)) unlink($tmp);
            }
            return $this->assets();
        } finally {
            flock($lock, LOCK_UN);
            fclose($lock);
        }
    }

    private function bounds(string $text, int $size): array
    {
        $b = imagettfbbox($size, 0, $this->font, $text);
        if ($b === false) throw new RuntimeException('A betűméret nem számítható ki.');
        $xs = [$b[0], $b[2], $b[4], $b[6]];
        $ys = [$b[1], $b[3], $b[5], $b[7]];
        return ['left' => min($xs), 'top' => min($ys), 'width' => max($xs)-min($xs), 'height' => max($ys)-min($ys)];
    }

    private function color(GdImage $image, string $hex): int
    {
        return imagecolorallocatealpha($image, hexdec(substr($hex, 1, 2)),
            hexdec(substr($hex, 3, 2)), hexdec(substr($hex, 5, 2)), 0);
    }

    private function render(array $row, int $fontSize, string $file): void
    {
        $id = strstr($row['file'], '_', true);
        $words = self::BRANDS[$id];
        $image = imagecreatetruecolor($row['width'], $row['height']);
        if (!$image) throw new RuntimeException('A kép nem hozható létre.');
        try {
            imagealphablending($image, false);
            imagesavealpha($image, true);
            // Clear to fully transparent pixels: never paint an opaque background.
            imagefill($image, 0, 0, imagecolorallocatealpha($image, 0, 0, 0, 127));
            imagealphablending($image, true);
            $whole = $this->bounds(implode('', $words), $fontSize);
            $first = $this->bounds($words[0], $fontSize);
            $second = $this->bounds($words[1], $fontSize);
            $sloganSize = (int)round($fontSize * .22);
            $slogan = $this->bounds('DOLGOZZUNK ÖSSZE!', $sloganSize);
            $blockHeight = $whole['height'] + ($row['slogan'] ? 80 + $slogan['height'] : 0);
            $x = (int)round(($row['width']-$whole['width'])/2);
            $top = (int)round(($row['height']-$blockHeight)/2);
            $baseline = $top-$whole['top'];
            if (imagettftext($image, $fontSize, 0, $x-$first['left'], $baseline,
                $this->color($image, $row['colors'][0]), $this->font, $words[0]) === false
                || imagettftext($image, $fontSize, 0,
                    $x+$whole['width']-$second['width']-$second['left'], $baseline,
                    $this->color($image, $row['colors'][1]), $this->font, $words[1]) === false) {
                throw new RuntimeException('A márkanév nem rajzolható ki.');
            }
            if ($row['slogan']) {
                $sx = (int)round(($row['width']-$slogan['width'])/2)-$slogan['left'];
                $sy = $top+$whole['height']+80-$slogan['top'];
                if (imagettftext($image, $sloganSize, 0, $sx, $sy,
                    $this->color($image, $row['colors'][1]), $this->font, 'DOLGOZZUNK ÖSSZE!') === false) {
                    throw new RuntimeException('A szlogen nem rajzolható ki.');
                }
            }
            imageresolution($image, self::DPI, self::DPI);
            if (!imagepng($image, $file, 9)) throw new RuntimeException('A PNG nem menthető.');
        } finally {
            imagedestroy($image);
        }
    }
}

if (PHP_SAPI === 'cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    try {
        $paths = array_values(array_filter(array_slice($argv, 1), static fn($arg) => !str_starts_with($arg, '--')));
        $factory = new LogoFactory($paths[0] ?? null, $paths[1] ?? null);
        $rows = $factory->generateAll(in_array('--force', $argv, true));
        echo count($rows) . " transparent PNG logos verified/generated; 4200px, 300dpi.\n";
    } catch (Throwable $e) {
        fwrite(STDERR, $e->getMessage() . "\n");
        exit(1);
    }
}
