<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/hu-ad-profile-core.php';
require_once __DIR__.'/hu-ad-share-url.php';

/** Only already-public projections enter this mapper. No account/private-field export. */
function huPublicMasterRows(array $masters, array $promotions): array {
    $result = [];
    $categoryNames=[];
    foreach($promotions as $promotion)if(is_array($promotion)&&is_string($promotion['categorySlug']??null)&&is_string($promotion['categoryName']??null))
        $categoryNames[$promotion['categorySlug']]=$promotion['categoryName'];
    foreach ([['master', $masters], ['platform', $promotions]] as [$kind, $rows]) {
        foreach ($rows as $row) {
            if (!is_array($row)) continue;
            if ($kind === 'platform' && (($row['country'] ?? '') !== 'hu' || ($row['publicStatus'] ?? '') !== 'published')) continue;
            $id = $row['id'] ?? null;
            if (!is_string($id) && !is_int($id)) continue;
            $id = $kind.':'.$id;
            $name = $kind === 'platform' ? ($row['brand'] ?? 'Szakmester.hu') : ($row['name'] ?? $row['title'] ?? '');
            if (!is_string($name) || trim($name) === '') continue;
            $text = static fn($value): string => is_string($value) ? trim(strip_tags($value)) : '';
            $safe = [
                'id' => $id, 'kind' => $kind, 'name' => $text($name),
                'title' => $text($row['title'] ?? ''),
                'imageType' => $kind === 'platform' || ($row['imageType'] ?? '') === 'logo' ? 'logo' : 'photo',
                'publicationCountry' => 'Magyarország',
                'domain' => $kind === 'platform' ? $text($row['domain'] ?? '') : '',
                'signupUrl' => $kind === 'platform' ? $text($row['signupUrl'] ?? '') : '',
                'category' => $text($row['categoryName'] ?? $row['category'] ?? ''),
                'categorySlug' => $text($row['categorySlug'] ?? $row['category'] ?? ''),
                'parentSlug' => $text($row['parentSlug'] ?? ''),
                'categoryId' => (string)($row['categoryId'] ?? $row['category_id'] ?? ''),
                'city' => $text($row['city'] ?? ''), 'county' => $text($row['county'] ?? ''),
                'zip' => $text($row['zip'] ?? $row['zipCode'] ?? $row['zip_code'] ?? ''),
                'description' => $text($row['body'] ?? $row['description'] ?? $row['shortDescription'] ?? ''),
                'imageUrl' => $text($row['imageUrl'] ?? $row['profileImage'] ?? $row['photo'] ?? ''),
                'phone' => $text($row['phone'] ?? ''), 'email' => $text($row['email'] ?? ''),
                'website' => $kind === 'platform' ? 'https://www.szakmester.hu/' : $text($row['website'] ?? ''),
                'approvedAt' => $text($row['approvedAt'] ?? $row['publishedAt'] ?? ''),
                'firstPublishedAt' => $text($row['firstPublishedAt'] ?? $row['publishedAt'] ?? $row['approvedAt'] ?? ''),
                'publicUrl' => 'https://www.szakmester.hu/hirdetes.php?type=master&id='.rawurlencode($id),
                'aliases' => array_values(array_filter($row['aliases'] ?? [], 'is_string')),
                'subcategories' => $row['subcategories'] ?? $row['subcategoryIds'] ?? [],
            ];
            if ($safe['city'] === 'Budapest' && $safe['county'] === '') $safe['county'] = 'Budapest';
            $safe = huAdEnrich($safe,$row,$categoryNames);
            $safe['publicUrl']=huAdShareUrl($safe);
            if (($row['isTest']??false)===true) {
                $safe['isTest']=true; $safe['isFictional']=true; $safe['isRealMember']=false;
                $safe['countInRealStatistics']=false; $safe['inquiryAvailable']=false;
                $safe['canSendMessages']=false; $safe['canOrder']=false; $safe['canRent']=false;
                $safe['originCountry']=$text($row['originCountry']??'');
                $safe['originCountryName']=$text($row['originCountryName']??'');
                $safe['originCity']=$text($row['originCity']??'');
                $safe['zipCodes']=array_values(array_filter($row['zipCodes']??[], 'is_string'));
            }
            $result[$id] = $safe;
        }
    }
    $result = array_values($result);
    usort($result, static fn($a, $b) => (strtotime($b['approvedAt']) ?: 0) <=> (strtotime($a['approvedAt']) ?: 0));
    return $result;
}

