<?php
declare(strict_types=1);

/** Use the same owner-managed postal address as api/content.php. No data writes. */
function huFooterPostalAddress(string $markup, ?string $address = null): string {
    if ($address === null) {
        $file=dirname(__DIR__).'/admin-data/site-config.json';
        $config=is_file($file)?json_decode((string)file_get_contents($file),true):[];
        $address=is_string($config['address']??null)?trim($config['address']):'';
    }
    if ($address==='' || str_contains($address,'1111 Budapest')) return $markup;
    $safe=htmlspecialchars($address,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');
    $markup=str_replace('1111 Budapest, Szakmester utca 1.',$safe,$markup,$replaced);
    if ($replaced) $markup=preg_replace('~<small\b[^>]*\bdata-hu-address-note\b[^>]*>[\s\S]*?</small>~i','',$markup);
    return $markup;
}
