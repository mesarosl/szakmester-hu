<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__ . '/CategoryPatch.php';
if ($argc !== 7) throw new RuntimeException('Expected payload, locale, category input, child input, page input, output directory');
[$program, $payloadFile, $locale, $categoriesFile, $childrenFile, $pagesFile, $output] = $argv;
$read = static function (string $file): array {
    $data = json_decode((string)file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
    if (!is_array($data)) throw new RuntimeException('Invalid JSON input');
    return $data;
};
$result = \Szakmester\CategoryExtension\CategoryPatch::build($read($categoriesFile), $read($childrenFile),
    $read($pagesFile), $read($payloadFile), $locale);
if (!is_dir($output) && !mkdir($output, 0700, true)) throw new RuntimeException('Output unavailable');
foreach (['categories','children','pages','mapping'] as $key) {
    if (file_put_contents($output . '/' . $key . '.json', json_encode($result[$key],
        JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)) === false) throw new RuntimeException('Write failed');
}
echo json_encode(['addedCategories'=>$result['addedCategories'], 'mapped'=>count($result['mapping'])]) . "\n";
