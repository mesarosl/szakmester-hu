// Surgical FTPS release of invoice code only. No schemas, private configuration or records.
const fs=require('node:fs/promises'),crypto=require('node:crypto'),ftp=require('../../node_modules/basic-ftp');
const {Readable,Writable}=require('node:stream'),{execFileSync}=require('node:child_process');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const sites=[['szakmester','szakmester.hu','hu'],['masterbun','masterbun.ro','ro'],['fachmeister','fachmeister.eu','de'],['mojmajstor','mojmajstor.eu','rs'],['dobrymistrz','dobrymistrz.pl','pl'],['werkbijons','werkbijons.eu','nl'],['mastrolavoro','mastrolavoro.it','it']];
async function get(c,p){const chunks=[];try{await c.downloadTo(new Writable({write(b,e,cb){chunks.push(b);cb();}}),p);return Buffer.concat(chunks);}catch(e){if(e.code===550)return null;throw e;}}
function single(text,needle,replacement){if(text.split(needle).length!==2)throw Error('Live anchor is missing or ambiguous');return text.replace(needle,replacement);}
function patchAdmin(text,country){
 const m=text.match(/if\s*\(\$tab\s*===\s*'masters'\)\s*\{/g);
 if(m?.length!==1||!text.includes('function isAdmin('))return null;
 const hook="\n    // ADR_INVOICE_SQL_V1: authenticated, SQL-only paid-master billing.\n    if (!defined('ADRIA_INVOICE_COUNTRY')) define('ADRIA_INVOICE_COUNTRY', defined('COUNTRY') ? strtolower((string)COUNTRY) : '"+country+"');\n    require_once dirname(__DIR__) . '/services/adriagroup/billing/native.php';\n    adr_native_invoice_api(dirname(__DIR__), ADRIA_INVOICE_COUNTRY);";
 if(!text.includes('ADR_INVOICE_SQL_V1'))text=single(text,m[0],m[0]+hook);
 const panel="<?php if ($tab === 'masters' && isAdmin()) require dirname(__DIR__) . '/services/adriagroup/billing/panel.php'; ?>\n";
 text=text.replace(panel,'');
 // The final body belongs to the sign-in page, not the authenticated layout.
 // Put the panel at the END of the masters branch, before the next tab branch.
 const branch=text.match(/elseif\s*\(\$tab\s*===\s*'masters'\)\s*:\s*\?>/);
 if(!branch)throw Error('Missing master UI branch');
 const start=branch.index+branch[0].length;
 const boundary=text.slice(start).match(/<\?php\s*(?:(?:\/\/[^\n]*\n)\s*)*elseif\s*\(\$tab\s*===/);
 if(!boundary)throw Error('Missing master UI end boundary');
 const end=start+boundary.index;
 return text.slice(0,end)+panel+text.slice(end);
}
function patchController(text){
 if(text.includes("'invoice-list'"))return text;
 const read="    if ($action==='staff-state' && $method==='GET') adr_reply(['ok'=>true]+$nexus->source($country));";
 text=single(text,read,read+"\n    if ($action==='invoice-list' && $method==='GET') {\n        require_once dirname(__DIR__).'/billing/actions.php';\n        adr_reply(adr_invoice_action(dirname($private,2),$country,$action,[]) + ['csrf'=>$_SESSION['csrf']]);\n    }");
 const write="    if ($method!=='POST') adr_reply(['ok'=>false,'error'=>'A módosításhoz POST szükséges.'],405);";
 return single(text,write,write+"\n    if ($action==='invoice-send') {\n        session_write_close();\n        require_once dirname(__DIR__).'/billing/actions.php';\n        adr_reply(adr_invoice_action(dirname($private,2),$country,$action,$input));\n    }");
}
async function files(dir,prefix=''){let out=[];for(const e of await fs.readdir(dir,{withFileTypes:true})){const p=prefix+e.name;if(e.isDirectory())out.push(...await files(dir+'/'+e.name,p+'/'));else out.push(p);}return out;}
function patchOwnerUI(text, source) {
 if (text.includes('id="view-billing"')) return text;
 const panel = text.match(/<section id="adr-invoice-panel"[\s\S]*?<\/section>/g);
 if (panel?.length !== 1) throw Error('Missing or ambiguous owner billing panel');
 text = text.replace(panel[0], '');
 const tab = '      <button type="button" class="nav-tab" data-view="billing">Számlázás <span>04</span></button>\n';
 const anchor = '    </nav>\n    <div id="global-message"';
 text = single(text, anchor, tab + anchor);
 const section = source.match(/  <section class="view-panel is-hidden" id="view-billing"[\s\S]*?(?=  <section class="loading-state")/);
 if (!section) throw Error('Missing source billing view');
 const at = '  <section class="loading-state"';
 text = single(text, at, section[0] + at);
 return text.replace(/module\/ui\.js\?[^"]*/g, 'module/ui.js?v=nexus-billing-tab-20261011')
   .replace(/billing\/panel\.js\?[^"]*/g, 'billing/panel.js?v=invoice-owner-tab-20261011');
}
function patchOwnerJS(text) {
 if (text.includes("'campaigns', 'billing'")) return text;
 return single(text, "const panels = ['management', 'mail', 'campaigns'];", "const panels = ['management', 'mail', 'campaigns', 'billing'];");
}
async function main(){
 if(!process.argv.includes('--live'))throw Error('Explicit live flag required');
 const nativeUiOnly=process.argv.includes('--native-ui-only');
 const ownerNavigationOnly=process.argv.includes('--owner-navigation-only');
 if (nativeUiOnly && ownerNavigationOnly) throw Error('Choose one release mode');
 const out='generated-artifacts/invoice-release'+(ownerNavigationOnly?'-owner-navigation':nativeUiOnly?'-ui':'');await fs.mkdir(out,{recursive:true});
 const c=new ftp.Client(30000),plans=[],receipt=[];
 try{
  await c.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
  for(const[site,domain,country]of sites.filter((_,i)=>ownerNavigationOnly?i===0:!nativeUiOnly||i<4)){
   const root='/'+domain+'/public_html/',targets=[];
   const protectedHashes={};
   for(const p of ['index.html','.htaccess','php/worker-account-core.php','php/worker-account.php','php/master-account-service.php','admin-data/master-packages.json','admin-data/approved-masters.json','admin-data/pending-mester.json','data/masters.json','admin-data/approved-workers.json']){
    const b=await get(c,root+p);protectedHashes[p]=b?hash(b):null;
   }
   if(ownerNavigationOnly) {
    const adminBefore=await get(c,root+'admin/index.php');
    protectedHashes['admin/index.php']=adminBefore?hash(adminBefore):null;
   }
   const add=async(p,next,before=undefined)=>{if(before===undefined)before=await get(c,root+p);if(!before?.equals(next))targets.push({p,before,next});};
   const common=['native.php','panel.php','panel.js'];
    const core=['InvoiceEngine.php','bootstrap.php','actions.php','bridge.php','registry.php'];
   if(ownerNavigationOnly) await add('services/adriagroup/billing/panel.js',await fs.readFile('scripts/adriagroup/billing/panel.js'));
   else if(!nativeUiOnly)for(const f of [...common,...(site==='szakmester'?core:[])])await add('services/adriagroup/billing/'+f,await fs.readFile('scripts/adriagroup/billing/'+f));
   if(site==='szakmester'&&!nativeUiOnly){
    // Composer production code only, no installer, migration or configuration template.
    if(!ownerNavigationOnly) for(const f of ['phpmailer/phpmailer/LICENSE','phpmailer/phpmailer/src/Exception.php','phpmailer/phpmailer/src/SMTP.php','phpmailer/phpmailer/src/PHPMailer.php'])
     await add('services/adriagroup/billing/vendor/'+f,await fs.readFile('scripts/adriagroup/billing/vendor/'+f));
    for(const p of ['file-controller.php','ui.php','ui.js']){
     const path='services/adriagroup/module/'+p,before=await get(c,root+path);if(!before)throw Error('Missing live owner module');
     let next=before.toString();
     if(ownerNavigationOnly) {
       if(p==='ui.php') next=patchOwnerUI(next,await fs.readFile('scripts/adriagroup/module/ui.php','utf8'));
       else if(p==='ui.js') next=patchOwnerJS(next);
     }
     else if(p==='file-controller.php')next=patchController(next);
     else if(p==='ui.php'&&!next.includes('adr-invoice-panel')){
      const source=await fs.readFile('scripts/adriagroup/module/ui.php','utf8');
      const a=source.indexOf('<section id="adr-invoice-panel"'),b=source.indexOf('<script src="<?= $escapedAssetPrefix ?>module/ui.js',a);
      const at=next.indexOf('<script src="<?= $escapedAssetPrefix ?>module/ui.js');if(at<0)throw Error('Missing live owner UI anchor');
      next=next.slice(0,at)+source.slice(a,b)+next.slice(at);
      next=next.replace(/(module\/ui\.js\?[^"]*)"/,'$1&invoice=20261011"');
      next+='\n<script src="<?= $escapedAssetPrefix ?>billing/panel.js?v=invoice-20261011" defer></script>\n';
     }else if(p==='ui.js'&&!next.includes("document.getElementById('adr-invoice-panel')")){
      const needle="    workspace.classList.toggle('is-hidden', !state.authenticated);";
      next=single(next,needle,needle+"\n    const invoicePanel = document.getElementById('adr-invoice-panel');\n    if (invoicePanel) invoicePanel.hidden = !state.authenticated;");
     }
     await add(path,Buffer.from(next),before);
    }
   }
   const admin=await get(c,root+'admin/index.php');
   let adminHook=false;
   if(admin&&!ownerNavigationOnly){const patched=patchAdmin(admin.toString(),country);if(patched!==null){await add('admin/index.php',Buffer.from(patched),admin);adminHook=true;}}
   for(const t of targets){
    const dir=out+'/'+site+'/'+t.p.split('/').slice(0,-1).join('/');await fs.mkdir(dir,{recursive:true});
    if(t.before)await fs.writeFile(out+'/'+site+'/'+t.p+'.before',t.before,{mode:0o600});
    const file=out+'/'+site+'/'+t.p+'.next';await fs.writeFile(file,t.next,{mode:0o600});
    if(t.p.endsWith('.php'))execFileSync('php',['-l',file],{stdio:'ignore'});
    if(t.p.endsWith('.js')){const js=file+'.js';await fs.writeFile(js,t.next);execFileSync('node',['--check',js],{stdio:'ignore'});await fs.unlink(js);}
   }
   plans.push({site,domain,root,targets,protectedHashes,adminHook});
  }
  // Preflight every domain before the first upload.
  for(const{root,targets,protectedHashes}of plans){
   for(const t of targets){const b=await get(c,root+t.p);if((b?hash(b):null)!==(t.before?hash(t.before):null))throw Error('Concurrent live code edit');}
   for(const[p,h]of Object.entries(protectedHashes)){const b=await get(c,root+p);if((b?hash(b):null)!==h)throw Error('Concurrent protected data edit');}
  }
  for(const plan of plans){
   const{root,site,domain,targets,protectedHashes}=plan;
   targets.sort((a,b)=>{const rank=p=>p.includes('/vendor/')?0:p.includes('/billing/')?1:p.endsWith('/ui.js')?2:p.endsWith('/ui.php')?3:p.includes('file-controller')?4:5;return rank(a.p)-rank(b.p);});
   for(const{p,before,next}of targets){
    // Extensionless vendor files must never share their final path with the stage.
    const stage=/\/[^/]+\.[^./]+$/.test(p)?p.replace(/(\.[^./]+)$/,'.invoice-stage$1'):p+'.invoice-stage';
    try{
     await c.ensureDir(root+p.split('/').slice(0,-1).join('/'));await c.cd('/');
     await c.uploadFrom(Readable.from(next),root+stage);if(hash(await get(c,root+stage))!==hash(next))throw Error('Stage mismatch');
     const b=await get(c,root+p);if((b?hash(b):null)!==(before?hash(before):null))throw Error('Concurrent live target edit: '+domain+'/'+p);
     await c.rename(root+stage,root+p);if(hash(await get(c,root+p))!==hash(next))throw Error('Readback mismatch');
     receipt.push({domain,path:p,before:before?hash(before):null,after:hash(next)});
     await fs.writeFile(out+'/receipt.json',JSON.stringify(receipt,null,2));
    }finally{await c.remove(root+stage).catch(()=>{});}
   }
   for(const[p,h]of Object.entries(protectedHashes)){const b=await get(c,root+p);if((b?hash(b):null)!==h)throw Error('Protected content changed');}
   console.log(domain+': code/readback verified; '+(ownerNavigationOnly?'owner billing tab connected; native admins unchanged':plan.adminHook?'existing master admin hook connected':'shared library only; no compatible master admin activated')+'; public pages, registration and private profile/package data unchanged.');
  }
 }finally{c.close();}
}
if(require.main===module)main().catch(e=>{console.error(/credential|password|login|token/i.test(e.message)?'Invoice release failed; credential details hidden.':e.message);process.exitCode=1;});
module.exports={patchAdmin,patchController,patchOwnerUI,patchOwnerJS};
