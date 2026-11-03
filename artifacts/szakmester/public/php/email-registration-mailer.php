<?php
declare(strict_types=1);


/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function emailRegistrationConfiguration(): array {
    $file=dirname(__DIR__,2).'/private-data/email-registration-config.php';
    if(!is_file($file)||is_link($file))return [];
    if(!defined('EMAIL_REGISTRATION_INTERNAL'))define('EMAIL_REGISTRATION_INTERNAL',true);
    $configuration=require $file;
    return is_array($configuration)?$configuration:[];
}

function emailRegistrationSend(array $context,string $recipient,string $subject,string $body): bool {
    $configuration=emailRegistrationConfiguration();
    $smtp=$configuration['smtp'] ?? [];
    if(!is_array($smtp)
        || !preg_match('/^[a-z0-9.-]+\.loopia\.se$/Di',$smtp['host'] ?? '')
        || !in_array($smtp['port'] ?? null,[465,587],true)
        || !filter_var($smtp['username'] ?? '',FILTER_VALIDATE_EMAIL)
        || !is_string($smtp['password'] ?? null)||$smtp['password']===''
        || preg_match('/[\r\n\x00]/',$smtp['username'])
        || !filter_var($recipient,FILTER_VALIDATE_EMAIL))return false;
    foreach(['Exception','SMTP','PHPMailer'] as $class)require_once __DIR__.'/email-registration-vendor/'.$class.'.php';
    $mail=new PHPMailer\PHPMailer\PHPMailer(true);
    $mail->isSMTP();
    $mail->Host=$smtp['host'];
    $mail->Port=$smtp['port'];
    $mail->SMTPSecure=$mail->Port===465?PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_SMTPS:PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
    $mail->SMTPAuth=true;
    $mail->AuthType='LOGIN';
    $mail->Username=$smtp['username'];
    $mail->Password=$smtp['password'];
    $mail->Timeout=15;
    $mail->SMTPDebug=0;
    $mail->CharSet='UTF-8';
    // The authenticated mailbox remains the real sender; each local brand is
    // displayed by name. Do not impersonate unconfigured country mailboxes.
    $mail->setFrom($smtp['username'],$context['brand']);
    $mail->addAddress($recipient);
    $mail->Subject=$subject;
    $mail->Body=$body;
    $mail->isHTML(false);
    try {
        return $mail->send();
    } catch(Throwable $error) {
        error_log('Email registration SMTP submission failed; credentials and recipient omitted.');
        return false;
    } finally {
        $mail->smtpClose();
    }
}
