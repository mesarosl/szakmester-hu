"use strict";
// Read-only live audit of every public main-menu route and all market variants.
const fs=require("node:fs/promises"),{spawn}=require("node:child_process");
const {connect}=require("../logo-factory/cdp-client.cjs");
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const hosts=["szakmester.hu","werkbijons.eu","dobrymistrz.pl","masterbun.ro","fachmeister.eu","mojmajstor.eu"];
(async()=>{
  const dir=await fs.mkdtemp("/tmp/slogan-audit-"),browser=spawn("chromium",["--headless","--no-sandbox","--disable-dev-shm-usage","--remote-debugging-port=9274","--remote-allow-origins=*","--user-data-dir="+dir,"about:blank"],{stdio:"ignore"});
  let client;const records=[];
  try{
    for(let i=0;i<60;i++){try{await fetch("http://127.0.0.1:9274/json");break}catch{await wait(100)}}
    client=await connect(9274);
    await client.send("Page.enable");await client.send("DOM.enable");await client.send("CSS.enable");
    await client.send("Network.enable");
    await client.send("Network.setBlockedURLs",{urls:["*.mp4","*.webm"]});
    await client.send("Emulation.setDeviceMetricsOverride",{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    const targets=[];
    const retry=process.argv.includes("--retry");
    if(retry){
      const previous=JSON.parse(await fs.readFile("generated-artifacts/slogan-typography/live-audit.json","utf8"));
      targets.push(...previous.filter(record=>record.pass===false).map(record=>record.url));
      records.push(...previous.filter(record=>record.pass===true));
    }
    for(const host of retry?[]:hosts){
      await client.send("Page.navigate",{url:"https://www."+host+"/"});
      for(let i=0;i<30;i++){await wait(300);if(await client.evaluate("!!document.querySelector('header nav a,.site-nav a,.mb-nav a')"))break}
      const links=await client.evaluate(`(()=>[...new Set([...document.querySelectorAll('header nav a[href],.site-nav a[href],.site-mobile-nav a[href],.mb-nav a[href]')].map(n=>n.href).filter(h=>{let u=new URL(h);return u.hostname===location.hostname&&!/logout|kijelent|odjava|abmelden/.test(h)}))])()`);
      targets.push("https://www."+host+"/",...links);
    }
    if(!retry){
      for(const country of ["at","de"])targets.push("https://www.fachmeister.eu/#/"+country+"/gewerke");
      for(const country of ["slovenija","hrvatska","bosna","srbija","crna-gora","makedonija"])targets.push("https://www.mojmajstor.eu/#/"+country+"/"+(["slovenija","srbija"].includes(country)?"kategorije":"zanati"));
      targets.push("https://www.mojmajstor.eu/?script=cyr#/srbija/kategorije");
    }
    for(const url of [...new Set(targets)]){
      await client.send("Page.navigate",{url});
      let nodes;
      for(let i=0;i<30;i++){
        await wait(250);
        nodes=await client.evaluate(`([...document.querySelectorAll('[data-platform-slogan-font]')].map(n=>({text:n.textContent,family:getComputedStyle(n).fontFamily,weight:getComputedStyle(n).fontWeight,size:getComputedStyle(n).fontSize,visible:!!n.getClientRects().length})))`);
        if(nodes.length&&nodes.every(n=>n.family.includes("Szakmester Slogan Reference")))break;
      }
      await client.evaluate('document.fonts.ready');
      const tree=await client.send("DOM.getDocument"),ids=await client.send("DOM.querySelectorAll",{nodeId:tree.root.nodeId,selector:"[data-platform-slogan-font]"});
      const fonts=[];
      for(const id of ids.nodeIds){fonts.push((await client.send("CSS.getPlatformFontsForNode",{nodeId:id})).fonts)}
      const wrong=nodes.filter(n=>!n.family.includes("Szakmester Slogan Reference")||n.weight!=="700");
      const fallback=fonts.flat().filter(f=>f.glyphCount>0&&f.postScriptName!=="DancingScript-Bold");
      const context=nodes.length?undefined:await client.evaluate(`({title:document.title,heading:document.querySelector('h1')?.textContent,hasHeader:!!document.querySelector('header'),typefaceInstalled:!!document.querySelector('[data-slogan-reference-typeface]')})`);
      const record={url,nodes,fonts,pass:nodes.length>0&&!wrong.length&&!fallback.length,context};
      records.push(record);console.log(JSON.stringify({url,slogans:nodes.length,pass:record.pass,fallback}));
    }
    await client.send("Emulation.setDeviceMetricsOverride",{width:402,height:874,deviceScaleFactor:1,mobile:true});
    for(const host of hosts){
      const url="https://www."+host+"/";await client.send("Page.navigate",{url});await wait(2000);
      const result=await client.evaluate(`({slogans:[...document.querySelectorAll('[data-platform-slogan-font]')].filter(n=>n.getClientRects().length).map(n=>({text:n.textContent,family:getComputedStyle(n).fontFamily,weight:getComputedStyle(n).fontWeight})),overflow:document.documentElement.scrollWidth>innerWidth})`);
      records.push({url,mobile:true,...result});console.log(JSON.stringify({host,mobile:result}));
    }
    await fs.mkdir("generated-artifacts/slogan-typography",{recursive:true});
    await fs.writeFile("generated-artifacts/slogan-typography/live-audit.json",JSON.stringify(records,null,2));
    console.log("SUMMARY",JSON.stringify({pages:records.filter(r=>!r.mobile).length,failed:records.filter(r=>r.pass===false).map(r=>r.url)}));
  }finally{client?.close();browser.kill();await wait(150);await fs.rm(dir,{recursive:true,force:true})}
})().catch(error=>{console.error(error.message);process.exitCode=1});
