"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs/promises");
const base="http://127.0.0.1:9691",pub="/php/market-commerce.php";
let checks=0;
async function get(role,path=pub){
 const r=await fetch(base+path,{headers:{Cookie:role?"qa_role="+role:""}});assert.equal(r.status,200);return r.json();
}
async function post(role,payload,status=200,path=pub,csrf=null){
 const context=role?await get(role):null;
 const r=await fetch(base+path,{method:"POST",headers:{Cookie:role?"qa_role="+role:"",Origin:"http://127.0.0.1:9691","Content-Type":"application/json","X-CSRF-Token":csrf??context?.csrf??""},body:JSON.stringify(payload)});
 const d=await r.json();assert.equal(r.status,status,JSON.stringify({status:r.status,error:d.error}));checks++;return d;
}
(async()=>{
 const anonymous=await get("");assert.equal(anonymous.account,null);assert.equal(anonymous.buyerOrders.length,0);assert.equal(anonymous.sellerOrders.length,0);
 await post("",{action:"submit"},401);
 await post("buyer",{action:"submit"},403,pub,"invalid");
 let b=await get("buyer");
 assert.equal(b.account.role,"megrendelo");assert.equal(b.account.addressComplete,true);
 assert.equal(b.account.savedAddress,"2222 Budapest, Vásárló utca 5.");
 if(b.buyerOrders.length<2){
  const list=(await get("buyer","/php/master-suite.php?action=products&type=sale")).products;
  const a=list.find(p=>p.id==="a".repeat(32)),second=list.find(p=>p.id==="b".repeat(32));
  const seeded=await post("buyer",{action:"submit",requestKey:require("node:crypto").randomBytes(16).toString("hex"),kind:"sale",
   buyerName:b.account.name,buyerPhone:b.account.phone,addressMode:"saved",address:"Forged client address",note:"Only isolated fixture",consent:true,
   items:[{id:a.id,variantId:a.variants[0].id,quantity:1},{id:second.id,variantId:"",quantity:1}]});
  assert.equal(seeded.orders.length,2);
  assert(seeded.orders.every(o=>o.customer.address===b.account.savedAddress),"Saved address must come from authenticated account");
  b=await get("buyer");
 }
 const s1=await get("seller1"),s2=await get("seller2"),stranger=await get("stranger");
 assert.equal(s1.account.role,"master");assert.equal(s1.account.savedAddress,"1111 Budapest, Mester utca 12.");
 assert.equal(stranger.account.savedAddress,"");assert.equal(stranger.account.addressComplete,false);
 assert(b.buyerOrders.length>=2);assert(s1.sellerOrders.length>=1);assert(s2.sellerOrders.length>=1);
 assert.equal(s2.buyerOrders.length,0);assert.equal(stranger.sellerOrders.length,0);
 const first=s1.sellerOrders.find(o=>o.kind==="sale");
 assert(first.items.every(i=>i.id==="a".repeat(32)));assert(s2.sellerOrders.every(o=>o.items.every(i=>i.id==="b".repeat(32))));
 await post("seller2",{action:"status",id:first.id,status:"confirmed"},403);
 await post("buyer",{action:"status",id:first.id,status:"confirmed"},403);
 await post("stranger",{action:"retry",id:first.id},403);
 const dir=(await fs.readFile("/tmp/hu-commerce-qa-location","utf8")).trim();
 const before=(await fs.readFile(dir+"/mail.jsonl","utf8")).trim().split("\n").length;
 await post("buyer",{action:"retry",id:first.id});
 assert.equal((await fs.readFile(dir+"/mail.jsonl","utf8")).trim().split("\n").length,before,"sent order not sent twice");
 const ymd=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Budapest"}).format(new Date(Date.now()+86400000));
 const input={action:"submit",requestKey:require("node:crypto").randomBytes(16).toString("hex"),kind:"rental",buyerName:"QA HTTP",buyerPhone:"+36301234567",address:"Elkülönített QA cím",note:"Csak teszt",consent:true,
  items:[{id:"c".repeat(32),variantId:"",quantity:1}],from:ymd+"T20:00",to:ymd+"T22:00"};
 await fs.writeFile(dir+"/mail-fail","1");
 const failed=await post("stranger",input);assert.equal(failed.allSent,false);assert.equal(failed.orders[0].delivery,"failed");
 assert.equal(failed.orders[0].status,"requested");assert.equal(failed.orders[0].totalCents,300000);
 await fs.unlink(dir+"/mail-fail");
 const file=dir+"/private/master-suite-data/suite.json",state=JSON.parse(await fs.readFile(file,"utf8"));
 state.marketOrders[failed.orders[0].id].mailAt=0;await fs.writeFile(file,JSON.stringify(state),{mode:0o600});
 const retried=await post("stranger",{action:"retry",id:failed.orders[0].id});assert(retried.allSent);
 const duplicate=await post("stranger",input);assert.equal(duplicate.orders[0].id,failed.orders[0].id);
 await post("seller1",{action:"status",id:failed.orders[0].id,status:"confirmed"});
 const context=await get("seller2","/php/master-suite.php?action=context");
 assert.deepEqual(context.marketGrant,{enabled:true,saleLimit:100,rentalLimit:0});
 const product=context.products.find(p=>p.id==="b".repeat(32));
 const save={action:"product-save",id:product.id,title:product.title,description:product.description,trade_type:"sale",price:2000,available:true,
  publicName:product.publicName,publicPhone:product.publicPhone,stock:product.stock,previousPrice:"",shippingFee:900,model:"HTTP QA típus",
  dimensions:"43",warranty:"QA jótállás",carrier:"QA szállító",arrival:"3 nap",videoUrl:"https://youtu.be/QA123",rentalUnit:"day",variantRows:"",category_key:""};
 await post("seller2",save,200,"/php/master-suite.php?action=product-save",context.csrf);
 const saved=(await get("seller2","/php/master-suite.php?action=context")).products.find(p=>p.id===product.id);
 assert.equal(saved.model,save.model);assert.equal(saved.shippingFee,900);assert.equal(saved.stock,product.stock);assert.equal(saved.previousPrice,0);
 await post("seller2",{action:"product-publish",id:product.id,published:true,contactConsent:true},200,"/php/master-suite.php?action=product-publish",context.csrf);
 await post("seller2",{...save,trade_type:"rental",id:""},403,"/php/master-suite.php?action=product-save",context.csrf);
 const mail=(await fs.readFile(dir+"/mail.jsonl","utf8")).trim().split("\n").map(x=>JSON.parse(x));
 for(const m of mail)if(m.to==="seller2@example.test")assert(!m.body.includes("QA munkaruha"),"seller2 must never get seller1 lines");
 for(const m of mail)if(m.to==="seller1@example.test")assert(!m.body.includes("QA munkacipő"),"seller1 must never get seller2 lines");
 console.log("PASS HTTP: "+checks+" mutations/denials; anonymous privacy, CSRF, per-seller isolation, no duplicate mail, failed-mail retry, rental requests, seller metadata and separate quota enforcement.");
})().catch(e=>{console.error(e.stack);process.exitCode=1});
