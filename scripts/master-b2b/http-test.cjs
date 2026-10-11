// Genuine native session/role + disposable development SQL; never live member data.
const fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os');
const {spawn,execFileSync}=require('node:child_process'),net=require('node:net'),assert=require('node:assert/strict');
(async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'b2b-http-')),pub=root+'/public';
 const schema='b2b_test_'+require('node:crypto').randomBytes(8).toString('hex');
 const env={...process.env,B2B_TEST_SCHEMA:schema,WORKER_ACCOUNT_PRIVATE_DATA_DIR:root+'/workers'};
 let server;
 const php=(code)=>execFileSync('php',['-r',code],{env,stdio:['ignore','pipe','pipe']}).toString();
 try {
  for(const dir of ['php','services','admin','admin-data','data'])await fs.mkdir(pub+'/'+dir,{recursive:true,mode:0o700});
  await fs.mkdir(root+'/private-data',{mode:0o700});await fs.mkdir(root+'/workers',{mode:0o700});await fs.mkdir(root+'/sessions',{mode:0o700});
  const source='artifacts/szakmester/public/';
  for(const file of ['php/master-ads.php','php/master-ads-eligibility.php','php/master-b2b-account-actions.php','php/worker-account-core.php','services/MasterB2BCatalog.php','services/PremiumShopCatalog.php','admin/master-ads-panel.php'])await fs.copyFile(source+file,pub+'/'+file);
  const accounts=['a','b','c','d','e'].map(c=>({id:c.repeat(32),role:c==='e'?'worker':'master',verified:true,sessionVersion:1,email:'b2b-'+c+'@example.invalid',firstName:'Próba',lastName:c,passwordHash:'',country:'HU'}));
  await fs.writeFile(root+'/workers/worker-accounts.json',JSON.stringify({version:1,accounts,rateLimits:[]}));
  await fs.writeFile(pub+'/data/masters.json',JSON.stringify(accounts.filter(x=>x.role==='master').map(x=>({...x,isApproved:true}))));
  await fs.writeFile(pub+'/admin-data/master-packages.json',JSON.stringify(['a','b','c'].map(c=>({email:'b2b-'+c+'@example.invalid',tier:c==='b'?'maximalista':'profi',startsAt:'2020-01-01',endsAt:'2099-12-31'}))));
  const bootstrap=`<?php\n$u=parse_url(getenv('DATABASE_URL'));$s=getenv('B2B_TEST_SCHEMA');if(!preg_match('/^b2b_test_[a-f0-9]{16}$/D',$s))throw new RuntimeException('Fixture schema');try{$db=new PDO('pgsql:host='.$u['host'].';port='.($u['port']??5432).';dbname='.ltrim($u['path'],'/'),rawurldecode($u['user']??''),rawurldecode($u['pass']??''),[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);}catch(Throwable $e){throw new RuntimeException('Fixture SQL unavailable');}$db->exec('SET search_path TO '.$s);return $db;`;
  await fs.writeFile(root+'/private-data/shop-central-pdo.php',bootstrap,{mode:0o600});
  php(`$db=require ${JSON.stringify(root+'/private-data/shop-central-pdo.php')};$db->exec('CREATE SCHEMA '.getenv('B2B_TEST_SCHEMA'));`);
  php(`require ${JSON.stringify(path.resolve('scripts/master-b2b/MasterB2BSeeder.php'))};$db=require ${JSON.stringify(root+'/private-data/shop-central-pdo.php')};Szakmester\\MasterB2B\\MasterB2BSeeder::seed($db,Szakmester\\MasterB2B\\MasterB2BSeeder::approved(),'szakmester.hu');`);
  await fs.writeFile(root+'/router.php',`<?php\n$_SERVER['HTTPS']='on';$_SERVER['HTTP_HOST']='www.szakmester.hu';ini_set('session.save_path',${JSON.stringify(root+'/sessions')});$p=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);if($p==='/fixture-login'){require ${JSON.stringify(pub+'/php/worker-account-core.php')};workerAccountStartSession();$c=$_GET['actor']??'';if(!in_array($c,['a','b','c','d','e'],true)){http_response_code(400);exit;}$_SESSION['worker_account_id']=str_repeat($c,32);$_SESSION['worker_session_version']=1;echo 'ok';exit;}if($p==='/php/master-ads.php'){require ${JSON.stringify(pub+'/php/master-ads.php')};exit;}http_response_code(404);`);
  const port=await new Promise(resolve=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
  server=spawn('php',['-S','127.0.0.1:'+port,root+'/router.php'],{env,stdio:'ignore'});
  const base='http://127.0.0.1:'+port;
  for(let i=0;i<50;i++){try{await fetch(base+'/');break;}catch{await new Promise(r=>setTimeout(r,50));}}
  const client=()=>{let cookie='';return async(route,body,extra={})=>{const r=await fetch(base+route,{method:body?'POST':'GET',headers:{Cookie:cookie,...(body?{'Content-Type':'application/json',Origin:'https://www.szakmester.hu'}:{}),...extra},body:body?JSON.stringify(body):undefined});const set=r.headers.get('set-cookie');if(set)cookie=set.split(';')[0];const text=await r.text();let data;try{data=JSON.parse(text)}catch{data={text}}return {status:r.status,...data};};};
  const owner=client(),max=client(),other=client(),free=client(),worker=client(),anon=client();
  for(const [c,actor]of[[owner,'a'],[max,'b'],[other,'c'],[free,'d'],[worker,'e']])assert.equal((await c('/fixture-login?actor='+actor)).status,200);
  const route='/php/master-ads.php';
  assert.equal((await anon(route,{action:'save'})).status,401);
  assert.equal((await worker(route,{action:'save'})).status,401);
  const ctx=await owner(route+'?action=context');assert.equal(ctx.account.role,'master');assert.equal(ctx.limit,3);
  const fc=await free(route+'?action=context');
  assert.equal((await free(route,{action:'save',csrf:fc.csrf})).error,'AKCIÓ: FRISSÍTSEN PROFI VAGY MAXIMALISTA CSOMAGRA A HIRDETÉSHEZ!');
  const cats=await anon(route+'?action=categories');assert.equal(cats.categories.length,60);
  const body={action:'save',csrf:ctx.csrf,categoryKey:'MASTERB2B_051',title:'Elkülönített B2B próba',description:'Eldobható próba, nem nyilvános valódi ajánlat.',name:'Próba mester',city:'Próbaváros',email:'public@example.invalid',phone:'+36201111111',consent:true,tier:'maximalista',ownerEmail:'b2b-b@example.invalid',status:'approved'};
  assert.equal((await owner(route,{...body,csrf:'wrong'})).status,403);
  assert.equal((await owner(route,body,{Origin:'https://example.invalid'})).status,403);
  for(let i=0;i<3;i++)assert.equal((await owner(route,{...body,title:body.title+' '+i})).ok,true);
  assert.equal((await owner(route,body)).status,409);
  let owned=await owner(route+'?action=context');assert.equal(owned.used,3);assert.equal(owned.ads.length,3);assert(owned.ads.every(a=>a.status==='pending'&&a.ownerEmail==='b2b-a@example.invalid'&&a.type==='business'));
  assert.equal((await anon(route)).ads.length,0);
  const oc=await other(route+'?action=context');
  assert.equal((await other(route,{...body,csrf:oc.csrf,id:owned.ads[0].id})).status,403);
  assert.equal((await owner(route,{...body,id:owned.ads[0].id})).ok,true);
  php(`require ${JSON.stringify(pub+'/admin/master-ads-panel.php')};masterAdsPanelMutate('approve',1);`);
  const feed=await anon(route+'?category=MASTERB2B_051');assert.equal(feed.ads.length,1);assert.equal(feed.ads[0].type,'business');assert.equal(feed.ads[0].categoryKey,'MASTERB2B_051');assert(!JSON.stringify(feed).includes('ownerAccountId'));
  assert.equal((await owner(route,{action:'withdraw',csrf:ctx.csrf,id:1})).ok,true);
  assert.equal((await anon(route)).ads.length,0);assert.equal((await owner(route+'?action=context')).used,2);
  assert.equal((await owner(route,body)).ok,true);
  const mc=await max(route+'?action=context');assert.equal(mc.limit,15);
  for(let i=0;i<15;i++)assert.equal((await max(route,{...body,csrf:mc.csrf})).ok,true);
  assert.equal((await max(route,{...body,csrf:mc.csrf})).status,409);
  console.log('PASS: real HTTP/native verified sessions, master-only/free gates, CSRF/origin, SQL60, 3/15 pending caps, ignored forged owner/tier/status, ownership, edit at cap, moderation, filtered publication and withdrawal.');
 } finally {
  if(server)server.kill();
  try{php(`$db=require ${JSON.stringify(root+'/private-data/shop-central-pdo.php')};$db->exec('DROP SCHEMA IF EXISTS '.getenv('B2B_TEST_SCHEMA').' CASCADE');`);}catch{}
  await fs.rm(root,{recursive:true,force:true});
 }
})().catch(e=>{console.error('Native B2B HTTP fixture failed: '+(String(e.stack).split('\\n').find(x=>x.includes('http-test.cjs:'))?.trim()||'fixture setup')+'; no credential/session details displayed.');process.exitCode=1;});
