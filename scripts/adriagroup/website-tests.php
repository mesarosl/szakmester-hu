<?php
declare(strict_types=1);
require_once __DIR__.'/module/file-nexus.php';
function website_check(bool $ok,string $label): void { if(!$ok) throw new RuntimeException($label); }
$root=sys_get_temp_dir().'/adr-websites-'.bin2hex(random_bytes(8));
mkdir($root,0700);
$key=random_bytes(32);
$n=new AdriaFileNexus($root,$root,$key);
try {
    $n->saveSettings('hu',['phone'=>'TEST-ONLY']);
    $oldBrand=$n->countryBrand('hu');
    $n->saveCountry(['code'=>'pt','label'=>'Portugália']);
    website_check($n->countryBrand('pt')==='Portugália','Country can be created without a website');
    $n->saveCountry(['code'=>'hu','label'=>'Magyarország','brand'=>'']);
    website_check($n->countryBrand('hu')===$oldBrand,'Blank edit does not remove an existing brand');
    $one=$n->saveWebsite('pt',['name'=>'Első tesztoldal','url'=>'First.EXAMPLE.invalid','admin_url'=>'https://first.example.invalid/admin/']);
    $n->saveWebsite('pt',['name'=>'Második tesztoldal','url'=>'https://second.example.invalid']);
    website_check(count($n->websites('pt'))===2&&$n->websites('hu')===[],'Multiple websites and country separation');
    $fresh=new AdriaFileNexus($root,$root,$key);
    website_check(count($fresh->websites('pt'))===2,'Data survives reload in the real encrypted store');
    $row=$one['websites'][0];
    $fresh->saveWebsite('pt',$row+['unused'=>'ignored']);
    $modified=$row; $modified['name']='Javított név';
    $fresh->saveWebsite('pt',$modified);
    website_check($fresh->websites('pt')[0]['name']==='Javított név','Edit is saved');
    $before=$fresh->store->read();
    foreach([
        ['pt',$modified], // stale revision
        ['hu',$modified], // cross-country edit
        ['pt',['name'=>'Másolat','url'=>'https://FIRST.example.invalid/']],
        ['pt',['name'=>'Rossz','url'=>'javascript:alert(1)']],
        ['pt',['name'=>'Rossz','url'=>'https://user:secret@example.invalid/']],
        ['pt',['name'=>'Rossz','url'=>'https://127.0.0.1/']],
        ['pt',['name'=>'Rossz','url'=>'https://localhost/']],
        ['pt',['name'=>'Rossz','url'=>'https://valid.example.invalid','admin_url'=>'https://other.example.invalid/admin/']],
        ['zz',['name'=>'Ismeretlen ország','url'=>'https://other.example.invalid/']]
    ] as [$country,$input]) {
        $rejected=false;
        try { $fresh->saveWebsite($country,$input); } catch(InvalidArgumentException) { $rejected=true; }
        website_check($rejected,'Reject stale/foreign/duplicate/unsafe/unknown request');
        website_check($fresh->store->read()===$before,'Rejected request does not mutate stored data');
    }
    website_check($fresh->settings('hu')['phone']==='TEST-ONLY','Existing settings preserved');
    website_check(!array_filter($fresh->websites('pt'),fn($s)=>$s['connected']),'Registration never fabricates an active staff connection');
    echo "PASS: country-only creation, existing-brand preservation, multi-site persistence, edits, stale-write protection, country isolation, safe URLs, no automatic staff activation.\n";
} finally {
    foreach(glob($root.'/*') as $path) unlink($path);
    rmdir($root);
}
