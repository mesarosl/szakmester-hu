<?php
declare(strict_types=1);
require __DIR__.'/../../artifacts/szakmester/public/php/catalog-counts-core.php';
$root=sys_get_temp_dir().'/hu-count-test-'.bin2hex(random_bytes(6));
mkdir($root.'/data',0700,true);mkdir($root.'/admin-data',0700,true);
function expectCount(bool $ok,string $message): void {if(!$ok)throw new RuntimeException($message);}
function writeCountFixture(string $path,array $data): void {file_put_contents($path,json_encode($data,JSON_THROW_ON_ERROR));}
try{
    $parents=[
        ['slug'=>'a','name'=>'A','group'=>'haz','isActive'=>true],
        ['slug'=>'b','name'=>'B','group'=>'auto','isActive'=>true],
        ['slug'=>'hidden','name'=>'Hidden','group'=>'haz','isActive'=>false],
    ];
    $children=[
        ['parentSlug'=>'a','slug'=>'child','name'=>'Child'],
        ['parentSlug'=>'hidden','slug'=>'hidden-child','name'=>'Hidden child'],
        ['parentSlug'=>'missing','slug'=>'orphan','name'=>'Orphan'],
    ];
    writeCountFixture($root.'/data/categories.json',$parents);
    writeCountFixture($root.'/admin-data/subcategories.json',$children);
    $a=catalogCountSnapshot($root);
    expectCount($a['categoryCount']===2&&$a['subcategoryCount']===1&&$a['groupCount']===2,'Active/public filtering');
    expectCount($a['subcategoryCounts']===['a'=>1,'b'=>0],'Per-category counts, including zero');
    $children[]=['parentSlug'=>'b','slug'=>'new-child','name'=>'New'];
    writeCountFixture($root.'/admin-data/subcategories.json',$children);
    $b=catalogCountSnapshot($root);
    expectCount($b['subcategoryCount']===2&&$a['version']!==$b['version'],'Changes must be read without process restart or export');
    writeCountFixture($root.'/data/categories.json',[]);
    $c=catalogCountSnapshot($root);
    expectCount($c['count']===0&&$c['subcategoryCount']===0,'Empty catalogue is zero, never a legacy total');
    file_put_contents($root.'/data/categories.json','{broken');
    $failed=false;try{catalogCountSnapshot($root);}catch(Throwable $e){$failed=true;}
    expectCount($failed,'Corrupt data must fail explicitly');
    unlink($root.'/data/categories.json');
    $failed=false;try{catalogCountSnapshot($root);}catch(Throwable $e){$failed=true;}
    expectCount($failed,'Missing data must fail explicitly');
    echo "PASS active categories, visible-parent subcategories, orphan exclusion, per-parent zero, automatic source changes, empty/malformed/missing data.\n";
}finally{
    foreach(glob($root.'/data/*') as $p)unlink($p);
    foreach(glob($root.'/admin-data/*') as $p)unlink($p);
    rmdir($root.'/data');rmdir($root.'/admin-data');rmdir($root);
}
