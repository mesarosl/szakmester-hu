<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/master-suite-core.php';
require_once __DIR__.'/market-buyer-contact.php';

function marketGrant(array $state,array $account): array {
    require_once __DIR__.'/account-package-access.php';
    $grant=$state['sellerGrants'][$account['id']]??[];
    $origin=strtolower((string)($account['country']??''));
    $enabled=($grant['enabled']??false)===true&&$origin==='hu'&&($account['originDomain']??'')==='szakmester.hu'
        &&huPackageActiveTier($account)!=='';
    return ['enabled'=>$enabled,'saleLimit'=>(int)($grant['saleLimit']??0),'rentalLimit'=>(int)($grant['rentalLimit']??0)];
}
function marketSellerAllowed(array $state,array $account,array $product): bool {
    if(isset($state['sellerGrants'][$account['id']]))return marketGrant($state,$account)['enabled'];
    return empty($product['commerceVersion'])&&suiteMaximalista($account);
}
function marketNumber(mixed $value,string $label,int $max=1000000): int {
    if(!(is_int($value)||is_string($value))||!preg_match('/^\d{1,10}$/D',(string)$value)||(int)$value>$max)
        throw new InvalidArgumentException($label.': adjon meg nemnegatív egész számot.');
    return (int)$value;
}
function marketMoney(mixed $value,string $label): float {
    if(!(is_int($value)||is_float($value)||is_string($value))||!is_numeric($value)||!is_finite((float)$value)||(float)$value<0||(float)$value>1000000000)
        throw new InvalidArgumentException($label.': érvénytelen összeg.');
    return round((float)$value,2);
}
function marketText(array $in,string $key,int $max,bool $required=false): string {
    $v=$in[$key]??'';
    if(!is_string($v)||mb_strlen(trim($v))>$max||preg_match('/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/',$v)||($required&&trim($v)===''))
        throw new InvalidArgumentException('Hiányzó vagy hibás mező: '.$key);
    return trim($v);
}
function marketProductInput(array $in,string $type): array {
    $out=['commerceVersion'=>1,'stock'=>marketNumber($in['stock']??null,'Készlet'),
        'previousPrice'=>marketMoney(($in['previousPrice']??'')===''?0:$in['previousPrice'],'Régi ár'),
        'shippingFee'=>marketMoney(($in['shippingFee']??'')===''?0:$in['shippingFee'],'Szállítási díj')];
    foreach(['model'=>150,'dimensions'=>150,'warranty'=>1200,'carrier'=>150,'arrival'=>300,'videoUrl'=>1000] as $key=>$max)
        $out[$key]=marketText($in,$key,$max);
    if($out['videoUrl']!==''){
        $url=parse_url($out['videoUrl']);
        $host=strtolower($url['host']??'');
        if(($url['scheme']??'')!=='https'||!in_array($host,['youtube.com','www.youtube.com','youtu.be','vimeo.com','www.vimeo.com'],true))
            throw new InvalidArgumentException('A videóhoz HTTPS YouTube- vagy Vimeo-linket adjon meg.');
    }
    $out['rentalUnit']=$in['rentalUnit']??'day';
    if(!in_array($out['rentalUnit'],['hour','day'],true))throw new InvalidArgumentException('Óra- vagy napidíjat válasszon.');
    $raw=$in['variantRows']??'';
    if(!is_string($raw)||strlen($raw)>20000)throw new InvalidArgumentException('Túl hosszú változatlista.');
    $variants=[];
    foreach(preg_split('/\R/u',trim($raw))?:[] as $line){
        if(trim($line)==='')continue;
        $parts=array_map('trim',explode(';',$line));
        if(count($parts)!==3||mb_strlen($parts[0])>80||mb_strlen($parts[1])>80||($parts[0]===''&&$parts[1]===''))
            throw new InvalidArgumentException('Változatonként: méret; szín; készlet. Példa: M; fekete; 4');
        $id=substr(hash('sha256',mb_strtolower($parts[0]."\0".$parts[1])),0,24);
        if(isset($variants[$id]))throw new InvalidArgumentException('Ugyanaz a méret–szín kombináció kétszer szerepel.');
        $variants[$id]=['id'=>$id,'size'=>$parts[0],'color'=>$parts[1],'stock'=>marketNumber($parts[2],'Változat készlete')];
        if(count($variants)>100)throw new InvalidArgumentException('Legfeljebb száz méret–szín változat adható meg.');
    }
    if($type==='rental'&&$variants)throw new InvalidArgumentException('A bérelhető gépnél a darabszámot adja meg méret–szín változatok helyett.');
    $out['variants']=array_values($variants);
    if($variants)$out['stock']=array_sum(array_column($variants,'stock'));
    return $out;
}
function marketCheckQuota(array $state,array $account,string $type,?array $old): void {
    $grant=marketGrant($state,$account);
    if(!$grant['enabled'])throw new DomainException('A tulajdonos által engedélyezett magyar eladói jogosultság szükséges.');
    $limit=$grant[$type==='sale'?'saleLimit':'rentalLimit'];
    $count=0;
    foreach($state['products'] as $p)if($p['ownerId']===$account['id']&&$p['trade_type']===$type&&(!$old||$p['id']!==$old['id']))$count++;
    if($count>=$limit)throw new DomainException('Elérte a külön beállított '.($type==='sale'?'eladási':'bérlési').' keretet ('.$limit.'). További keretet a tulajdonostól kérhet.');
}
function marketBuyerInput(array $in,array $account): array {
    $name=marketText($in,'buyerName',150,true);
    $phone=workerAccountNormalizePhone($in['buyerPhone']??null);
    if(!$phone)throw new InvalidArgumentException('Érvényes kapcsolati telefonszám szükséges.');
    if(!filter_var($account['email']??'',FILTER_VALIDATE_EMAIL))throw new DomainException('Igazolt fiók szükséges.');
    if(($in['consent']??false)!==true)throw new InvalidArgumentException('Fogadja el az adatok továbbítását a kiválasztott eladóknak.');
    $mode=$in['addressMode']??'other';
    if(!in_array($mode,['saved','other'],true))throw new InvalidArgumentException('Válasszon szállítási címet.');
    $address=marketText($in,'address',800);
    if($mode==='saved'){
        $contact=$account['checkoutContact']??null;
        if(!is_array($contact)||empty($contact['addressComplete']))throw new InvalidArgumentException('Nincs teljes mentett cím. Adjon meg másik szállítási címet.');
        $address=(string)$contact['savedAddress'];
    }
    return ['name'=>$name,'phone'=>$phone,'email'=>$account['email'],'address'=>$address,'addressMode'=>$mode,
        'note'=>marketText($in,'note',1500)];
}
function marketRentalPeriod(array $in,int $now): array {
    $zone=new DateTimeZone('Europe/Budapest');$out=[];
    foreach(['from','to'] as $key){
        $value=$in[$key]??'';
        if(!is_string($value)||!preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/D',$value))throw new InvalidArgumentException('Adja meg a bérlés kezdetét és végét.');
        $d=DateTimeImmutable::createFromFormat('!Y-m-d\TH:i',$value,$zone);
        if(!$d||$d->format('Y-m-d\TH:i')!==$value)throw new InvalidArgumentException('Érvénytelen bérlési időpont.');
        $out[$key]=$d->getTimestamp();
    }
    if($out['from']<$now-300||$out['to']<=$out['from']||$out['to']-$out['from']>366*86400)throw new InvalidArgumentException('Jövőbeli, növekvő és legfeljebb egyéves időszakot válasszon.');
    return $out;
}
function marketReserve(array &$state,array $in,array $buyer,array $accounts,array $profiles,int $now): array {
    $key=$in['requestKey']??'';
    if(!is_string($key)||!preg_match('/^[a-f0-9]{32}$/D',$key))throw new InvalidArgumentException('Hibás kérésazonosító.');
    $kind=$in['kind']??'';
    if(!in_array($kind,['sale','rental'],true))throw new InvalidArgumentException('Rendelést vagy bérlési kérelmet válasszon.');
    $customer=marketBuyerInput($in,$buyer);
    $fulfillment=$in['fulfillment']??'courier';
    if (!in_array($fulfillment,['courier','pickup'],true)) throw new InvalidArgumentException('Hibás átvételi mód.');
    $customer['fulfillment']=$fulfillment;
    $fingerprint=hash('sha256',json_encode([$kind,$customer,$in['items']??null,$in['from']??null,$in['to']??null],JSON_THROW_ON_ERROR));
    if(isset($state['marketRequests'][$key])){
        $saved=$state['marketRequests'][$key];
        if($saved['buyerId']!==$buyer['id']||!hash_equals($saved['fingerprint'],$fingerprint))throw new DomainException('A kérésazonosító másik beküldéshez tartozik.');
        return $saved['orderIds'];
    }
    $recent=array_filter($state['marketRequests']??[],static fn($r)=>$r['buyerId']===$buyer['id']&&$r['createdAt']>$now-3600);
    if(count($recent)>=10)throw new DomainException('Óránként legfeljebb tíz rendelés vagy bérlési kérelem küldhető.');
    $items=$in['items']??null;
    if(!is_array($items)||!array_is_list($items)||count($items)<1||count($items)>100||($kind==='rental'&&count($items)!==1))throw new InvalidArgumentException('Üres vagy túl nagy kosár.');
    if($kind==='sale'&&$customer['address']===''){
        $pickup=$fulfillment==='pickup';
        foreach($items as $item) if (!is_array($item)||!\Szakmester\PlatformShop\onRequest($state['products'][$item['id']??'']??[])) $pickup=false;
        if(!$pickup)throw new InvalidArgumentException('A kézbesítési címet is adja meg.');
    }
    $visible=suitePublicProducts($state,$accounts,$profiles,$kind,'');
    $allowed=array_column($visible,null,'id');$groups=[];$seen=[];
    $period=$kind==='rental'?marketRentalPeriod($in,$now):null;
    foreach($items as $item){
        if(!is_array($item))throw new InvalidArgumentException('Hibás kosártétel.');
        $id=suiteId($item);$p=$allowed[$id]??null;
        if(!$p||empty($p['commerceVersion']))throw new DomainException('Egy ajánlat már nem rendelhető. Frissítse a kínálatot.');
        $quantity=marketNumber($item['quantity']??null,'Mennyiség',999);
        if($quantity<1)throw new InvalidArgumentException('Legalább egy darab szükséges.');
        $variant=$item['variantId']??'';
        if(!is_string($variant))throw new InvalidArgumentException('Hibás változat.');
        $onRequest=\Szakmester\PlatformShop\onRequest($state['products'][$id]??[]);
        if($fulfillment==='pickup'&&!$onRequest)throw new InvalidArgumentException('Ehhez a termékhez a személyes átvételt az eladóval külön egyeztesse.');
        $variantIndex=null;$stock=(int)$p['stock'];$label='';
        if(!empty($p['variants'])){
            foreach($p['variants'] as $i=>$v)if($v['id']===$variant){$variantIndex=$i;$stock=$v['stock'];$label=trim($v['size'].' / '.$v['color'],' /');break;}
            if($variantIndex===null)throw new InvalidArgumentException('Válasszon meglévő méret–szín változatot.');
        }elseif($variant!=='')throw new InvalidArgumentException('Ez a termék nem rendelkezik ilyen változattal.');
        $lineKey=$id.':'.$variant;$seen[$lineKey]=($seen[$lineKey]??0)+$quantity;
        if(!$onRequest&&$seen[$lineKey]>$stock)throw new DomainException('Nincs elegendő készlet: '.$p['title'].' '.$label);
        $raw=$state['products'][$id];$seller=$raw['ownerId'];
        if($seller===$buyer['id'])throw new InvalidArgumentException('Saját ajánlatára nem küldhet kérelmet.');
        if(!filter_var($accounts[$seller]['email']??'',FILTER_VALIDATE_EMAIL))throw new DomainException('Az eladó értesítési címe nem elérhető.');
        $units=$period?(int)ceil(($period['to']-$period['from'])/($p['rentalUnit']==='hour'?3600:86400)):1;
        $amount=(int)round($p['price']*100)*$quantity*$units;
        $groups[$seller]['items'][]=['id'=>$id,'title'=>$p['title'],'variantId'=>$variant,'variant'=>$label,'quantity'=>$quantity,
            'unitPrice'=>$p['price'],'amountCents'=>$amount,'units'=>$units,'rentalUnit'=>$p['rentalUnit']??'day'];
        $groups[$seller]['shippingCents']=max($groups[$seller]['shippingCents']??0,(int)round(($p['shippingFee']??0)*100));
        if($onRequest&&$fulfillment==='courier')$groups[$seller]['shippingQuote']=true;
        if($kind==='sale'&&!$onRequest){
            if($variantIndex===null)$state['products'][$id]['stock']-=$quantity;
            else{$state['products'][$id]['variants'][$variantIndex]['stock']-=$quantity;$state['products'][$id]['stock']=array_sum(array_column($state['products'][$id]['variants'],'stock'));}
        }
    }
    $ids=[];
    foreach($groups as $seller=>$group){
        $id=bin2hex(random_bytes(16));$total=array_sum(array_column($group['items'],'amountCents'))+$group['shippingCents'];
        if($total>1000000000000)throw new InvalidArgumentException('A rendelési érték túl nagy.');
        $state['marketOrders'][$id]=array_merge($group,['id'=>$id,'kind'=>$kind,'sellerId'=>$seller,'buyerId'=>$buyer['id'],
            'customer'=>$customer,'period'=>$period,'totalCents'=>$total,'status'=>'requested','delivery'=>'pending','createdAt'=>$now]);
        $ids[]=$id;
    }
    $state['marketRequests'][$key]=['buyerId'=>$buyer['id'],'fingerprint'=>$fingerprint,'orderIds'=>$ids,'createdAt'=>$now];
    return $ids;
}
function marketChangeStatus(array &$state,array $in,string $owner): void {
    $id=suiteId($in);$order=$state['marketOrders'][$id]??null;
    if(!$order||$order['sellerId']!==$owner)throw new DomainException('Ez nem a saját rendelési lapja.');
    $status=$in['status']??'';
    if(!in_array($status,['confirmed','cancelled','completed'],true))throw new InvalidArgumentException('Hibás állapot.');
    if($order['status']===$status)return;
    if(in_array($order['status'],['cancelled','completed'],true)||($status==='completed'&&$order['status']!=='confirmed'))throw new DomainException('Ez az állapotváltás nem engedélyezett.');
    if($status==='confirmed'&&$order['kind']==='rental'){
        $line=$order['items'][0];$product=$state['products'][$line['id']]??null;$events=[];
        foreach($state['marketOrders'] as $other)if($other['id']!==$id&&$other['kind']==='rental'&&$other['status']==='confirmed'
            &&$other['items'][0]['id']===$line['id']&&$other['period']['from']<$order['period']['to']&&$other['period']['to']>$order['period']['from']){
                $events[]=[max($other['period']['from'],$order['period']['from']),$other['items'][0]['quantity']];
                $events[]=[min($other['period']['to'],$order['period']['to']),-$other['items'][0]['quantity']];
            }
        usort($events,static fn($a,$b)=>($a[0]<=>$b[0])?:($a[1]<=>$b[1]));
        $used=$line['quantity'];$peak=$used;
        foreach($events as $event){$used+=$event[1];$peak=max($peak,$used);}
        if(!$product||$peak>$product['stock'])throw new DomainException('Erre az időszakra nincs elegendő szabad gép.');
    }
    if($status==='cancelled'&&$order['kind']==='sale')foreach($order['items'] as $line){
        if(!isset($state['products'][$line['id']]))continue;
        $p=&$state['products'][$line['id']];
        if(\Szakmester\PlatformShop\onRequest($p)){unset($p);continue;}
        if($line['variantId']==='')$p['stock']+=$line['quantity'];
        else{
            $found=false;
            foreach($p['variants'] as &$v)if($v['id']===$line['variantId']){$v['stock']+=$line['quantity'];$found=true;}unset($v);
            if(!$found)throw new DomainException('A törölt változat készlete kézi rendezést igényel; a visszavonást nem mentettük.');
            $p['stock']=array_sum(array_column($p['variants'],'stock'));
        }unset($p);
    }
    $state['marketOrders'][$id]['status']=$status;$state['marketOrders'][$id]['updatedAt']=time();
}
