/* Anonymous availability checks only; does not read response bodies or tokens. */
"use strict";
const fs=require("node:fs/promises");
const domains=["szakmester.hu","fachmeister.eu","mojmajstor.eu","werkbijons.eu","masterbun.ro","dobrymistrz.pl"];
(async()=>{
  const results=[];
  for(const host of domains) {
    const endpoints=await Promise.all(["master-onboarding.php?action=status","worker-account.php?action=status","registration-access.php"].map(async endpoint=>{
      try {
        const response=await fetch(`https://www.${host}/php/${endpoint}`,{signal:AbortSignal.timeout(10000),redirect:"follow",cache:"no-store"});
        const row={endpoint:endpoint.split("?")[0],status:response.status,json:(response.headers.get("content-type")||"").includes("json")};
        await response.body?.cancel();return row;
      } catch(e) {return {endpoint:endpoint.split("?")[0],error:e.name};}
    }));
    results.push({host,endpoints});console.log(JSON.stringify({host,endpoints}));
  }
  await fs.writeFile("/tmp/national-services.json",JSON.stringify(results,null,2));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
