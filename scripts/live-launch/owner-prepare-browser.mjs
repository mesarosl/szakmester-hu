import fs from "node:fs/promises";
const base="generated-artifacts/hu-owner-audit/private";
const password=process.env.SZAKMESTER_SAJAT_FIOK_JELSZO;
let raw=(process.env.SZAKMESTER_SAJAT_FIOK_SZULETESI_DATUM||"").normalize("NFKC").replace(/\s+/gu," ").trim();
let year,month,day,m;
if((m=raw.match(/^(\d{4})[.\-/ ]+(\d{1,2})[.\-/ ]+(\d{1,2})[.\s]*$/))){[,year,month,day]=m;}
else if((m=raw.match(/^(\d{1,2})[.\-/ ]+(\d{1,2})[.\-/ ]+(\d{4})[.\s]*$/))){[,day,month,year]=m;}
else if((m=raw.match(/^(\d{4})(\d{2})(\d{2})$/))){[,year,month,day]=m;}
else {
 const parts=raw.match(/\d+/g)||[];
 // Preserve an explicitly supplied four-digit year; never infer a century.
 if(parts.length===3&&parts[0].length===4&&parts[1].length<=2&&parts[2].length<=2)[year,month,day]=parts;
 else if(parts.length===3&&parts[2].length===4&&parts[0].length<=2&&parts[1].length<=2)[day,month,year]=parts;
}
const date=year?`${year}-${month.padStart(2,"0")}-${day.padStart(2,"0")}`:"",d=date?new Date(date+"T12:00:00Z"):null;
const valid=!!d&&!Number.isNaN(d.valueOf())&&d.toISOString().slice(0,10)===date;
if(!password){console.log(JSON.stringify({birthDateUsable:valid,passwordPresent:false}));process.exitCode=2;}
else{
 const messages=JSON.parse(await fs.readFile(base+"/mail-proof.json"));
 const labels={master:"mester",megrendelo:"munkafelado",worker:"munkakereso"};
 const accounts=[];
 for(const role of valid?["master","megrendelo","worker"]:["megrendelo"]){
  const proof=messages.filter(x=>x.role===role).at(-1);if(!proof?.verificationUrl)throw Error("Verified email link missing: "+role);
  accounts.push({role,username:"szakmester.hu."+labels[role],verificationUrl:proof.verificationUrl});
 }
 await fs.writeFile(base+"/browser-fixture.json",JSON.stringify({email:"info@szakmester.hu",phone:"+36 30 654 7123",displayName:"szakmester.hu",password,...(valid?{birthDate:date}:{}),accounts}),{mode:0o600});
 console.log(JSON.stringify({birthDateUsable:valid,normalizedWithoutChangingValue:valid&&raw!==date,passwordPresent:true,roleCount:accounts.length,blockedRoles:valid?[]:["master","worker"],privateBrowserFixtureReady:true}));
}
