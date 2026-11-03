<?php
declare(strict_types=1);
namespace Szakmester\Video;


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
final class VideoJobService
{
    public function __construct(private readonly VideoRepository $repository) {}

    public function enqueueSavedProfiles(string $owner, DomainContext $origin): array
    {
        $state=\masterOnboardingWithDraft($owner,static fn(&$s)=>[$s,false]);
        $video=$state['draft']['video']??[];
        if (($video['mediaConsent']??false)!==true) return [];
        $photos=array_values(array_column(array_filter($state['media'],static fn($m)=>$m['kind']==='photo'),'id'));
        $queued=[];
        foreach ($state['draft']['listings']??[] as $listing) {
            $country=$listing['country'];
            $prefs=$video['countryPreferences'][$country]??[];
            $profile=$prefs['profileMediaId']??($photos[0]??'');
            $refs=$prefs['referenceMediaIds']??array_slice(array_values(array_diff($photos,[$profile])),0,5);
            if (count($refs)<3) continue;
            try {
                $row=$this->create($owner,$origin,['country'=>$country,'profileMediaId'=>$profile,
                    'referenceMediaIds'=>$refs,'selectedMusicStyle'=>$prefs['musicStyle']??($video['musicStyle']??'modern_pop'),
                    'videoConsent'=>true,'commentConsent'=>$prefs['commentConsent']??($video['commentConsent']??false)]);
                $queued[]=['id'=>$row['id'],'country'=>$row['country'],'status'=>$row['status']];
            } catch (\InvalidArgumentException) {
                // Incomplete country drafts are saved, never presented as generated videos.
                continue;
            }
        }
        return $queued;
    }

    public static function sourceHash(array $state, string $country): string
    {
        $listing = null;
        foreach ($state['draft']['listings'] ?? [] as $row) if (($row['country'] ?? '') === $country) $listing = $row;
        $video = $state['draft']['video'] ?? [];
        return hash('sha256',json_encode([$listing, $video['mediaConsent'] ?? false,
            $video['countryPreferences'][$country] ?? null, array_column($state['media'] ?? [],'id')],JSON_THROW_ON_ERROR));
    }

