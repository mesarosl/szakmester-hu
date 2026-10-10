<?php
declare(strict_types=1);

/**
 * Convert actual legacy records in memory, never write plaintext credentials.
 * Missing email identities block import; do not infer them from a brand/domain.
 */
function adr_normalize_legacy(array $primary, array $moderators, array $emailMapping): array
{
    $hash = $primary['passwordHash'] ?? $primary['password_hash'] ?? null;
    if ($hash === null && is_string($primary['password'] ?? null) && $primary['password'] !== '') {
        $hash = password_hash($primary['password'], PASSWORD_BCRYPT, ['cost' => 12]);
    }
    if (!is_string($hash) || empty(password_get_info($hash)['algo'])) throw new RuntimeException('A meglévő főadmin hitelesítési adata nem importálható.');
    $email = $primary['email'] ?? $emailMapping['primary'] ?? '';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) throw new RuntimeException('A főadmin valódi e-mail-címét hozzá kell rendelni az importhoz.');
    $admin = ['email' => $email, 'password_hash' => $hash, 'login_name' => $primary['username'] ?? '__primary__',
        'active' => true, 'source_key' => 'primary', 'metadata' => ['name' => 'Főadmin', 'permissions' => ['all']]];
    $converted = [];
    foreach ($moderators as $row) {
        $username = $row['username'] ?? '';
        if (!is_string($username) || $username === '') throw new RuntimeException('Hiányzó moderátorazonosító.');
        $email = $row['email'] ?? $emailMapping[$username] ?? '';
        if ($email === '' && filter_var($username, FILTER_VALIDATE_EMAIL)) $email = $username;
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) throw new RuntimeException('A moderátor valódi e-mail-címét hozzá kell rendelni az importhoz.');
        $hash = $row['pw_hash'] ?? $row['password_hash'] ?? $row['passwordHash'] ?? null;
        if ($hash === null && is_string($row['password'] ?? null) && $row['password'] !== '') {
            $hash = password_hash($row['password'], PASSWORD_BCRYPT, ['cost' => 12]);
        }
        if (!is_string($hash) || empty(password_get_info($hash)['algo'])) throw new RuntimeException('A moderátor jelszóadata nem importálható.');
        $converted[] = [
            'email' => $email, 'password_hash' => $hash, 'login_name' => $username,
            'active' => (bool)($row['active'] ?? false), 'source_key' => 'moderator:' . $username,
            'metadata' => ['name' => $row['name'] ?? $username, 'permissions' => $row['permissions'] ?? [],
                'legacy_id' => $row['id'] ?? null, 'country' => $row['country'] ?? null],
        ];
    }
    return ['admins' => [$admin], 'moderators' => $converted];
}
