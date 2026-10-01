<?php
// One-time deployment utility; remove the uploaded copy immediately after use.
// Exclusive creation preserves any file written by a concurrent admin process.
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');

function bootstrap_fail($message) {
    http_response_code(503);
    echo json_encode(array('ok' => false, 'error' => $message));
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    echo json_encode(array('ok' => false, 'error' => 'POST required'));
    exit;
}

$root = realpath(dirname(__DIR__));
$domain = preg_replace('/^www\./', '', basename(dirname($root)));
$marketsByDomain = array(
    'fachmeister.eu' => array('at', 'de'),
    'mojmajstor.eu' => array('si', 'hr', 'rs', 'ba', 'me', 'mk'),
);
if (!isset($marketsByDomain[$domain])) bootstrap_fail('Unknown publication root');
$results = array();

// Check every directory before creating the first file.
foreach ($marketsByDomain[$domain] as $country) {
    $directory = $root . '/admin-data-' . $country;
    if (!is_dir($directory) || is_link($directory)) bootstrap_fail('Protected directory unavailable');
    $rules = @file_get_contents($directory . '/.htaccess');
    if ($rules === false || trim(str_replace("\r", '', $rules)) !== "RewriteEngine On\nRewriteRule ^ - [F,L]") {
        bootstrap_fail('Verified denial rule required');
    }
}

foreach ($marketsByDomain[$domain] as $country) {
    foreach (array('masters', 'jobs', 'workers') as $type) {
        $file = $root . '/admin-data-' . $country . '/approved-' . $type . '.json';
        $handle = @fopen($file, 'x');
        if ($handle === false) {
            if (!is_file($file) || is_link($file)) bootstrap_fail('Exclusive publication creation failed');
            $results[] = array('country' => $country, 'type' => $type, 'status' => 'preserved');
            continue;
        }
        $written = fwrite($handle, "[]\n");
        $flushed = fflush($handle);
        fclose($handle);
        if ($written !== 3 || !$flushed) bootstrap_fail('Publication initialization failed');
        @chmod($file, 0600);
        $results[] = array('country' => $country, 'type' => $type, 'status' => 'created-empty');
    }
}
echo json_encode(array('ok' => true, 'results' => $results), JSON_UNESCAPED_SLASHES);