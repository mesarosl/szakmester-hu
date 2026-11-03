<?php
declare(strict_types=1);

// Pure validation, shared by the existing contact endpoint and callback form.

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function contactNormalizeInput(array $input, array $categories = []): array
{
    foreach (['name', 'email', 'message'] as $key) {
        if (!is_string($input[$key] ?? null)) throw new InvalidArgumentException();
    }
    $channel = $input['channel'] ?? 'contact';
    if (!in_array($channel, ['contact', 'advertising'], true)) throw new InvalidArgumentException();
    $name = trim($input['name']);
    $email = trim($input['email']);
    $message = trim($input['message']);
    if (strlen($name) < 2 || strlen($name) > 160 || preg_match('/[\r\n\x00]/', $name)
        || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)
        || strlen($message) > 12000 || str_contains($message, "\x00")
        || ($channel === 'contact' && strlen($message) < 10)) throw new InvalidArgumentException();
    if ($channel === 'contact') {
        return ['subject'=>'Szakmester.hu – új kapcsolatfelvételi üzenet',
            'body'=>"Új üzenet a szakmester.hu Kapcsolat oldaláról.\n\nNév: ".$name."\nVálasz e-mail-címe: ".$email."\n\nÜzenet:\n".$message."\n"];
    }
    foreach (['phone', 'company', 'category'] as $key) {
        if (!is_string($input[$key] ?? null)) throw new InvalidArgumentException();
    }
    $phone = trim($input['phone']); $company = trim($input['company']);
    if (($input['consent'] ?? null) !== true || !empty($input['website'])
        || strlen($phone) > 40 || !preg_match('/^\+?[0-9 ()\/.-]{7,40}$/', $phone)
        || strlen((string)preg_replace('/\D/', '', $phone)) < 7
        || strlen((string)preg_replace('/\D/', '', $phone)) > 15
        || strlen($company) > 240 || preg_match('/[\r\n\x00]/', $company)) throw new InvalidArgumentException();
    $category = null;
    foreach ($categories as $row) {
        if (is_array($row) && ($row['isActive'] ?? true)
            && ($row['slug'] === $input['category'] || (string)$row['id'] === $input['category'])) {
            $category = $row['name']; break;
        }
    }
    if (!is_string($category) || $category === '') throw new InvalidArgumentException();
    return ['subject'=>'Szakmester.hu – hirdetési érdeklődés / visszahívás',
        'body'=>"Hirdetési érdeklődés a szakmester.hu oldaláról; nem munkahirdetés-feladás.\n\nNév: ".$name."\nCégnév: ".$company."\nTelefonszám: ".$phone."\nVálasz e-mail-címe: ".$email."\nSzakma: ".$category."\nHozzájárulás: megadva a kapcsolatfelvételhez.\n\nÜzenet:\n".$message."\n"];
}
