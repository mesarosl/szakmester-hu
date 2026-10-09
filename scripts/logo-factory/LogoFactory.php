<?php
declare(strict_types=1);

// This service is callable from PHP/CLI, never an unauthenticated HTTP generator.
if (PHP_SAPI !== 'cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    http_response_code(404);
    exit;
}

require_once is_file(__DIR__ . '/SloganEngine.php')
    ? __DIR__ . '/SloganEngine.php' : __DIR__ . '/../slogan-engine/SloganEngine.php';

final class LogoFactory
{
    public const VERSION = 4;
    public const WIDTH = 4200;
    public const DPI = 300;
    private const BRANDS = [
        'szakmester' => ['SZAK', 'MESTER', '.HU', 'hu', 'szakmester.hu'],
        'mojmajstor' => ['MOJ', 'MAJSTOR', '.EU', 'sr-Latn', 'mojmajstor.eu'],
        'fachmeister' => ['FACH', 'MEISTER', '.EU', 'de', 'fachmeister.eu'],
        'werkbijons' => ['WERK', 'BIJONS', '.EU', 'nl', 'werkbijons.eu'],
        'masterbun' => ['MASTER', 'BUN', '.RO', 'ro', 'masterbun.ro'],
        'dobrymistrz' => ['DOBRY', 'MISTRZ', '.PL', 'pl', 'dobrymistrz.pl'],
        'mastrolavoro' => ['MASTRO', 'LAVORO', '.IT', 'it', 'mastrolavoro.it'],
        'beraber' => ['BERA', 'BER', '', 'tr', 'beraber.eu'],
        'manitaspro' => ['MANITAS', 'PRO', '', 'es', 'manitaspro.eu'],
    ];
    private string $directory;
    private string $font;
    private string $scriptFont;

    public function __construct(?string $directory = null, ?string $font = null)
    {
        $this->directory = $directory ?? dirname(__DIR__) . '/assets/logos';
        $this->font = $font ?? __DIR__ . '/fonts/Inter-Black.ttf';
        $this->scriptFont = __DIR__ . '/fonts/Caveat.ttf';
    }

