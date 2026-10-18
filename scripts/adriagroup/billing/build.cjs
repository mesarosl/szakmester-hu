const fs = require('node:fs/promises');
(async () => {
  const sites = ['szakmester','masterbun','fachmeister','mojmajstor','dobrymistrz','werkbijons','mastrolavoro'];
  const common = ['native.php','panel.php','panel.js'];
  for (const site of sites) {
    const target = `artifacts/${site}/public/services/adriagroup/billing`;
    await fs.mkdir(target, {recursive:true});
    for (const name of common) await fs.copyFile(`scripts/adriagroup/billing/${name}`, `${target}/${name}`);
  }
  const primary = 'artifacts/szakmester/public/services/adriagroup';
  for (const name of ['InvoiceEngine.php','bootstrap.php','actions.php','bridge.php','registry.php']) await fs.copyFile(`scripts/adriagroup/billing/${name}`, `${primary}/billing/${name}`);
  for (const name of ['LICENSE','src/Exception.php','src/SMTP.php','src/PHPMailer.php']) {
    const dir = `${primary}/billing/vendor/phpmailer/phpmailer/${name.split('/').slice(0,-1).join('/')}`;
    await fs.mkdir(dir,{recursive:true});
    await fs.copyFile(`scripts/adriagroup/billing/vendor/phpmailer/phpmailer/${name}`, `${primary}/billing/vendor/phpmailer/phpmailer/${name}`);
  }
  await fs.mkdir(`${primary}/module`, {recursive:true});
  for (const name of ['country-registry.php','file-controller.php','ui.php','ui.js']) await fs.copyFile(`scripts/adriagroup/module/${name}`, `${primary}/module/${name}`);
  console.log('SQL-only invoice modules prepared. No SQL migration, real mail, country launch or private configuration changes performed.');
})().catch(() => { console.error('Invoice code preparation failed.'); process.exitCode=1; });
