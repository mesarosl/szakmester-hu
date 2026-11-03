<?php
declare(strict_types=1);
namespace Szakmester\Video;

/** Pure PHP/FFmpeg renderer. No shell interpolation, uploads or social API adapters. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
final class VideoGeneratorService
{
    public const DURATION = 45;
    public const AUTO_PUBLISH = false;

    public function __construct(
        private readonly string $ffmpeg = 'ffmpeg',
        private readonly int $width = 1080,
        private readonly int $height = 1920,
        private readonly int $fps = 25,
        private readonly ?string $font = null
    ) {
        if ($width < 180 || $height < 320 || $width > 1080 || $height > 1920
            || $width % 2 || $height % 2 || abs($width / $height - 9 / 16) > .001 || $fps < 5 || $fps > 30) {
            throw new \InvalidArgumentException('INVALID_VIDEO_FORMAT');
        }
    }

    public static function music(array $catalogue, DomainContext $context, string $style, string $root): string
    {
        $entry = $catalogue[$context->musicKey($style)] ?? null;
        if (!is_array($entry) || ($entry['commercialUse'] ?? false) !== true
            || ($entry['previewAllowed'] ?? false) !== true || empty($entry['licenseEvidence'])
            || !is_string($entry['file'] ?? null) || !preg_match('/^[a-zA-Z0-9_.-]+\.(mp3|wav)$/D', $entry['file'])) {
            throw new \RuntimeException('LICENSED_MUSIC_REQUIRED');
        }
        return self::ownedFile($root, $entry['file']);
    }

    private static function ownedFile(string $root, string $relative): string
    {
        $base = realpath($root);
        if (!$base || !preg_match('/^[a-zA-Z0-9_.-]+$/D', $relative) || is_link($root . '/' . $relative)) {
            throw new \RuntimeException('INVALID_VIDEO_ASSET');
        }
        $path = realpath($base . '/' . $relative);
        if (!$path || !str_starts_with($path, $base . DIRECTORY_SEPARATOR) || !is_file($path)) {
            throw new \RuntimeException('VIDEO_ASSET_NOT_FOUND');
        }
        return $path;
    }

    private function process(array $arguments, string $cwd): void
    {
        if (!function_exists('proc_open')) throw new \RuntimeException('FFMPEG_RUNTIME_UNAVAILABLE');
        $process = proc_open([$this->ffmpeg,'-hide_banner','-loglevel','error','-nostdin',
            '-filter_threads','1','-filter_complex_threads','1','-threads','1',...$arguments],
            [0=>['file','/dev/null','r'],1=>['file','/dev/null','w'],2=>['file',$cwd.'/ffmpeg.log','w']], $pipes, $cwd);
        if (!is_resource($process)) throw new \RuntimeException('FFMPEG_RUNTIME_UNAVAILABLE');
        $deadline = microtime(true) + 180;
        do {
            $status = proc_get_status($process);
            if (!$status['running']) break;
            if (microtime(true) > $deadline) { proc_terminate($process, 9); proc_close($process); throw new \RuntimeException('VIDEO_RENDER_TIMEOUT'); }
            usleep(100000);
        } while (true);
        $code = $status['exitcode'];
        $closed = proc_close($process);
        if (($code === -1 ? $closed : $code) !== 0) throw new \RuntimeException('VIDEO_RENDER_FAILED');
    }

    public function render(array $job, string $assets, array $catalogue, string $musicRoot, string $output): array
    {
        if (($job['videoConsent'] ?? false) !== true) throw new \RuntimeException('VIDEO_CONSENT_REQUIRED');
        $context = new DomainContext($job['domain'] ?? '', $job['country'] ?? null);
        if ($context->country === null || $context->brand !== ($job['brand'] ?? '')) throw new \RuntimeException('INVALID_VIDEO_CONTEXT');
        $music = self::music($catalogue, $context, $job['musicStyle'] ?? '', $musicRoot);
        $refs = $job['referenceFiles'] ?? [];
        if (!is_array($refs) || count($refs) < 3 || count($refs) > 5 || count(array_unique($refs)) !== count($refs)) {
            throw new \RuntimeException('THREE_TO_FIVE_REFERENCES_REQUIRED');
        }
        $images = [self::ownedFile($assets, $job['logoFile'] ?? ''), self::ownedFile($assets, $job['profileFile'] ?? '')];
        foreach ($refs as $file) $images[] = self::ownedFile($assets, $file);
        foreach ($images as $image) {
            $info = @getimagesize($image);
            if (!$info || $info[0]*$info[1] > 24000000 || !in_array($info['mime'], ['image/png','image/jpeg','image/webp'], true)) {
                throw new \RuntimeException('INVALID_VIDEO_IMAGE');
            }
        }
        foreach (['name','address','phone'] as $field) {
            if (!is_string($job['profile'][$field] ?? null) || trim($job['profile'][$field]) === ''
                || mb_strlen($job['profile'][$field]) > 200) throw new \RuntimeException('VIDEO_PROFILE_FIELDS_REQUIRED');
        }
        if (!is_dir($output) && !mkdir($output,0700,true)) throw new \RuntimeException('VIDEO_STORE_UNAVAILABLE');
        $work = $output . '/work-' . bin2hex(random_bytes(12));
        mkdir($work,0700);
        if ($this->font !== null && !copy($this->font,$work.'/caption-font.ttf')) throw new \RuntimeException('BRAND_FONT_REQUIRED');
        $destination = $output . '/' . $job['id'] . '.mp4';
        if (!preg_match('/^[a-f0-9]{32}$/D', $job['id'] ?? '') || is_file($destination)) throw new \RuntimeException('INVALID_VIDEO_DESTINATION');
        $labels = $context->labels();
        $durations = [4,7,...array_fill(0,count($refs),24/count($refs)),10];
        $captions = [$context->brand, $job['profile']['name'].(($job['profile']['isApproved']??false)===true?"\n".$labels['qualified']:'')];
        foreach ($refs as $index => $_) $captions[] = $labels['references'].' '.($index+1).'/'.count($refs);
        // Never award a "qualified" badge merely because an email address was verified.
        $captions[] = $labels['contact']."\n".$job['profile']['name']."\n".$job['profile']['address']."\n".$labels['phone'].': '.$job['profile']['phone']."\nhttps://".$context->domain;
        try {
            foreach ($durations as $index => $duration) {
                $textFile = "caption-$index.txt";
                file_put_contents($work.'/'.$textFile, $captions[$index]);
                $inputs = isset($images[$index]) ? ['-loop','1','-i',$images[$index]]
                    : ['-f','lavfi','-i',"color=c=0x16284a:s={$this->width}x{$this->height}:r={$this->fps}"];
                $filters = "scale={$this->width}:{$this->height}:force_original_aspect_ratio=decrease,pad={$this->width}:{$this->height}:(ow-iw)/2:(oh-ih)/2:color=0x16284a,setsar=1";
                if ($index === 0) $filters .= ",zoompan=z='min(zoom+0.0005,1.04)':d=1:s={$this->width}x{$this->height}:fps={$this->fps}";
                $size = max(12,(int)round($this->width/25));
                $position = $index === count($durations)-1 ? '(h-th)/2' : 'h-th-30';
                $fontOption=$this->font !== null?'fontfile=caption-font.ttf:':'';
                $filters .= ",drawtext={$fontOption}textfile=$textFile:expansion=none:fontcolor=white:fontsize=$size:line_spacing=12:x=(w-tw)/2:y=$position";
                $filters .= ',fade=t=in:st=0:d=0.25,fade=t=out:st='.($duration-.25).':d=0.25';
                $this->process([...$inputs,'-vf',$filters,'-t',(string)$duration,'-r',(string)$this->fps,
                    '-an','-c:v','libx264','-preset','veryfast','-crf','24','-pix_fmt','yuv420p','-threads','2','-y',"$index.mp4"],$work);
            }
            file_put_contents($work.'/segments.txt', implode("\n",array_map(static fn($i)=>"file '$i.mp4'",array_keys($durations)))."\n");
            $this->process(['-f','concat','-safe','1','-i','segments.txt','-stream_loop','-1','-i',$music,
                '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-af','atrim=duration=45,afade=t=out:st=42:d=3',
                '-t','45','-movflags','+faststart','-y',$destination],$work);
            chmod($destination,0600);
            return ['file'=>basename($destination),'durationSeconds'=>45,'width'=>$this->width,'height'=>$this->height,
                'country'=>$context->country,'domain'=>$context->domain,'language'=>$context->language,'brand'=>$context->brand,
                'status'=>'ready','autoPublishEnabled'=>false];
        } catch (\Throwable $error) {
            if (is_file($destination)) unlink($destination);
            throw $error;
        } finally {
            foreach (glob($work.'/*') ?: [] as $file) if (is_file($file)) unlink($file);
            rmdir($work);
        }
    }
}