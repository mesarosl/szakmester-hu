"use strict";
const{parseHTML}=require("../node_modules/linkedom");
function trusted(url){const u=new URL(url);if(u.protocol!=="https:"||!(u.hostname==="loopia.rs"||u.hostname.endsWith(".loopia.rs")))throw Error("UNEXPECTED_PROVIDER_ORIGIN");return u;}
function fields(form,submitter=null){const data=new URLSearchParams();for(const e of form.querySelectorAll("input,textarea,select")){const name=e.getAttribute("name"),type=e.getAttribute("type");if(!name||e.hasAttribute("disabled")||["button","file"].includes(type)||(type==="submit"&&e!==submitter))continue;if(["checkbox","radio"].includes(type)&&!e.hasAttribute("checked"))continue;data.append(name,e.localName==="select"?(e.querySelector("option[selected]")||e.querySelector("option"))?.getAttribute("value")||"":e.getAttribute("value")||e.textContent||"");}return data;}
async function open(){
 if(!process.env.LOOPIA_CUSTOMER_USER||!process.env.LOOPIA_CUSTOMER_PASSWORD)throw Error("PROVIDER_CREDENTIALS_UNAVAILABLE");
 const cookies=[];
 async function request(url,body,extraHeaders={}){
  let target=trusted(url),method=body?"POST":"GET";
  for(let redirects=0;redirects<10;redirects++){
    const headers={...extraHeaders,Cookie:cookies.filter(c=>(c.hostOnly?c.domain===target.hostname:target.hostname===c.domain||target.hostname.endsWith("."+c.domain))&&target.pathname.startsWith(c.path)).map(c=>c.name+"="+c.value).join(";")};
   if(method==="POST"){headers["Content-Type"]="application/x-www-form-urlencoded";headers.Origin=target.origin;}
   const r=await fetch(target,{method,body:method==="POST"?body:undefined,headers,redirect:"manual",signal:AbortSignal.timeout(25000)});
   for(const line of r.headers.getSetCookie()){
    const parts=line.split(";"),pair=parts.shift(),at=pair.indexOf("="),attrs=Object.fromEntries(parts.map(p=>{const i=p.indexOf("=");return i<0?[p.trim().toLowerCase(),true]:[p.slice(0,i).trim().toLowerCase(),p.slice(i+1).trim()];}));
    const cookie={name:pair.slice(0,at),value:pair.slice(at+1),domain:String(attrs.domain||target.hostname).replace(/^\./,""),hostOnly:!attrs.domain,path:attrs.path||"/"};
    const existing=cookies.findIndex(c=>c.name===cookie.name&&c.domain===cookie.domain&&c.path===cookie.path);if(existing>=0)cookies.splice(existing,1);if(attrs["max-age"]!=="0")cookies.push(cookie);
   }
   if([301,302,303,307,308].includes(r.status)&&r.headers.get("location")){
    const next=trusted(new URL(r.headers.get("location"),target).href);if([301,302,303].includes(r.status)){method="GET";body=undefined;}target=next;await r.body?.cancel();continue;
   }
   const html=await r.text();return{status:r.status,url:target.href,html,document:parseHTML(html).document};
  }
  throw Error("PROVIDER_REDIRECT_LIMIT");
 }
 // Owner-confirmed Serbian portal; the first header login form is hidden.
 const login=await request("https://www.loopia.rs/prijavljivanje/"),form=[...login.document.querySelectorAll("form")].find(f=>f.querySelector('input[type="password"]')&&f.querySelector('input[type="submit"][name="submit"]'));
 if(!form)throw Error("PROVIDER_LOGIN_FORM_MISSING");
 const payload=fields(form,form.querySelector('input[type="submit"][name="submit"]'));payload.set("username",process.env.LOOPIA_CUSTOMER_USER);payload.set("password",process.env.LOOPIA_CUSTOMER_PASSWORD);
 const page=await request(new URL(form.getAttribute("action"),login.url).href,payload);
 if([...page.document.querySelectorAll("form")].some(f=>f.querySelector('input[type="password"]')&&f.querySelector('input[type="submit"][name="submit"]')))throw Error("PROVIDER_LOGIN_NOT_ACCEPTED");
 const domain=process.env.LOOPIA_SMTP_USER?.split("@")[1];
 if(!domain||!page.html.toLowerCase().includes(domain.toLowerCase()))throw Error("PROVIDER_CUSTOMER_CONTEXT_NOT_CONFIRMED");
 return{page,request,fields,trusted};
}
module.exports={open,fields,trusted};
if(require.main===module)open().then(({page})=>{
  const links=[...page.document.querySelectorAll("a[href]")].filter(a=>/e.post|mail|alias|forward/i.test(a.textContent)).slice(0,22).map(a=>{const u=new URL(a.getAttribute("href"),page.url);return{text:a.textContent.trim().replace(/\S+@\S+/g,"[mailbox]").slice(0,90),path:u.pathname.replace(/[^/]*@[^/]+/g,"[mailbox]"),queryKeys:[...u.searchParams.keys()]};});
 console.log(JSON.stringify({authenticated:true,path:new URL(page.url).pathname,links,forms:[...page.document.querySelectorAll("form")].map(f=>({action:new URL(f.getAttribute("action")||"",page.url).pathname,fields:[...f.querySelectorAll("[name]")].map(e=>e.getAttribute("name"))}))}));
}).catch(error=>{console.error("Provider customer access:",/^PROVIDER_|^UNEXPECTED_/.test(error.message)?error.message:error.code||"FAILED");process.exitCode=1;});
