<?php
declare(strict_types=1);
const HC_SOURCE = 'https://www.szakmester.hu';
function hc_public_root(): string { return dirname(__DIR__, 4).'/szakmester.hu/public_html'; }
function hc_private_root(): string { return dirname(__DIR__, 3).'/private-data/hu-copy-preview'; }
function hc_target_root(): string { return dirname(__DIR__, 2); }
function hc_save(string $path, string $bytes): void {
    if (!is_dir(dirname($path))) mkdir(dirname($path), 0700, true);
    $temp = $path.'.next';
    if (file_put_contents($temp, $bytes, LOCK_EX) !== strlen($bytes)) throw new RuntimeException('Private write failed');
    chmod($temp, 0600);
    if (!rename($temp, $path)) throw new RuntimeException('Private promotion failed');
}
function hc_path(string $value): string {
    $value = rawurldecode($value);
    if (str_contains($value, "\0") || str_contains($value, '\\')) throw new RuntimeException('Invalid public path');
    $parts = [];
    foreach (explode('/', $value) as $part) {
        if ($part === '' || $part === '.') continue;
        if ($part === '..') { if (!$parts) throw new RuntimeException('Path escape'); array_pop($parts); }
        else $parts[] = $part;
    }
    return '/'.implode('/', $parts);
}
function hc_revision(): string {
    static $revision;
    if ($revision !== null) return $revision;
    $active = hc_private_root().'/compiled-active.json';
    $compiled = is_file($active) ? json_decode(file_get_contents($active),true) : [];
    $code = hash_file('sha256',__DIR__.'/runtime.js').hash_file('sha256',__FILE__);
    if (is_file(__DIR__.'/front.php')) $code .= hash_file('sha256',__DIR__.'/front.php');
    return $revision = substr(hash('sha256',$code),0,12).'-'.substr($compiled['archive'] ?? 'source',0,12);
}
function hc_asset_url(string $path): string {
    $parts = parse_url($path);
    $p = hc_path($parts['path'] ?? '/');
    return 'https://www.fachmeister.eu/at/_hu-copy/asset'.$p.(isset($parts['query']) ? '?'.$parts['query'].'&' : '?').'__hu_copy='.hc_revision();
}
function hc_js(string $source): string {
    $source = preg_replace('/\b(window|document|self|globalThis)\s*\.\s*location(\s*=(?!=))/',
        '$1.__HU_COPY_LOCATION__.href$2', $source);
    $source = preg_replace('/\b(window|document|self|globalThis)\s*\.\s*location\b/',
        'window.__HU_COPY_LOCATION__', $source);
    // A locally declared location is not a browser global.
    if (!preg_match('/\b(?:var|let|const)\s+location\b|function[^(]*\([^)]*\blocation\b/', $source)) {
        $source = preg_replace('/(?<![\w.$])location\.(href|host|hostname|pathname|search|hash|origin|protocol|port|assign|replace|reload)\b/',
            'window.__HU_COPY_LOCATION__.$1', $source);
    }
    return $source;
}
function hc_css(string $source, string $file): string {
    return preg_replace_callback('/url\(\s*(["\']?)([^)"\']+)\1\s*\)/i', static function(array $m) use ($file): string {
        $url = trim($m[2]);
        if (preg_match('~^(?:data:|#)~i', $url)) return $m[0];
        if (preg_match('~^(?:https?:)?//~i',$url)) {
            if (!preg_match('~^(?:https?:)?//(?:www\.)?szakmester\.hu/~i',$url)) return $m[0];
            $url = preg_replace('~^(?:https?:)?//(?:www\.)?szakmester\.hu~i','',$url);
        }
        $path = str_starts_with($url, '/') ? $url : dirname($file).'/'.$url;
        return 'url("'.hc_asset_url($path).'")';
    }, $source);
}
function hc_http(string $path): array {
    if (!str_starts_with($path, '/') || str_starts_with($path, '//') || strlen($path) > 4096) {
        throw new RuntimeException('Invalid source URL');
    }
    $curl = curl_init(HC_SOURCE.$path);
    curl_setopt_array($curl, [
        CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 6,
        CURLOPT_TIMEOUT => 25, CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
        CURLOPT_USERAGENT => 'Owner-authorized HU public-copy preview',
        CURLOPT_HTTPHEADER => ['Accept: */*'],
    ]);
    $body = curl_exec($curl);
    $status = (int)curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $type = (string)curl_getinfo($curl, CURLINFO_CONTENT_TYPE);
    curl_close($curl);
    if (!is_string($body) || strlen($body) > 16 * 1024 * 1024) throw new RuntimeException('Public source unavailable');
    return [$status, $type, $body];
}
function hc_prepare(): array {
    $private = hc_private_root();
    $configFile = $private.'/release-config.json';
    if (!is_file($configFile)) throw new RuntimeException('Release is not prepared');
    $config = json_decode(file_get_contents($configFile), true, 32, JSON_THROW_ON_ERROR);
    $manifestFile = $private.'/prepared.json';
    if (is_file($manifestFile)) return json_decode(file_get_contents($manifestFile), true, 512, JSON_THROW_ON_ERROR);
    if (hash_file('sha256', hc_public_root().'/index.html') !== $config['sourceHtml']
        || hash_file('sha256', hc_public_root().'/index.php') !== $config['sourcePhp']) {
        throw new RuntimeException('Hungarian source changed after capture');
    }
    $frozen = [];
    $validation = [];
    foreach (['js','css','assets','services/platform-category-ads/ui'] as $folder) {
        $base = hc_public_root().'/'.$folder;
        if (!is_dir($base)) continue;
        $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base, FilesystemIterator::SKIP_DOTS));
        foreach ($iterator as $file) {
            if (!$file->isFile() || $file->isLink() || !preg_match('/\.(?:js|mjs|css)$/i', $file->getFilename())) continue;
            $rel = substr($file->getPathname(), strlen(hc_public_root()) + 1);
            $bytes = file_get_contents($file->getPathname());
            hc_save($private.'/source/'.$rel, $bytes);
            $frozen[] = ['file'=>$rel,'sha256'=>hash('sha256',$bytes)];
            if (preg_match('/\.(?:js|mjs)$/i',$rel)) {
                $code = hc_js($bytes);
                $validation[] = ['file'=>$rel,'sourceSha256'=>hash('sha256',$bytes),
                    'rewrittenSha256'=>hash('sha256',$code),'code'=>$code];
            }
        }
    }
    $backup = [];
    $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator(dirname(__DIR__), FilesystemIterator::SKIP_DOTS));
    foreach ($iterator as $file) {
        if (!$file->isFile() || $file->isLink() || !preg_match('/\.html?$/i', $file->getFilename())) continue;
        $rel = substr($file->getPathname(), strlen(dirname(__DIR__)) + 1);
        if (preg_match('~(?:^|/)(?:_hu-copy|admin|data|uploads|php|private)(?:/|$)~i', $rel)) continue;
        $bytes = file_get_contents($file->getPathname());
        hc_save($private.'/backup/at/'.$rel, $bytes);
        $hash = hash('sha256',$bytes);
        if (hash_file('sha256',$private.'/backup/at/'.$rel) !== $hash) throw new RuntimeException('AT backup verification failed');
        $backup[] = ['file'=>'at/'.$rel,'bytes'=>strlen($bytes),'sha256'=>$hash];
    }
    [$status, $type, $html] = hc_http('/');
    if ($status !== 200 || !str_contains($html, 'hu-job-board-ui.js')) throw new RuntimeException('Incomplete live HU document');
    hc_save($private.'/source-home.html', $html);
    $manifest = ['sourceHtml'=>$config['sourceHtml'], 'sourcePhp'=>$config['sourcePhp'],
        'sourceDocument'=>hash('sha256',$html), 'frozen'=>$frozen, 'oldAtHtml'=>$backup];
    hc_save($private.'/source-js-validation.json.gz', gzencode(json_encode($validation,
        JSON_UNESCAPED_SLASHES|JSON_INVALID_UTF8_SUBSTITUTE|JSON_THROW_ON_ERROR),6));
    hc_save($manifestFile, json_encode($manifest, JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR));
    return $manifest;
}
function hc_activate(array $manifest): void {
    $private = hc_private_root();
    if (!is_file($private.'/activate.json') || is_file($private.'/activated.json')) return;
    $activation = json_decode(file_get_contents($private.'/activate.json'),true,32,JSON_THROW_ON_ERROR);
    $lock = fopen($private.'/activation.lock','c');
    if (!$lock || !flock($lock, LOCK_EX)) throw new RuntimeException('Activation lock unavailable');
    try {
        if (is_file($private.'/activated.json')) return;
        if (hash_file('sha256',hc_target_root().'/.htaccess') !== $activation['routing']) throw new RuntimeException('AT routing changed');
        foreach ($manifest['oldAtHtml'] as $entry) {
            if (!preg_match('~^at/(?!.*(?:^|/)(?:admin|data|uploads|php|private|_hu-copy)/)[a-zA-Z0-9_./%-]+\.html?$~', $entry['file'])) {
                throw new RuntimeException('Unreviewed retirement path');
            }
            if (hash_file('sha256',hc_target_root().'/'.$entry['file']) !== $entry['sha256']
                || hash_file('sha256',$private.'/backup/'.$entry['file']) !== $entry['sha256']) {
                throw new RuntimeException('AT entry changed after backup');
            }
        }
        foreach ($manifest['oldAtHtml'] as $entry) {
            if (!unlink(hc_target_root().'/'.$entry['file'])) throw new RuntimeException('AT entry retirement failed');
        }
        hc_save($private.'/activated.json', json_encode(['retired'=>count($manifest['oldAtHtml']),
            'sourceHtml'=>$manifest['sourceHtml'],'sourcePhp'=>$manifest['sourcePhp']], JSON_THROW_ON_ERROR));
        unlink($private.'/activate.json');
    } finally { flock($lock,LOCK_UN); fclose($lock); }
}
function hc_install_compiled(array $manifest): void {
    $private = hc_private_root();
    if (is_file($private.'/compiled-active.json') || !is_file($private.'/compiled-js.json.gz')) return;
    $lock = fopen($private.'/compiled.lock','c');
    if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException('Compiler lock unavailable');
    try {
        if (is_file($private.'/compiled-active.json')) return;
        $rows = json_decode(gzdecode(file_get_contents($private.'/compiled-js.json.gz')),true,512,JSON_THROW_ON_ERROR);
        $frozen = array_column($manifest['frozen'],'sha256','file');
        foreach ($rows as $row) {
            $extra = in_array($row['file'],['php/content-protection/content-protection.js','php/category-extension/glyphs.js'],true);
            if ((!isset($frozen[$row['file']]) && !$extra) || str_contains($row['file'],'..')
                || ($frozen[$row['file']] ?? hash_file('sha256',hc_public_root().'/'.$row['file'])) !== $row['sourceSha256']
                || hash('sha256',$row['code']) !== $row['sha256']) throw new RuntimeException('Compiled source mismatch');
        }
        foreach ($rows as $row) hc_save($private.'/compiled/'.$row['file'],$row['code']);
        hc_save($private.'/compiled-active.json',json_encode(['scripts'=>count($rows),'archive'=>hash_file('sha256',$private.'/compiled-js.json.gz')],JSON_THROW_ON_ERROR));
    } finally { flock($lock,LOCK_UN); fclose($lock); }
}
function hc_html(string $html, string $documentPath = '/'): string {
    $baseHref = HC_SOURCE.$documentPath;
    $resourcePath = parse_url($documentPath,PHP_URL_PATH) ?: '/';
    $basePath = str_ends_with($resourcePath,'/') ? $resourcePath : dirname($resourcePath).'/';
    $basePath = hc_path($basePath).'/';
    if ($basePath === '//') $basePath = '/';
    if (preg_match('~<base\b[^>]*href=["\']([^"\']+)["\']~i',$html,$base)) {
        $originalBase = parse_url(html_entity_decode($base[1],ENT_QUOTES),PHP_URL_PATH);
        if (is_string($originalBase) && str_starts_with($originalBase,'/')) {
            $basePath = rtrim(hc_path($originalBase),'/').'/';
            $baseHref = HC_SOURCE.$originalBase;
        }
    }
    $html = preg_replace('~<base\b[^>]*>~i','',$html);
    $html = preg_replace_callback('~<script\b([^>]*)>([\s\S]*?)</script>~i', static function(array $m) use ($basePath): string {
        $attrs = $m[1];
        $attrs = preg_replace_callback('~\bsrc=(["\'])([^"\']+)\1~i', static function(array $s) use ($basePath): string {
            $url = html_entity_decode($s[2],ENT_QUOTES);
            if (preg_match('~^https?://~i',$url) && !preg_match('~^https?://(?:www\.)?szakmester\.hu/~i',$url)) return $s[0];
            $url = preg_replace('~^https?://(?:www\.)?szakmester\.hu~i','',$url);
            return 'src="'.htmlspecialchars(hc_asset_url(str_starts_with($url,'/') ? $url : $basePath.$url),ENT_QUOTES).'"';
        }, $attrs);
        return '<script'.$attrs.'>'.(preg_match('~\btype=["\']application/~i',$attrs) ? $m[2] : hc_js($m[2])).'</script>';
    }, $html);
    $html = preg_replace_callback('~<link\b[^>]*>~i', static function(array $m) use ($basePath): string {
        if (!preg_match('~\brel=["\'](?:stylesheet|modulepreload|preload|icon|apple-touch-icon|manifest)["\']~i',$m[0])) return $m[0];
        return preg_replace_callback('~\bhref=(["\'])([^"\']+)\1~i', static function(array $a) use ($basePath): string {
            $url = html_entity_decode($a[2], ENT_QUOTES);
            if (preg_match('~^(?:https?:|//|data:)~i',$url) && !preg_match('~^https?://(?:www\.)?szakmester\.hu/~i',$url)) return $a[0];
            $url = preg_replace('~^https?://(?:www\.)?szakmester\.hu~i','',$url);
            return 'href="'.htmlspecialchars(hc_asset_url(str_starts_with($url,'/') ? $url : $basePath.$url),ENT_QUOTES).'"';
        },$m[0]);
    },$html);
    $html = preg_replace_callback('~<style\b([^>]*)>([\s\S]*?)</style>~i', static fn(array $m):string =>
        '<style'.$m[1].'>'.hc_css($m[2],$basePath.'index.html').'</style>', $html);
    $bootstrap = '<base href="'.htmlspecialchars($baseHref,ENT_QUOTES).'"><meta name="robots" content="noindex,nofollow">'
        .'<script data-hu-unchanged-copy src="https://www.fachmeister.eu/at/_hu-copy/runtime.js?__hu_copy='.hc_revision().'"></script>';
    return preg_replace('~<head\b[^>]*>~i','$0'.$bootstrap,$html,1);
}
