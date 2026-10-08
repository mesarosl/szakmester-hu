import {test} from "node:test";
import assert from "node:assert/strict";
import {profileRead,ProfileReadBusy} from "../../artifacts/api-server/src/lib/profile-read-budget";
test("1000 simultaneous profile views have bounded IO and no stale retained data",async()=>{
 let builds=0;let release!:(value:{name:string})=>void;
 const task=()=>{builds++;return new Promise<{name:string}>(r=>{release=r;});};
 const views=Array.from({length:1000},()=>profileRead("same-profile",task).then(x=>({ok:true,value:x}),e=>({ok:false,value:e})));
 await new Promise(r=>setImmediate(r));
 assert.equal(builds,1);
 release({name:"Current"});
 const results=await Promise.all(views);
 assert.equal(results.filter(x=>x.ok).length,128);
 assert.equal(results.filter(x=>!x.ok).length,872);
 assert.ok(results.filter(x=>!x.ok).every(x=>x.value instanceof ProfileReadBusy));
 const fresh=await profileRead("same-profile",async()=>({name:"Changed"}));
 assert.equal(fresh.name,"Changed","completed reads are not reused after a mutation");
});
test("four distinct reads maximum, rejection and success release capacity",async()=>{
 const releases:Array<()=>void>=[];
 const pending=Array.from({length:4},(_,i)=>profileRead("different-"+i,async()=>await new Promise<void>(r=>releases.push(r))));
 await new Promise(r=>setImmediate(r));
 await assert.rejects(profileRead("fifth",async()=>true),ProfileReadBusy);
 releases.forEach(r=>r());await Promise.all(pending);
 assert.equal(await profileRead("fifth",async()=>true),true);
});
test("database failure is contained, circuit resets, no permanent busy loop",async()=>{
 await assert.rejects(profileRead("failed",async()=>{throw Error("private SQL detail");}));
 await assert.rejects(profileRead("fresh",async()=>true),ProfileReadBusy);
 await new Promise(r=>setTimeout(r,1100));
 assert.equal(await profileRead("fresh",async()=>true),true);
});
