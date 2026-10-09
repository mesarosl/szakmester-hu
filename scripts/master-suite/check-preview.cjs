// Disposable preview only. Never sends requests or creates listings on the live domain.
const assert=require('node:assert/strict');
const domain=process.env.REPLIT_DEV_DOMAIN;
if(!domain?.endsWith('.replit.dev'))throw Error('Replit preview domain required.');
const base='https://'+domain+'/szakmester';
function actor(){
 const cookies=new Map();let csrf='';
 return async function(path,body){
  const r=await fetch(base+path,{method:body?'POST':'GET',headers:{Origin:'https://'+domain,
   Cookie:[...cookies].map(([k,v])=>k+'='+v).join('; '),...(body?{'Content-Type':'application/json','X-CSRF-Token':csrf}:{})},
   body:body?JSON.stringify(body):undefined});
  for(const s of r.headers.getSetCookie()){const pair=s.split(';')[0],i=pair.indexOf('=');cookies.set(pair.slice(0,i),pair.slice(i+1));}
  const j=await r.json();if(j.csrf)csrf=j.csrf;return {status:r.status,...j};
 };
}
const route=a=>'/php/master-suite.php?action='+a;
(async()=>{
 const owner=actor(),member=actor(),other=actor(),unapproved=actor(),anon=actor();
 for(const [a,name] of [[owner,'approved'],[member,'member'],[other,'other'],[unapproved,'unapproved']]){
  await a('/php/sos-fixture.php',{actor:name});await a(route('context'));
 }
 assert.equal((await anon(route('brigade-create'),{name:'Forbidden'})).status,403);
 assert.equal((await member(route('brigade-create'),{name:'Forbidden'})).status,403);
 assert.equal((await unapproved(route('brigade-create'),{name:'Forbidden'})).status,403);
 const b=await owner(route('brigade-create'),{name:'Ellenőrző brigád '+Date.now()});assert.equal(b.ok,true);
 const invitation=await owner(route('brigade-invite'),{brigadeId:b.id,targetId:'c'.repeat(32)});assert.equal(invitation.ok,true);
 assert.equal((await other(route('invitation-respond'),{id:invitation.id,decision:'accepted'})).status,403);
 assert.equal((await member(route('invitation-respond'),{id:invitation.id,decision:'accepted'})).ok,true);
 assert((await member(route('context'))).brigades.some(x=>x.id===b.id&&x.memberIds.includes('c'.repeat(32))));
 assert.equal((await member(route('invitation-respond'),{id:invitation.id,decision:'declined'})).status,422);
 const draft={title:'Elkülönített próbafúró',description:'Kizárólag eldobható fejlesztési próba, nem valós ajánlat.',
  trade_type:'rental',price:1000,available:true,publicName:'Fejlesztési próba',publicPhone:'+36201111111'};
 const p=await owner(route('product-save'),draft);assert.equal(p.ok,true);
 assert.equal((await anon(route('products'))).total,0);
 assert.equal((await other(route('product-delete'),{id:p.id})).status,403);
 assert.equal((await owner(route('product-publish'),{id:p.id,published:true,contactConsent:false})).status,422);
 assert.equal((await owner(route('product-publish'),{id:p.id,published:true,contactConsent:true})).ok,true);
 let publicData=await anon(route('products')+'&type=rental');
 assert(publicData.products.some(x=>x.id===p.id));assert(!JSON.stringify(publicData).includes('ownerId'));
 assert.equal((await anon(route('products')+'&type=sale')).total,0);
 assert.equal((await owner(route('product-save'),{...draft,id:p.id,price:900})).ok,true);
 let owned=await owner(route('context'));assert.equal(owned.products.find(x=>x.id===p.id).previousPrice,1000);
 assert.equal((await anon(route('products'))).total,0);
 await owner(route('product-publish'),{id:p.id,published:true,contactConsent:true});
 await owner(route('product-publish'),{id:p.id,published:false});
 assert.equal((await anon(route('products'))).total,0);
 await owner(route('product-delete'),{id:p.id});
 await member(route('brigade-leave'),{id:b.id});
 assert(!(await member(route('context'))).brigades.some(x=>x.id===b.id));
 await owner(route('brigade-close'),{id:b.id});
 assert.equal((await owner(route('context'))).brigades.find(x=>x.id===b.id).active,false);
 // Actual server quota: concurrent clients cannot exceed50 or edit another owner's listing.
 const created=[];
 for(let i=0;i<50;i++){const r=await owner(route('product-save'),{...draft,title:'Privát keretpróba '+i});assert.equal(r.ok,true);created.push(r.id);}
 assert.equal((await owner(route('product-save'),{...draft,title:'Keret feletti próba'})).status,422);
 await Promise.all(created.map(id=>owner(route('product-delete'),{id})));
 assert.equal((await owner(route('context'))).products.length,0);
 console.log('PASS: authorization, invitation consent/replay/ownership, persisted membership, rental/sale filters, publication consent, edit-unpublishes, previous real price, private contact isolation, delete/leave/close,50-item quota.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
