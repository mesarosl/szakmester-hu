<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
if (PHP_SAPI!=='cli' && realpath((string)($_SERVER['SCRIPT_FILENAME'] ?? ''))===__FILE__) {http_response_code(404);exit;}

final class PremiumShopMedia
{
    public const QUALITY=80;
    public const COUNT=3;
    public const MAX_BYTES=8388608;
    public const MAX_PIXELS=16000000;
    public const MAX_EDGE=1600;

    public static function slug(string $text): string
    {
        $text=strtr(mb_strtolower($text,'UTF-8'),[
            'á'=>'a','é'=>'e','í'=>'i','ó'=>'o','ö'=>'o','ő'=>'o','ú'=>'u','ü'=>'u','ű'=>'u',
            'ä'=>'a','ß'=>'ss','ł'=>'l','đ'=>'d','ć'=>'c','č'=>'c','š'=>'s','ž'=>'z','ț'=>'t','ș'=>'s',
        ]);
        $ascii=iconv('UTF-8','ASCII//TRANSLIT//IGNORE',$text);
        if (!is_string($ascii)) throw new InvalidArgumentException('Nem alakítható át a fájlnév.');
        $slug=trim((string)preg_replace('/[^a-z0-9]+/','_',strtolower($ascii)),'_');
        return substr($slug,0,90);
    }

    public static function filename(string $type,string $category,string $title): string
    {
        if (!in_array($type,['SALE','RENTAL'],true)) throw new InvalidArgumentException('Hibás tranzakciótípus.');
        $category=self::slug($category);$title=self::slug($title);
        if ($category==='' || $title==='') throw new InvalidArgumentException('A kategória és a terméknév szükséges.');
        require_once is_file(__DIR__.'/SloganEngine.php')?__DIR__.'/SloganEngine.php':__DIR__.'/../slogan-engine/SloganEngine.php';
        $site=SloganEngine::forHost((string)($_SERVER['HTTP_HOST']??''));
        $brand=self::slug((string)preg_replace('/^www\./','',$site['host']));
        return ($type==='RENTAL'?'berles_':'webshop_elado_').$brand.'_'.$category.'_'.$title.'_'.bin2hex(random_bytes(12)).'.webp';
    }

    /** Decode real bytes, never trust the extension. Originals and EXIF are not retained. */
    public static function encode(string $source,string $destination): array
    {
        if (!extension_loaded('gd') || !function_exists('imagewebp')) throw new RuntimeException('WebP-képfeldolgozás nem érhető el.');
        if (!is_file($source) || is_link($source) || filesize($source)<1 || filesize($source)>self::MAX_BYTES) {
            throw new InvalidArgumentException('Egy kép legfeljebb 8 MB lehet.');
        }
        $mime=(new finfo(FILEINFO_MIME_TYPE))->file($source);
        $size=@getimagesize($source);
        if (!in_array($mime,['image/jpeg','image/png','image/webp'],true) || !$size
            || $size[0]<1 || $size[1]<1 || $size[0]*$size[1]>self::MAX_PIXELS
            || max($size[0],$size[1])>12000) throw new InvalidArgumentException('Érvényes JPG, PNG vagy WebP képet válasszon.');
        $image=@imagecreatefromstring((string)file_get_contents($source));
        if (!$image) throw new InvalidArgumentException('A képfájl nem olvasható.');
        $resized=null;
        try {
            if ($mime==='image/jpeg' && function_exists('exif_read_data')) {
                $exif=@exif_read_data($source);$orientation=(int)($exif['Orientation'] ?? 1);
                if (in_array($orientation,[2,4,5,7],true)) imageflip($image,IMG_FLIP_HORIZONTAL);
                $angle=[3=>180,4=>180,5=>-90,6=>-90,7=>90,8=>90][$orientation] ?? 0;
                if ($angle!==0) {$rotated=imagerotate($image,$angle,0);if($rotated){imagedestroy($image);$image=$rotated;}}
            }
            $width=imagesx($image);$height=imagesy($image);
            $ratio=min(1,self::MAX_EDGE/max($width,$height));
            $w=max(1,(int)round($width*$ratio));$h=max(1,(int)round($height*$ratio));
            $resized=imagecreatetruecolor($w,$h);
            imagealphablending($resized,false);imagesavealpha($resized,true);
            imagefill($resized,0,0,imagecolorallocatealpha($resized,0,0,0,127));
            imagecopyresampled($resized,$image,0,0,0,0,$w,$h,$width,$height);
            if (!imagewebp($resized,$destination,self::QUALITY) || !is_file($destination) || filesize($destination)<1) {
                throw new RuntimeException('A WebP-kép mentése sikertelen.');
            }
            chmod($destination,0600);
            return ['width'=>$w,'height'=>$h,'bytes'=>filesize($destination),'mime'=>'image/webp'];
        } finally {
            imagedestroy($image);if($resized)imagedestroy($resized);
        }
    }

    /** Called only after native master/session/CSRF/ownership gates. One to three files, all or none. */
    public static function uploads(array $files,string $directory,string $type,string $category,string $title): array
    {
        if (!is_array($files['tmp_name'] ?? null) || count($files['tmp_name'])<1 || count($files['tmp_name'])>self::COUNT
            || !is_array($files['error'] ?? null) || count($files['error'])!==count($files['tmp_name'])) {
            throw new InvalidArgumentException('Legalább egy, legfeljebb három termékképet válasszon.');
        }
        foreach ($files['tmp_name'] as $index=>$file) {
            if (!is_string($file) || ($files['error'][$index] ?? UPLOAD_ERR_NO_FILE)!==UPLOAD_ERR_OK
                || !is_uploaded_file($file)) throw new InvalidArgumentException('A képek feltöltése nem teljes.');
        }
        if (!is_dir($directory) || is_link($directory)) throw new RuntimeException('A privát képtár nem elérhető.');
        $key=bin2hex(random_bytes(16));$batch=$directory.'/'.$key;
        if (!mkdir($batch,0700)) throw new RuntimeException('A privát képtár nem írható.');
        $rows=[];
        try {
            foreach ($files['tmp_name'] as $source) {
                $name=self::filename($type,$category,$title);
                $rows[]=array_merge(['name'=>$name,'mediaKey'=>$key],self::encode($source,$batch.'/'.$name));
            }
            return $rows;
        } catch(Throwable $error) {
            self::remove($directory,[['mediaKey'=>$key]]);
            throw $error;
        }
    }

    public static function remove(string $directory,array $images): void
    {
        foreach (array_unique(array_column($images,'mediaKey')) as $key) {
            if (!is_string($key) || !preg_match('/^[a-f0-9]{32}$/D',$key)) continue;
            $path=$directory.'/'.$key;
            if (!is_dir($path) || is_link($path)) continue;
            foreach (glob($path.'/*.webp') ?: [] as $file) if(is_file($file)&&!is_link($file))unlink($file);
            @rmdir($path);
        }
    }
}
