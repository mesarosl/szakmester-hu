<?php
declare(strict_types=1);
namespace InternationalContent;
require_once __DIR__ . '/MarketRegistry.php';

final class PublicationSchedule
{
    public static function day(string $date, \DateTimeZone $zone): \DateTimeImmutable
    {
        $day = \DateTimeImmutable::createFromFormat('!Y-m-d', $date, $zone);
        if (!$day || $day->format('Y-m-d') !== $date) throw new \InvalidArgumentException('INVALID_LOCAL_DATE');
        return $day;
    }

    public static function quota(string $launchDate, string $localDate, string $timezone): int
    {
        $zone = new \DateTimeZone($timezone);
        $launch = self::day($launchDate, $zone);
        $day = self::day($localDate, $zone);
        if ($day < $launch) return 0;
        return (int)$launch->diff($day)->days < 3 ? 3 : 1;
    }

    /** One shared budget per physical host, not three per language on that host. */
    public static function slots(string $host, array $policy, int $days, int $startDay = 0): array
    {
        $host = MarketRegistry::host($host);
        if ($days < 1 || $days > 366 || $startDay < 0 || $startDay > 36500) throw new \InvalidArgumentException('INVALID_HORIZON');
        $zone = new \DateTimeZone($policy['timezone']);
        $launch = self::day($policy['launch_date'], $zone);
        $markets = MarketRegistry::HOSTS[$host];
        $utc = new \DateTimeZone('UTC');
        $slots = [];
        $ordinal = $startDay < 3 ? $startDay * 3 : 9 + $startDay - 3;
        for ($index = $startDay; $index < $startDay + $days; $index++) {
            // Calendar days, not 86400 seconds: DST must not shift the schedule.
            $day = $launch->modify("+{$index} days");
            foreach ($index < 3 ? [9, 13, 17] : [9] as $slot => $hour) {
                $market = $markets[$ordinal++ % count($markets)];
                $local = $day->setTime($hour, 0);
                $slots[] = [
                    'id' => hash('sha256', $host . '|' . $day->format('Y-m-d') . '|' . $slot),
                    'domain' => $host, 'market' => $market, 'local_day' => $day->format('Y-m-d'),
                    'slot' => $slot, 'publish_at' => $local->setTimezone($utc)->format('Y-m-d H:i:s'),
                ];
            }
        }
        return $slots;
    }
}
