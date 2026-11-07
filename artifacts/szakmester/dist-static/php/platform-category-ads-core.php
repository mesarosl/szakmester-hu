<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/platform-ad-invoices.php';
// Own platform promotions, not member accounts, package grants or category writes.
function platformAdCountries(): array {
    $host=preg_replace('/^www\./','',strtolower(explode(':',$_SERVER['HTTP_HOST']??'')[0]));
    return match($host){'szakmester.hu'=>['hu'],'masterbun.ro'=>['ro'],'dobrymistrz.pl'=>['pl'],'werkbijons.eu'=>['nl'],'fachmeister.eu'=>['at','de'],'mojmajstor.eu'=>['hr','rs','si','ba','me','mk'],default=>[]};
}
function platformAdCountry(string $country): void {
    if(!in_array($country,platformAdCountries(),true))throw new InvalidArgumentException('COUNTRY_SCOPE');
}
function platformAdFile(string $root): string {return $root.'/admin-data/platform-category-ads.json';}
function platformAdRead(string $root): array {
    $file=platformAdFile($root);
    if(!is_file($file))return ['records'=>[],'audit'=>[],'revision'=>'missing'];
    if(is_link($file)||filesize($file)>30000000)throw new RuntimeException('STORE_UNSAFE');
    $raw=(string)file_get_contents($file);$data=json_decode($raw,true,64,JSON_THROW_ON_ERROR);
    if(($data['version']??0)!==1||!is_array($data['records']??null)||!is_array($data['audit']??null))throw new RuntimeException('STORE_INVALID');
    $data['revision']=hash('sha256',$raw);return $data;
}
function platformAdImagePath(string $root,array $row): string {
    $name=$row['imageFile']??'';
    if(!is_string($name)||!preg_match('/^[a-z0-9_-]{10,240}\.webp$/D',$name))throw new RuntimeException('IMAGE_NAME');
    return $root.'/images/platform-category-ads/'.$name;
}
function platformAdPeriodActive(array $row, ?int $now=null): bool {
    $now ??= time();
    foreach (['advertisingStartAt', 'advertisingEndAt'] as $key) {
        if (($row[$key] ?? '') === '') continue;
        if (!is_string($row[$key]) || ($date = strtotime($row[$key])) === false) return false;
        if ($key === 'advertisingStartAt' && $date > $now) return false;
        if ($key === 'advertisingEndAt' && $date <= $now) return false;
    }
    return true;
}
function platformAdPeriodInput(array $input): array {
    $result = [];
    foreach (['advertisingStartAt', 'advertisingEndAt'] as $key) {
        if (!array_key_exists($key, $input)) continue;
        $value = $input[$key];
        if (!is_string($value) || strlen($value) > 40) throw new InvalidArgumentException('INVALID_AD_PERIOD');
        if ($value === '') { $result[$key] = ''; continue; }
        if (!preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/D', $value)) throw new InvalidArgumentException('INVALID_AD_PERIOD');
        try { $date = new DateTimeImmutable($value); } catch (Throwable $e) { throw new InvalidArgumentException('INVALID_AD_PERIOD'); }
        if (DateTimeImmutable::getLastErrors() !== false || (int)$date->format('Y') < 2000 || (int)$date->format('Y') > 2100) throw new InvalidArgumentException('INVALID_AD_PERIOD');
        $result[$key] = $date->format(DateTimeInterface::ATOM);
    }
    if (isset($input['paymentStatus'])) {
        if (!in_array($input['paymentStatus'], ['pending','paid'], true)) throw new InvalidArgumentException('INVALID_PAYMENT_STATUS');
        $result['paymentStatus'] = $input['paymentStatus'];
    }
    return $result;
}
function platformAdState(string $root,string $country): array {
    platformAdCountry($country);$data=platformAdRead($root);$records=[];$ready=0;$published=0;$errors=0;
    $generationFile=$root.'/admin-data/platform-category-ad-generation.json';$generation=[];
    if(is_file($generationFile)&&!is_link($generationFile)&&filesize($generationFile)<3000000)$generation=json_decode((string)file_get_contents($generationFile),true,64,JSON_THROW_ON_ERROR);
    $imageFailures=[];foreach($generation['failures']??[]as$failure)if(($failure['country']??'')===$country)$imageFailures[$failure['id']]=$failure;
    foreach($data['records'] as $row){
        if(($row['country']??'')!==$country||($row['source']??'')!=='platform')continue;
        $path=platformAdImagePath($root,$row);$imageReady=is_file($path)&&!is_link($path)&&filesize($path)>0;
        $failure=$imageFailures[$row['id']]??null;
        $row['imageReady']=$imageReady;$row['mediaStatus']=$imageReady?'ready':($failure?'error':'pending');
        $row['invoice']=platformInvoiceMeta($root,$row['id']);
        $row['publicStatus']=($row['status']??'')==='approved'&&$imageReady&&platformAdPeriodActive($row)?'published':(($row['status']??'')==='approved'?'scheduled-or-expired':($row['status']??'prepared'));
        $row['steps'][]=['step'=>'webp','status'=>$row['mediaStatus'],'at'=>$imageReady?gmdate('c',(int)filemtime($path)):($generation['at']??null),'detail'=>$failure&&!$imageReady?('Verified image request failed: '.$failure['error']):'WebP 80%; transparent original brand, resized to max 640 px.'];
        $row['steps'][]=['step'=>'publication','status'=>$row['publicStatus'],'at'=>null,'detail'=>'Own platform advertisement; never a member registration.'];
        if($imageReady)$ready++;
        if($row['publicStatus']==='published')$published++;
        if(($row['status']??'')==='error'||($failure&&!$imageReady))$errors++;
        $records[]=$row;
    }
    $audit=array_values(array_filter($data['audit'],static fn($e)=>($e['country']??'')===$country||($e['country']??'')==='all'));
    if($generation)$audit[]=['country'=>$country,'step'=>'image-http-verification','status'=>count($imageFailures)?'error':'ready','at'=>$generation['at']??null,'detail'=>'Real image HTTP checks; failed requests: '.count($imageFailures).'. A failed fetch is distinct from a successfully written image.'];
    return ['ok'=>true,'country'=>$country,'records'=>$records,'audit'=>$audit,'revision'=>$data['revision'],
        'progress'=>['total'=>count($records),'ready'=>$ready,'published'=>$published,'errors'=>$errors]];
}
function platformAdSave(string $root,string $country,array $input,string $actor): array {
    platformAdCountry($country);
    if(isset($input['metadataUpdates']))return platformAdMetadataSave($root,$country,$input,$actor);
    if(isset($input['invoiceOperation'])){
        $data=platformAdRead($root);
        if(!is_string($input['revision']??null)||!hash_equals($data['revision'],$input['revision']))throw new InvalidArgumentException('REVISION_CONFLICT');
        foreach($data['records']as$row)if(($row['id']??'')===($input['id']??null)&&($row['country']??'')===$country&&($row['source']??'')==='platform')return platformInvoiceAction($root,$country,$input,$row);
        throw new InvalidArgumentException('RECORD_NOT_FOUND');
    }
    foreach(['id','title','body','status','revision']as$key)if(!is_string($input[$key]??null))throw new InvalidArgumentException('INVALID_FIELD');
    if(!in_array($input['status'],['approved','paused','rejected'],true)||mb_strlen(trim($input['title']))<3||mb_strlen($input['title'])>160||mb_strlen(trim($input['body']))<20||mb_strlen($input['body'])>6000||strpbrk($input['title'].$input['body'],'<>')!==false)throw new InvalidArgumentException('INVALID_CONTENT');
    $period = platformAdPeriodInput($input);
    $lockPath=platformAdFile($root).'.lock';if(is_link($lockPath))throw new RuntimeException('LOCK_UNSAFE');
    $lock=fopen($lockPath,'c+b');if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('STORE_BUSY');
    try{
        $data=platformAdRead($root);if(!hash_equals($data['revision'],$input['revision']))throw new InvalidArgumentException('REVISION_CONFLICT');
        $found=false;
        foreach($data['records']as&$row){
            if(($row['id']??'')!==$input['id']||($row['country']??'')!==$country||($row['source']??'')!=='platform')continue;
            $updated = array_merge($row, $period);
            if (($updated['advertisingStartAt'] ?? '') !== '' && ($updated['advertisingEndAt'] ?? '') !== ''
                && strtotime($updated['advertisingEndAt']) <= strtotime($updated['advertisingStartAt'])) throw new InvalidArgumentException('INVALID_AD_PERIOD');
            foreach ($period as $field=>$value) $row[$field] = $value;
            if ($input['status'] === 'approved' && empty($row['approvedAt'])) $row['approvedAt'] = gmdate('c');
            $row['title']=trim($input['title']);$row['body']=trim($input['body']);$row['status']=$input['status'];
            $row['updatedAt']=gmdate('c');$found=true;break;
        }unset($row);
        if(!$found)throw new InvalidArgumentException('RECORD_NOT_FOUND');
        $data['audit'][]=['step'=>'admin-save','country'=>$country,'id'=>$input['id'],'status'=>$input['status'],'at'=>gmdate('c'),'detail'=>'Content/status saved by '.$actor];
        unset($data['revision']);$bytes=json_encode($data,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);$temp=platformAdFile($root).'.'.bin2hex(random_bytes(8));
        if(file_put_contents($temp,$bytes,LOCK_EX)!==strlen($bytes))throw new RuntimeException('WRITE_FAILED');
        chmod($temp,0600);if(!rename($temp,platformAdFile($root))){@unlink($temp);throw new RuntimeException('WRITE_FAILED');}
    }finally{flock($lock,LOCK_UN);fclose($lock);}
    return platformAdState($root,$country);
}
function platformAdMetadataSave(string $root,string $country,array $input,string $actor): array {
    $updates=$input['metadataUpdates'];
    if(!is_array($updates)||count($updates)>800||!is_string($input['revision']??null))throw new InvalidArgumentException('METADATA_INPUT');
    $byId=[];foreach($updates as $item){
        if(!is_array($item)||!is_string($item['id']??null)||isset($byId[$item['id']]))throw new InvalidArgumentException('METADATA_ID');
        foreach(['categoryName','city','categoryBrowser']as$field)if(!is_string($item[$field]??null)||mb_strlen($item[$field])<2||mb_strlen($item[$field])>180||strpbrk($item[$field],"<>\r\n")!==false)throw new InvalidArgumentException('METADATA_TEXT');
        if(!is_numeric($item['latitude']??null)||!is_numeric($item['longitude']??null)||abs((float)$item['latitude'])>90||abs((float)$item['longitude'])>180)throw new InvalidArgumentException('METADATA_LOCATION');
        $byId[$item['id']]=$item;
    }
    $lock=fopen(platformAdFile($root).'.lock','c+b');if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('STORE_BUSY');
    try{
        $data=platformAdRead($root);if(!hash_equals($data['revision'],$input['revision']))throw new InvalidArgumentException('REVISION_CONFLICT');
        $found=0;
        foreach($data['records']as&$row){
            $item=$byId[$row['id']]??null;if(!$item)continue;
            if(($row['country']??'')!==$country||($row['source']??'')!=='platform')throw new InvalidArgumentException('COUNTRY_SCOPE');
            $row['categoryName']=$item['categoryName'];$row['aliases']=array_values(array_unique([...($row['aliases']??[]),$item['categoryName']]));
            if(empty($row['city'])){$row['city']=$item['city'];$row['latitude']=(float)$item['latitude'];$row['longitude']=(float)$item['longitude'];$row['locationType']='capital-service-reference';}
            $row['approvedAt']??=$row['createdAt']??gmdate('c');$row['masterAcceptanceStatus']='approved';$row['labels']['categoryBrowser']=$item['categoryBrowser'];
            foreach($row['steps']as&$step)if($step['step']==='category-label'){$step['status']='ready';$step['detail']='Existing canonical category translated under explicit owner instruction; taxonomy and IDs unchanged.';$step['at']=gmdate('c');}unset($step);
            $found++;
        }unset($row);
        if($found!==count($updates))throw new InvalidArgumentException('METADATA_RECORD_NOT_FOUND');
        $data['audit'][]=['country'=>$country,'step'=>'approved-master-metadata','status'=>'ready','at'=>gmdate('c'),'detail'=>$found.' own ads: native names and capital service locations completed by '.$actor.'. Existing users, statuses, categories and gift counters unchanged.'];
        unset($data['revision']);$bytes=json_encode($data,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);$temp=platformAdFile($root).'.'.bin2hex(random_bytes(8));
        if(file_put_contents($temp,$bytes,LOCK_EX)!==strlen($bytes))throw new RuntimeException('WRITE_FAILED');chmod($temp,0600);if(!rename($temp,platformAdFile($root)))throw new RuntimeException('WRITE_FAILED');
    }finally{flock($lock,LOCK_UN);fclose($lock);}
    return platformAdState($root,$country);
}
function platformAdMakeImage(string $root,array $row): string {
    $path=platformAdImagePath($root,$row);if(is_file($path)&&!is_link($path))return $path;
    if(!function_exists('imagewebp')||!function_exists('imagecreatefrompng'))throw new RuntimeException('GD_WEBP_UNAVAILABLE');
    $brand=$row['brandKey']??'';
    if(!in_array($brand,['szakmester','masterbun','dobrymistrz','fachmeister','mojmajstor','werkbijons'],true))throw new RuntimeException('BRAND_INVALID');
    $original=$root.'/assets/logos/'.$brand.'_light.png';
    if(!is_file($original)||is_link($original))throw new RuntimeException('BRAND_SOURCE_MISSING');
    $dir=dirname($path);if(!is_dir($dir)&&!mkdir($dir,0755,true)&&!is_dir($dir))throw new RuntimeException('IMAGE_DIRECTORY');
    // The original brand pixels are shared; each ad still gets its own SEO filename.
    // Avoid decoding a print-resolution PNG thousands of times.
    $base=$dir.'/brand-cache-'.$brand.'-'.filemtime($original).'-640-q80.webp';
    if(is_file($base)&&!is_link($base)){
        $tmp=$path.'.'.bin2hex(random_bytes(8));
        if(!copy($base,$tmp)||!rename($tmp,$path)){@unlink($tmp);throw new RuntimeException('IMAGE_WRITE');}
        return $path;
    }
    $lock=fopen($path.'.lock','c+b');if(!$lock||!flock($lock,LOCK_EX))throw new RuntimeException('IMAGE_LOCK');
    try{
        if(is_file($path))return $path;
        $source=imagecreatefrompng($original);if(!$source)throw new RuntimeException('BRAND_DECODE');
        $width=min(640,imagesx($source));$height=max(1,(int)round(imagesy($source)*$width/imagesx($source)));
        $output=imagecreatetruecolor($width,$height);imagealphablending($output,false);imagesavealpha($output,true);
        imagefill($output,0,0,imagecolorallocatealpha($output,0,0,0,127));imagecopyresampled($output,$source,0,0,0,0,$width,$height,imagesx($source),imagesy($source));
        $tmp=$path.'.'.bin2hex(random_bytes(8));$written=imagewebp($output,$tmp,80);imagedestroy($source);imagedestroy($output);
        if(!$written||!is_file($tmp)||filesize($tmp)<1){@unlink($tmp);throw new RuntimeException('WEBP_ENCODE');}
        chmod($tmp,0644);if(!rename($tmp,$path)){@unlink($tmp);throw new RuntimeException('IMAGE_WRITE');}
        if(!is_file($base))copy($path,$base);
        return $path;
    }finally{flock($lock,LOCK_UN);fclose($lock);}
}
