<?php
declare(strict_types=1);

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
require_once __DIR__.'/InvoiceEngine.php';

/** Every billing message must also reach the owner's central accounting inbox. */
function adr_invoice_recipients(array $spec): array
{
    $primary = 'szamla@szakmester.hu';
    $to = $spec['to'] ?? null;
    $copies = $spec['cc'] ?? [];
    if (is_string($copies)) $copies = [$copies];
    if (!is_array($copies)) throw new InvalidArgumentException('Érvénytelen számlázási másolati cím.');
    foreach (array_merge([$to], $copies) as $address) {
        if (!is_string($address) || strlen($address) > 254 || preg_match('/[\r\n\x00]/', $address)
            || !filter_var($address, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException('Érvénytelen számlázási címzett.');
        }
    }
    $seen = [strtolower($to) => true];
    $cc = [];
    foreach (array_merge([$primary], $copies) as $address) {
        $key = strtolower($address);
        if (isset($seen[$key])) continue;
        $seen[$key] = true;
        $cc[] = $address;
    }
    return ['to' => $to, 'cc' => $cc];
}

function adr_invoice_engine(string $root): AdriaInvoiceEngine
{
    // No environment/development PDO, JSON catalogue, guessed tables, or storage conversion.
    $path = dirname($root).'/private-data/invoice-sql.php';
    if (!is_file($path) || is_link($path)) throw new RuntimeException('Az igazolt központi számlázási SQL-forrás még nincs bekötve.');
    $config = require $path;
    if (!is_array($config) || !(($config['pdo'] ?? null) instanceof PDO) || !is_array($config['countries'] ?? null)) {
        throw new RuntimeException('A számlázási SQL-beállítás nem érvényes.');
    }
    return new AdriaInvoiceEngine($config['pdo'], $config['countries']);
}

function adr_invoice_sender(array $settings): Closure
{
    if (empty($settings['smtp_user']) || empty($settings['smtp_password'])
        || !filter_var($settings['from_email'] ?? '', FILTER_VALIDATE_EMAIL)
        || !preg_match('/^[a-z0-9.-]+\.loopia\.se$/Di', $settings['smtp_host'] ?? '')
        || !in_array((int)($settings['smtp_port'] ?? 0), [465, 587], true)) {
        throw new InvalidArgumentException('Ehhez az országhoz nincs kész Loopia SMTP-beállítás.');
    }
    if (preg_match('/[\r\n\x00]/', $settings['smtp_user'].$settings['from_email'])) throw new InvalidArgumentException('Érvénytelen levelezési beállítás.');
    // Deploy the three runtime classes and their licence, not unused language/Composer tooling.
    foreach (['Exception', 'SMTP', 'PHPMailer'] as $class) require_once __DIR__.'/vendor/phpmailer/phpmailer/src/'.$class.'.php';
    return static function(array $spec) use ($settings): void {
        $recipients = adr_invoice_recipients($spec);
        $mail = new PHPMailer\PHPMailer\PHPMailer(true);
        $mail->isSMTP();
        $mail->Host = $settings['smtp_host'];
        $mail->Port = (int)$settings['smtp_port'];
        $mail->SMTPSecure = $mail->Port === 465 ? PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS : PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
        $mail->SMTPAuth = true;
        $mail->AuthType = 'LOGIN';
        $mail->Username = $settings['smtp_user'];
        $mail->Password = $settings['smtp_password'];
        $mail->Timeout = 12;
        $mail->SMTPDebug = 0;
        $mail->CharSet = 'UTF-8';
        $mail->setFrom($settings['from_email'], 'ADRIA GROUP');
        $mail->addAddress($recipients['to']);
        foreach ($recipients['cc'] as $copy) $mail->addCC($copy);
        $mail->Subject = $spec['subject'];
        $mail->Body = $spec['body'];
        foreach($spec['attachments']??[] as $attachment){
            if(!is_string($attachment['path']??null)||is_link($attachment['path'])||!is_file($attachment['path']))throw new InvalidArgumentException('Hiányzó számlacsatolmány.');
            $mail->addAttachment($attachment['path'],$attachment['name']??'invoice.pdf','base64','application/pdf');
        }
        $mail->isHTML(false);
        // An error before the SMTP envelope means nothing was sent; safe manual retry.
        try { $connected = $mail->smtpConnect(); }
        catch (Throwable) { throw new AdriaInvoiceNotSent('SMTP-kapcsolat nem jött létre.'); }
        if (!$connected) throw new AdriaInvoiceNotSent('SMTP-kapcsolat nem jött létre.');
        try {
            if (!$mail->send()) throw new RuntimeException('Bizonytalan SMTP-átvétel.');
        } finally { $mail->smtpClose(); }
    };
}
