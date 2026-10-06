<?php
declare(strict_types=1);
namespace InternationalContent;

/** MySQL 8/InnoDB in production; SQLite supported for isolated tests only. */
final class QueueRepository
{
    public function __construct(private readonly \PDO $db)
    {
        $db->setAttribute(\PDO::ATTR_ERRMODE, \PDO::ERRMODE_EXCEPTION);
        if (!in_array($db->getAttribute(\PDO::ATTR_DRIVER_NAME), ['mysql', 'sqlite'], true)) {
            throw new \InvalidArgumentException('MYSQL_OR_TEST_SQLITE_REQUIRED');
        }
    }
    private function execute(string $sql, array $parameters = []): \PDOStatement
    {
        $statement = $this->db->prepare($sql);
        $statement->execute($parameters);
        return $statement;
    }
    private function insertSuffix(): string
    {
        return $this->db->getAttribute(\PDO::ATTR_DRIVER_NAME) === 'mysql'
            ? ' ON DUPLICATE KEY UPDATE id=id' : ' ON CONFLICT DO NOTHING';
    }
    public function plan(array $slot): void
    {
        $this->execute('INSERT INTO seo_articles_queue
            (id,domain,market,local_day,slot,publish_at,status,attempts)
            VALUES (?,?,?,?,?,?,\'queued\',0)' . $this->insertSuffix(),
            [$slot['id'], $slot['domain'], $slot['market'], $slot['local_day'], $slot['slot'], $slot['publish_at']]);
        $row = $this->execute('SELECT * FROM seo_articles_queue WHERE id=?', [$slot['id']])->fetch(\PDO::FETCH_ASSOC);
        foreach (['domain', 'market', 'local_day', 'slot', 'publish_at'] as $key) {
            if (!$row || (string)$row[$key] !== (string)$slot[$key]) throw new \RuntimeException('EXISTING_PLAN_CONFLICT');
        }
    }
    public function expire(string $host, string $today): void
    {
        $this->execute("UPDATE seo_articles_queue SET status='expired',lease_token=NULL,lease_until=NULL
            WHERE domain=? AND local_day<? AND status<>'published'", [$host, $today]);
    }
    public function claim(string $host, string $now, int $maxAttempts = 3): ?array
    {
        $row = $this->execute("SELECT * FROM seo_articles_queue WHERE domain=? AND attempts<?
            AND (status='queued' OR (status='failed' AND retry_after<=?) OR (status='generating' AND lease_until<=?))
            ORDER BY publish_at,id LIMIT 1", [$host, $maxAttempts, $now, $now])->fetch(\PDO::FETCH_ASSOC);
        if (!$row) return null;
        $token = bin2hex(random_bytes(16));
        $until = (new \DateTimeImmutable($now, new \DateTimeZone('UTC')))->modify('+5 minutes')->format('Y-m-d H:i:s');
        $changed = $this->execute("UPDATE seo_articles_queue SET status='generating',lease_token=?,lease_until=?,attempts=attempts+1
            WHERE id=? AND attempts<? AND (status='queued' OR (status='failed' AND retry_after<=?)
            OR (status='generating' AND lease_until<=?))",
            [$token, $until, $row['id'], $maxAttempts, $now, $now])->rowCount();
        return $changed === 1 ? $row + ['token' => $token] : null;
    }
    public function ready(array $claim, array $article): void
    {
        $updated = $this->execute("UPDATE seo_articles_queue SET status='ready',content_json=?,fingerprint=?,canonical_url=?,
            lease_token=NULL,lease_until=NULL,last_error=NULL,retry_after=NULL WHERE id=? AND status='generating' AND lease_token=?",
            [json_encode($article, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE), $article['fingerprint'],
                $article['url'], $claim['id'], $claim['token']])->rowCount();
        if ($updated !== 1) throw new \RuntimeException('GENERATION_LEASE_LOST');
    }
    public function failed(array $claim, string $reason, string $now): void
    {
        $minutes = ((int)$claim['attempts'] + 1) * 5;
        $retry = (new \DateTimeImmutable($now, new \DateTimeZone('UTC')))->modify("+{$minutes} minutes")->format('Y-m-d H:i:s');
        $this->execute("UPDATE seo_articles_queue SET status='failed',last_error=?,retry_after=?,lease_token=NULL,lease_until=NULL
            WHERE id=? AND status='generating' AND lease_token=?", [substr($reason, 0, 100), $retry, $claim['id'], $claim['token']]);
    }
    /** CAS plus an atomic daily counter prevents parallel cron workers exceeding the quota. */
    public function publish(string $host, string $today, string $now, int $quota): int
    {
        if ($quota < 1) return 0;
        $rows = $this->execute("SELECT id FROM seo_articles_queue
            WHERE domain=? AND local_day=? AND status='ready' AND publish_at<=?
            ORDER BY publish_at,id LIMIT 3", [$host, $today, $now])->fetchAll(\PDO::FETCH_COLUMN);
        $published = 0;
        foreach ($rows as $id) {
            $this->db->beginTransaction();
            try {
                $dayId = hash('sha256', $host . '|' . $today);
                $this->execute('INSERT INTO seo_publication_days(id,domain,local_day,published_count)
                    VALUES (?,?,?,0)' . $this->insertSuffix(), [$dayId, $host, $today]);
                $budget = $this->execute('UPDATE seo_publication_days SET published_count=published_count+1
                    WHERE id=? AND published_count<?', [$dayId, $quota])->rowCount();
                $changed = $budget === 1 ? $this->execute("UPDATE seo_articles_queue
                    SET status='published',published_at=? WHERE id=? AND domain=? AND local_day=?
                    AND status='ready' AND publish_at<=?", [$now, $id, $host, $today, $now])->rowCount() : 0;
                if ($changed !== 1) { $this->db->rollBack(); continue; }
                $this->db->commit();
                $published++;
            } catch (\Throwable $error) {
                if ($this->db->inTransaction()) $this->db->rollBack();
                throw $error;
            }
        }
        return $published;
    }
    public function published(string $host, ?string $market = null): array
    {
        $sql = "SELECT id,market,content_json,published_at,canonical_url FROM seo_articles_queue WHERE domain=? AND status='published'";
        $arguments = [$host];
        if ($market !== null) { $sql .= ' AND market=?'; $arguments[] = $market; }
        return $this->execute($sql . ' ORDER BY published_at DESC,id', $arguments)->fetchAll(\PDO::FETCH_ASSOC);
    }
}
