// Public code only. No automatic SQL import, country launch, or account migration.
const fs = require('node:fs/promises');
(async () => {
  const countries = ['szakmester','fachmeister','mojmajstor','masterbun','dobrymistrz','werkbijons','mastrolavoro'];
  const primary = 'artifacts/szakmester/public';
  for (const site of countries) {
    const root = 'artifacts/'+site+'/public';
    await fs.mkdir(root+'/services', {recursive:true});
    await fs.copyFile('scripts/master-b2b/MasterB2BCatalog.php', root+'/services/MasterB2BCatalog.php');
    await fs.copyFile('scripts/master-b2b/account-actions.php', root+'/php/master-b2b-account-actions.php');
    if (site !== 'szakmester') {
      // Country-independent quota/role guards only; no foreign frontend activation.
      for (const name of ['master-ads-eligibility.php','master-ads.php']) {
        await fs.copyFile(primary+'/php/'+name, root+'/php/'+name);
      }
      // Preserve the country's existing admin HTML/wording, replacing only
      // the common protected write methods with the same quota guards.
      const source = await fs.readFile(primary+'/admin/master-ads-panel.php','utf8');
      const panelPath = root+'/admin/master-ads-panel.php';
      let panel;
      try { panel = await fs.readFile(panelPath,'utf8'); }
      catch (error) { if (error.code === 'ENOENT') continue; throw error; }
      const method = (text, name) => {
        const start = text.indexOf('function '+name+'(');
        if (start < 0) throw Error('Missing country admin method');
        const next = text.indexOf('\nfunction ',start+10);
        return text.slice(start,next < 0 ? text.length : next);
      };
      for (const name of ['masterAdsPanelMutate','masterAdsPanelSave','masterAdsPanelSavePackage']) {
        panel = panel.replace(method(panel,name),method(source,name));
      }
      panel = panel.replace("['team', 'accommodation', 'events', 'tools']", "['team', 'accommodation', 'events', 'tools', 'premises', 'business']");
      if (!panel.includes("require_once __DIR__ . '/../services/MasterB2BCatalog.php';")) {
        panel = panel.replace("require_once __DIR__ . '/../php/master-ads-eligibility.php';", "require_once __DIR__ . '/../php/master-ads-eligibility.php';\nrequire_once __DIR__ . '/../services/MasterB2BCatalog.php';");
      }
      await fs.writeFile(root+'/admin/master-ads-panel.php',panel);
    }
  }
  await fs.copyFile('scripts/master-b2b/public.js', primary+'/js/master-b2b.js');
  console.log('B2B code prepared; no SQL rows imported.');
})().catch(() => {console.error('B2B preparation failed.');process.exitCode=1;});
