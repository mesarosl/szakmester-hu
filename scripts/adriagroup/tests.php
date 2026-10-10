<?php
declare(strict_types=1);
require_once __DIR__ . '/module/core.php';
require_once __DIR__ . '/module/mail.php';
require_once __DIR__ . '/module/legacy-import.php';

$checks = 0;
function check(bool $condition, string $label): void {
    global $checks;
    if (!$condition) throw new RuntimeException('FAIL: ' . $label);
    $checks++;
}
function rejects(callable $callback, string $label): void {
    try { $callback(); } catch (Throwable $e) { check(true, $label); return; }
    check(false, $label);
}
$db = new PDO('sqlite::memory:'); // Explicit isolated fixture, never production fallback.
adr_create_schema($db);
adr_create_schema($db);
$nexus = new AdriaNexus($db, random_bytes(32));
$password = 'Test-only password, never a live credential';
$hash = password_hash($password, PASSWORD_BCRYPT);
$legacy = adr_normalize_legacy(['passwordHash' => $hash], [
    ['username' => 'fixture-mod', 'pw_hash' => $hash, 'active' => true,
     'name' => 'Teszt', 'permissions' => ['email-read', 'email-write', 'translation-track'], 'token' => 'must-disappear'],
], ['primary' => 'owner@example.invalid', 'fixture-mod' => 'mod@example.invalid']);
check($legacy['admins'][0]['password_hash'] === $hash, 'hash preserved, not double-hashed');
check(!isset($legacy['moderators'][0]['metadata']['token']), 'legacy token stripped');
rejects(fn() => adr_normalize_legacy(['passwordHash' => $hash], [], []), 'missing real email blocks import');
$plain = adr_normalize_legacy(['password' => $password], [], ['primary' => 'owner@example.invalid']);
check(password_verify($password, $plain['admins'][0]['password_hash']), 'legacy plaintext converted to hash in memory');
$result = $nexus->importCountry('hu', $legacy['admins'], $legacy['moderators'], hash('sha256', 'fixture-hu'));
check($result === ['admins' => 1, 'moderators' => 1], 'all legacy rows imported');
check($nexus->importCountry('hu', $legacy['admins'], $legacy['moderators'], hash('sha256', 'fixture-hu'))['already_imported'], 'idempotent import');
rejects(fn() => $nexus->importCountry('hu', $legacy['admins'], [], hash('sha256', 'changed')), 'source drift blocks reimport');
rejects(fn() => $nexus->login('hu', 'admin', '', $password), 'activation required');
$nexus->activate(['hu']);
$token = $nexus->login('hu', 'admin', '', $password);
check(is_string($token) && strlen($token) === 64, 'random SQL login session');
check($nexus->authenticate('hu', $token)['role'] === 'admin', 'primary password-only login preserved');
check($nexus->authenticate('ro', $token) === null, 'country cookie isolation');
check($nexus->login('hu', 'admin', '', 'incorrect') === null, 'wrong password rejected');
check($nexus->authenticate('hu', 'old-static-cookie-token') === null, 'legacy cookies rejected');
$modToken = $nexus->login('hu', 'moderator', 'fixture-mod', $password);
check($nexus->authenticate('hu', $modToken)['perms'] === ['email-read', 'email-write', 'translation-track'], 'moderator permissions preserved');
check($nexus->login('hu', 'moderator', 'other-user', $password) === null, 'moderator identifier required');
$id = (int)$nexus->accounts('hu', 'moderator')[0]['id'];
rejects(fn() => $nexus->deleteAccount('hu', 'moderator', $id, 'wrong@example.invalid'), 'exact deletion confirmation required');
rejects(fn() => $nexus->deleteAccount('ro', 'moderator', $id, 'mod@example.invalid'), 'cross-country deletion rejected');
rejects(fn() => $nexus->deleteAccount('hu', 'admin_users; DROP TABLE admin_users', $id, ''), 'SQL table injection rejected');
$nexus->deleteAccount('hu', 'moderator', $id, 'mod@example.invalid');
check($nexus->authenticate('hu', $modToken) === null, 'deletion revokes existing session instantly');
check($nexus->login('hu', 'moderator', 'fixture-mod', $password) === null, 'deleted account cannot log in');
$nexus->importCountry('hu', $legacy['admins'], $legacy['moderators'], hash('sha256', 'fixture-hu'));
check(count($nexus->accounts('hu', 'moderator')) === 0, 'reimport cannot resurrect deleted account');
check(!array_key_exists('password_hash', $nexus->accounts('hu', 'admin')[0]), 'account DTO never exposes credential');
$nexus->saveSettings('hu', [
    'imap_user' => 'mail@example.invalid', 'imap_password' => 'fixture-imap-secret',
    'smtp_user' => 'mail@example.invalid', 'smtp_password' => 'fixture-smtp-secret',
    'from_email' => 'mail@example.invalid', 'legal_disclaimer' => 'Tulajdonos által megadott jogi szöveg.',
    'phone' => '+36 00 000 0000', 'messenger_url' => 'https://m.me/example', 'tiktok_url' => 'https://www.tiktok.com/@example',
]);
$stored = $db->query('SELECT imap_secret,settings_json FROM nexus_country_settings')->fetch(PDO::FETCH_ASSOC);
check(!str_contains($stored['imap_secret'] . $stored['settings_json'], 'fixture-imap-secret'), 'mailbox password encrypted at rest');
$public = $nexus->settings('hu');
check(!isset($public['imap_password']) && $public['has_imap_password'], 'secret presence only in DTO');
check($nexus->settings('hu', true)['imap_password'] === 'fixture-imap-secret', 'authenticated server decryption');
$nexus->saveSettings('hu', ['imap_password' => '', 'smtp_password' => '', 'legal_disclaimer' => 'Szerkesztett szöveg.']);
check($nexus->settings('hu', true)['imap_password'] === 'fixture-imap-secret', 'blank password preserves encrypted value');
check($nexus->settings('hu')['legal_disclaimer'] === 'Szerkesztett szöveg.', 'editable legal footer persisted');
rejects(fn() => $nexus->saveSettings('hu', ['imap_host' => '127.0.0.1']), 'SSRF host blocked');
rejects(fn() => $nexus->saveSettings('hu', ['smtp_port' => 25]), 'unencrypted SMTP rejected');
rejects(fn() => $nexus->saveSettings('hu', ['messenger_url' => 'javascript:alert(1)']), 'unsafe social URL rejected');
rejects(fn() => $nexus->decrypt(base64_encode(random_bytes(30))), 'ciphertext integrity required');
$waiting = AdriaMail::counter($nexus->settings('tr', true));
check($waiting['status'] === 'waiting' && $waiting['count'] === null, 'waiting (0) is not a real unread zero');
$settings = $nexus->settings('hu');
$html = adr_email_template('szakmester', 'Teszt tárgy', '<script>alert(1)</script>', $settings);
check(str_contains($html, 'SZAKMESTER') && str_contains($html, 'tel:+36000000000'), 'uppercase corporate header and phone action');
check(!str_contains($html, '<script>') && str_contains($html, '&lt;script&gt;'), 'email body escaped');
check(strrpos($html, 'JOGI NYILATKOZAT') > strrpos($html, 'TIKTOK'), 'red legal disclaimer is the final footer');
rejects(fn() => adr_email_template('SZAKMESTER', "subject\r\nBcc: stolen@example.invalid", 'Body', $settings), 'mail header injection rejected');
rejects(fn() => adr_email_template('SZAKMESTER', 'subject', 'Body', ['legal_disclaimer' => '']), 'no legal copy means no outgoing mail');
$records = [
    ['email' => 'yes@example.invalid', 'verified' => true, 'active' => true, 'marketing_opt_in' => 1],
    ['email' => 'no@example.invalid', 'verified' => true, 'active' => true],
    ['email' => 'unverified@example.invalid', 'verified' => false, 'active' => true, 'marketing_opt_in' => true],
    ['email' => 'inactive@example.invalid', 'verified' => true, 'active' => false, 'marketing_opt_in' => true],
    ['email' => 'conflict@example.invalid', 'verified' => true, 'active' => true, 'marketing_opt_in' => true],
    ['email' => 'conflict@example.invalid', 'verified' => true, 'active' => true, 'marketing_opt_in' => false],
];
$nexus->refreshRecipients('hu', fn() => $records);
check($nexus->recipients('hu', 'marketing') === ['yes@example.invalid'], 'SQL marketing filter requires explicit consent');
check($nexus->recipients('ro', 'marketing') === [], 'campaign recipients never cross countries');
check(count($nexus->recipients('hu', 'operational')) === 3, 'verified operational recipients exclude inactive accounts');
$records[0]['marketing_opt_in'] = false;
$nexus->refreshRecipients('hu', fn() => $records);
check($nexus->recipients('hu', 'marketing') === [], 'dynamic withdrawal of consent honored');
rejects(fn() => $nexus->refreshRecipients('hu', fn() => null), 'unavailable live recipient source blocks broadcast');
$db->exec('UPDATE nexus_recipients SET refreshed_at=0');
check($nexus->recipients('hu', 'operational') === [], 'stale recipients cannot be sent mail');
$conflictingDb = new PDO('sqlite::memory:');
$conflictingDb->exec('CREATE TABLE admin_users(id INTEGER)');
rejects(fn() => adr_create_schema($conflictingDb), 'unrelated database tables protected');
echo "PASS: $checks isolated backend checks. No production data changed and no email sent.\n";
