<?php
declare(strict_types=1);
// CLI-only byte-preserving PHP patcher. Never deployed as a web endpoint.
const PRIVACY_MARKER = '/* HU PHP HEADER PRIVACY */';
const PRIVACY_CODE = "\n/* HU PHP HEADER PRIVACY */\nif (!\\headers_sent()) { \\header_remove('X-Powered-By'); }\n";
function privacyPatch(string $source): string {
    if (str_contains($source, PRIVACY_MARKER)) {
        if (substr_count($source, PRIVACY_CODE) !== 1) {
            throw new RuntimeException('Unexpected existing header privacy marker');
        }
        return $source;
    }
    $tokens = token_get_all($source, TOKEN_PARSE);
    $offset = 0;
    $index = 0;
    foreach ($tokens as $i => $token) {
        if (is_array($token) && $token[0] === T_OPEN_TAG) {
            $offset += strlen($token[1]);
            $index = $i + 1;
            break;
        }
        // A rendered HTML template must remove the header before its first output.
        if (is_array($token) && $token[0] === T_INLINE_HTML && trim($token[1]) !== '') {
            return "<?php".PRIVACY_CODE."?>".$source;
        }
        $offset += strlen(is_array($token) ? $token[1] : $token);
    }
    if (!$index) throw new RuntimeException('No full PHP opening tag');
    $count = count($tokens);
    while ($index < $count) {
        $token = $tokens[$index];
        if (is_array($token) && in_array($token[0], [T_WHITESPACE, T_COMMENT, T_DOC_COMMENT], true)) {
            $offset += strlen($token[1]); $index++; continue;
        }
        // strict_types must remain the first statement; namespace must remain first
        // except for declare. Insert inside a braced namespace, not before it.
        if (is_array($token) && in_array($token[0], [T_DECLARE, T_NAMESPACE], true)) {
            $isDeclare = $token[0] === T_DECLARE;
            do {
                $token = $tokens[$index++];
                $offset += strlen(is_array($token) ? $token[1] : $token);
                if ($isDeclare && in_array($token, ['{', ':'], true)) {
                    throw new RuntimeException('Block declare needs manual review');
                }
            } while ($index < $count && $token !== ';' && $token !== '{');
            continue;
        }
        break;
    }
    $candidate = substr($source, 0, $offset).PRIVACY_CODE.substr($source, $offset);
    token_get_all($candidate, TOKEN_PARSE);
    return $candidate;
}
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
    try { echo privacyPatch(stream_get_contents(STDIN)); }
    catch (Throwable $e) { fwrite(STDERR, $e->getMessage()."\n"); exit(1); }
}