    public function create(string $owner, DomainContext $origin, array $input): array
    {
        if (($input['videoConsent'] ?? false) !== true || !is_bool($input['commentConsent'] ?? null)) {
            throw new \InvalidArgumentException('VIDEO_CONSENT_REQUIRED');
        }
        $country = $input['country'] ?? '';
        if (!is_string($country)) throw new \InvalidArgumentException('INVALID_VIDEO_COUNTRY');
        $target = DomainContext::destination($country);
        $style = $input['selectedMusicStyle'] ?? '';
        if (!is_string($style)) throw new \InvalidArgumentException('INVALID_MUSIC_STYLE');
        $target->musicKey($style);
        $profileId = $input['profileMediaId'] ?? '';
        $refs = $input['referenceMediaIds'] ?? [];
        if (!is_string($profileId) || !is_array($refs) || count($refs)<3 || count($refs)>5
            || count(array_unique($refs)) !== count($refs) || in_array($profileId,$refs,true)) {
            throw new \InvalidArgumentException('THREE_TO_FIVE_REFERENCES_REQUIRED');
        }
        $snapshot = \masterOnboardingWithDraft($owner, static function (array &$state) use ($target,$input,$style,$profileId,$refs): array {
            $listing = null;
            foreach ($state['draft']['listings'] ?? [] as $row) if (($row['country'] ?? '') === $target->country) $listing = $row;
            if (!$listing) throw new \InvalidArgumentException('SAVED_COUNTRY_PROFILE_REQUIRED');
            $files = [];
            foreach ($state['media'] as $media) if ($media['kind'] === 'photo') $files[$media['id']] = $media['file'];
            foreach ([$profileId,...$refs] as $id) {
                if (!is_string($id) || !isset($files[$id]) || !preg_match('/^[a-f0-9]{32}\.webp$/D',$files[$id])) {
                    throw new \InvalidArgumentException('OWNED_PHOTOS_REQUIRED');
                }
            }
            $name = $listing['displayName'] ?? '';
            $address = implode(' ',array_filter([$listing['zip'] ?? '',$listing['city'] ?? '',$listing['street'] ?? '',$listing['houseNumber'] ?? '']));
            $phones = array_values(array_filter($listing['phones'] ?? [],static fn($p)=>is_string($p)&&trim($p)!==''));
            if (!$name || !$address || !$phones || mb_strlen($name)>200 || mb_strlen($address)>200 || mb_strlen($phones[0])>200) {
                throw new \InvalidArgumentException('VIDEO_PROFILE_FIELDS_REQUIRED');
            }
            $state['draft']['video']['mediaConsent'] = true;
            $state['draft']['video']['countryPreferences'][$target->country] = [
                'mediaConsent'=>true,'musicStyle'=>$style,'commentConsent'=>$input['commentConsent'],
                'profileMediaId'=>$profileId,'referenceMediaIds'=>$refs,
            ];
            return [['sourceHash'=>self::sourceHash($state,$target->country),
                'profileFile'=>$files[$profileId],'referenceFiles'=>array_map(static fn($id)=>$files[$id],$refs),
                'profile'=>['name'=>$name,'address'=>$address,'phone'=>$phones[0],'isApproved'=>false]],true];
        });
        $active = $this->repository->listOwned($owner,$origin->domain);
        if (count($active)>=100) throw new \RuntimeException('VIDEO_HISTORY_LIMIT');
        foreach ($active as $old) {
            if ($old['country'] === $target->country && $old['sourceHash'] === $snapshot['sourceHash']
                && in_array($old['status'],['queued','processing','ready'],true)) return $old;
        }
        $id = bin2hex(random_bytes(16));
        $record = ['id'=>$id,'ownerId'=>$owner,'originDomain'=>$origin->domain,'domain'=>$target->domain,
            'country'=>$target->country,'brand'=>$target->brand,'language'=>$target->language,
            'videoConsent'=>true,'commentConsent'=>$input['commentConsent'],'musicStyle'=>$style,
            'musicKey'=>$target->musicKey($style),'logoFile'=>'brand.png','createdAt'=>gmdate('c'),
            'status'=>'queued','approvedByOwner'=>false,'generatedVideoPath'=>null,'autoPublishEnabled'=>false,...$snapshot];
        return $this->repository->update($id,static fn($old)=>$record);
    }

    public function visible(array $record, array $state): array
    {
        $current = hash_equals($record['sourceHash'],self::sourceHash($state,$record['country']))
            && ($state['draft']['video']['mediaConsent'] ?? false) === true;
        $row = array_intersect_key($record,array_flip(['id','country','domain','brand','status','errorCode','approvedByOwner']));
        if (!$current) { $row['status']='canceled'; $row['approvedByOwner']=false; }
        $row['videoUrl'] = $current && $record['status']==='ready' && is_file($this->repository->directory().'/'.$record['id'].'.mp4')
            ? 'preview.php?action=media&id='.$record['id'] : null;
        return $row;
    }

    public function approve(string $id, string $owner, DomainContext $origin, array $state): array
    {
        $this->repository->owned($id,$owner,$origin->domain);
        return $this->repository->update($id,function($record) use ($state,$owner,$origin) {
            if (($record['ownerId']??'')!==$owner || ($record['originDomain']??'')!==$origin->domain
                || $record['status']!=='ready' || !is_file($this->repository->directory().'/'.$record['id'].'.mp4')
                || $this->visible($record,$state)['status']!=='ready') throw new \RuntimeException('CURRENT_VIDEO_REQUIRED');
            $record['approvedByOwner']=true; $record['approvedAt']=gmdate('c');
            $record['autoPublishEnabled']=false;
            return $record;
        });
    }
}