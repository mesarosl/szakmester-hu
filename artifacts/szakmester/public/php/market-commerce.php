<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/market-commerce-core.php';
require_once __DIR__.'/hu-live-launch.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('Vary: Cookie');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
function marketReply(array $data,int $code=200): never {
    http_response_code($code);echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);exit;
}
function marketOrderPublic(array $order): array {
    unset($order['sellerId'],$order['buyerId'],$order['mailAt']);
    return $order;
}
function marketDispatch(array $ids,array $actor): array {
    $out=[];
    foreach($ids as $id){
        $ready=suiteWithStore(static function(array &$s)use($id,$actor):?array {
            $o=$s['marketOrders'][$id]??null;
            if(!$o||!in_array($actor['id'],[$o['buyerId'],$o['sellerId']],true))throw new DomainException('Ez nem a saját kérelme.');
            if($o['status']==='cancelled'||$o['delivery']==='sent'||($o['delivery']==='sending'&&($o['mailAt']??0)>time()-300))return null;
            if(($o['mailAt']??0)>time()-30)throw new DomainException('Újraküldés előtt várjon harminc másodpercet.');
            $accounts=suiteAccountMap();$to=$accounts[$o['sellerId']]['email']??'';
            if(!filter_var($to,FILTER_VALIDATE_EMAIL))throw new DomainException('Az eladó regisztrált e-mail-címe nem elérhető.');
            $s['marketOrders'][$id]['delivery']='sending';$s['marketOrders'][$id]['mailAt']=time();
            return ['order'=>$o,'to'=>$to];
        },true);
        if($ready){
            $o=$ready['order'];$c=$o['customer'];
            $body="Szakmester.hu – ".($o['kind']==='rental'?'bérlési kérelem (nem visszaigazolt foglalás)':'rendelési lap (eladói visszaigazolást vár)')."\nAzonosító: ".$id."\n\n";
            foreach($o['items'] as $line)$body.=$line['title'].' '.$line['variant'].' – '.$line['quantity'].' db; '.number_format($line['amountCents']/100,2,',',' ')." Ft\n";
            if($o['period']){
                $zone=new DateTimeZone('Europe/Budapest');
                $body.="Időszak: ".(new DateTimeImmutable('@'.$o['period']['from']))->setTimezone($zone)->format('Y-m-d H:i').' – '.(new DateTimeImmutable('@'.$o['period']['to']))->setTimezone($zone)->format('Y-m-d H:i')."\n";
            }
            $body.="\nÁtvétel: ".(($c['fulfillment']??'courier')==='pickup'?'személyes átvétel':'futár')."\n";
            $body.="\nSzállítás: ".(!empty($o['shippingQuote'])?'a futárdíj külön egyeztetendő, nincs benne az összegben':number_format($o['shippingCents']/100,2,',',' ')." Ft")."\nTájékoztató összeg: ".number_format($o['totalCents']/100,2,',',' ')." Ft\n";
            $body.="\nKapcsolattartó: ".$c['name']."\nIgazolt e-mail-cím: ".$c['email']."\nTelefon: ".$c['phone']."\nCím / szállítási hely: ".$c['address']."\nMegjegyzés: ".$c['note'];
            $body.="\n\nKizárólag az Ön tételei szerepelnek ezen a lapon. Más eladók rendeléseit külön továbbítjuk.\nA végleges feltételeket közvetlenül egyeztesse a kérelmezővel. Nincs online fizetés.\n";
            $official=\Szakmester\PlatformShop\merchant();
            $body.=($official&&$o['sellerId']===$official['id'])
                ?"Saját Szakmester-termék: a méretet, készletet és átvételt közvetlenül igazolja vissza a megrendelőnek.\n"
                :"Kezelés: https://www.szakmester.hu/master/dashboard.php\n";
            try{$sent=workerAccountMail($ready['to'],'Szakmester.hu – '.($o['kind']==='rental'?'bérlési kérelem':'rendelési lap').' – '.substr($id,0,10),$body);}
            catch(Throwable $e){$sent=false;}
            suiteWithStore(static function(array &$s)use($id,$sent):void{$s['marketOrders'][$id]['delivery']=$sent?'sent':'failed';},true);
        }
        $out[]=suiteWithStore(static fn(array &$s)=>marketOrderPublic($s['marketOrders'][$id]));
    }
    return $out;
}
try{
    sosContext();
    if(!workerAccountIsHttps())marketReply(['ok'=>false,'error'=>'HTTPS szükséges.'],404);
    $actor=huLiveLaunchAccount(['master','worker','megrendelo']);
    if(($_SERVER['REQUEST_METHOD']??'GET')==='GET'){
        $data=['sellerOrders'=>[],'buyerOrders'=>[]];
        if($actor)$data=suiteWithStore(static function(array &$s)use($actor):array{
            $out=['sellerOrders'=>[],'buyerOrders'=>[]];
            foreach(array_reverse($s['marketOrders']) as $o){
                if($o['sellerId']===$actor['id'])$out['sellerOrders'][]=marketOrderPublic($o);
                if($o['buyerId']===$actor['id'])$out['buyerOrders'][]=marketOrderPublic($o);
            }
            return $out;
        });
        $contact=$actor?marketBuyerContact($actor):[];
        marketReply(array_merge(['ok'=>true,'csrf'=>$actor?($_SESSION['worker_csrf']??''):'',
            'account'=>$actor?array_merge(['id'=>$actor['id'],'name'=>suiteName($actor),'email'=>$actor['email'],'role'=>$actor['role']??''],$contact):null],$data));
    }
    if(($_SERVER['REQUEST_METHOD']??'')!=='POST')marketReply(['ok'=>false,'error'=>'POST szükséges.'],405);
    if(!$actor)marketReply(['ok'=>false,'error'=>'A beküldéshez lépjen be igazolt fiókjába.'],401);
    if(!workerAccountSameOriginRequest()||!workerValidCsrf((string)($_SERVER['HTTP_X_CSRF_TOKEN']??'')))marketReply(['ok'=>false,'error'=>'Lejárt vagy érvénytelen munkamenet.'],403);
    if(!str_starts_with(strtolower($_SERVER['CONTENT_TYPE']??''),'application/json'))marketReply(['ok'=>false,'error'=>'JSON kérés szükséges.'],415);
    $raw=file_get_contents('php://input',false,null,0,65537);
    if(!is_string($raw)||strlen($raw)>65536)marketReply(['ok'=>false,'error'=>'Túl nagy kérés.'],413);
    $in=json_decode($raw,true,32,JSON_THROW_ON_ERROR);
    if(!is_array($in))throw new InvalidArgumentException('Hibás kérés.');
    $action=$in['action']??'';
    if($action==='submit'){
        $ids=suiteWithStore(static function(array &$s)use($in,$actor):array{
            $current=huLiveLaunchAccount(['master','worker','megrendelo']);
            if(!$current||$current['id']!==$actor['id'])throw new DomainException('A munkamenet megváltozott.');
            if(($in['addressMode']??'other')==='saved')$current['checkoutContact']=marketBuyerContact($current);
            return marketReserve($s,$in,$current,suiteAccountMap(),sosLoadProfiles(),time());
        },true);
    }elseif($action==='retry'){
        $ids=[suiteId($in)];
    }elseif($action==='status'){
        suiteWithStore(static function(array &$s)use($in,$actor):void{marketChangeStatus($s,$in,$actor['id']);},true);
        marketReply(['ok'=>true]);
    }else throw new InvalidArgumentException('Ismeretlen művelet.');
    $orders=marketDispatch($ids,$actor);
    marketReply(['ok'=>true,'orders'=>$orders,'allSent'=>count(array_filter($orders,static fn($o)=>$o['delivery']==='sent'))===count($orders)]);
}catch(DomainException $e){marketReply(['ok'=>false,'error'=>$e->getMessage()],403);}
catch(InvalidArgumentException|JsonException $e){marketReply(['ok'=>false,'error'=>$e instanceof JsonException?'Érvénytelen JSON.':$e->getMessage()],422);}
catch(Throwable $e){marketReply(['ok'=>false,'error'=>'A piactéri művelet nem fejeződött be. Az előzményekben ellenőrizze a mentett kérelmeket, és csak ugyanazzal az azonosítóval próbálja újra.'],503);}
