<?php
declare(strict_types=1);
namespace Szakmester\Video;

/** Rasterizes each platform's existing text wordmark, never another market's name. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
final class BrandLogo
{
    public static function write(DomainContext $context, string $font, string $destination): void
    {
        if (!is_file($font) || !function_exists('imagettftext')) throw new \RuntimeException('BRAND_FONT_REQUIRED');
        $image=imagecreatetruecolor(900,260);
        $background=imagecolorallocate($image,22,40,74);
        imagefill($image,0,0,$background);
        $white=imagecolorallocate($image,255,255,255);
        $orange=imagecolorallocate($image,255,121,17);
        $prefixes=['szakmester.hu'=>'SZAK','fachmeister.eu'=>'FACH','werkbijons.eu'=>'WERK',
            'masterbun.ro'=>'MASTER','dobrymistrz.pl'=>'DOBRY','mastrolavoro.it'=>'MASTRO','mojmajstor.eu'=>'MOJ'];
        $prefix=$prefixes[$context->domain];
        $rest=substr($context->brand,strlen($prefix));
        $size=42; $box=imagettfbbox($size,0,$font,$context->brand);
        $x=(int)((900-($box[2]-$box[0]))/2);
        $prefixBox=imagettfbbox($size,0,$font,$prefix);
        imagettftext($image,$size,0,$x,150,$orange,$font,$prefix);
        imagettftext($image,$size,0,$x+$prefixBox[2],150,$white,$font,$rest);
        if (!imagepng($image,$destination)) throw new \RuntimeException('BRAND_LOGO_FAILED');
        imagedestroy($image); chmod($destination,0600);
    }
}