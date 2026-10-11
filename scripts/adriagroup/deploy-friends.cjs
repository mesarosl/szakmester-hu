// Additive owner-only code release, preserving live UI/auth/controller baselines.
const fs=require('node:fs/promises'),crypto=require('node:crypto'),ftp=require('../node_modules/basic-ftp');
const {Readable,Writable}=require('node:stream'),{execFileSync}=require('node:child_process');
const root='/szakmester.hu/public_html/services/adriagroup/module/';
const names=['friend-panel.css','friend-matrix.js','friend-panel.js','friend-panel.php','adriagroupfriend.php'];
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function once(s,a,b){if(s.split(a).length!==2)throw Error('Ambiguous live anchor; release stopped.');return s.replace(a,b);}
function patchUi(s){
  const embed="    <?php define('ADRIAGROUP_FRIEND_EMBED', true); require __DIR__.'/adriagroupfriend.php'; ?>\n";
  if(s.includes('ADRIAGROUP_FRIEND_EMBED'))s=once(s,embed,'');
  if(!s.includes('data-view="friends"'))s=once(s,'    </nav>','      <button type="button" class="nav-tab" data-view="friends">Barátok meghívása <span>05</span></button>\n    </nav>');
  const anchor='    </section>\n  </section>\n\n  <section class="view-panel is-hidden" id="view-billing"';
  s=once(s,anchor,'    </section>\n'+embed+'  </section>\n\n  <section class="view-panel is-hidden" id="view-billing"');
  s=s.replace('ui.js?v=nexus-billing-tab-20261011','ui.js?v=nexus-friends-20261011');
  if(!s.includes('module/friend-matrix.js'))s+='\n<script src="<?= $escapedAssetPrefix ?>module/friend-matrix.js?v=20261011" defer></script>\n<script src="<?= $escapedAssetPrefix ?>module/friend-panel.js?v=20261011" defer></script>\n';
  return s.replace('friend-matrix.js?v=20261011','friend-matrix.js?v=werkbijons-20261011');
}
function patchJs(s){
  if(s.includes("'billing', 'friends'"))return s;
  s=once(s,"const panels = ['management', 'mail', 'campaigns', 'billing'];","const panels = ['management', 'mail', 'campaigns', 'billing', 'friends'];");
  return once(s,'  loadInitial();',"  if (new URLSearchParams(location.search).get('view') === 'friends') updateView('friends');\n  loadInitial();");
}
async function read(c,path){let chunks=[];try{await c.downloadTo(new Writable({write(b,e,cb){chunks.push(b);cb();}}),path);return Buffer.concat(chunks);}catch(e){if(e.code===550)return null;throw e;}}
async function main(){
 if(!process.argv.includes('--live'))throw Error('Explicit live flag required.');
 const client=new ftp.Client(30000),out='generated-artifacts/friend-release';await fs.mkdir(out,{recursive:true});
 try{
  await client.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true,secureOptions:{rejectUnauthorized:true}});
  const plans=[];
  for(const name of [...names,'ui.js','ui.php']){
   const before=await read(client,root+name);
   if(!before&&name.startsWith('ui.'))throw Error('Live owner UI missing.');
   const next=Buffer.from(name==='ui.php'?patchUi(before.toString()):name==='ui.js'?patchJs(before.toString()):await fs.readFile('scripts/adriagroup/module/'+name));
   const path=out+'/'+name;await fs.writeFile(path,next);
   if(before)await fs.writeFile(path+'.before',before,{mode:0o600});
   if(name.endsWith('.php'))execFileSync('php',['-l',path],{stdio:'ignore'});
   if(name.endsWith('.js'))execFileSync('node',['--check',path],{stdio:'ignore'});
   if(name==='ui.php'){
    const ids=s=>[...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    const nextIds=new Set(ids(next.toString()));if(ids(before.toString()).some(id=>!nextIds.has(id)))throw Error('Existing UI element missing.');
   }
   plans.push({name,before,next});
  }
  for(const p of plans)if(hash((await read(client,root+p.name))||Buffer.alloc(0))!==hash(p.before||Buffer.alloc(0)))throw Error('Concurrent live edit.');
  for(const p of plans){
   if(p.before?.equals(p.next))continue;
   const stage=root+p.name.replace(/(\.[^.]+)$/,'.friends-stage$1');
   try{
    await client.uploadFrom(Readable.from(p.next),stage);
    if(hash(await read(client,stage))!==hash(p.next))throw Error('Stage mismatch.');
    if(hash((await read(client,root+p.name))||Buffer.alloc(0))!==hash(p.before||Buffer.alloc(0)))throw Error('Concurrent live target edit.');
    await client.rename(stage,root+p.name);
    if(hash(await read(client,root+p.name))!==hash(p.next))throw Error('Live readback mismatch.');
   }finally{await client.remove(stage).catch(()=>{});}
  }
  for(const p of plans)await fs.writeFile('artifacts/szakmester/public/services/adriagroup/module/'+p.name,p.next);
  await fs.writeFile(out+'/receipt.json',JSON.stringify(plans.map(p=>({file:p.name,before:p.before?hash(p.before):null,after:hash(p.next)})),null,2));
  console.log('Seven owner UI code files verified on Loopia. No authentication, registry, account, SQL, protected state or browser-storage file changed.');
 }finally{client.close();}
}
if(require.main===module)main().catch(()=>{console.error('Friend release stopped; private details withheld.');process.exitCode=1;});
module.exports={patchUi,patchJs};
