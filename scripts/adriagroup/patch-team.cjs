'use strict';
const {execFileSync}=require('node:child_process');
const bossLink="<?php if (function_exists('adr_nexus_boss_link')) adr_nexus_boss_link(); ?>";
function addBossLink(code) {
  // Native PHP also contains email HTML strings and a later login renderer.
  // Only real inline HTML is changed, never string literals or just the last body.
  return execFileSync('php',['-r',
    '$s=file_get_contents("php://stdin");foreach(token_get_all($s) as $t){if(is_array($t)){echo $t[0]===T_INLINE_HTML?str_replace("</body>",$argv[1]."\\n</body>",$t[1]):$t[1];}else echo $t;}',
    bossLink],{input:code,maxBuffer:12000000}).toString();
}
// Pure, idempotent edits over a fresh native admin baseline. Never touch credentials.
function patchNative(code) {
  if(code.includes('ADR_NEXUS_TEAM_V3')||code.includes('ADR_NEXUS_TEAM_V2: native entry')) return code;
  if (code.includes('ADR_NEXUS_TEAM_V2')) {
    code=code.replace('ADR_NEXUS_TEAM_V2','ADR_NEXUS_TEAM_V3').replace(bossLink+'\n','');
    return addBossLink(code);
  }
  if (!code.includes('ADR_NEXUS_GUARD_V1')) {
    const native='function getAuthUser(): ?array {';
    if(!code.includes(native))throw Error('Unsupported native authentication baseline');
    code=code.replace(native,`/* ADR_NEXUS_GUARD_V1: encrypted access state is authoritative. */
function getAuthUser(): ?array {
    $user = adr_legacy_getAuthUser();
    if ($user === null) return null;
    $root = dirname(__DIR__);
    if (!is_file($root . '/admin-data/adriagroup-bridge/config.php')) return $user;
    $guard = $root . '/services/adriagroup/module/native-guard.php';
    if (!is_file($guard)) return null;
    require_once $guard;
    return adr_nexus_filter_auth($user);
}
function adr_legacy_getAuthUser(): ?array {`);
  }
  const once=(needle,replacement)=>{
    if (!code.includes(needle)) throw Error('Unsupported native admin hook: '+needle.slice(0,40));
    code=code.replace(needle,replacement);
  };
  once('function getAuthUser(): ?array {', `function getAuthUser(): ?array {
    // ADR_NEXUS_TEAM_V3: independent, country-bound staff sessions.
    $nexusGuard = dirname(__DIR__) . '/services/adriagroup/module/native-guard.php';
    if (is_file($nexusGuard)) {
        require_once $nexusGuard;
        $staff = adr_nexus_current_user();
        if ($staff !== null) return $staff;
        if (is_string($_COOKIE[AUTH_COOKIE] ?? null) && str_starts_with($_COOKIE[AUTH_COOKIE], 'adr:')) return null;
    }`);
  once('function canDo(string $p): bool {', `function canDo(string $p): bool {
    $nexusUser = getAuthUser();
    if ($nexusUser && !empty($nexusUser['nexus_managed'])) {
        if (!empty($nexusUser['must_change_password'])) return false;
        return in_array('all', $nexusUser['perms'], true) || in_array($p, $nexusUser['perms'], true);
    }`);
  const login=/if\s*\(isset\(\$_POST\['login_pw'\]\)\)\s*\{/;
  if (!login.test(code)) throw Error('Missing native login hook');
  code=code.replace(login,`if (is_file(dirname(__DIR__) . '/services/adriagroup/module/native-guard.php')) {
    require_once dirname(__DIR__) . '/services/adriagroup/module/native-guard.php';
    adr_nexus_try_login();
}
$&`);
  const gate=/if\s*\(!loggedIn\(\)\)\s*\{[\s\S]*?showLogin\([\s\S]*?exit;\s*\}/;
  if (!gate.test(code)) throw Error('Missing native authenticated gate');
  code=code.replace(gate,`$&
if (function_exists('adr_nexus_staff_gate')) adr_nexus_staff_gate();`);
  // New chief admins need a username too; the original primary admin can leave it blank.
  code=code.replace(/(<div id="usernameField") style="display:none"/g,'$1');
  code=code.replace(/(document\.getElementById\('usernameField'\)\.style\.display\s*=\s*)isMod\s*\?\s*'block'\s*:\s*'none'/g,"$1'block'");
  if(!code.includes('</body>'))throw Error('Missing native body end');
  return addBossLink(code);
}
module.exports={patchNative};
