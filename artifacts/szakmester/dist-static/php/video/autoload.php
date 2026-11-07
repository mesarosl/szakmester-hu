<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/languages.php';
spl_autoload_register(static function (string $class): void {
    $prefix = 'Szakmester\\Video\\';
    if (!str_starts_with($class, $prefix)) return;
    $name = substr($class, strlen($prefix));
    if (!preg_match('/^[A-Za-z]+$/D', $name)) return;
    foreach (['Models','Services','Controllers'] as $folder) {
        $file = __DIR__ . '/' . $folder . '/' . $name . '.php';
        if (is_file($file)) { require_once $file; return; }
    }
});