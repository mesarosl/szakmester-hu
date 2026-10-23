<?php
declare(strict_types=1);
require __DIR__.'/support.php';
header('X-Robots-Tag: noindex, nofollow');
header('X-HU-Unchanged-Copy: source-live-szakmester');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
try {
    $manifest = hc_prepare();
    hc_activate($manifest);
    hc_install_compiled($manifest);
    if (isset($_GET['__hu_check'])) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ready'=>true,'sourceAssets'=>count($manifest['frozen']),
            'backedUpAtHtml'=>count($manifest['oldAtHtml']),
            'active'=>is_file(hc_private_root().'/activated.json'),
            'compiled'=>is_file(hc_private_root().'/compiled-active.json')], JSON_THROW_ON_ERROR);
        exit;
    }
    $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/at/';
    if (str_starts_with($uri,'/at/_hu-copy/asset/')) {
        $file = hc_path(substr($uri,strlen('/at/_hu-copy/asset')));
        if (!preg_match('~^/(?:js|css|assets|images|fonts|icons|flags|sounds|audio|music|premium-shop|services/platform-category-ads/ui|php/content-protection|php/category-extension)/~',$file)
            && !preg_match('~^/(?:favicon[^/]*\.(?:svg|ico|png)|site\.webmanifest)$~i',$file)) {
            throw new RuntimeException('Unreviewed static resource');
        }
        if (!preg_match('/\.(js|mjs|css|svg|ico|png|jpe?g|webp|avif|gif|woff2?|ttf|otf|mp3|wav|ogg|mp4|webm|webmanifest)$/i',$file,$ext)) {
            throw new RuntimeException('Unreviewed resource type');
        }
        $extension = strtolower($ext[1]);
        $frozen = hc_private_root().'/source'.$file;
        $actual = is_file($frozen) ? $frozen : hc_public_root().$file;
        $resolved = realpath($actual);
        $allowed = $resolved && (str_starts_with($resolved,hc_public_root().'/') || str_starts_with($resolved,hc_private_root().'/source/'));
        if (!$allowed || !is_file($actual)) { http_response_code(404); exit; }
        $bytes = file_get_contents($actual);
        $types = ['js'=>'application/javascript','mjs'=>'application/javascript','css'=>'text/css',
            'svg'=>'image/svg+xml','ico'=>'image/x-icon','png'=>'image/png','jpg'=>'image/jpeg',
            'jpeg'=>'image/jpeg','webp'=>'image/webp','avif'=>'image/avif','gif'=>'image/gif',
            'woff'=>'font/woff','woff2'=>'font/woff2','ttf'=>'font/ttf','otf'=>'font/otf',
            'mp3'=>'audio/mpeg','wav'=>'audio/wav','ogg'=>'audio/ogg','mp4'=>'video/mp4',
            'webm'=>'video/webm','webmanifest'=>'application/manifest+json'];
        header('Content-Type: '.$types[$extension].'; charset=utf-8');
        header('Cache-Control: public, max-age=3600');
        if ($extension === 'js' || $extension === 'mjs') {
            $compiled = hc_private_root().'/compiled'.$file;
            $bytes = is_file(hc_private_root().'/compiled-active.json') && is_file($compiled) ? file_get_contents($compiled) : hc_js($bytes);
        }
        elseif ($extension === 'css') $bytes = hc_css($bytes,$file);
        echo $bytes;
        exit;
    }
    if (isset($_GET['__hu_fetch'])) {
        $path = (string)$_GET['__hu_fetch'];
        $parts = parse_url($path);
        $safe = hc_path($parts['path'] ?? '/');
        if (!str_starts_with($path,'/') || str_starts_with($path,'//')
            || preg_match('~(?:^|/)(?:admin[^/]*|moderator|private[^/]*|auth|login|logout|registration|master)(?:/|$)~i',$safe)
            || preg_match('/(?:^|[?&])(?:token|password|secret|key)=/i',$path)
            || preg_match('/(?:^|[?&])(?:action|op)=(?:delete|remove|save|update|activate|verify|login|logout|register|send|create)(?:&|$)/i',$path)) {
            http_response_code(403); header('Content-Type: application/json');
            echo '{"error":"Use the original Hungarian account page."}'; exit;
        }
        [$status,$type,$body] = hc_http($path);
        http_response_code($status);
        header('Content-Type: '.($type ?: 'application/json; charset=utf-8'));
        echo $body;
        exit;
    }
    $path = hc_path(preg_replace('~^/at(?=/|$)~','',$uri) ?: '/');
    if (str_starts_with($path,'/_hu-copy/')) $path = '/';
    if (preg_match('~^/(?:auth|admin|moderator|master|login|logout|registration|register|regisztracio|belepes|fiok|account)(?:[/.-]|$)~i',$path)) {
        header('Location: '.HC_SOURCE.$path.(empty($_SERVER['QUERY_STRING'])?'':'?'.$_SERVER['QUERY_STRING']),true,302); exit;
    }
    $aliases = [
        '/kategorien'=>'/szakember-kategoria-mester-kategoriak-mestersegek-leirasai',
        '/fachbetriebe'=>'/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester',
        '/handwerker'=>'/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester',
        '/jobboerse'=>'/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok',
        '/arbeitssuchende'=>'/munkat-keresok','/tipps-tricks'=>'/tippek-trukkok',
        '/ueber-uns'=>'/rolunk','/kontakt'=>'/kontakt','/preise'=>'/arjegyzek',
    ];
    $key = rtrim($path,'/');
    if (isset($aliases[$key]) && $aliases[$key] !== $key) {
        header('Location: /at'.$aliases[$key].(empty($_SERVER['QUERY_STRING'])?'':'?'.$_SERVER['QUERY_STRING']),true,302);exit;
    }
    $query = empty($_SERVER['QUERY_STRING']) ? '' : '?'.$_SERVER['QUERY_STRING'];
    {
        [$status,$type,$html] = hc_http($path.$query);
        http_response_code($status);
        if (!str_contains(strtolower($type),'text/html')) {
            if ($status === 200 && preg_match('~^(?:application/pdf|image/|audio/|video/)~i',$type)) {
                header('Content-Type: '.$type); echo $html; exit;
            }
            throw new RuntimeException('Expected a public HU document');
        }
    }
    header('Content-Type: text/html; charset=utf-8');
    echo hc_html($html,$path.$query);
} catch (Throwable $e) {
    http_response_code(503);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'A magyar másolat előkészítése vagy ellenőrzése nem fejeződött be.';
    error_log('HU copy preview: '.$e->getMessage());
}
