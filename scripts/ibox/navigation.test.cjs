"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const {parseHTML}=require("../node_modules/linkedom");
const source=fs.readFileSync("artifacts/szakmester/public/js/hu-ibox.js","utf8");
const start=source.indexOf("  // BEGIN MENU NAVIGATION"),end=source.indexOf("  // END MENU NAVIGATION");
assert(start>0&&end>start);
function fixture(html,preview=false){
 const {document}=parseHTML("<html><body>"+html+"</body></html>");
 const url=preview?"https://preview.example/szakmester/":"https://www.szakmester.hu/";
 const assigned=[],closed=[];
 const location={href:url,origin:new URL(url).origin,assign:u=>assigned.push(u)};
 const api=vm.runInNewContext("(()=>{"+source.slice(start,end)+"return{menuAnchor,route,appRoute,followMenu,captureMenu,navigationLinks};})()",{
  document,location,base:new URL(url),URL,normalize:v=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),
  visibility:v=>closed.push(v)});
 return{document,api,assigned,closed};
}
const cases=[
 ["Regisztráció","regisztracio","Szakember vagyok","/#/regisztracio/mester"],
 ["Online piac és bérlés","webshop","Online piac és bérlés","/premium-shop/index.php"],
 ["Állásbörze","munkat-keresok","Állásbörze","/#/munkat-keresok"],
 ["Munkabörze","munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok","Munkabörze","/munkaborze-hirdetesek_mestereknek_munkafeladatok_csinald_meg_javitasok"],
 ["Szakmesterek","szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester","Szakmesterek","/szakmesterek_mesterek_szakemberek_szakik_jomesterek_joszakember_ugyes-mester"],
 ["Tippek és trükkök","tippek-trukkok","Tippek és trükkök","/#/tippek-trukkok"],
 ["Kapcsolat","kontakt","Kapcsolat","/#/kontakt"]
];
let checks=0;
for(const[label,path,menu,href]of cases){
 const f=fixture(`<header><a href="https://unrelated.example/wrong">${menu}</a><a id="real" href="${href}">${menu}</a></header>`);
 let clicked=0,prevented=false;
 f.document.getElementById("real").click=()=>clicked++;
 const event={currentTarget:{},button:0,preventDefault(){prevented=true;}};
 f.api.followMenu(event,label,path);
 assert(prevented&&clicked===1,label+": exact real menu navigation");checks++;
 assert.equal(event.currentTarget.href,"https://www.szakmester.hu"+href);checks++;
 assert.equal(f.assigned.length,0);checks++;
}
{
 const f=fixture('<header><a href="/wrong">Kapcsolati csomagok</a><a href="/#/kontakt">Kapcsolat</a></header>');
 assert.equal(f.api.route("Kapcsolat","kontakt"),"https://www.szakmester.hu/#/kontakt");checks++;
 const target=f.document.querySelector('a[href="/#/kontakt"]');target.setAttribute("href","/new-contact");
 let clicked=0;target.click=()=>clicked++;
 const event={currentTarget:{href:"https://www.szakmester.hu/old-contact"},preventDefault(){}};
 f.api.followMenu(event,"Kapcsolat","kontakt");
 assert.equal(event.currentTarget.href,"https://www.szakmester.hu/new-contact");checks++;
 assert.equal(clicked,1);checks++;
}
for(const[,path]of cases){
 const f=fixture("");f.api.followMenu({currentTarget:{},preventDefault(){}},"Nincs menü",path);
 assert(f.assigned[0].startsWith("https://www.szakmester.hu/#/"));checks++;
 const p=fixture("",true);
 assert(p.api.appRoute(path).startsWith("https://preview.example/szakmester/")&&!p.api.appRoute(path).includes("/#/"));checks++;
}
for(const modifier of ["ctrlKey","metaKey","shiftKey","altKey"]){
 const f=fixture('<header><a href="/#/kontakt">Kapcsolat</a></header>');
 let prevented=false;
 f.api.followMenu({currentTarget:{},[modifier]:true,preventDefault(){prevented=true;}},"Kapcsolat","kontakt");
 assert(!prevented&&f.assigned.length===0&&f.closed.length===0);checks++;
}
assert.equal(fixture("").api.appRoute("https://unrelated.example/"),"https://www.szakmester.hu/");checks++;
{
 const f=fixture('<header><a href="/premium-shop/index.php">Online piac és bérlés</a></header>');
 const link={},host={};let stopped=false,prevented=false,forwarded=0;
 f.document.querySelector("header a").click=()=>forwarded++;
 f.api.navigationLinks.set(link,{label:"Online piac és bérlés",path:"webshop"});
 f.api.captureMenu({type:"click",currentTarget:{},button:0,composedPath:()=>[link,host],
  stopPropagation(){stopped=true;},preventDefault(){prevented=true;}});
 assert(stopped&&prevented&&forwarded===1,"Shadow link is handled before legacy document capture");checks++;
 assert.equal(link.href,"https://www.szakmester.hu/premium-shop/index.php");checks++;
 stopped=false;
 f.api.captureMenu({composedPath:()=>[{}],stopPropagation(){stopped=true;}});
 assert(!stopped,"Unrelated menu/source links are untouched");checks++;
 f.api.captureMenu({type:"auxclick",composedPath:()=>[link],stopPropagation(){stopped=true;}});
 assert(stopped&&forwarded===1,"Middle click keeps native new-tab behavior");checks++;
}
console.log("I-Box menu navigation:",checks,"checks passed.");
