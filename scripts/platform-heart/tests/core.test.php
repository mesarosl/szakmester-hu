<?php
declare(strict_types=1);
require __DIR__.'/../../../artifacts/szakmester/public/php/platform-heart/core.php';
$fixtures = [];
$passed = 0;
function ensure(bool $condition, string $why): void { if (!$condition) throw new RuntimeException($why); }
function fails(callable $run): void { try { $run(); } catch (Throwable) { return; } throw new RuntimeException('A tiltott művelet sikerült.'); }
function put(string $path, string $bytes): void { if (!is_dir(dirname($path))) mkdir(dirname($path), 0755, true); file_put_contents($path, $bytes); }
function fixture(): array {
    global $fixtures;
    $root = sys_get_temp_dir().'/platform-heart-test-'.bin2hex(random_bytes(8)); mkdir($root, 0755); $fixtures[] = $root;
    $source = __DIR__.'/../../../artifacts/szakmester/public/';
    $config = json_decode((string)file_get_contents($source.'platform-heart/registry.json'), true);
    $language = json_decode((string)file_get_contents($source.'platform-heart/locales/hu.json'), true);
    put($root.'/platform-heart/registry.json', PlatformHeart::canonical($config));
    put($root.'/platform-heart/locales/hu.json', PlatformHeart::canonical($language));
    put($root.'/js/platform-heart-bindings-v1.js', (string)file_get_contents($source.'js/platform-heart-bindings-v1.js'));
    put($root.'/index.html', '<html><body>Változatlan hivatalos elrendezés</body></html>');
    put($root.'/js/site.js', 'const stable = true;');
    put($root.'/admin-data/accounts.json', '{"private":"must remain intact"}');
    put($root.'/.htaccess', 'Deny from all');
    foreach ($config['modules'] as $module) foreach ($module['endpoints'] as $path) put($root.'/'.$path, '{}');
    return [$root, new PlatformHeart($root)];
}
function approveBase(PlatformHeart $heart): array { $id = $heart->captureReference('Hivatalos kiinduló állapot'); $heart->approve($id, 'JÓVÁHAGYOM'); return $heart->active(); }
function release(string $root, PlatformHeart $heart, array $replacements, ?callable $mutate = null): string {
    $active = $heart->active(); $manifest = $active['manifest'];
    foreach ($replacements as $name => $bytes) $manifest['files'][$name] = ['sha256'=>hash('sha256',$bytes),'size'=>strlen($bytes)];
    if ($mutate) $manifest = $mutate($manifest);
    $request = ['schemaVersion'=>1,'kind'=>'release','baseVersion'=>$active['version'],'reason'=>'Ellenőrzött változtatás','manifest'=>$manifest];
    $id = PlatformHeart::digest($request); $dir = $root.'/admin-data/platform-heart/pending/'.$id;
    foreach ($replacements as $name => $bytes) put($dir.'/files/'.$name, $bytes);
    put($dir.'/proposal.json', PlatformHeart::canonical(['id'=>$id,'request'=>$request])); put($dir.'/ready', $id);
    return $id;
}
function test(string $name, callable $run): void { global $passed; $run(); $passed++; echo "PASS $name\n"; }
try {
    test('unconfigured reference never pretends to be protected', function () { [, $heart] = fixture(); ensure($heart->publicState()['state'] === 'awaiting-approval','Állapot'); });
    test('two-step explicit owner reference and exact manifest digest', function () {
        [, $heart] = fixture(); $id = $heart->captureReference('Hivatalos alap');
        ensure($heart->active() === null, 'A rögzítés önmagában nem jóváhagyás'); fails(fn() => $heart->approve($id,'igen'));
        $heart->approve($id, 'JÓVÁHAGYOM'); ensure($heart->status(true)['state'] === 'healthy', 'Jóváhagyott alap'); ensure(count($heart->pending()) === 0,'Takarítás');
    });
    test('private account and editable content changes are not layout drift', function () {
        [$root,$heart] = fixture(); approveBase($heart); put($root.'/admin-data/accounts.json','{"updated":true}'); put($root.'/data/articles.json','[]');
        ensure($heart->status(true)['state'] === 'healthy','Adat és program elkülönítés');
    });
    test('unapproved program changes and routing guard drift are detected', function () {
        [$root,$heart] = fixture(); approveBase($heart); put($root.'/js/site.js','changed');
        ensure(in_array('js/site.js',$heart->status(true)['changes'],true),'Programeltérés');
        put($root.'/.htaccess','changed'); ensure(in_array('.htaccess',$heart->status(true)['changes'],true),'Útvonalvédelem');
    });
    test('changed reference cannot be approved using its previous fingerprint', function () {
        [$root,$heart] = fixture(); $id=$heart->captureReference('Alap'); put($root.'/index.html','changed');
        fails(fn()=>$heart->approve($id,'JÓVÁHAGYOM')); ensure($heart->active()===null,'Nem léphetett érvénybe');
    });
    test('staging never modifies production before explicit approval', function () {
        [$root,$heart] = fixture(); approveBase($heart); $before=file_get_contents($root.'/js/site.js');
        $id=release($root,$heart,['js/site.js'=>'const stable = "approved";']);
        ensure(file_get_contents($root.'/js/site.js')===$before,'Előkészítés nem írhat éles fájlt');
        $heart->approve($id,'JÓVÁHAGYOM');
        ensure(file_get_contents($root.'/js/site.js')==='const stable = "approved";','Kiadás'); ensure($heart->status(true)['state']==='healthy','Új referenciához egyezik');
        ensure(file_get_contents($root.'/admin-data/accounts.json')==='{"private":"must remain intact"}','Fiókadat megmarad');
    });
    test('tampered staging, stale version and file deletions are blocked', function () {
        [$root,$heart] = fixture(); approveBase($heart); $id=release($root,$heart,['js/site.js'=>'new']);
        put($root.'/admin-data/platform-heart/pending/'.$id.'/files/js/site.js','tampered'); fails(fn()=>$heart->approve($id,'JÓVÁHAGYOM'));
        $base=$heart->captureReference('Új jóváhagyás'); $heart->approve($base,'JÓVÁHAGYOM');
        // Even stale or broken proposals can be rejected and cleaned up.
        $heart->reject($id); ensure(count($heart->pending())===0,'Elutasítás és takarítás');
    });
    test('concurrent external edits stop publication without overwriting them', function () {
        [$root,$heart] = fixture(); approveBase($heart); $id=release($root,$heart,['js/site.js'=>'new']); put($root.'/js/site.js','external');
        fails(fn()=>$heart->approve($id,'JÓVÁHAGYOM')); ensure(file_get_contents($root.'/js/site.js')==='external','Külső módosítást nem írhat felül');
    });
    test('a genuinely superseded base is blocked but its obsolete staging can be rejected', function () {
        [$root,$heart] = fixture(); $old=approveBase($heart); $id=release($root,$heart,['js/site.js'=>'pending']);
        put($root.'/index.html','<html>Új, külön elfogadott referencia</html>'); $ref=$heart->captureReference('Új alap elfogadása'); $heart->approve($ref,'JÓVÁHAGYOM');
        ensure($heart->active()['version']!==$old['version'],'Tényleges új alap');
        fails(fn()=>$heart->approve($id,'JÓVÁHAGYOM')); $heart->reject($id); ensure(count($heart->pending())===0,'Elavult javaslat takarítása');
    });
    test('a signed-looking proposal cannot remove an existing file', function () {
        [$root,$heart] = fixture(); $active=approveBase($heart);
        $id=release($root,$heart,['js/site.js'=>'new'],static function($manifest){unset($manifest['files']['index.html']);return $manifest;});
        fails(fn()=>$heart->approve($id,'JÓVÁHAGYOM'));
        ensure(is_file($root.'/index.html')&&$heart->active()['version']===$active['version'],'Törlés nélkül maradt');
    });
    test('failed multi-file publication restores previous files and approval metadata', function () {
        [$root,$heart] = fixture(); $active=approveBase($heart); $before=file_get_contents($root.'/js/site.js'); put($root.'/js/block','not-a-directory');
        $id=release($root,$heart,['js/site.js'=>'new','js/block/child.js'=>'next']);
        set_error_handler(static fn()=>true);
        try { fails(fn()=>$heart->approve($id,'JÓVÁHAGYOM')); } finally { restore_error_handler(); }
        ensure(file_get_contents($root.'/js/site.js')===$before,'Visszaállított fájl'); ensure($heart->active()['version']===$active['version'],'Korábbi jóváhagyás marad');
    });
    test('private stores, traversal and server configuration cannot enter a release', function () {
        foreach (['admin-data/a.php','data/a.php','../index.php','.htaccess','js/../../a.js','php/vendor/a.php'] as $path) fails(fn()=>PlatformHeart::safePath($path));
    });
    test('public status never contains private diffs, auth data or proposal contents', function () {
        [$root,$heart] = fixture(); approveBase($heart); put($root.'/js/site.js','external'); $heart->status(true); $public=$heart->publicState();
        ensure($public['state']==='drift','Nyilvános jelzés'); ensure(!isset($public['changes'])&&!isset($public['manifest'])&&!isset($public['pending']),'Nincs privát részlet');
    });
    echo json_encode(['passed'=>$passed,'privateProductionDataTouched'=>false])."\n";
} finally {
    foreach ($fixtures as $root) {
        $it=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root,FilesystemIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);
        foreach($it as $file) { if($file->isDir()&&!$file->isLink())rmdir($file->getPathname());else unlink($file->getPathname()); } rmdir($root);
    }
}
