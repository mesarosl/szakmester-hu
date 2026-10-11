// One native-admin sign-in, read-only assertions, short-lived browser storage state.
const fs=require('node:fs/promises');
(async()=>{
 const password=process.env.SZAKMESTER_ADMIN_NEW_PASSWORD;
 if(!password)throw Error('Admin verification secret unavailable');
 const url='https://www.szakmester.hu/admin/index.php?tab=online-market';
 const login=await fetch(url,{method:'POST',redirect:'manual',headers:{Origin:'https://www.szakmester.hu','Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({login_pw:password,login_role:'admin'}),signal:AbortSignal.timeout(20000)});
 if(login.status!==302)throw Error('Native sign-in did not succeed');
 const cookies=login.headers.getSetCookie().map(raw=>{
  const parts=raw.split(';').map(s=>s.trim()),pair=parts.shift(),equal=pair.indexOf('=');
  const attr=Object.fromEntries(parts.map(p=>{const i=p.indexOf('=');return i<0?[p.toLowerCase(),true]:[p.slice(0,i).toLowerCase(),p.slice(i+1)];}));
  return{name:pair.slice(0,equal),value:pair.slice(equal+1),domain:attr.domain||'www.szakmester.hu',path:attr.path||'/',httpOnly:Boolean(attr.httponly),secure:Boolean(attr.secure),sameSite:'Lax',expires:-1};
 });
 const response=await fetch(url,{headers:{Cookie:cookies.map(c=>c.name+'='+c.value).join('; ')},signal:AbortSignal.timeout(20000)});
 const text=await response.text();
 if(response.status!==200 || !text.includes('id="online-market-admin"'))throw Error('Authenticated category view was not reached');
 const total=(text.match(/data-market-reference-item/g)||[]).length;
 if(total!==635)throw Error('Authenticated reference count mismatch');
 await fs.mkdir('generated-artifacts',{recursive:true});
 await fs.writeFile('generated-artifacts/market-ui-auth-state.json',JSON.stringify({cookies,origins:[]}),{mode:0o600});
 console.log('Native admin sign-in and 635 reference rows verified. Short-lived browser state prepared; no values or user records printed.');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
