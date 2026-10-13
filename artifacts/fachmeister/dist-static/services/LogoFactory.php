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
    /** Separate product pipeline; print logos retain their existing format and quality. */
    public static function productImages(array $files,string $directory,string $type,string $category,string $title): array
    {
        require_once __DIR__.'/PremiumShopMedia.php';
        return PremiumShopMedia::uploads($files,$directory,$type,$category,$title);
    }

    public const VERSION = 7;
    public const WIDTH = 4200;
    public const DPI = 300;
    public const FABRICS = [
        'WHITE' => ['label' => 'Weiß', 'background' => '#FFFFFF', 'variant' => 'light'],
        'GREEN' => ['label' => 'Grün', 'background' => '#166534', 'variant' => 'dark'],
        'BLUE' => ['label' => 'Blau', 'background' => '#1E3A8A', 'variant' => 'dark'],
        'GREY' => ['label' => 'Grau', 'background' => '#808080', 'variant' => 'dark'],
        'BLACK' => ['label' => 'Fekete', 'background' => '#000000', 'variant' => 'dark'],
        'YELLOW' => ['label' => 'Gelb', 'background' => '#FACC15', 'variant' => 'light'],
        'ORANGE' => ['label' => 'Orange', 'background' => '#F97316', 'variant' => 'orange'],
    ];
    private const CONTEXTS = [
        'szakmester' => ['szakmester.hu', ''],
        'mojmajstor' => ['mojmajstor.eu', ''],
        'fachmeister' => ['fachmeister.eu', ''],
        // Canonical Dutch brand and domain: WERKBIJONS / werkbijons.eu.
        'werkbijons' => ['werkbijons.eu', ''],
        'masterbun' => ['masterbun.ro', ''],
        'dobrymistrz' => ['dobrymistrz.pl', ''],
        'mastrolavoro' => ['mastrolavoro.it', ''],
        'beraber' => ['beraber.eu', ''],
        'manitaspro' => ['manitaspro.eu', ''],
        'mojmajstor_hr' => ['mojmajstor.hr', ''],
        'mojmajstor_rs' => ['mojmajstor.rs', ''],
        'fachmeister_at' => ['fachmeister.eu', '/at'],
    ];
    private string $directory;
    private string $font;
    private string $scriptFont;
    private ?array $context;

    public function __construct(?string $directory = null, ?string $font = null, ?string $host = null, string $route = '')
    {
        $this->directory = $directory ?? dirname(__DIR__) . '/assets/logos';
        $this->font = $font ?? __DIR__ . '/fonts/Inter-Black.ttf';
        $this->scriptFont = __DIR__ . '/fonts/Caveat.ttf';
        $this->context = $host !== null ? SloganEngine::forHost($host, $route)
            : (PHP_SAPI === 'cli' ? null : SloganEngine::active());
    }

    public static function catalog(?string $host = null, string $route = ''): array
    {
        $rows = [];
        $active = $host !== null ? SloganEngine::forHost($host, $route) : null;
        foreach (self::CONTEXTS as $id => [$destination, $destinationRoute]) {
            $localized = SloganEngine::forHost($destination, $destinationRoute);
            if ($active && ($active['brand'] !== $localized['brand']
                || $active['language'] !== $localized['language'])) continue;
            if ($active && $active['language'] === 'sr-Latn'
                && $destination !== ($active['host'] === 'mojmajstor.eu' ? 'mojmajstor.eu' : 'mojmajstor.rs')) continue;
            SloganEngine::assertUppercase($localized['brand']);
            SloganEngine::assertUppercase($localized['slogan']);
            foreach ([false, true] as $slogan) {
                foreach ($slogan ? ['dark', 'light', 'orange'] : ['dark', 'light'] as $variant) {
                    $rows[] = [
                        'file' => $variant === 'orange' ? $id . '_on_orange_fabric.png'
                            : $id . ($slogan ? '_slogan' : '') . '_' . $variant . '.png',
                        'brand' => $localized['brand'],
                        'brandParts' => $localized['brandParts'],
                        'domain' => ($active ?? $localized)['domainLabel'],
                        'host' => $active['host'] ?? $destination,
                        'route' => $destinationRoute,
                        'language' => $localized['language'],
                        'sloganText' => $localized['logoSlogan'],
                        'symbol' => '®',
                        'pack' => $variant === 'orange' ? 'orange' : ($slogan ? 'slogan' : $variant),
                        'variant' => $variant,
                        'slogan' => $slogan,
                        'width' => self::WIDTH,
                        'height' => $slogan ? 1560 : 1200,
                        'dpi' => self::DPI,
                        'colors' => $variant === 'orange' ? ['#000000', '#FFFFFF'] : ($variant === 'dark'
                            ? ['#FFFFFF', '#F97316'] : ['#F97316', '#1E3A8A']),
                        'fabricColors' => $slogan ? array_keys(array_filter(self::FABRICS,
                            static fn($fabric) => $fabric['variant'] === $variant)) : [],
                    ];
                }
            }
        }
        return $rows;
    }

    private function selectedCatalog(): array
    {
        // Preserve the full existing central HU library; other nodes use their
        // own native host context, never the Hungarian admin's slogan.
        return !$this->context || $this->context['brand'] === 'SZAKMESTER'
            ? self::catalog() : self::catalog($this->context['host'],
                $this->context['language'] === 'de-AT' ? '/at' : '');
    }

    private function central(): bool
    {
        return !$this->context || $this->context['brand'] === 'SZAKMESTER';
    }

    public function assets(string $baseUrl = '../assets/logos/'): array
    {
        $rows = [];
        $manifestPath = $this->directory . '/manifest.json';
        $manifest = !is_link($manifestPath) && is_file($manifestPath)
            ? json_decode((string)file_get_contents($manifestPath), true) : null;
        $verifiedRows = [];
        if (is_array($manifest) && ($manifest['version'] ?? null) === self::VERSION) {
            foreach ($manifest['catalog'] ?? [] as $candidate) {
                if (is_array($candidate) && isset($candidate['file'])) $verifiedRows[$candidate['file']] = $candidate;
            }
        }
        foreach ($this->selectedCatalog() as $row) {
            $file = $this->directory . '/' . $row['file'];
            $size = !is_link($file) && is_file($file) ? @getimagesize($file) : false;
            $validMetadata = ($verifiedRows[$row['file']] ?? null) === $row;
            $validHash = $size && ($manifest['files'][$row['file']] ?? null) === hash_file('sha256', $file);
            $row['exists'] = $validMetadata && $validHash && $size && $size[0] === $row['width']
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
        foreach ($this->selectedCatalog() as $row) {
            $path = $this->directory . '/' . $row['file'];
            if (!is_file($path) || is_link($path)
                || ($manifest['files'][$row['file']] ?? '') !== hash_file('sha256', $path)) return false;
        }
        if (($manifest['catalog'] ?? null) !== $this->selectedCatalog()) return false;
        foreach ($this->central() ? ['szakmester_footer_approved.png', 'approved-footer.json'] : [] as $alias) {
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
            throw new RuntimeException('Das Logoverzeichnis ist nicht beschreibbar oder unsicher.');
        }
        $lockPath = $this->directory . '/.generation.lock';
        if (is_link($lockPath)) throw new RuntimeException('Fehlerhafte Sperrung des Logoverzeichnisses.');
        $lock = fopen($lockPath, 'c+b');
        if (!$lock) throw new RuntimeException('Das Logoverzeichnis kann nicht gesperrt werden.');
        try {
            if (!flock($lock, LOCK_EX)) throw new RuntimeException('Das Logoverzeichnis ist belegt.');
            if (!$force && $this->current()) return $this->assets();
            if (!extension_loaded('gd') || !function_exists('imagettftext')
                || !function_exists('imageresolution')) {
                throw new RuntimeException('Für die Generierung sind PHP GD- und FreeType-Unterstützung erforderlich.');
            }
            if (!is_file($this->font) || is_link($this->font)
                || !is_file($this->scriptFont) || is_link($this->scriptFont)) {
                throw new RuntimeException('Die beigefügte Schriftart ist nicht verfügbar.');
            }
            $size = 500;
            while ($size > 80) {
                $fits = true;
                foreach (self::catalog() as $row) {
                    $box = $this->bounds($row['brand'], $size);
                    if ($box['width'] > self::WIDTH - 480 || $box['height'] > 720) $fits = false;
                }
                if ($fits) break;
                $size -= 2;
            }
            $staged = [];
            try {
                foreach ($this->selectedCatalog() as $row) {
                    $target = $this->directory . '/' . $row['file'];
                    if (is_link($target)) throw new RuntimeException('Fehlerhafte Logodatei.');
                    $tmp = tempnam($this->directory, '.logo-');
                    if (!$tmp) throw new RuntimeException('Ein temporäres Bild kann nicht erstellt werden.');
                    $staged[$target] = $tmp;
                    $this->render($row, $size, $tmp);
                }
                if ($this->central()) {
                // Keep the existing original-logo download, but never leave its old ™ bitmap.
                $approved = tempnam($this->directory, '.approved-');
                if (!$approved || !copy($staged[$this->directory . '/szakmester_dark.png'], $approved)) {
                    throw new RuntimeException('Das Originallogo kann nicht aktualisiert werden.');
                }
                $staged[$this->directory . '/szakmester_footer_approved.png'] = $approved;
                $approvedMeta = tempnam($this->directory, '.approved-meta-');
                if (!$approvedMeta) throw new RuntimeException('Das Verzeichnis des Originallogos ist nicht beschreibbar.');
                file_put_contents($approvedMeta, json_encode([
                    'file' => 'szakmester_footer_approved.png', 'symbol' => '®',
                    'sourceUrl' => 'https://www.szakmester.hu/',
                    'width' => self::WIDTH, 'height' => 1200, 'density' => self::DPI,
                    'sha256' => hash_file('sha256', $approved),
                    'typography' => ['family' => 'Inter', 'firstWeight' => 900, 'secondWeight' => 900],
                ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
                $staged[$this->directory . '/approved-footer.json'] = $approvedMeta;
                }
                $hashes = [];
                foreach ($staged as $target => $tmp) {
                    if (!rename($tmp, $target)) throw new RuntimeException('Das Logo kann nicht gespeichert werden.');
                    chmod($target, 0644);
                    $hashes[basename($target)] = hash_file('sha256', $target);
                }
                $manifest = json_encode([
                    'version' => self::VERSION,
                    'fontSha256' => hash_file('sha256', $this->font),
                    'scriptFontSha256' => hash_file('sha256', $this->scriptFont),
                    'catalog' => $this->selectedCatalog(),
                    'files' => $hashes,
                ], JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR);
                $meta = tempnam($this->directory, '.manifest-');
                if (!$meta) throw new RuntimeException('Das Logoverzeichnis kann nicht erstellt werden.');
                $staged[$this->directory . '/manifest.json'] = $meta;
                if (file_put_contents($meta, $manifest) !== strlen($manifest)
                    || !rename($meta, $this->directory . '/manifest.json')) {
                    throw new RuntimeException('Das Logoverzeichnis kann nicht gespeichert werden.');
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
        if ($b === false) throw new RuntimeException('Die Schriftgröße kann nicht berechnet werden.');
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
        $words = $row['brandParts'];
        $image = imagecreatetruecolor($row['width'], $row['height']);
        if (!$image) throw new RuntimeException('Das Bild kann nicht erstellt werden.');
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
            $sloganOffset = $row['variant'] === 'orange' ? 24 : -10;
            $blockHeight = $whole['height'] + ($row['slogan'] ? $slogan['height'] + $sloganOffset : 0)
                + ($row['domain'] ? $domain['height'] + 35 : 0);
            $x = (int)round(($row['width']-$whole['width'])/2);
            $top = (int)round(($row['height']-$blockHeight)/2);
            $baseline = $top-$whole['top'];
            if (imagettftext($image, $fontSize, 0, $x-$first['left'], $baseline,
                $this->color($image, $row['colors'][0]), $this->font, $words[0]) === false
                || imagettftext($image, $fontSize, 0,
                    $x+$whole['width']-$second['width']-$second['left'], $baseline,
                    $this->color($image, $row['colors'][1]), $this->font, $words[1]) === false) {
                throw new RuntimeException('Der Markenname kann nicht dargestellt werden.');
            }
            $symbolSize = (int)round($fontSize * .27);
            $symbol = $this->bounds('®', $symbolSize);
            imagettftext($image, $symbolSize, 0, $x + $whole['width'] + 22,
                $top - $symbol['top'], $this->color($image, $row['colors'][0]), $this->font, '®');
            if ($row['domain']) {
                imagettftext($image, $domainSize, 0, $x - $domain['left'],
                    $top + $blockHeight - $domain['height'] - $domain['top'],
                    $this->color($image, $row['variant'] === 'orange' ? '#000000'
                        : ($row['variant'] === 'dark' ? '#D9E3F1' : '#1E3A8A')),
                    $this->font, $row['domain']);
            }
            if ($row['slogan']) {
                $sx = (int)round(($row['width']-$slogan['width'])/2)-$slogan['left'];
                // The handwriting overlaps only the lower edge, not the letter bodies.
                $sy = $top+$whole['height']+$sloganOffset-$slogan['top'];
                $outline = $this->color($image, $row['variant'] === 'dark' ? '#102448' : '#FFFFFF');
                foreach ($row['variant'] === 'orange' ? [] : [[-2,0],[2,0],[0,-2],[0,2]] as $offset) {
                    imagettftext($image, $sloganSize, 0, $sx+$offset[0], $sy+$offset[1],
                        $outline, $this->scriptFont, $row['sloganText']);
                }
                if (imagettftext($image, $sloganSize, 0, $sx, $sy,
                    $this->color($image, $row['variant'] === 'orange' ? '#000000'
                        : ($row['variant'] === 'dark' ? '#FACC15' : '#B8860B')),
                    $this->scriptFont, $row['sloganText']) === false) {
                    throw new RuntimeException('Der Slogan kann nicht dargestellt werden.');
                }
            }
            imageresolution($image, self::DPI, self::DPI);
            if (!imagepng($image, $file, 9)) throw new RuntimeException('Die PNG-Datei kann nicht gespeichert werden.');
        } finally {
            imagedestroy($image);
        }
    }
}

if (PHP_SAPI === 'cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === __FILE__) {
    try {
        $paths = array_values(array_filter(array_slice($argv, 1), static fn($arg) => !str_starts_with($arg, '--')));
        $hostOption = array_values(array_filter($argv, static fn($arg) => str_starts_with($arg, '--host=')));
        $routeOption = array_values(array_filter($argv, static fn($arg) => str_starts_with($arg, '--route=')));
        $factory = new LogoFactory($paths[0] ?? null, $paths[1] ?? null,
            isset($hostOption[0]) ? substr($hostOption[0], 7) : null,
            isset($routeOption[0]) ? substr($routeOption[0], 8) : '');
        $rows = $factory->generateAll(in_array('--force', $argv, true));
        echo count($rows) . " transparent PNG logos verified/generated; 4200px, 300dpi.\n";
    } catch (Throwable $e) {
        fwrite(STDERR, $e->getMessage() . "\n");
        exit(1);
    }
}
