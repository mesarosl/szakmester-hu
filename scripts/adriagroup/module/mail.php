<?php
declare(strict_types=1);
require_once __DIR__ . '/core.php';
require_once __DIR__ . '/email-template.php';

/** Loopia-only TLS clients. No imap extension or external Composer package needed. */
final class AdriaMail
{
    private static function socket(string $host, int $port, bool $tls)
    {
        if (!preg_match('/^[a-z0-9.-]+\\.loopia\\.se$/Di', $host) || !in_array($port, [993, 465, 587], true)) {
            throw new InvalidArgumentException('Nem engedélyezett levelezőszerver.');
        }
        $context = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true,
            'peer_name' => $host, 'allow_self_signed' => false, 'SNI_enabled' => true]]);
        $socket = @stream_socket_client(($tls ? 'tls://' : 'tcp://') . $host . ':' . $port, $errno, $error, 10,
            STREAM_CLIENT_CONNECT, $context);
        if ($socket === false) throw new RuntimeException('Nem sikerült biztonságosan csatlakozni a Loopia levelezőszerverhez.');
        stream_set_timeout($socket, 10);
        // Reject private network peers BEFORE any credential is written.
        $peer = stream_socket_get_name($socket, true);
        $ip = preg_replace('/:\\d+$/', '', (string)$peer);
        $ip = trim($ip, '[]');
        if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
            fclose($socket);
            throw new RuntimeException('Nem nyilvános levelezőszerver-cím.');
        }
        return $socket;
    }

    private static function write($socket, string $data): void
    {
        $offset = 0;
        while ($offset < strlen($data)) {
            $written = fwrite($socket, substr($data, $offset));
            if ($written === false || $written === 0) throw new RuntimeException('A levelezőszerver kapcsolat megszakadt.');
            $offset += $written;
        }
    }

    private static function line($socket): string
    {
        $line = fgets($socket, 16384);
        if ($line === false || strlen($line) >= 16383 || !str_ends_with($line, "\n")) {
            throw new RuntimeException('A levelezőszerver válasza hiányos vagy időtúllépés történt.');
        }
        return $line;
    }

    private static function quote(string $value): string
    {
        if (preg_match('/[\\r\\n\\x00]/', $value)) throw new InvalidArgumentException('Érvénytelen postafiókadat.');
        return '"' . str_replace(['\\', '"'], ['\\\\', '\\"'], $value) . '"';
    }

    private static function imapCommand($socket, string $tag, string $command): array
    {
        self::write($socket, $tag . ' ' . $command . "\r\n");
        $lines = [];
        for ($i = 0; $i < 200; $i++) {
            $line = self::line($socket);
            if (str_starts_with($line, $tag . ' ')) {
                if (!preg_match('/^' . preg_quote($tag, '/') . ' OK\\b/i', $line)) {
                    throw new RuntimeException('Az IMAP-művelet nem engedélyezett. Ellenőrizd a postafiók beállításait.');
                }
                return $lines;
            }
            $lines[] = $line;
        }
        throw new RuntimeException('Az IMAP-válasz túl hosszú.');
    }

    public static function counter(array $settings): array
    {
        if (($settings['imap_user'] ?? '') === '' || ($settings['imap_password'] ?? '') === '') {
            return ['status' => 'waiting', 'count' => null, 'label' => '🟢 Konfigurációra vár (0)', 'checked_at' => null];
        }
        $socket = null;
        try {
            $socket = self::socket($settings['imap_host'], (int)$settings['imap_port'], true);
            if (!preg_match('/^\\* OK\\b/i', self::line($socket))) throw new RuntimeException('IMAP üdvözlő válasz hiányzik.');
            self::imapCommand($socket, 'A1', 'LOGIN ' . self::quote($settings['imap_user']) . ' ' . self::quote($settings['imap_password']));
            $lines = self::imapCommand($socket, 'A2', 'STATUS "INBOX" (UNSEEN)');
            foreach ($lines as $line) {
                if (preg_match('/^\\* STATUS\\s+.*\\(.*\\bUNSEEN\\s+(\\d+)\\b/i', $line, $match)) {
                    return ['status' => 'live', 'count' => (int)$match[1], 'checked_at' => gmdate('c')];
                }
            }
            throw new RuntimeException('Az olvasatlan levélszám hiányzik a válaszból.');
        } catch (Throwable $e) {
            return ['status' => 'error', 'count' => null, 'error' => 'A postafiók jelenleg nem ellenőrizhető.', 'checked_at' => null];
        } finally {
            if (is_resource($socket)) fclose($socket);
        }
    }

    private static function smtpResponse($socket, array $expected): void
    {
        for ($i = 0; $i < 100; $i++) {
            $line = self::line($socket);
            if (!preg_match('/^(\\d{3})([- ])/', $line, $matches)) throw new RuntimeException('Érvénytelen SMTP-válasz.');
            if ($matches[2] === '-') continue;
            if (!in_array((int)$matches[1], $expected, true)) throw new RuntimeException('A Loopia SMTP-szerver nem fogadta el a műveletet.');
            return;
        }
        throw new RuntimeException('Az SMTP-válasz túl hosszú.');
    }

    private static function smtpCommand($socket, string $command, array $expected): void
    {
        self::write($socket, $command . "\r\n");
        self::smtpResponse($socket, $expected);
    }

    /** SMTP acceptance is not a delivery receipt; caller must label it accordingly. */
    public static function send(array $settings, string $brand, string $to, string $subject, string $body, ?string $unsubscribe = null): void
    {
        if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !filter_var($settings['from_email'] ?? '', FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException('Hiányzó vagy érvénytelen feladói/címzetti e-mail.');
        }
        if (empty($settings['smtp_user']) || empty($settings['smtp_password'])) throw new RuntimeException('Az SMTP nincs beállítva.');
        $html = adr_email_template($brand, $subject, $body, $settings, $unsubscribe);
        $socket = self::socket($settings['smtp_host'], (int)$settings['smtp_port'], (int)$settings['smtp_port'] === 465);
        try {
            self::smtpResponse($socket, [220]);
            self::smtpCommand($socket, 'EHLO szakmester.hu', [250]);
            if ((int)$settings['smtp_port'] === 587) {
                self::smtpCommand($socket, 'STARTTLS', [220]);
                if (@stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) !== true) {
                    throw new RuntimeException('Az SMTP TLS-titkosítása nem hozható létre.');
                }
                self::smtpCommand($socket, 'EHLO szakmester.hu', [250]);
            }
            self::smtpCommand($socket, 'AUTH LOGIN', [334]);
            self::smtpCommand($socket, base64_encode($settings['smtp_user']), [334]);
            self::smtpCommand($socket, base64_encode($settings['smtp_password']), [235]);
            self::smtpCommand($socket, 'MAIL FROM:<' . $settings['from_email'] . '>', [250]);
            self::smtpCommand($socket, 'RCPT TO:<' . $to . '>', [250, 251]);
            self::smtpCommand($socket, 'DATA', [354]);
            $headers = ['From: ' . $brand . ' <' . $settings['from_email'] . '>', 'To: <' . $to . '>',
                'Subject: =?UTF-8?B?' . base64_encode($subject) . '?=', 'Date: ' . date(DATE_RFC2822),
                'Message-ID: <' . bin2hex(random_bytes(16)) . '@szakmester.hu>',
                'MIME-Version: 1.0', 'Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: quoted-printable'];
            if ($unsubscribe !== null) {
                if (preg_match('/[\\r\\n]/', $unsubscribe)) throw new InvalidArgumentException('Érvénytelen leiratkozási hivatkozás.');
                $headers[] = 'List-Unsubscribe: <' . $unsubscribe . '>';
            }
            $message = implode("\r\n", $headers) . "\r\n\r\n" . quoted_printable_encode($html);
            $message = str_replace(["\r\n", "\r"], "\n", $message);
            $message = str_replace("\n", "\r\n", preg_replace('/^\\./m', '..', $message));
            self::write($socket, $message . "\r\n.\r\n");
            self::smtpResponse($socket, [250]);
            // Close immediately. A failed QUIT must never turn accepted mail into a retry.
        } finally {
            fclose($socket);
        }
    }
}
