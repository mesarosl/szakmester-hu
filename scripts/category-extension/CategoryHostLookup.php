<?php
declare(strict_types=1);
namespace Szakmester\CategoryExtension;

/** Translation selection only: no satellite database connection or storage. */
final class CategoryHostLookup
{
    public const HOSTS=[
        'szakmester.hu'=>['hu'],'fachmeister.eu'=>['de','at'],'dobrymistrz.pl'=>['pl'],
        'masterbun.ro'=>['ro'],'werkbijons.eu'=>['nl'],'mastrolavoro.it'=>['it'],
        'mojmajstor.eu'=>['hr','si','ba','me','mk','rsLat','rsCyr'],
        'mesterek-szakemberek.hu'=>['hu'],
    ];

    public static function resolve(array $server, ?string $locale=null): string
    {
        $host=preg_replace('/:\d+$/','',preg_replace('/^www\./','',strtolower((string)($server['HTTP_HOST'] ?? ''))));
        $markets=self::HOSTS[$host] ?? null;
        if (!$markets) throw new \InvalidArgumentException('UNKNOWN_CATEGORY_HOST');
        $locale=['rs-lat'=>'rsLat','rs-cyr'=>'rsCyr'][$locale ?? ''] ?? $locale;
        if ($locale!==null && !in_array($locale,$markets,true)) throw new \InvalidArgumentException('HOST_LOCALE_MISMATCH');
        return $locale ?? $markets[0];
    }
}
