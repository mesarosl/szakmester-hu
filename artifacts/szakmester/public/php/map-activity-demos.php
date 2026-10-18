<?php
declare(strict_types=1);
/** Explicitly public fictional ads count as listings, never as real registrations. */
function huMapPublicDemoRows(string $root): array {
    $masters=[];$workers=[];
    $catalog=ProfileReadGuard::json($root.'/data/proba-test-ads.json',5*1024*1024);
    if (($catalog['enabled']??false)===true) {
        foreach (($catalog['items']??[]) as $item) {
            if (($item['isTest']??false)!==true) continue;
            if (($item['id']??'')==='master') $masters[]=['id'=>'public-test:proba-master','county'=>''];
            if (($item['id']??'')==='worker') $workers[]=['id'=>'public-test:proba-worker','workCountries'=>[],'workCounties'=>[]];
        }
    }
    $data=ProfileReadGuard::json($root.'/data/worker-promo-ads.json',5*1024*1024);
    $rows=$data['records']??[];
    if (is_array($data['anonymousExample']??null)) $rows[]=$data['anonymousExample'];
    foreach ($rows as $row) {
        if (($row['status']??'')!=='demo'||($row['source']??'')!=='platform-marketing'||($row['isFictional']??false)!==true) continue;
        if (($row['country']??'')==='rs'&&($row['script']??'')!=='lat') continue;
        $hungarian=($row['country']??'')==='hu';
        $workers[]=['id'=>'public-demo:'.($row['id']??''),'workCountries'=>$hungarian?['HU']:[],
            'workCounties'=>$hungarian&&($row['city']??'')==='Budapest'?['Budapest']:[]];
    }
    return ['masters'=>$masters,'workers'=>$workers];
}
