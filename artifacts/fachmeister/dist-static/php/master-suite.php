<?php
declare(strict_types=1);
require_once __DIR__.'/master-suite-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
function suiteReply(int $status,array $data): never {http_response_code($status);echo json_encode($data,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);exit;}
try {
    sosContext();
    if (!workerAccountStartSession()) throw new RuntimeException('Eine HTTPS-Sitzung ist erforderlich.');
    $action=$_GET['action'] ?? 'context';
    $account=workerCurrentAccount('master');
    $profiles=sosLoadProfiles();
    $verified=$account && sosApproved($account,$profiles);
    $max=$verified && suiteMaximalista($account);
    if ($_SERVER['REQUEST_METHOD']==='GET') {
        if ($action==='categories') {
            try {
                $type=$_GET['transaction_type'] ?? '';
                if(!is_string($type)||!in_array($type,['SALE','RENTAL'],true))throw new InvalidArgumentException('Wählen Sie den Branch SALE oder RENTAL.');
                $rows=PremiumShopCatalog::categories(PremiumShopCatalog::connection(),$type);
                suiteReply(200,['ok'=>true,'categories'=>$rows,'total'=>count($rows)]);
            } catch(InvalidArgumentException $error) {suiteReply(422,['ok'=>false,'error'=>$error->getMessage()]);}
            catch(Throwable $error) {suiteReply(503,['ok'=>false,'error'=>'Das zentrale SQL-Kategorieverzeichnis ist noch nicht verfügbar.']);}
        }
        if ($action==='context') {
            $data=['brigades'=>[],'invitations'=>[],'products'=>[]];
            if ($verified) {
                $accounts=suiteAccountMap();
                $data=suiteWithStore(static function(array &$s) use($account,$accounts): array {
                    $id=$account['id']; $out=['brigades'=>[],'invitations'=>[],'products'=>[]];
                    foreach ($s['brigades'] as $b) if ($b['leaderId']===$id || in_array($id,$b['memberIds'],true)) {
                        $b['memberNames']=array_map(static fn($member)=>isset($accounts[$member])?suiteName($accounts[$member]):'Früheres Mitglied',$b['memberIds']);
                        $out['brigades'][]=$b;
                    }
                    foreach ($s['invitations'] as $i) if ($i['fromId']===$id || $i['toId']===$id) {
                        $i['brigadeName']=$s['brigades'][$i['brigadeId']]['name'] ?? 'Geschlossene Brigade';
                        if ($i['status']==='pending' && $i['expiresAt']<=time()) $i['status']='expired';
                        $out['invitations'][]=$i;
                    }
                    foreach ($s['products'] as $p) if ($p['ownerId']===$id) {
                        if(!empty($p['images']))$p['images']=suitePublicMedia($p);
                        $out['products'][]=$p;
                    }
                    return $out;
                });
            }
            suiteReply(200,array_merge(['ok'=>true,'csrf'=>$_SESSION['worker_csrf'],
                'account'=>$account?['id'=>$account['id'],'name'=>suiteName($account)]:null,
                'verifiedMaster'=>(bool)$verified,'maximalista'=>(bool)$max,'quota'=>50,
                'catalogRequired'=>PremiumShopCatalog::configured()],$data));
        }
        if ($action==='products') {
            $type=$_GET['type'] ?? 'all'; $query=$_GET['q'] ?? '';
            if (!is_string($type) || !in_array($type,['all','sale','rental'],true) || !is_string($query) || mb_strlen($query)>100) throw new InvalidArgumentException('Ungültiger Filter.');
            $accounts=suiteAccountMap();
            $products=suiteWithStore(static fn(array &$s): array=>suitePublicProducts($s,$accounts,$profiles,$type,trim($query)));
            $category=$_GET['category'] ?? '';
            if(!is_string($category)||($category!==''&&!preg_match('/^SHOP210_[0-9]{3}$/D',$category)))throw new InvalidArgumentException('Ungültiger Kategoriesfilter.');
            if($category!=='')$products=array_values(array_filter($products,static fn($p)=>($p['categoryKey'] ?? '')===$category));
            suiteReply(200,['ok'=>true,'products'=>$products,'total'=>count($products)]);
        }
        if ($action==='search') {
            if (!$max) suiteReply(403,['ok'=>false,'error'=>'Für die Einladung ist ein aktives Maximalista-Masterkonto erforderlich.']);
            $q=$_GET['q'] ?? '';
            if (!is_string($q) || mb_strlen($q)>100) throw new InvalidArgumentException('Ungültige Suche.');
            $out=[];
            foreach (suiteAccountMap() as $a) {
                if ($a['id']===$account['id'] || !sosApproved($a,$profiles)) continue;
                $name=suiteName($a); $trade='';
                foreach ($profiles as $p) if (($p['accountId'] ?? $p['ownerAccountId'] ?? null)===$a['id'] || strcasecmp((string)($p['email'] ?? $p['ownerEmail'] ?? ''),(string)$a['email'])===0) {
                    $name=(string)($p['name'] ?? $p['title'] ?? $name);
                    $trade=(string)($p['category'] ?? $p['trade'] ?? '');break;
                }
                if ($q!=='' && mb_stripos($name.' '.$trade,$q)===false) continue;
                $out[]=['id'=>$a['id'],'name'=>$name,'trade'=>$trade];
                if (count($out)>=50) break;
            }
            suiteReply(200,['ok'=>true,'masters'=>$out]);
        }
        suiteReply(404,['ok'=>false,'error'=>'Unbekannter Vorgang.']);
    }
    if ($_SERVER['REQUEST_METHOD']!=='POST') suiteReply(405,['ok'=>false,'error'=>'Eine POST-Anfrage ist erforderlich.']);
    if (!workerAccountSameOriginRequest()) suiteReply(403,['ok'=>false,'error'=>'Anfragen sind nur von derselben Seite zulässig.']);
    $multipart=$action==='product-save' && str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''),'multipart/form-data');
    if($multipart) {
        if((int)($_SERVER['CONTENT_LENGTH'] ?? 0)>26000000)throw new InvalidArgumentException('Jedes der drei Bilder darf höchstens 8 MB groß sein.');
        $in=$_POST;
        $in['available']=filter_var($in['available'] ?? null,FILTER_VALIDATE_BOOLEAN,FILTER_NULL_ON_FAILURE);
    } else {
        if (!str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''),'application/json')) suiteReply(415,['ok'=>false,'error'=>'JSON- oder produktfähiges Formularanfrage erforderlich.']);
        $raw=file_get_contents('php://input',false,null,0,20001);
        $in=is_string($raw) && strlen($raw)<=20000 ? json_decode($raw,true) : null;
    }
    if (!is_array($in)) throw new InvalidArgumentException('Ungültige oder zu große Anfrage.');
    $csrf=$_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($csrf) || !workerValidCsrf($csrf)) suiteReply(403,['ok'=>false,'error'=>'Die Sitzung ist abgelaufen. Bitte aktualisieren Sie die Seite.']);
    if (!$verified) suiteReply(403,['ok'=>false,'error'=>'Ein genehmigtes, aktives Masterkonto ist erforderlich.']);
    $memberActions=['invitation-respond','brigade-leave','brigade-close','product-delete'];
    if ($action==='product-publish' && ($in['published'] ?? null)===false) $memberActions[]='product-publish';
    if (!$max && !in_array($action,$memberActions,true)) suiteReply(403,['ok'=>false,'error'=>'Für diese Aktion ist ein aktives Maximalista-Paket erforderlich.']);
    $accounts=suiteAccountMap(); $owner=$account['id'];
    $out=suiteWithStore(static function(array &$s) use($action,$in,$owner,$account,$accounts,$memberActions): array {
        // Re-read moderation under the exclusive store lock: no stale public cache grants access.
        $profiles=sosLoadProfiles();$fresh=workerCurrentAccount('master');
        if (!$fresh || $fresh['id']!==$owner || !sosApproved($fresh,$profiles)) throw new DomainException('Das Profil ist derzeit nicht aktiv.');
        if (!in_array($action,$memberActions,true) && !suiteMaximalista($fresh)) throw new DomainException('Ein aktives Maximalista-Paket ist erforderlich.');
        if ($action==='brigade-create') {
            $name=sosText($in,'name',100,3);
            $active=array_filter($s['brigades'],static fn($b)=>$b['leaderId']===$owner && $b['active']);
            if (count($active)>=10) throw new InvalidArgumentException('Es können höchstens zehn eigene aktive Brigaden gegründet werden.');
            foreach ($active as $b) if (mb_strtolower($b['name'])===mb_strtolower($name)) throw new InvalidArgumentException('Sie haben bereits eine Brigade mit diesem Namen.');
            $id=bin2hex(random_bytes(16));
            $s['brigades'][$id]=['id'=>$id,'name'=>$name,'leaderId'=>$owner,'memberIds'=>[$owner],'createdAt'=>time(),'active'=>true];
            return ['id'=>$id];
        }
        if ($action==='brigade-invite') {
            $bid=suiteId($in,'brigadeId'); $target=suiteId($in,'targetId');
            $b=$s['brigades'][$bid] ?? null;
            if (!$b || !$b['active'] || $b['leaderId']!==$owner) throw new DomainException('Sie können nur Mitglieder zu eigenen, aktiven Brigaden einladen.');
            if ($target===$owner || !isset($accounts[$target]) || !sosApproved($accounts[$target],$profiles)) throw new InvalidArgumentException('Wählen Sie einen aktiven, genehmigten Meister.');
            if (in_array($target,$b['memberIds'],true)) throw new InvalidArgumentException('Dieser Meister ist bereits Mitglied.');
            foreach ($s['invitations'] as $i) if ($i['brigadeId']===$bid && $i['toId']===$target && $i['status']==='pending' && $i['expiresAt']>time()) return ['id'=>$i['id']];
            if (count($b['memberIds'])>=100) throw new InvalidArgumentException('Die Brigade hat die Größe von hundert Personen erreicht.');
            $id=bin2hex(random_bytes(16));
            $s['invitations'][$id]=['id'=>$id,'brigadeId'=>$bid,'fromId'=>$owner,'toId'=>$target,'status'=>'pending','createdAt'=>time(),'expiresAt'=>time()+604800];
            return ['id'=>$id];
        }
        if ($action==='invitation-respond') {
            $id=suiteId($in); $decision=$in['decision'] ?? '';
            if (!in_array($decision,['accepted','declined'],true)) throw new InvalidArgumentException('Ungültige Antwort.');
            $i=$s['invitations'][$id] ?? null;
            if (!$i || $i['toId']!==$owner) throw new DomainException('Dies ist nicht Ihre Einladung.');
            if ($i['status']===$decision) return [];
            $b=$s['brigades'][$i['brigadeId']] ?? null; $leader=$b ? ($accounts[$b['leaderId']] ?? null):null;
            if ($i['status']!=='pending' || $i['expiresAt']<=time() || !$b || !$b['active'] || !$leader || !sosApproved($leader,$profiles) || !suiteMaximalista($leader)) throw new InvalidArgumentException('Die Einladung ist abgelaufen oder zurückgezogen worden.');
            $s['invitations'][$id]['status']=$decision;
            if ($decision==='accepted' && !in_array($owner,$b['memberIds'],true)) {
                if (count($b['memberIds'])>=100) throw new InvalidArgumentException('Die Brigade ist voll.');
                $s['brigades'][$b['id']]['memberIds'][]=$owner;
            }
            return [];
        }
        if (in_array($action,['brigade-leave','brigade-close'],true)) {
            $id=suiteId($in); $b=$s['brigades'][$id] ?? null;
            if (!$b) throw new DomainException('Die Brigade ist nicht verfügbar.');
            if ($action==='brigade-close') {
                if ($b['leaderId']!==$owner) throw new DomainException('Nur der Leiter kann die Brigade schließen.');
                $s['brigades'][$id]['active']=false;
                foreach ($s['invitations'] as $key=>$i) if ($i['brigadeId']===$id && $i['status']==='pending') $s['invitations'][$key]['status']='revoked';
            } else {
                if ($b['leaderId']===$owner || !in_array($owner,$b['memberIds'],true)) throw new DomainException('Der Leiter kann die Brigade schließen; als Mitglied können Sie Ihre eigene Brigade verlassen.');
                $s['brigades'][$id]['memberIds']=array_values(array_diff($b['memberIds'],[$owner]));
            }
            return [];
        }
        if ($action==='product-save') {
            $title=sosText($in,'title',160,3); $description=sosText($in,'description',5000,5);
            $type=$in['trade_type'] ?? '';
            if (!in_array($type,['sale','rental'],true)) throw new InvalidArgumentException('Wählen Sie einen Typ Verkäufer oder mietbar.');
            if (!isset($in['price']) || !is_numeric($in['price']) || !is_finite((float)$in['price']) || (float)$in['price']<1 || (float)$in['price']>1000000000) throw new InvalidArgumentException('Geben Sie einen gültigen positiven Preis an.');
            if (!is_bool($in['available'] ?? null)) throw new InvalidArgumentException('Ungültige Verfügbarkeit.');
            $phone=workerAccountNormalizePhone($in['publicPhone'] ?? null);
            if (!$phone) throw new InvalidArgumentException('Geben Sie eine gültige Kontakttelefonnummer des Inserenten an.');
            $name=sosText($in,'publicName',120,2);
            $id=isset($in['id']) && $in['id']!=='' ? suiteId($in) : bin2hex(random_bytes(16));
            $old=isset($in['id']) && $in['id']!=='' ? suiteOwnedProduct($s,$id,$owner):null;
            $mine=array_filter($s['products'],static fn($p)=>$p['ownerId']===$owner);
            if (!$old && count($mine)>=50) throw new InvalidArgumentException('Sie haben das unternehmerische Limit von fünfzig Produkten erreicht.');
            $price=round((float)$in['price'],2);
            $previous=$old && $old['published'] && $old['available'] && $old['trade_type']===$type && $old['price']>$price ? $old['price']:null;
            $categoryKey=$in['category_key'] ?? ($old['categoryKey'] ?? '');
            if(!is_string($categoryKey))throw new InvalidArgumentException('Ungültige Produktkategorie.');
            $images=$old['images'] ?? [];
            $categoryData=$old?array_intersect_key($old,array_flip(['categoryKey','categoryName','mainBlock','transaction_type'])):[];
            $incoming=$_FILES['images'] ?? [];
            $hasUploads=is_array($incoming['tmp_name'] ?? null) && array_filter($incoming['error'] ?? [],static fn($error)=>$error!==UPLOAD_ERR_NO_FILE);
            // Preserve the existing text-only workflow until the owner supplies central SQL.
            // Once configured, every NEW listing must use the full category/photo pipeline.
            $modern=(!$old && PremiumShopCatalog::configured()) || $categoryKey!=='' || $hasUploads;
            if($modern) {
                if($categoryKey==='')throw new InvalidArgumentException('Wählen Sie eine Produktkategorie.');
                try {$category=PremiumShopCatalog::category($categoryKey,strtoupper($type));}
                catch(InvalidArgumentException $error){throw $error;}
                catch(Throwable $error){throw new RuntimeException('Das zentrale SQL-Kategorieverzeichnis ist noch nicht verfügbar.');}
                $categoryData=['categoryKey'=>$category['seed_key'],'categoryName'=>$category['name'],
                    'mainBlock'=>$category['main_block'],'transaction_type'=>$category['transaction_type']];
                if(!$hasUploads && (count($images)<1 || count($images)>3))throw new InvalidArgumentException('Mindestens ein, höchstens drei JPG- oder PNG-Produktbilder sind erforderlich.');
                if($hasUploads) {
                    require_once __DIR__.'/../services/LogoFactory.php';
                    $images=LogoFactory::productImages($incoming,suiteMediaDirectory(),strtoupper($type),$category['name'],$title);
                    $GLOBALS['suiteNewMedia']=$images;
                }
                $title=mb_strtoupper($title,'UTF-8');
            }
            $s['products'][$id]=array_merge(['id'=>$id,'ownerId'=>$owner,'title'=>$title,'description'=>$description,
                'trade_type'=>$type,'price'=>$price,'currency'=>'HUF','published'=>false,'available'=>$in['available'],
                'publicName'=>$name,'publicPhone'=>$phone,'previousPrice'=>$previous,
                'createdAt'=>$old['createdAt'] ?? time(),'updatedAt'=>time()],$categoryData);
            if($images)$s['products'][$id]['images']=$images;
            return ['id'=>$id];
        }
        if ($action==='product-publish') {
            $id=suiteId($in); $p=suiteOwnedProduct($s,$id,$owner);
            if (!is_bool($in['published'] ?? null)) throw new InvalidArgumentException('Ungültiger Veröffentlichungsstatus.');
            if ($in['published'] && ($in['contactConsent'] ?? false)!==true) throw new InvalidArgumentException('Für die öffentliche Anzeige von Name und Telefon ist eine Einwilligung erforderlich.');
            $s['products'][$id]['published']=$in['published'];
            $s['products'][$id]['updatedAt']=time();
            return [];
        }
        if ($action==='product-delete') {
            $id=suiteId($in); suiteOwnedProduct($s,$id,$owner);
            unset($s['products'][$id]); return [];
        }
        throw new InvalidArgumentException('Unbekannter Vorgang.');
    },true);
    unset($GLOBALS['suiteNewMedia']);
    suiteReply(200,array_merge(['ok'=>true],$out));
} catch(DomainException $e) {suiteMediaRollback();suiteReply(403,['ok'=>false,'error'=>$e->getMessage()]);}
catch(InvalidArgumentException $e) {suiteMediaRollback();suiteReply(422,['ok'=>false,'error'=>$e->getMessage()]);}
catch(Throwable $e) {suiteMediaRollback();suiteReply(503,['ok'=>false,'error'=>'Der Dienst des Hauptkontos ist derzeit nicht verfügbar. Die Aktion war nicht erfolgreich.']);}
