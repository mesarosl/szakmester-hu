"use strict";
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
(async()=>{
 const fields={onBehalf:{checked:false,addEventListener(){}},subjectConsent:{checked:false,closest:()=>({hidden:true})},publicProfileIcon:{value:"worker-01"},birthDate:{value:"1990-05-12"}};
 for(const key of ["firstName","lastName","email","phone"])fields[key]={value:"",defaultValue:"",readOnly:false};
 const form={elements:{namedItem:key=>fields[key]},addEventListener(){}},sent=[];
 let fail=false;
 const account={role:"master",firstName:"Minta",lastName:"Tulajdonos",email:"fixture@example.invalid",phone:"+36301234567"};
 const nativeFetch=async(input,init)=>{
  if(String(input).includes("account-activity.php"))return new Response(JSON.stringify({account,csrfToken:"fixture"}),{headers:{"Content-Type":"application/json"}});
  sent.push(JSON.parse(init.body));return new Response(JSON.stringify({ok:!fail}),{status:fail?503:200,headers:{"Content-Type":"application/json"}});
 };
 const window={fetch:nativeFetch},document={getElementById:id=>id==="worker-registration"?form:null,querySelector:()=>({append(){}}),createElement:()=>({})};
 vm.runInNewContext(fs.readFileSync("artifacts/szakmester/public/js/hu-worker-intake-bridge.js","utf8"),{window,document,location:{origin:"https://www.szakmester.hu",href:"https://www.szakmester.hu/munkakereso-jelentkezes.php"},crypto,URL,Request,Headers,Response,setTimeout,Date});
 await new Promise(resolve=>setImmediate(resolve));
 const post=()=>window.fetch("/php/submit.php?type=register-worker",{method:"POST",body:JSON.stringify({displayName:"Minta",bio:"Teszt"}),headers:{"Content-Type":"application/json"}});
 await post();await post();
 assert.notEqual(sent[0].clientListingId,sent[1].clientListingId,"A new successful ad must get a fresh identity");
 fail=true;await post();await post();
 assert.equal(sent[2].clientListingId,sent[3].clientListingId,"An unsuccessful save must retain its retry identity");
 assert.equal(fields.email.readOnly,true);assert.equal(fields.phone.readOnly,true);
 assert.equal(fields.email.defaultValue,account.email,"Form reset must retain owner contacts");
 console.log("PASS successive ads cannot overwrite each other; failed retries retain identity; owner contacts survive form reset.");
})().catch(e=>{console.error(e);process.exitCode=1});
