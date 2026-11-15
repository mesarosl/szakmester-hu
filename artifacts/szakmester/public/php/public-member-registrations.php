<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/hu-ad-profile-core.php';
function pmp_registration_text($value,int $limit): ?string {
    if(!is_string($value))return null;
    $value=trim(strip_tags($value));
    if($value===''||preg_match('/[\x00-\x1f\x7f]|@|https?:\/\/|www\.|(?:\+?\d[\s().-]*){7,}/iu',$value))return null;
    return mb_substr($value,0,$limit,'UTF-8');
}
/** Publication needs approved consent; a saved withdrawal takes effect immediately. */
function pmp_registration_logo_allowed(array $row): bool {
    if (($row['draft']['business']['logoPublicConsent']??false)!==true
        || !is_string($row['ownerId']??null)) return false;
    try {
        return masterOnboardingWithDraft($row['ownerId'],static function(array &$current):array {
            return [($current['draft']['business']['logoPublicConsent']??false)===true,false];
        })===true;
    } catch (Throwable) {
        // Never serve an older public logo when current consent cannot be read.
        return false;
    }
}
/** Only approved snapshots, not later draft edits or private billing/account data. */
function pmp_registered_masters(string $country): array {
    if(!defined('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP'))define('MASTER_ONBOARDING_NO_MEDIA_BOOTSTRAP',true);
    require_once __DIR__.'/master-registration-core.php';
    require_once __DIR__.'/advertiser-details-core.php';
    $root=workerAccountStorageDirectory();
    if(!$root)throw new RuntimeException('Registration publication store unavailable.');
    $file=$root.'/master-registration.json';
    if(!is_file($file))return [];
    ProfileReadGuard::budget((int)filesize($file));
    $today=(new DateTimeImmutable('today',new DateTimeZone('Europe/Vienna')))->format('Y-m-d');
    return registrationWithStore(static function(array &$state)use($country,$today):array{
        $items=[];
        foreach($state['applications'] as $row){
            if(!is_array($row)||($row['country']??null)!==$country||($row['status']??'')!=='approved'||empty($row['approvedAt'])
                ||!is_string($row['package']['startsAt']??null)||!is_string($row['package']['endsAt']??null)
                ||$row['package']['startsAt']>$today||$row['package']['endsAt']<$today
                ||!is_array($row['draft']??null)||!is_string($row['id']??null))continue;
            foreach($row['draft']['listings']??[]as$listing){
                if(!is_array($listing)||($listing['country']??'')!==$country)continue;
                $originalListing=$listing;
                $listing=masterFormPublicListing($listing);
                $details=advertiserDetailsPublic($row['draft']['advertiserDetails']??null,$country);
                if(is_string($listing['revisionDisplayName']??null))$details['publicName']=$listing['revisionDisplayName'];
                if (isset($listing['visibility'])) {
                    $details['contacts']=[];
                    foreach (['email'=>'publicEmail','phone'=>'phone','whatsapp'=>'whatsapp','viber'=>'viber'] as $key=>$source)
                        $details[$key]=$key==='phone'?($listing['phones'][0]??''):($listing[$source]??'');
                }
                $name=pmp_registration_text($details['publicName']?:($listing['displayName']??null),120);
                if($name===null)continue;
                $item=['id'=>registrationPublicId($row),'title'=>$name,'approved'=>true,'originCountry'=>$country,'advertiserDetails'=>$details,'approvedAt'=>$row['approvedAt']];
                if (isset($listing['visibility'])) {
                    $item['visibility']=$listing['visibility'];
                    $item['email']=$listing['publicEmail']??'';
                    $item['registrationNumber']=$row['registrationNumber']??'';
                }
                foreach (['openingHours','sos','videos','socials','map','foundedYear','primaryColor','secondaryColor','colors',
                    'phoneContacts','publicEmailName','extras','embeddedVideoUrl','socialPreviewPlatform'] as $key)
                    if (isset($listing[$key])) $item[$key]=$listing[$key];
                // Both names belong to the approved public listing, never the current draft.
                $item['socials']=array_replace(
                    is_array($listing['socialContent']??null)?$listing['socialContent']:[],
                    is_array($listing['socials']??null)?$listing['socials']:[]
                );
                foreach(['category','city','county','shortDescription']as$key){
                    $value=pmp_registration_text($listing[$key]??null,$key==='shortDescription'?800:120);
                    if($value!==null)$item[$key]=$value;
                }
                // Listing fields are explicitly public; messageEmail stays private for server-side delivery only.
                foreach(['longBio'=>'description','shortBio'=>'shortDescription','website'=>'website','whatsapp'=>'whatsapp','viber'=>'viber','workingHours'=>'workingHours','messenger'=>'messenger','googlePlaceUrl'=>'googlePlaceUrl','publicAddress'=>'publicAddress']as$from=>$to)
                    if(is_string($listing[$from]??null))$item[$to]=huAdText($listing[$from],$from==='longBio'?16000:2000);
                $item['phones']=is_array($listing['phones']??null)?$listing['phones']:[];
                $item['zip']=pmp_registration_text($listing['zip']??$listing['zipCode']??$listing['postcode']??'',20)??'';
                $item['firstPublishedAt']=$row['firstPublishedAt']??$row['approvedAt'];
                $item['categorySlugs']=is_array($listing['categorySlugs']??null)?$listing['categorySlugs']:[];
                $item['subcategories']=is_array($listing['subcategories']??null)?$listing['subcategories']:[];
                $item['googleConsent']=($listing['googleConsent']??false)===true;
                if($item['googleConsent']){
                    try{
                        $currentConsent=masterOnboardingWithDraft($row['ownerId'],static function(array &$current)use($country):array{
                            foreach($current['draft']['listings']??[]as$entry)
                                if(($entry['country']??'')===$country)return [($entry['googleConsent']??false)===true,false];
                            return [false,false];
                        });
                        $item['googleConsent']=$currentConsent===true;
                    }catch(Throwable){$item['googleConsent']=false;}
                }
                if(!$item['googleConsent'])unset($item['googlePlaceUrl'],$item['publicAddress']);
                $item['inquiryAvailable']=filter_var($originalListing['messageEmail']??'',FILTER_VALIDATE_EMAIL)!==false
                    || (($originalListing['sos']['enabled']??false)===true&&filter_var($originalListing['sos']['email']??'',FILTER_VALIDATE_EMAIL)!==false);
                $item['gallery']=[];
                $selected=is_array($listing['mediaIds']??null)?$listing['mediaIds']:[];
                $logoAllowed=null;
                foreach($row['mediaSnapshot']??[]as$media){
                    if(!is_array($media)||!is_string($media['id']??null)||!preg_match('/^[a-f0-9]{16,64}$/D',$media['id']))continue;
                    $kind=$media['kind']??'';
                    $base=realpath(masterOnboardingDirectory($row['ownerId']));
                    $path=$base?realpath($base.'/'.($media['file']??'')):false;
                    if(!$base||!$path||!str_starts_with($path,$base.DIRECTORY_SEPARATOR)||!is_file($path)||is_link($path))continue;
                    $url='https://www.szakmester.hu/php/hu-master-media.php?adId='.rawurlencode('master:'.registrationPublicId($row)).'&mediaId='.$media['id'];
                    if($kind==='logo'){
                        $logoAllowed??=pmp_registration_logo_allowed($row);
                        if($logoAllowed){$item['imageUrl']=$url;$item['imageType']='logo';}
                        // A private logo must not fall through into the reference gallery.
                        continue;
                    }
                    elseif($kind==='monogram'&&empty($item['imageUrl'])
                        &&($row['draft']['business']['recordVersion']??0)===1
                        &&($originalListing['consents']['publication']??false)===true) {
                        $item['imageUrl']=$url;$item['imageType']='logo';
                    }
                    elseif($kind==='storefront'&&($listing['storefrontMediaId']??'')===$media['id'])
                        array_unshift($item['gallery'],['url'=>$url,'alt'=>'A hirdető jóváhagyott üzletfotója']);
                    elseif($kind==='photo'&&($listing['socialPreviewMediaId']??'')===$media['id']&&in_array($media['id'],$selected,true)){
                        $item['socialPreviewImageUrl']=$url;
                        if(($listing['websiteScreenshotMediaId']??'')===$media['id'])$item['websiteScreenshotUrl']=$url;
                    }
                    elseif($kind==='photo'&&($listing['websiteScreenshotMediaId']??'')===$media['id']&&in_array($media['id'],$selected,true))$item['websiteScreenshotUrl']=$url;
                    elseif(in_array($media['id'],$selected,true))$item['gallery'][]=['url'=>$url,'alt'=>'A hirdető jóváhagyott referenciamunkája'];
                }
                if(array_key_exists('revisionImages',$originalListing)){
                    $item['gallery']=[];
                    foreach(is_array($originalListing['revisionImages'])?$originalListing['revisionImages']:[] as $image){
                        if(is_string($image)&&preg_match('~^(?:https://www\.szakmester\.hu)?/php/(?:ad-revision-media|hu-master-media)\.php\?~D',$image))
                            $item['gallery'][]=['url'=>$image,'alt'=>'A hirdető jóváhagyott referenciamunkája'];
                    }
                }
                $items[]=$item;break;
            }
        }
        return [$items,false];
    });
}
