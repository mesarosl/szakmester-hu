---
name: Loopia PHP cookie auth
description: How to set auth cookies correctly on Loopia shared hosting over HTTPS
---

## Rule
Never use `setcookie()` for auth cookies on Loopia. Always use `header()` directly with explicit SameSite and Secure attributes.

```php
// WRONG — setcookie() missing SameSite, cookie silently dropped by browsers
setcookie(AUTH_COOKIE, AUTH_TOKEN, time() + 86400*30, '/', '', false, true);

// CORRECT — header() directly, explicit SameSite=Lax + Secure
$exp = gmdate('D, d-M-Y H:i:s T', time() + 86400 * 30);
header("Set-Cookie: sz_admin=" . AUTH_TOKEN . "; Expires={$exp}; Max-Age=2592000; Path=/; HttpOnly; SameSite=Lax; Secure");
header('Location: https://www.szakmester.hu/admin/');
exit;
```

**Why:** PHP `setcookie()` does not add a SameSite attribute in older PHP versions (fixed in PHP 7.3+ but requires array syntax). Modern browsers (Chrome, Firefox) silently discard cookies without SameSite on HTTPS POST→redirect flows. Loopia PHP 8.3 uses the positional `setcookie()` signature which does NOT add SameSite. The Secure flag must also be explicit.

**Also:** PHP sessions (`session_start()`) are unreliable on Loopia shared hosting — session save path may not be writable. Always use cookie-based auth instead of PHP sessions for admin panels on Loopia.

**How to apply:** Any time you need PHP auth on a Loopia-hosted site, use `header("Set-Cookie: ...")` directly and include `SameSite=Lax; Secure` in the header string. Use an absolute URL for the redirect Location.

## Canonical admin host

Serve the login form on the same hostname that receives its post-login redirect. A host-only cookie created on the bare domain is not sent to `www`, even when both resolve to the same site.

**Why:** An admin POST on the bare domain returned success and a cookie, then redirected to `www`; the browser arrived without that cookie and showed the login form again. Server-side login tests run only on `www` passed, hiding the real user failure. The owner confirmed the corrected login worked after canonical-host handling and password rotation.

**How to apply:** Redirect bare-domain admin GET requests to the canonical `www` host before showing the form. Preserve cached-form POSTs with a 307 redirect so the browser submits on the canonical host. Verify a fresh browser journey starting from both hostnames, not only an HTTP login response.
