const origin="https://www.szakmester.hu";
export async function ownerClient(role){
 const cookies=new Map();let csrf;
 async function request(path,body,{binary=false}={}){
  const multipart=body instanceof FormData;
  const r=await fetch(origin+path,{method:body?"POST":"GET",headers:{Origin:origin,Cookie:[...cookies].map(([k,v])=>k+"="+v).join("; "),...(body?{...(!multipart?{"Content-Type":"application/json"}:{}),"X-CSRF-Token":csrf}:{})},...(body?{body:multipart?body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});
  for(const row of r.headers.getSetCookie()){const[k,...v]=row.split(";")[0].split("=");cookies.set(k,v.join("="));}
  const data=binary?Buffer.from(await r.arrayBuffer()):await r.json();if(data.csrfToken)csrf=data.csrfToken;return{status:r.status,data,contentType:r.headers.get("content-type")};
 }
 const auth="/php/email-registration-api.php?country=hu&role="+role+"&action=";
 if((await request(auth+"status")).status!==200)throw Error("Owner session unavailable");
 const login=await request(auth+"login",{email:"info@szakmester.hu",password:process.env.SZAKMESTER_SAJAT_FIOK_JELSZO});
 if(login.status!==200)throw Error("Owner login HTTP "+login.status+" "+(login.data.code||""));
 const current=await request(auth+"status");
 if(current.status!==200||current.data.account?.role!==role)throw Error("Owner role identity failed: "+role);
 return{request,account:current.data.account,logout:()=>request(auth+"logout",{})};
}
