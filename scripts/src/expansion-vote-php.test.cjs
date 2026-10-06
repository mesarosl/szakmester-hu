/* Isolated fixture only: never votes on the live site. */
const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs/promises"),os=require("node:os"),path=require("node:path");
const {spawn}=require("node:child_process"),net=require("node:net");
test("new countries persist and deduplicate without changing existing votes",async()=>{
  const root=await fs.mkdtemp(path.join(os.tmpdir(),"vote-php-test-"));
  await fs.mkdir(path.join(root,"php"));await fs.mkdir(path.join(root,"admin-data"));
  await fs.copyFile("artifacts/szakmester/public/php/country-vote.php",path.join(root,"php/country-vote.php"));
  await fs.writeFile(path.join(root,"admin-data/country-votes.json"),JSON.stringify({gr:{count:4,ips:[]},it:{count:3,ips:[]}}));
  const port=await new Promise(resolve=>{const s=net.createServer();s.listen(0,"127.0.0.1",()=>{const p=s.address().port;s.close(()=>resolve(p));});});
  const child=spawn("php",["-S",`127.0.0.1:${port}`,"-t",root],{stdio:"ignore"});
  const url=`http://127.0.0.1:${port}/php/country-vote.php`;
  try{
    let ready=false;
    for(let i=0;i<50;i++){try{const r=await fetch(url);if(r.ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,50));}
    assert.ok(ready,"isolated PHP server started");
    for(const country of ["es","pt","dk","bg","tr"]){
      const request=()=>fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({country})});
      let response=await request();assert.equal(response.status,200);let vote=await response.json();assert.equal(vote.success,true);assert.equal(vote.count,1);
      vote=await(await request()).json();assert.equal(vote.alreadyVoted,true);assert.equal(vote.count,1);
    }
    const invalid=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:'{"country":"xx"}'});assert.equal(invalid.status,400);
    const poll=await(await fetch(url)).json();assert.equal(poll.counts.gr,4);assert.equal(poll.counts.it,3);
    for(const c of ["es","pt","dk","bg","tr"]){assert.equal(poll.counts[c],1);assert.equal(poll.voted[c],true);}
  }finally{
    child.kill();await new Promise(r=>child.exitCode!==null?r():child.once("exit",r));await fs.rm(root,{recursive:true,force:true});
  }
});
