const fs=require("node:fs/promises"),crypto=require("node:crypto");
const {Readable}=require("node:stream");
const {connect,download}=require("../src/official-country-mirror.cjs");
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
(async()=>{
  const target="/szakmester.hu/public_html/regisztracio/mester/index.html";
  const baseline=await fs.readFile("/tmp/registration-entry-baseline/index.html");
  const staged=await fs.readFile("/tmp/registration-release/index.html","utf8");
  const pattern=/<script defer data-master-onboarding-bootstrap="[^"]+" src="\/js\/master-onboarding-bootstrap-[^"]+"><\/script>/g;
  const replacement=staged.match(pattern);
  if(replacement?.length!==1 || baseline.toString().match(pattern)?.length!==1)throw Error("Non-unique registration bootstrap");
  const bytes=Buffer.from(baseline.toString().replace(pattern,replacement[0]));
  const client=await connect();
  try {
    if(hash(await download(client,target))!==hash(baseline))throw Error("Registration entry baseline changed");
    const temp=target+".reviewed-registration-"+crypto.randomBytes(6).toString("hex");
    await client.uploadFrom(Readable.from(bytes),temp);
    if(hash(await download(client,temp))!==hash(bytes))throw Error("Registration entry readback failed");
    await client.rename(temp,target);
    console.log("Dedicated Hungarian master-registration entry updated; all other HTML preserved.");
  } finally {client.close();}
})().catch(e=>{console.error(e.message);process.exit(1)});
