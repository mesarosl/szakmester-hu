// Single-host guarded release. No PHP/account/database/private/category files are changed.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto'),{Readable}=require('node:stream');
const {connect,download}=require('../src/official-country-mirror.cjs'),ftp=require('../node_modules/basic-ftp');
const markets=require('./markets.cjs');
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');
const marker='/* Full public career country parity: canonical HU modules */';
async function list(dir,prefix=''){let out=[];for(const entry of await fs.readdir(dir,{withFileTypes:true})){const name=prefix+entry.name;if(entry.isDirectory())out.push(...await list(dir+'/'+entry.name,name+'/'));else out.push(name);}return out;}
(async()=>{
 const site=process.argv[2];if(!markets.some(m=>m.site===site))throw Error('Explicit supported single host is required');
 const domain=markets.find(m=>m.site===site).domain,root='/'+domain+'/public_html',local='generated-artifacts/career-country-parity/sites/'+site;
 const status=JSON.parse(await fs.readFile(local+'/career-release-status.json','utf8'));
 if(status.documentsLocalized!==true||status.questionBanksLocalized!==true||
    !markets.filter(m=>m.site===site).every(m=>status.renderedMarketsVerified?.includes(m.country)))
  throw Error('Live activation refused: native documents/question banks and rendered market flows are not yet verified.');
 const files=await list(local),client=await connect();client.prepareTransfer=ftp.enterPassiveModeIPv4;
 try{
  const backups='generated-artifacts/career-country-parity/live-baselines/'+site;await fs.mkdir(backups,{recursive:true});
  async function read(name){try{return await download(client,root+'/'+name);}catch(error){if(error.code===550)return null;throw error;}}
  async function put(name,data){const target=root+'/'+name,temp=target+'.career-stage';await client.ensureDir(path.posix.dirname(target));await client.uploadFrom(Readable.from(data),temp);if(hash(await download(client,temp))!==hash(data))throw Error('Stage mismatch '+name);await client.rename(temp,target);}
  const entries=['index.html',...markets.filter(m=>m.site===site).flatMap(m=>[m.country+'/index.html',m.path.split('?')[0].replace(/^\/|\/$/g,'')+'/index.html'])];
  const originals=new Map();for(const entry of new Set(entries)){const before=await read(entry);if(before){originals.set(entry,before);await fs.writeFile(backups+'/'+entry.replaceAll('/','_'),before);}}
  const shell=await read('js/platform-shell-v1.js');if(shell)await fs.writeFile(backups+'/platform-shell-v1.js',shell);
  for(const name of files)await put(name,await fs.readFile(local+'/'+name));
  const tag='<script src="/js/career-country-parity-loader-v1.js?v=country-parity-1" defer data-career-country-loader="1"></script>';
  for(const [entry,before]of originals){if(!(await read(entry)).equals(before))throw Error('Concurrent entry drift '+entry);if(!before.toString().includes('career-country-parity-loader-v1.js'))await put(entry,Buffer.from(before.toString().replace('</body>',tag+'</body>')));}
  if(shell&&!shell.toString().includes(marker)){
   if(!(await read('js/platform-shell-v1.js')).equals(shell))throw Error('Concurrent shared shell drift');
   const injection=marker+`\n(function(){var old=document.currentScript;var base=new URL('../',old.src);if(document.querySelector('[data-career-country-loader]'))return;var s=document.createElement('script');s.src=new URL('js/career-country-parity-loader-v1.js?v=country-parity-1',base).href;s.dataset.careerCountryLoader='1';document.head.appendChild(s);})();\n`;
   await put('js/platform-shell-v1.js',Buffer.from(shell.toString()+'\n'+injection));
  }
  console.log(domain+': '+files.length+' public career files staged and byte-verified; '+originals.size+' entrypoints activated. Protected data unchanged.');
 }finally{client.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1});