function huPublicPublishedRecords(): array {
    static $records=null;
    if(is_array($records))return $records;
    $_GET['country']='hu';
    $method=$_SERVER['REQUEST_METHOD']??'GET';$_SERVER['REQUEST_METHOD']='GET';
    $level=ob_get_level();ob_start();
    try {
        require __DIR__.'/map-master-search.php';
        $projection=json_decode((string)ob_get_clean(),true,64,JSON_THROW_ON_ERROR);
        if(http_response_code()>=400 || !is_array($projection['items']??null))throw new RuntimeException('APPROVED_PROJECTION_UNAVAILABLE');
        require_once __DIR__.'/platform-category-ads-core.php';
        if(!defined('HU_AD_GOOGLE_PROVIDER_ENABLED'))define('HU_AD_GOOGLE_PROVIDER_ENABLED',true);
        $state=platformAdState(dirname(__DIR__),'hu');
        $all=huPublicMasterRows($projection['items'],$state['records']);
        $foreign=[]; $local=[]; $actual=[];
        foreach ($all as $row) {
            if (($row['isTest']??false)!==true) $actual[]=$row;
            elseif (($row['originCountry']??'HU')==='HU') $local[]=$row;
            else $foreign[]=$row;
        }
        // Both requested types must be visible on the first result page, without hiding actual ads.
        return $records=array_merge(array_slice($foreign,0,3),array_slice($local,0,3),$actual,array_slice($foreign,3),array_slice($local,3));
    } finally {
        while(ob_get_level()>$level)ob_end_clean();
        $_SERVER['REQUEST_METHOD']=$method;
    }
}

