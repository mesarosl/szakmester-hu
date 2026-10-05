/* Read-only browser audit of public search controls; no sign-in or owner data. */
const fs=require("node:fs/promises"),{spawn}=require("node:child_process");
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const cases=[
  ["hu-live","https://www.szakmester.hu/#/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester"],
  ["hu-preview","http://127.0.0.1:80/szakmester/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester"],
  ["nl-live","https://www.werkbijons.eu/vakmensen/"],
  ["nl-preview","http://127.0.0.1:80/werkbijons/vakmensen"],
  ["de-live","https://www.fachmeister.eu/#/de/masters-search"],
  ["at-live","https://www.fachmeister.eu/#/at/masters-search"],
  ["balkan-live","https://www.mojmajstor.eu/#/majstori"],
  ["ro-prelaunch","https://www.masterbun.ro/"],
  ["pl-prelaunch","https://dobrymistrz.pl/"]
].filter(([name])=>!process.argv.slice(2).length||process.argv.slice(2).includes(name));
const chrome="/nix/store/0n9rl5l9syy808xi9bk4f6dhnfrvhkww-playwright-browsers-chromium/chromium-1080/chrome-linux/chrome";
async function run(){
  const profile=await fs.mkdtemp("/tmp/master-ui-audit-"),port=9252;
  const browser=spawn(chrome,["--headless=new","--no-sandbox","--disable-dev-shm-usage","--disable-gpu","--single-process","--no-zygote",`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,"about:blank"]);
  let socket;
  try{
    let target;
    for(let i=0;i<80;i++){
      try{target=(await (await fetch(`http://127.0.0.1:${port}/json`,{signal:AbortSignal.timeout(1000)})).json()).find(t=>t.type==="page");}catch{}
      if(target)break;await pause(250);
    }
    if(!target)throw Error("Browser did not start");
    socket=new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((ok,no)=>{socket.addEventListener("open",ok,{once:true});socket.addEventListener("error",no,{once:true});});
    let seq=0;const pending=new Map();
    socket.addEventListener("message",e=>{
      const message=JSON.parse(e.data),request=pending.get(message.id);
      if(!request)return;
      pending.delete(message.id);
      clearTimeout(request.timer);
      message.error?request.reject(Error(message.error.message)):request.resolve(message.result);
    });
    const call=(method,params={})=>new Promise((resolve,reject)=>{
      const id=++seq,timer=setTimeout(()=>{pending.delete(id);reject(Error(method+" timed out"));},20000);
      pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));
    });
    const evaluate=async expression=>{
      const response=await call("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});
      if(response.exceptionDetails)throw Error(response.exceptionDetails.text);
      return response.result.value;
    };
    for(const [name,url] of cases){
      try{
        await call("Page.navigate",{url});await pause(2100);
        let before;
        for(let attempt=0;attempt<7;attempt++){
          before=await evaluate(`(()=>{
          const visible=e=>e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).visibility!=="hidden";
          const main=document.querySelector("main"),all=[...(main?.querySelectorAll("select")||[])].filter(visible);
          const child=all.find(s=>/subcategory|vakrichting|nmf-subcategory/i.test(s.id+" "+s.dataset.testid));
          const parent=all.find(s=>/category|vakgebied/i.test(s.id+" "+s.dataset.testid)&&s!==child);
          return {url:location.pathname+location.hash,heading:main?.querySelector("h1")?.textContent?.trim().slice(0,90)||"",title:document.title,bodyLength:document.body?.textContent?.length||0,
            sections:main?.querySelectorAll("section").length||0,
            filterFields:all.length,childOptions:child?.options.length||0,parentOptions:parent?.options.length||0,
            streetVisible:[...(main?.querySelectorAll('input[autocomplete="street-address"],input[data-testid*="street"]')||[])].some(visible),
            filtersMounted:!!document.querySelector("[data-independent-master-filter],[data-nmf-owned]"),
            runtimeReady:!!window.NetworkMapFinderControllerActive,
            enhancerReady:!!window.NetworkMasterSearchEnhancer,
            countryCatalog:window.NetworkMapFinderSubcategories?.nl?.length||0,
            helperScript:!!document.querySelector('script[data-unified-map-search]'),
            filterAlert:[...(main?.querySelectorAll('[role="alert"]')||[])].filter(visible).map(n=>n.textContent.trim().slice(0,140)).slice(0,2),
            categoryLoading:!!main?.querySelector('[data-testid="status-categories-loading"]'),
            categoryError:main?.querySelector('[data-testid="status-categories-error"]')?.textContent?.trim().slice(0,140)||"",
            helperStatus:main?.querySelector(".nmf-master-status")?.textContent?.trim().slice(0,140)||"",
            publicMasterLinks:[...document.querySelectorAll('a[href*="vakmensen"]')].slice(0,3).map(a=>a.getAttribute("href")),
            homeFinder:!!document.querySelector(".network-map-finder"),
            childrenFromHome:document.querySelector(".network-map-finder [data-testid=nmf-subcategory]")?.options.length||0,
            menuLinks:document.querySelectorAll("header a[href],nav a[href]").length
          };
        })()`);
          if(name.startsWith("hu-")||name.startsWith("nl-") ? before.parentOptions&&before.childOptions>1 || !!before.categoryError : before.heading||before.filterFields||before.homeFinder)break;
          await pause(950);
        }
        let interaction=null;
        if(["hu-live","hu-preview","nl-live","nl-preview","de-live","at-live","balkan-live"].includes(name)&&before.childOptions>1){
          interaction=await evaluate(`(()=>{
            const visible=e=>e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;
            const list=[...document.querySelectorAll("main select")].filter(visible);
            const child=list.find(s=>/subcategory|vakrichting/i.test(s.id+" "+s.dataset.testid));
            const parent=list.find(s=>/category|vakgebied/i.test(s.id+" "+s.dataset.testid)&&s!==child);
            if(!child||!parent||child.options.length<2)return null;
            window.scrollTo({top:Math.max(0,child.getBoundingClientRect().top+scrollY-300),behavior:"instant"});
            const y=scrollY;const value=child.options[1].value;
            Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(child,value);
            child.dispatchEvent(new Event("change",{bubbles:true}));
            return {before:y,choice:value,parent:parent.value};
          })()`);
          if(interaction){
            await pause(450);
            interaction.after=await evaluate(`({scrollY,query:location.search+location.hash,chosen:[...document.querySelectorAll("main select")].filter(s=>s.getBoundingClientRect().width>0).find(s=>/subcategory|vakrichting/i.test(s.id+" "+s.dataset.testid))?.value})`);
            if(name==="balkan-live"){
              await evaluate(`document.querySelector(".nmf-master-balkan .nmf-submit")?.click()`);
              await pause(750);
              interaction.result=await evaluate(`({text:document.querySelector(".nmf-master-balkan .nmf-status")?.textContent?.trim().slice(0,90),scrollY})`);
            }
          }
        }
        console.log(JSON.stringify({site:name,...before,interaction}));
      }catch(error){console.log(JSON.stringify({site:name,error:error.message}));}
    }
  }finally{
    socket?.close();
    const closed=new Promise(resolve=>{browser.once("close",resolve);setTimeout(resolve,2500);});
    browser.kill("SIGTERM");
    await closed;
    await fs.rm(profile,{recursive:true,force:true}).catch(()=>{});
  }
}
run().catch(error=>{console.error(error.message);process.exitCode=1;});
