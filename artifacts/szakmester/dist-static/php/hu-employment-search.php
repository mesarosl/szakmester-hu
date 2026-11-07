<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/hu-employment-core.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');header('X-Robots-Tag: noindex');header('X-Content-Type-Options: nosniff');
try {
    employmentHost();
    if (($_SERVER['REQUEST_METHOD']??'GET')!=='GET') {http_response_code(405);header('Allow: GET');throw new DomainException('Csak olvasási művelet.');}
    $filters=employmentFilters($_GET);$records=[];
    if ($filters['mode']==='seekers') {
        require_once __DIR__.'/listing-seo-core.php';
        foreach (huListingPublicWorkers() as $worker) {
            $contacts=['phone'=>'','email'=>''];
            foreach ($worker['advertiserDetails']['contacts']??[] as $contact) {
                if (($contact['country']??'')==='HU'&&($contact['consent']??false)===true) {
                    $contacts=['phone'=>$contact['phone']??'','email'=>$contact['email']??''];break;
                }
            }
            // Only fields already present in the approved public projection; never join private account addresses.
            $records[]=['id'=>(string)$worker['id'],'title'=>$worker['displayName'],'displayName'=>$worker['displayName'],
                'company'=>'','description'=>$worker['bio']??'','county'=>$worker['county']??'','city'=>$worker['city']??'',
                'categorySlugs'=>$worker['categorySlugs']??[],'subcategories'=>$worker['subcategories']??[],
                'desiredCategorySlugs'=>$worker['desiredCategorySlugs']??$worker['categorySlugs']??[],
                'experienceCategorySlugs'=>$worker['experienceCategorySlugs']??[],
                'experienceDescription'=>$worker['experienceDescription']??'',
                'workerStatus'=>$worker['workerStatus']??'','workCountries'=>$worker['workCountries']??[],
                'workCounties'=>$worker['workCounties']??[],
                'workTypes'=>$worker['workTypes']??[],'avatarUrl'=>$worker['avatarUrl']??'',
                'href'=>huListingUrl('worker',(string)$worker['id']),'publicContacts'=>$contacts,
                'publishedAt'=>$worker['publishedAt']??$worker['approvedAt']??'',
                'isTest'=>$worker['isTest']??false,'isFictional'=>$worker['isFictional']??false];
        }
    } else {
        $rows=employmentStore(static fn(&$s)=>$s['offers']);
        foreach ($rows as $row) if (is_array($row)&&($public=employmentOfferPublic($row))) $records[]=$public;
    }
    echo json_encode(employmentSearch($records,$filters,employmentCatalog()),JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR);
} catch (InvalidArgumentException $e) {http_response_code(422);echo json_encode(['ok'=>false,'error'=>$e->getMessage()],JSON_UNESCAPED_UNICODE);}
catch (DomainException $e) {if(http_response_code()<400)http_response_code(403);echo json_encode(['ok'=>false,'error'=>$e->getMessage()],JSON_UNESCAPED_UNICODE);}
catch (Throwable $e) {error_log('HU employment public search unavailable: '.get_class($e));http_response_code(503);echo '{"ok":false,"error":"A keresés átmenetileg nem érhető el. Kérjük, próbálja újra."}';}