function huPublicSearchIndex(array $records, bool $includeSearchText = false): array {
    $fields = ['id','kind','name','companyName','company','category','categorySlug','categoryId','parentSlug','aliases','subcategories','city','county','zip','zipCodes','approvedAt','firstPublishedAt','publishedAt','isTest','isFictional','isRealMember','countInRealStatistics'];
    if ($includeSearchText) $fields[] = 'description';
    $rows = [];
    foreach ($records as $record) {
        $row = [];
        foreach ($fields as $field) $row[] = $record[$field] ?? null;
        while ($row && end($row) === null) array_pop($row);
        $rows[] = $row;
    }
    return ['fields'=>$fields, 'rows'=>$rows];
}
function huPublicCardIds($value): array {
    if (!is_string($value) || strlen($value)>6000) throw new InvalidArgumentException('INVALID_CARD_IDS');
    $ids=json_decode($value,true,8,JSON_THROW_ON_ERROR);
    if (!is_array($ids) || !array_is_list($ids) || count($ids)<1 || count($ids)>20) throw new InvalidArgumentException('INVALID_CARD_IDS');
    foreach ($ids as $id) if (!is_string($id) || !preg_match('/^(?:master|platform):[A-Za-z0-9_.:-]{1,170}$/D',$id)) throw new InvalidArgumentException('INVALID_CARD_ID');
    return array_values(array_unique($ids));
}
if (!defined('HU_PUBLIC_MASTERS_LIBRARY_ONLY')) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
        http_response_code(405); header('Allow: GET'); echo '{"ok":false,"error":"GET szükséges."}'; exit;
    }
    $host = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '', 2)[0]);
    if (!in_array($host, ['www.szakmester.hu', 'szakmester.hu'], true)) {
        http_response_code(404); echo '{"ok":false,"error":"COUNTRY_SCOPE"}'; exit;
    }
    try {
        $cardIds=null;
        if (($_GET['view']??'')==='cards') {
            try { $cardIds=huPublicCardIds($_GET['ids']??null); }
            catch (Throwable $error) {http_response_code(400);echo '{"ok":false,"error":"Legfeljebb 20 érvényes hirdetés kérhető."}';exit;}
        }
        // Reuse the current publication/privacy guards, including account snapshots and writer locks.
        $records = huPublicPublishedRecords();
        header('Cache-Control: no-store');
        if ($cardIds!==null) {
            $byId=array_column($records,null,'id');$selected=[];
            foreach ($cardIds as $id) if(isset($byId[$id]))$selected[]=$byId[$id];
            echo json_encode(['ok'=>true,'country'=>'hu','records'=>$selected],JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
            exit;
        }
        if (array_key_exists('recommendFor', $_GET)) {
            $id = $_GET['recommendFor'];
            if (!is_string($id) || strlen($id) > 180) {
                http_response_code(400); echo '{"ok":false,"error":"Érvénytelen hirdetésazonosító."}'; exit;
            }
            $selected = array_values(array_filter($records, static fn(array $record): bool => (string)$record['id'] === $id));
            if (!$selected) { http_response_code(404); echo '{"ok":false,"error":"A hirdetés már nem nyilvános."}'; exit; }
            $category = $selected[0]['categorySlug'] ?? '';
            $candidates = array_values(array_filter($records, static fn(array $record): bool => (string)$record['id'] !== $id));
            usort($candidates, static function(array $a, array $b) use ($category): int {
                $score = static fn(array $row): int => (($row['categorySlug'] ?? '') === $category ? 2 : 0) + (($row['kind'] ?? '') === 'master' ? 1 : 0);
                return $score($b) <=> $score($a);
            });
            echo json_encode(['ok'=>true,'country'=>'hu','records'=>array_slice($candidates,0,12)], JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
            exit;
        }
        if (array_key_exists('id', $_GET)) {
            $id = $_GET['id'];
            if (!is_string($id) || strlen($id) > 180 || !preg_match('/^(?:master|platform):[A-Za-z0-9_.:-]+$/D', $id)) {
                http_response_code(400);
                echo '{"ok":false,"error":"Érvénytelen hirdetésazonosító."}';
                exit;
            }
            $selected = array_values(array_filter($records, static fn(array $record): bool => (string)$record['id'] === $id));
            if (!$selected) {
                http_response_code(404);
                echo '{"ok":false,"error":"Ez a hirdetés jelenleg nem nyilvános vagy nem elérhető."}';
                exit;
            }
            require_once __DIR__.'/hu-ad-profile-extras.php';
            $detail=huAdPublicDetails($selected[0],$records);
            echo json_encode(['ok'=>true,'country'=>'hu','record'=>$detail], JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
            exit;
        }
        $postcodesFile=dirname(__DIR__).'/data/hu-public-postcodes.json';
        $postcodes=is_file($postcodesFile) ? json_decode((string)file_get_contents($postcodesFile),true,16,JSON_THROW_ON_ERROR) : [];
        $payload=['ok'=>true,'country'=>'hu','records'=>$records,'postcodes'=>$postcodes,'total'=>count($records)];
        if (($_GET['view']??'')==='search') {
            $payload['revision']=hash('sha256',json_encode($records,JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR));
            $payload['index']=huPublicSearchIndex($records,($_GET['legacySearch']??'')==='1');
            $payload['records']=($_GET['seed']??'20')==='0' ? [] : array_slice($records,0,20);
        }
        echo json_encode($payload,
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    } catch (Throwable $error) {
        if (ob_get_level()) ob_clean();
        http_response_code(503);
        echo '{"ok":false,"error":"A nyilvános hirdetések most nem tölthetők be. Kérjük, próbálja újra."}';
        error_log('HU public master projection unavailable; no personal data logged.');
    }
}