    public static function catalog(): array
    {
        $rows = [];
        foreach (self::BRANDS as $id => $words) {
            $localized = SloganEngine::forHost($words[4]);
            foreach ([false, true] as $slogan) {
                foreach (['dark', 'light'] as $variant) {
                    $rows[] = [
                        'file' => $id . ($slogan ? '_slogan' : '') . '_' . $variant . '.png',
                        'brand' => $words[0] . $words[1],
                        'domain' => $words[2],
                        'language' => $localized['language'],
                        'sloganText' => $localized['slogan'],
                        'symbol' => '®',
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
            || ($manifest['fontSha256'] ?? '') !== hash_file('sha256', $this->font)
            || !is_file($this->scriptFont)
            || ($manifest['scriptFontSha256'] ?? '') !== hash_file('sha256', $this->scriptFont)) return false;
        foreach (self::catalog() as $row) {
            $path = $this->directory . '/' . $row['file'];
            if (!is_file($path) || is_link($path)
                || ($manifest['files'][$row['file']] ?? '') !== hash_file('sha256', $path)) return false;
        }
        if (($manifest['catalog'] ?? null) !== self::catalog()) return false;
        foreach (['szakmester_footer_approved.png', 'approved-footer.json'] as $alias) {
            $path = $this->directory . '/' . $alias;
            if (!is_file($path) || is_link($path)
                || ($manifest['files'][$alias] ?? '') !== hash_file('sha256', $path)) return false;
        }
        return true;
    }

    /** All country wordmarks: uppercase Inter 900; localized gold handwritten companion. */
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
            if (!is_file($this->font) || is_link($this->font)
                || !is_file($this->scriptFont) || is_link($this->scriptFont)) {
                throw new RuntimeException('A mellékelt betűtípus nem elérhető.');
            }
            $size = 500;
            while ($size > 80) {
                $fits = true;
                foreach (self::BRANDS as $words) {
                    $box = $this->bounds($words[0] . $words[1], $size);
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
                // Keep the existing original-logo download, but never leave its old ™ bitmap.
                $approved = tempnam($this->directory, '.approved-');
                if (!$approved || !copy($staged[$this->directory . '/szakmester_dark.png'], $approved)) {
                    throw new RuntimeException('Az eredeti logó nem frissíthető.');
                }
                $staged[$this->directory . '/szakmester_footer_approved.png'] = $approved;
                $approvedMeta = tempnam($this->directory, '.approved-meta-');
                if (!$approvedMeta) throw new RuntimeException('Az eredeti logó jegyzéke nem írható.');
                file_put_contents($approvedMeta, json_encode([
                    'file' => 'szakmester_footer_approved.png', 'symbol' => '®',
                    'sourceUrl' => 'https://www.szakmester.hu/',
                    'width' => self::WIDTH, 'height' => 1200, 'density' => self::DPI,
                    'sha256' => hash_file('sha256', $approved),
                    'typography' => ['family' => 'Inter', 'firstWeight' => 900, 'secondWeight' => 900],
                ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
                $staged[$this->directory . '/approved-footer.json'] = $approvedMeta;
                $hashes = [];
                foreach ($staged as $target => $tmp) {
                    if (!rename($tmp, $target)) throw new RuntimeException('A logó nem menthető.');
                    chmod($target, 0644);
                    $hashes[basename($target)] = hash_file('sha256', $target);
                }
                $manifest = json_encode([
                    'version' => self::VERSION,
                    'fontSha256' => hash_file('sha256', $this->font),
                    'scriptFontSha256' => hash_file('sha256', $this->scriptFont),
                    'catalog' => self::catalog(),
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

    private function bounds(string $text, int $size, ?string $font = null): array
    {
        $b = imagettfbbox($size, 0, $font ?? $this->font, $text);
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
            $whole = $this->bounds($words[0] . $words[1], $fontSize);
            $first = $this->bounds($words[0], $fontSize);
            $second = $this->bounds($words[1], $fontSize);
            $sloganSize = (int)round($fontSize * .49);
            $slogan = $this->bounds($row['sloganText'], $sloganSize, $this->scriptFont);
            while ($slogan['width'] > self::WIDTH - 600 && $sloganSize > 60) {
                $sloganSize -= 2;
                $slogan = $this->bounds($row['sloganText'], $sloganSize, $this->scriptFont);
            }
            $domainSize = (int)round($fontSize * .25);
            $domain = $this->bounds($row['domain'], $domainSize);
            $blockHeight = $whole['height'] + ($row['slogan'] ? $slogan['height'] - 10 : 0)
                + ($row['domain'] ? $domain['height'] + 35 : 0);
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
            $symbolSize = (int)round($fontSize * .27);
            $symbol = $this->bounds('®', $symbolSize);
            imagettftext($image, $symbolSize, 0, $x + $whole['width'] + 22,
                $top - $symbol['top'], $this->color($image, $row['colors'][0]), $this->font, '®');
            if ($row['domain']) {
                imagettftext($image, $domainSize, 0, $x - $domain['left'],
                    $top + $blockHeight - $domain['height'] - $domain['top'],
                    $this->color($image, $row['variant'] === 'dark' ? '#D9E3F1' : '#1E3A8A'),
                    $this->font, $row['domain']);
            }
            if ($row['slogan']) {
                $sx = (int)round(($row['width']-$slogan['width'])/2)-$slogan['left'];
                // The handwriting overlaps only the lower edge, not the letter bodies.
                $sy = $top+$whole['height']-10-$slogan['top'];
                $outline = $this->color($image, $row['variant'] === 'dark' ? '#102448' : '#FFFFFF');
                foreach ([[-2,0],[2,0],[0,-2],[0,2]] as $offset) {
                    imagettftext($image, $sloganSize, 0, $sx+$offset[0], $sy+$offset[1],
                        $outline, $this->scriptFont, $row['sloganText']);
                }
                if (imagettftext($image, $sloganSize, 0, $sx, $sy,
                    $this->color($image, $row['variant'] === 'dark' ? '#FACC15' : '#B8860B'),
                    $this->scriptFont, $row['sloganText']) === false) {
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
