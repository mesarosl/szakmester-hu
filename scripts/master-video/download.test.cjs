const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs/promises"),
  os=require("node:os"),path=require("node:path"),http=require("node:http");
const {createDownloadHandler}=require("./download.cjs"),defaults=require("./defaults.json");
test("private download fails closed and never serves another master's file",async()=>{
  const root=await fs.mkdtemp(path.join(os.tmpdir(),"master-video-download-"));
  const id="00000000-0000-4000-8000-000000000000",owner="test-owner",other="other-owner";
  for(const account of [owner,other]){
    await fs.mkdir(path.join(root,account));
    await fs.writeFile(path.join(root,account,id+".mp4"),"private-test-fixture");
    await fs.writeFile(path.join(root,account,id+".json"),JSON.stringify({schemaVersion:1,ownerAccountId:owner,videoId:id}));
  }
  let config=defaults,account=null;
  const handler=createDownloadHandler({config:()=>config,authenticateMaster:async()=>account,storageRoot:root});
  const server=http.createServer(handler);await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const url=`http://127.0.0.1:${server.address().port}/?videoId=${id}`;
  try{
    assert.equal((await fetch(url)).status,503);
    config={...defaults,generationEnabled:true,width:180,height:320,fps:5,
      scenes:[8,9,8].map(durationSeconds=>({type:"text",durationSeconds,fields:["displayName"]}))};
    assert.equal((await fetch(url)).status,401);
    account={id:owner,role:"master",verified:true,videoPreferences:{requested:true,mediaConsent:true}};
    const own=await fetch(url);assert.equal(own.status,200);assert.equal(await own.text(),"private-test-fixture");
    assert.equal(own.headers.get("cache-control"),"private, no-store");
    account={...account,id:other};assert.equal((await fetch(url)).status,404);
    account={...account,id:owner,role:"worker"};assert.equal((await fetch(url)).status,401);
    account={...account,role:"master",videoPreferences:{requested:true,mediaConsent:false}};
    assert.equal((await fetch(url)).status,403);
    account={...account,videoPreferences:{requested:true,mediaConsent:true}};
    assert.equal((await fetch(url.replace(id,"../test-owner/"+id))).status,404);
  }finally{await new Promise(resolve=>server.close(resolve));await fs.rm(root,{recursive:true,force:true});}
});