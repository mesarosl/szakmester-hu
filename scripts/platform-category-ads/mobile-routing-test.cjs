const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync("scripts/platform-category-ads/ui/mobile-navigation.js","utf8");
const functions=["currentCountry","caption","navigation","isToggle"].map(name=>{
 const start=source.indexOf("  function "+name+"("),rest=source.slice(start),end=rest.indexOf("\n  function ",1);
 assert(start>=0);if(name==="navigation")return rest.slice(0,rest.indexOf("\n  const host="));
 if(name==="isToggle")return rest.slice(0,rest.indexOf("\n  // Capture"));
 return rest.slice(0,end);
}).join("\n");
const aliasLine=source.split("\n").find(line=>line.includes("const aliases="));
const captionLine=source.split("\n").find(line=>line.includes("const captions="));
const env={URL,URLSearchParams,location:{hash:"#/de",pathname:"/",search:"",hostname:"fachmeister.eu",origin:"https://www.fachmeister.eu",href:"https://www.fachmeister.eu/#/de"},
 document:{documentElement:{lang:"de"},querySelectorAll:()=>[]},toggleSelector:"test"};
vm.createContext(env);vm.runInContext(captionLine+"\n"+aliasLine+"\n"+functions,env);
const nav=country=>({closest:selector=>selector==="footer"?null:{getBoundingClientRect:()=>({width:390})},querySelectorAll:()=>["gewerke","kontakt","info","tipps","jobs"].map(path=>({href:"https://www.fachmeister.eu/#/"+country+"/"+path}))});
const at=nav("at"),de=nav("de");env.document.querySelectorAll=()=>[at,de];assert.equal(env.navigation(),de,"Germany picked cached Austrian menu");
env.location.hash="#/at";assert.equal(env.navigation(),at);
env.location.hostname="mojmajstor.eu";
for(const[prefix,country]of Object.entries({hrvatska:"hr",srbija:"rs",slovenija:"si",bosna:"ba","crna-gora":"me",makedonija:"mk"})){
 env.location.hash="#/"+prefix;assert.equal(env.currentCountry(),country);
}
env.location.hash="#/srbija/kategorije";env.document.documentElement.lang="sr-Cyrl";assert.equal(env.caption()[0],"Мени");
const button=label=>({getAttribute:()=>label,textContent:label,matches:()=>false,closest:()=>({})});
assert(env.isToggle(button("Menü öffnen")));assert(!env.isToggle(button("Korisnički meni")),"Account menu intercepted");
console.log("Mobile routing: native market names, DE vs AT menu isolation, Serbian Cyrillic controls, account menu preserved.");
