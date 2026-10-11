// Verify the exact live Dutch PNGs and the authenticated admin download.
// Never save credentials, cookies or private admin HTML.
"use strict";
const fs=require("node:fs/promises"),crypto=require("node:crypto"),{spawn}=require("node:child_process");
const sharp=require("../node_modules/sharp");
const {connect}=require("./cdp-client.cjs");
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const hash=b=>crypto.createHash("sha256").update(b).digest("hex");
async function main(){
  if(!process.env.SZAKMESTER_ADMIN_NEW_PASSWORD)throw Error("Configured admin secret missing");
  const profile=await fs.mkdtemp("/tmp/dutch-logo-browser-"),downloads=await fs.mkdtemp("/tmp/dutch-logo-download-");
  await fs.chmod(profile,0o700);await fs.chmod(downloads,0o700);
  const browserProcess=spawn("chromium",["--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage",
    "--remote-debugging-port=9264","--remote-allow-origins=*","--user-data-dir="+profile,"about:blank"],{stdio:"ignore"});
  let browser;
  try{
    for(let n=0;n<60;n++){try{await fetch("http://127.0.0.1:9264/json");break}catch{await wait(100)}}
    browser=await connect(9264);
    const base="https://www.szakmester.hu";
    const login=await fetch(base+"/admin/",{method:"POST",redirect:"manual",signal:AbortSignal.timeout(20000),
      headers:{Origin:base,"Content-Type":"application/x-www-form-urlencoded"},
      body:new URLSearchParams({login_role:"admin",login_user:"",login_pw:process.env.SZAKMESTER_ADMIN_NEW_PASSWORD})});
    const cookies=login.headers.getSetCookie().map(h=>h.split(";")[0]);
    if(login.status!==302||!cookies.length)throw Error("Admin sign-in not confirmed");
    await browser.send("Network.enable");await browser.send("Page.enable");
    await browser.send("Network.setBlockedURLs",{urls:["*mastrolavoro.it*"]});
    await browser.send("Network.setCookies",{cookies:cookies.map(c=>{
      const i=c.indexOf("=");return{name:c.slice(0,i),value:c.slice(i+1),url:base+"/",secure:true,httpOnly:true};
    })});
    await browser.send("Emulation.setDeviceMetricsOverride",{width:1280,height:1100,deviceScaleFactor:1,mobile:false});
    await browser.send("Page.navigate",{url:base+"/admin/?tab=brand-logos"});
    await wait(3000);
    await browser.evaluate(`(async()=>{
      const style=document.createElement('style');
      style.textContent='*{scroll-behavior:auto!important;scroll-snap-type:none!important}';
      document.head.append(style);await document.fonts.ready;
    })()`);
    const files=await browser.evaluate(`[...document.querySelectorAll('a[download]')].map(a=>a.getAttribute('download')).filter(f=>f.startsWith('werkbijons'))`);
    if(files.length!==5)throw Error("Expected five Dutch variants");
    const manifest=JSON.parse(await fs.readFile("artifacts/szakmester/public/assets/logos/manifest.json"));
    for(const file of files){
      // The previews are lazy images: scroll/decode before checking readiness.
      const item=await browser.evaluate(`(async()=>{
        const a=document.querySelector('a[download='+${JSON.stringify(JSON.stringify(file))}+']');
        const card=a.closest('article'),img=card.querySelector('img');
        card.scrollIntoView({block:'center'});img.loading='eager';await img.decode();
        return{file:a.getAttribute('download'),brand:card.innerText.includes('WERKBIJONS'),
          ready:img.naturalWidth===4200,image:img.getAttribute('src'),download:a.getAttribute('href')};
      })()`);
      if(!item.brand||!item.ready||item.image!==item.download)throw Error("Wrong preview: "+file);
      const response=await fetch(new URL(item.download,base+"/admin/"),{signal:AbortSignal.timeout(20000)});
      const bytes=Buffer.from(await response.arrayBuffer()),metadata=await sharp(bytes).metadata();
      if(!response.ok||hash(bytes)!==manifest.files[file]||!metadata.hasAlpha||metadata.width!==4200||metadata.density!==300)
        throw Error("PNG integrity/format mismatch: "+file);
    }
    const file="werkbijons_slogan_dark.png",out="generated-artifacts/werkbijons-logo-check";
    await fs.mkdir(out,{recursive:true});
    await browser.evaluate(`document.querySelector('a[download="${file}"]').closest('article').scrollIntoView({block:'center'})`);
    await wait(1000);
    const clip=await browser.evaluate(`(()=>{const r=document.querySelector('a[download="${file}"]').closest('article').getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}})()`);
    // Crop the viewport bitmap; a CDP clip after scrolling uses different
    // coordinates from getBoundingClientRect and can capture empty background.
    const image=await browser.send("Page.captureScreenshot",{format:"png",captureBeyondViewport:false});
    const cropped=await sharp(Buffer.from(image.data,"base64")).extract({
      left:Math.max(0,Math.round(clip.x)),top:Math.max(0,Math.round(clip.y)),
      width:Math.round(clip.width),height:Math.round(clip.height),
    }).png().toBuffer();
    const stats=await sharp(cropped).stats();
    if(stats.channels.slice(0,3).every(c=>c.stdev<3))throw Error("Blank admin preview capture");
    await fs.writeFile(out+"/werkbijons-live-admin.png",cropped);
    await browser.send("Browser.setDownloadBehavior",{behavior:"allow",downloadPath:downloads});
    await browser.evaluate(`document.querySelector('a[download="${file}"]').click()`);
    let bytes;
    for(let n=0;n<40;n++){try{bytes=await fs.readFile(downloads+"/"+file);break}catch{await wait(200)}}
    if(!bytes||hash(bytes)!==manifest.files[file])throw Error("Actual browser download differs");
    await fs.writeFile(out+"/"+file,bytes);
    console.log(JSON.stringify({verifiedLivePreviews:files.length,verifiedPNGs:files.length,actualBrowserDownload:file,
      exactPNG:true,screenshot:out+"/werkbijons-live-admin.png"}));
  }finally{
    if(browser){await browser.send("Network.clearBrowserCookies").catch(()=>{});browser.close();}
    browserProcess.kill("SIGTERM");await wait(400);
    await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:150});
    await fs.rm(downloads,{recursive:true,force:true});
  }
}
main().catch(e=>{console.error("Dutch logo verification failed: "+e.message.replace(/password|cookie|token/gi,"private"));process.exitCode=1});
