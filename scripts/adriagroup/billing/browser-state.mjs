// Private browser login states for verification. Never log passwords, cookies or personal rows.
import {writeFileSync} from 'node:fs';
const origin='https://www.szakmester.hu';
const exportState=(path,values)=>{
 const cookies=values.map(value=>{const pair=value.split(';')[0],i=pair.indexOf('=');
  return {name:pair.slice(0,i),value:pair.slice(i+1),domain:'www.szakmester.hu',
   path:value.match(/;\s*Path=([^;]+)/i)?.[1]||'/',expires:-1,httpOnly:true,secure:true,sameSite:'Strict'};});
 writeFileSync(path,JSON.stringify({cookies,origins:[]}),{mode:0o600});
};
try {
 let cookie='',cookies=[];
 const collect=r=>{for(const c of r.headers.getSetCookie())if(c.startsWith('adr_nexus_owner=')){cookies=[c];cookie=c.split(';')[0];}};
 const url=origin+'/admin/adriagroup-nexus.php';
 let r=await fetch(url,{headers:{Accept:'application/json'},redirect:'manual',signal:AbortSignal.timeout(25000)});
 collect(r);const anon=await r.json();
 r=await fetch(url+'?action=login',{method:'POST',redirect:'manual',signal:AbortSignal.timeout(25000),
  headers:{Accept:'application/json',Cookie:cookie,'Content-Type':'application/json','X-CSRF-Token':anon.csrf},
  body:JSON.stringify({password:process.env.ADRIAGROUP_OWNER_PASSWORD})});
 collect(r);const result=await r.json();
 if(r.status!==200||result.ok!==true)throw Error();
 exportState('/tmp/invoice-owner-state.json',cookies);
 console.log('Owner browser state prepared privately.');
}catch{console.log('Owner browser login unavailable; no credentials disclosed.');}
try{
 const r=await fetch(origin+'/admin/',{method:'POST',redirect:'manual',signal:AbortSignal.timeout(25000),
  headers:{'Content-Type':'application/x-www-form-urlencoded'},
  body:new URLSearchParams({login_role:'admin',login_pw:process.env.SZAKMESTER_ADMIN_NEW_PASSWORD||''})});
 const cookies=r.headers.getSetCookie();
 if(![302,303].includes(r.status)||!cookies.length)throw Error();
 exportState('/tmp/invoice-native-state.json',cookies);
 console.log('Native main-admin browser state prepared privately.');
}catch{console.log('Native browser login unavailable; no credentials disclosed.');}
