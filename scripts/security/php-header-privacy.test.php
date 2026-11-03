<?php
declare(strict_types=1);
require __DIR__.'/php-header-privacy.php';
$fixtures = [
    "<?php\necho 'ok';",
    "<?php\ndeclare(strict_types=1);\necho 'strict';",
    "<?php\n/** doc */ declare(strict_types=1);\nnamespace Example;\nfunction run() {}",
    "<?php declare(strict_types=1); namespace Example { function run() {} }",
    "<!doctype html><html><?php echo 'template'; ?></html>",
    "<?php\r\n// comment\r\nfunction lateInclude() {}\r\n",
];
foreach ($fixtures as $source) {
    $candidate = privacyPatch($source);
    token_get_all($candidate, TOKEN_PARSE);
    if (privacyPatch($candidate) !== $candidate) throw new RuntimeException('Not idempotent');
    $restored = str_replace(PRIVACY_CODE, '', $candidate);
    if (str_starts_with($source, '<!doctype')) $restored = substr($restored, strlen('<?php?>'));
    if ($restored !== $source) throw new RuntimeException('Original source was not preserved');
}
echo "6 PHP fixtures passed: plain, strict, namespaces, HTML, comments; exact source preservation and idempotence.\n";
