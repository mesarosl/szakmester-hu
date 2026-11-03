<?php
declare(strict_types=1);
namespace Szakmester\Video;

/** Optional future SQL projection. Not wired over the existing file-based accounts. */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
final class PdoVideoRepository
{
    public function __construct(private readonly \PDO $pdo) {}
    public function findOwned(string $id, string $owner, string $domain): ?array
    {
        $query = $this->pdo->prepare('SELECT * FROM professional_video_records WHERE id = :id AND owner_id = :owner AND origin_domain = :domain');
        $query->execute(['id'=>$id, 'owner'=>$owner, 'domain'=>$domain]);
        return $query->fetch(\PDO::FETCH_ASSOC) ?: null;
    }
    public function insert(array $record): void
    {
        $query = $this->pdo->prepare('INSERT INTO professional_video_records
            (id,owner_id,origin_domain,destination_domain,country_code,video_consent,comment_consent,selected_music_style,status)
            VALUES (:id,:owner,:origin,:destination,:country,:consent,:comments,:music,:status)');
        $query->execute(['id'=>$record['id'],'owner'=>$record['ownerId'],'origin'=>$record['originDomain'],
            'destination'=>$record['domain'],'country'=>$record['country'],'consent'=>(int)$record['videoConsent'],
            'comments'=>(int)$record['commentConsent'],'music'=>$record['musicStyle'],'status'=>$record['status']]);
    }
}