<?php
declare(strict_types=1);
require_once __DIR__.'/../../services/ImageOptimizer.php';
require_once __DIR__.'/../../artifacts/szakmester/public/php/worker-photo-core.php';
function imageCheck(bool $ok,string $label):void { if (!$ok) throw new RuntimeException($label); echo "PASS: $label\n"; }
$countries=[
    ['code'=>'HU','name'=>'Magyarország'],['code'=>'DE','name'=>'Germany'],
    ['code'=>'ES','name'=>'Spanyolország'],['code'=>'TR','name'=>'Türkiye'],
    ['code'=>'RS','name'=>'Szerbia'],['code'=>'PL','name'=>'Polska'],
];
$base=['countryCode'=>'DE','province'=>'Bayern','city'=>'München','category'=>'Villanyszerelő','name'=>'Müller & Söhne'];
$context=ImageOptimizer::context($base,$countries);
imageCheck(ImageOptimizer::filename('master',$context)==='szakmester_szaki_szakember_germany_bayern_munchen_villanyszerelo_muller_sohne.webp','exact master pattern; accented location and company');
imageCheck(ImageOptimizer::filename('worker',$context)==='munkat_keresek_germany_bayern_muller_sohne_villanyszerelo.webp','exact worker pattern');
imageCheck(ImageOptimizer::filename('employer',$context,str_repeat('a',32))==='mestert_keresek_erre_a_munkara_bayern_munchen_villanyszerelo_'.str_repeat('a',32).'.webp','exact employer pattern and unique identifier');
foreach(['ES'=>'spanyolorszag','TR'=>'turkiye','RS'=>'szerbia'] as $code=>$name) {
    $selected=ImageOptimizer::context(array_replace($base,['countryCode'=>$code]),$countries);
    imageCheck($selected['country']===$name,'country is resolved dynamically: '.$code);
}
$polish=ImageOptimizer::context(array_replace($base,['countryCode'=>'PL','city'=>'Varsó']),$countries);
imageCheck($polish['city']==='warso','requested Polish place-name rendering');
imageCheck(ImageOptimizer::slug('Otwock')==='otwock'&&ImageOptimizer::slug('Szeged')==='szeged','other city examples');
$domain=ImageOptimizer::context(array_replace($base,['countryCode'=>'']),$countries,'WWW.EXAMPLE.DE:443',['example.de'=>'DE']);
imageCheck($domain['countryCode']==='DE','known host maps to registry country');
$unknown=false;try{ImageOptimizer::context(array_replace($base,['countryCode'=>'']),$countries,'attacker.invalid',['example.de'=>'DE']);}catch(InvalidArgumentException){$unknown=true;}
imageCheck($unknown,'unknown host never defaults to Hungary');
imageCheck(!str_contains(ImageOptimizer::slug('../../<b>München</b>'),'/'),'metadata cannot traverse paths');
$root=sys_get_temp_dir().'/image-engine-'.bin2hex(random_bytes(5));mkdir($root);
try {
    $image=imagecreatetruecolor(80,60);imagepng($image,$root.'/input.png');imagedestroy($image);
    $webp=ImageOptimizer::encode($root.'/input.png');
    imageCheck(substr($webp,0,4)==='RIFF'&&substr($webp,8,4)==='WEBP','real WebP encoding');
    imageCheck(ImageOptimizer::QUALITY===80,'quality is exactly 80');
    file_put_contents($root.'/opaqueopaqueopaqueopaqueopaque12.webp',$webp);
    $id='opaqueopaqueopaqueopaqueopaque12';
    // IDs used by production are 32 characters.
    $id=str_repeat('a',32);file_put_contents($root.'/'.$id.'.webp',$webp);
    $named=ImageOptimizer::stagePrivateName($root,$id,$id.'.webp','worker',$context);
    imageCheck(is_file($root.'/'.$named)&&is_file($root.'/'.$id.'.webp'),'named alias preserves old bytes before manifest commit');
    imageCheck(hash_file('sha256',$root.'/'.$named)===hash_file('sha256',$root.'/'.$id.'.webp'),'alias bytes remain identical');
    $row=['photoId'=>$id,'accountId'=>str_repeat('b',24),'file'=>$named,'sha256'=>hash('sha256',$webp),'size'=>strlen($webp)];
    imageCheck(workerPhotoManifestValidRow($row),'dynamic worker filenames accepted by existing manifest');
    $row['file']=$id.'.webp';imageCheck(workerPhotoManifestValidRow($row),'legacy opaque filenames remain accepted');
    $row['file']='../outside.webp';imageCheck(!workerPhotoManifestValidRow($row),'traversal filenames remain rejected');
    file_put_contents($root.'/fake.png','not an image');
    $bad=false;try{ImageOptimizer::encode($root.'/fake.png');}catch(InvalidArgumentException){$bad=true;}
    imageCheck($bad,'fake image rejected before decoding');
    imageCheck(count(glob($root.'/.image-*'))===0,'no temporary processing files left');
} finally {
    foreach(glob($root.'/*')as$file){if(is_dir($file)){foreach(glob($file.'/*')as$child)unlink($child);rmdir($file);}else unlink($file);}rmdir($root);
}
