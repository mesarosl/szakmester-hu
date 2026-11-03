<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/community-store.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$communityOrigin=$_SERVER['HTTP_ORIGIN']??'';
$communityOriginHost=preg_replace('/^www\./','',strtolower((string)parse_url($communityOrigin,PHP_URL_HOST)));
$communityOrigins=array_unique(array_column(networkAdMarkets(),0));
if ($communityOrigin!=='' && in_array($communityOriginHost,$communityOrigins,true) && parse_url($communityOrigin,PHP_URL_SCHEME)==='https') {
    header('Access-Control-Allow-Origin: '.$communityOrigin);
    header('Vary: Origin');
    header('Access-Control-Allow-Methods: POST');
    header('Access-Control-Allow-Headers: Content-Type');
}
if (($_SERVER['REQUEST_METHOD']??'')==='OPTIONS') {
    if(!in_array($communityOriginHost,$communityOrigins,true)){http_response_code(403);exit;}
    http_response_code(204);exit;
}
function communityReply(int $status,array $body): never {
    http_response_code($status);echo json_encode($body,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);exit;
}
if (($_SERVER['REQUEST_METHOD']??'')!=='POST') {header('Allow: POST');communityReply(405,['error'=>'Method not allowed']);}
$raw=file_get_contents('php://input');
if ($raw===false || strlen($raw)>16000) communityReply(413,['error'=>'Request too large']);
$market='hu';
try {
    $input=json_decode($raw,true,32,JSON_THROW_ON_ERROR);
    if (!is_array($input) || !is_string($input['market']??null)) throw new InvalidArgumentException('market');
    $market=$input['market'];
    $root=dirname(__DIR__);
    $file=communityPath($market,$root); // Host-bound market authorization, never client-controlled paths.
    $messages=communityMessages($market);
    $origin=$_SERVER['HTTP_ORIGIN']??'';
    if ($origin!=='') {
        $originHost=preg_replace('/^www\./','',strtolower((string)parse_url($origin,PHP_URL_HOST)));
        if (!in_array($originHost,[networkAdHost(),networkAdMarkets()[$market][0]],true)) communityReply(403,['error'=>$messages[1]]);
    }
    if (!str_starts_with(strtolower($_SERVER['CONTENT_TYPE']??''),'application/json')) communityReply(415,['error'=>$messages[1]]);
    $fields=communityFields($input);
    if ($fields['kind']==='worker' && $market!=='hu') throw new InvalidArgumentException('market');
    $invitation=$market==='hu' && in_array($fields['kind'],['master','worker'],true);
    if ($invitation) {
        require_once __DIR__.'/community-invitations.php';
        $fields=communityInvitationValidate($fields,$input);
        $messages[0]='A meghívott e-mail-címére szóló meghívót átadtuk a levelezőszervernek. A kézbesítés némi időt vehet igénybe; a levélszemét mappát is érdemes ellenőrizni.';
        $messages[2]='A meghívó küldését nem sikerült igazolni. Nem jelzünk sikeres küldést; kérjük, próbálja újra később.';
    } elseif ($market==='hu') {
        $messages[0]='Köszönjük, hogy segíti a munkánkat! A szakmajavaslatot megkaptuk, átnézzük.';
    }
} catch (InvalidArgumentException|JsonException $e) {
    communityReply(422,['error'=>communityMessages(isset(networkAdMarkets()[$market])?$market:'hu')[1]]);
} catch (Throwable $e) { communityReply(503,['error'=>communityMessages('hu')[2]]); }
$lock=null;
try {
    // Private per-country and per-form-kind rate limits. Recommending a master
    // does not prevent the same visitor from also suggesting a category.
    $directory=dirname($file).'/community-rates';
    if (!is_dir($directory) && !mkdir($directory,0750,true) && !is_dir($directory)) throw new RuntimeException('Rate storage unavailable');
    if (!is_file($directory.'/.htaccess') && file_put_contents($directory.'/.htaccess',"Require all denied\n",LOCK_EX)===false) throw new RuntimeException('Rate storage protection unavailable');
    $key=hash('sha256',($market.':'.$fields['kind'].':'.($_SERVER['REMOTE_ADDR']??'unknown')));
    $lock=fopen($directory.'/'.$key.'.json','c+');
    if (!$lock || !flock($lock,LOCK_EX)) throw new RuntimeException('Rate lock unavailable');
    $previous=stream_get_contents($lock);
    $rate=$previous===''?[]:json_decode($previous,true,8,JSON_THROW_ON_ERROR);
    if (!is_array($rate)) throw new RuntimeException('Invalid rate store');
    $now=time(); $digest=hash('sha256',json_encode($fields,JSON_THROW_ON_ERROR));
    if (($rate['digest']??null)===$digest && ($rate['last']??0)>$now-60 && is_string($rate['id']??null)) {
        $reply=['message'=>$messages[0],'id'=>$rate['id']];
    } else {
        if (($rate['last']??0)>$now-60 || (($rate['day']??'')===gmdate('Y-m-d') && ($rate['count']??0)>=20)) {
            header('Retry-After: 60');communityReply(429,['error'=>$messages[3]]);
        }
        $id=bin2hex(random_bytes(16));
        if ($invitation) communityInvitationSend($fields,$directory);
        $record=$fields+['id'=>$id,'market'=>$market,'createdAt'=>gmdate('c'),'status'=>'pending'];
        if ($invitation) { $record['purpose']='invitation'; $record['mailStatus']='smtp-accepted'; }
        communityMutate($market,$root,static function(array $rows)use($record):array {
            if (count($rows)>=5000) throw new RuntimeException('Suggestion inbox full');
            $rows[]=$record;return $rows;
        });
        $rate=['last'=>$now,'day'=>gmdate('Y-m-d'),'count'=>(($rate['day']??'')===gmdate('Y-m-d')?($rate['count']??0):0)+1,'digest'=>$digest,'id'=>$id];
        ftruncate($lock,0);rewind($lock);
        if (fwrite($lock,json_encode($rate,JSON_THROW_ON_ERROR))===false || !fflush($lock)) throw new RuntimeException('Rate write failed');
        $reply=['message'=>$messages[0],'id'=>$id];
    }
    flock($lock,LOCK_UN);fclose($lock);$lock=null;
    communityReply(201,$reply);
} catch(LengthException $e) {
    if(is_resource($lock)){flock($lock,LOCK_UN);fclose($lock);}
    header('Retry-After: 86400');
    communityReply(429,['error'=>$e->getMessage()]);
} catch(Throwable $e) {
    if(is_resource($lock)){flock($lock,LOCK_UN);fclose($lock);}
    communityReply(503,['error'=>$messages[2]]);
}