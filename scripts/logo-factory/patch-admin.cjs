function patchAdmin(source){
 if(source.includes('LOGO_FACTORY_ADMIN_V1'))return source;
 const edits=[
  ['function canDo(string $p): bool {',
   "function canDo(string $p): bool {\n    // LOGO_FACTORY_ADMIN_V1: both existing authenticated management roles.\n    if ($p === 'brand-logos') { $logoRole = getAuthUser(); return $logoRole && in_array($logoRole['role'], ['admin','moderator'], true); }"],
  ["$tabPerms = [","$tabPerms = [\n    'brand-logos' => 'brand-logos',"],
  ['    <div class="nav-sep">Oldal</div>',
   '    <a data-logo-media-nav="true" href="?tab=brand-logos" class="<?= $tab===\'brand-logos\'?\'active\':\'\' ?>">Arculati logók és nyomdai fájlok</a>\n    <div class="nav-sep">Oldal</div>'],
  ["if ($tab === 'field-sales' && canDo('field-sales'))",
   "if ($tab === 'brand-logos' && canDo('brand-logos')) { require __DIR__ . '/logo-media-admin.php'; }\nif ($tab === 'field-sales' && canDo('field-sales'))"],
  ["<body>\n\n<!-- ── SIDEBAR ── -->",
   "<body <?= $tab === 'brand-logos' ? 'data-logo-media-page=\"true\"' : '' ?>>\n\n<!-- ── SIDEBAR ── -->"],
 ];
 for(const [before,after] of edits){
  if(source.split(before).length!==2)throw Error('Admin integration anchor is missing/ambiguous; abort without modifying auth.');
  source=source.replace(before,after);
 }
 return source;
}
module.exports={patchAdmin};
