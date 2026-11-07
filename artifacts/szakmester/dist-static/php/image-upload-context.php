<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__ . '/services/ImageOptimizer.php';

/**
 * Draft uploads can precede location/trade entry. Keep those private opaque IDs
 * pending rather than inventing geography or exposing a legal name for an anonymous profile.
 */
function imageUploadContext(array $record, string $role): ?array
{
    $countries = json_decode((string)file_get_contents(__DIR__.'/../data/work-countries.json'), true);
    if (!is_array($countries)) throw new RuntimeException('Country registry unavailable.');
    $domains = [
        'szakmester.hu'=>'HU','fachmeister.eu'=>'DE','mojmajstor.eu'=>'HR',
        'masterbun.ro'=>'RO','dobrymistrz.pl'=>'PL','werkbijons.eu'=>'NL','mastrolavoro.it'=>'IT',
    ];
    if (($record['visibilityMode'] ?? null) === 'anonymous') {
        $record['user_name'] = 'Munkakereső';
        unset($record['businessName']);
    }
    $context = ImageOptimizer::context($record, $countries, (string)($_SERVER['HTTP_HOST'] ?? ''), $domains);
    foreach (match($role){'worker'=>['province','category','user_name'],'employer'=>['province','city','category'],default=>['province','city','category','user_name']} as $key) {
        if ($context[$key] === '') return null;
    }
    return $context;
}

function imageUploadMasterRecord(array $draft, array $listing): array
{
    return [
        'countryCode'=>$listing['country'] ?? '',
        'province'=>$listing['province'] ?? ($listing['regions'][0] ?? ''),
        'city'=>$listing['city'] ?? '',
        'category'=>$listing['categorySlugs'][0] ?? '',
        'businessName'=>$draft['business']['companyName'] ?? ($listing['displayName'] ?? ''),
    ];
}

function imageUploadNameMasterMedia(array &$state, string $directory): void
{
    foreach ($state['media'] as &$media) {
        foreach ($state['draft']['listings'] ?? [] as $listing) {
            if (!in_array($media['id'], $listing['mediaIds'] ?? [], true)) continue;
            try {
                $context = imageUploadContext(imageUploadMasterRecord($state['draft'],$listing),'master');
                $media['namingPending'] = $context === null;
                if ($context !== null) $media['file'] = ImageOptimizer::stagePrivateName($directory,$media['id'],$media['file'],'master',$context);
            } catch (Throwable) {
                // A naming issue must not block unrelated owner edits or remove old bytes.
                $media['namingPending'] = true;
                error_log('Private image naming remains pending after draft save.');
            }
            break;
        }
    }
    unset($media);
}
