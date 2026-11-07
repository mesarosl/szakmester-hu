<?php
declare(strict_types=1);

/**
 * Shared moderation predicate for text that is exposed as a public profile field.
 */

/* HU PHP HEADER PRIVACY */
if (!\headers_sent()) { \header_remove('X-Powered-By'); }
function workerProfilePublicTextIsSafe(string $value): bool
{
    $contactMatch = preg_match(
        '/(?:[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}|(?:https?:\/\/|www\.)[^\s]+|\b(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,}(?:\/[^\s]*)?)/iu',
        $value
    );
    if ($contactMatch !== 0) {
        return false;
    }
    $phoneMatch = preg_match('/(?<!\d)(?:\+?\d[\s().\/-]*){8,15}(?!\d)/u', $value);
    if ($phoneMatch !== 0) {
        return false;
    }
    $hungarianAddressMatch = preg_match('/\b(?:utca|u\.|út|ut|tér|köz|sor|hrsz)\s+\d/iu', $value);
    if ($hungarianAddressMatch !== 0) {
        return false;
    }
    return preg_match(
        '/\b\d{1,5}\s+[\p{L}0-9.\'-]+(?:\s+[\p{L}0-9.\'-]+){0,3}\s+\b(?:street|st\.?|road|rd\.?|avenue|ave\.?|boulevard|blvd\.?|lane|ln\.?|drive|dr\.?|strasse|straße|gasse|platz)(?=\s|$|[,;])|\b[\p{L}0-9.\'-]+(?:\s+[\p{L}0-9.\'-]+){0,3}\s+\b(?:street|st\.?|road|rd\.?|avenue|ave\.?|boulevard|blvd\.?|lane|ln\.?|drive|dr\.?|strasse|straße|gasse|platz)\s+\d{1,5}\b/iu',
        $value
    ) === 0;
}