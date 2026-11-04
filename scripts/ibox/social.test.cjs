"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict"),vm=require("node:vm");
const {pathToFileURL}=require("node:url");
let checks=0,now=0,nextId=0,played=[],stops=0;
const timers=new Map(),events={},documentEvents={};
function element(){return {textContent:"",attrs:{},handlers:{},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.handlers[k]=v;}};}
class AudioContext {
 constructor(){this.state="suspended";this.destination={};}
 resume(){this.state="running";return Promise.resolve();}
 close(){this.state="closed";}
 addEventListener(){}
 createGain(){return {gain:{value:1},connect(){}};}
 decodeAudioData(data){return Promise.resolve({id:new Uint8Array(data)[0]});}
 createBufferSource(){return {connect(gain){this.gain=gain;},start(){played.push({time:now,id:this.buffer.id,volume:this.gain.gain.value});},stop(){stops++;}};}
}
let downloads=0;
const env={AudioContext,addEventListener:(n,f)=>events[n]=f,fetch:async()=>({ok:true,arrayBuffer:async()=>new Uint8Array([++downloads]).buffer}),
 setTimeout:(fn,delay)=>{const id=++nextId;timers.set(id,{fn,due:now+delay,delay});return id;},clearTimeout:id=>timers.delete(id)};
const doc={hidden:false,addEventListener:(n,f)=>documentEvents[n]=f};
function advance(ms){
 const target=now+ms;
 for(;;){const entry=[...timers].sort((a,b)=>a[1].due-b[1].due)[0];if(!entry||entry[1].due>target)break;now=entry[1].due;timers.delete(entry[0]);entry[1].fn();}
 now=target;
}
function ok(value,message){assert(value,message);checks++;}
(async()=>{
 const source=fs.readFileSync("artifacts/szakmester/public/js/hu-ibox-greeting.js","utf8").replace(/export /g,"")+
 fs.readFileSync("artifacts/szakmester/public/js/hu-ibox-sounds.js","utf8").replace(/^import .*;$/mg,"").replace(/export /g,"");
 class TestDate extends Date { constructor(...args){super(...(args.length?args:[now]));} static now(){return now;} }
 const api=vm.runInNewContext("(()=>{"+source+";return {createAmbientSounds,intervals,currentGreeting};})()",{URL,Math,Date:TestDate});
 for(const [hour,key] of [[0,"este"],[4,"este"],[5,"reggel"],[10,"reggel"],[11,"napelo"],[12,"nap"],[13,"nap"],[17,"nap"],[18,"este"],[23,"este"]]){
   ok(api.currentGreeting(new Date(2026,0,1,hour)).key===key,"Greeting matches visitor-local hour "+hour);
 }
 const button=element(),ambient=api.createAmbientSounds({button,base:new URL("https://www.szakmester.hu/"),env,doc});
 ambient.setOpen(true);advance(60000);ok(!played.length&&downloads===0,"No autoplay or downloads before explicit activation");
 ambient.setOpen(false);ambient.setOpen(true);advance(10000);
 await button.handlers.click();await new Promise(setImmediate);ok(downloads===23&&button.attrs["aria-pressed"]==="true","Modern sound catalog follows the gentle greeting, only after an explicit click");
 ok(played.length===1,"Enabling sound gives immediate audible confirmation");
 advance(59999);ok(played.length===1,"Recurring sound waits a full minute after the immediate sample");
 advance(1);ok(played.length===2,"Next sound after one minute");
 ok([60000,120000,300000].includes([...timers.values()][0].delay),"Only 1, 2, 5 minute recurrence");
 ambient.setOpen(false);advance(300000);ok(played.length===2&&stops>0,"Closing stops active sound and timer");
 ambient.setOpen(true);doc.hidden=true;documentEvents.visibilitychange();advance(300000);ok(played.length===2,"No background-tab playback");
 doc.hidden=false;documentEvents.visibilitychange();advance(60000);ok(played.length===3,"Visible reopened panel resumes safely");
 for(let i=0;i<6;i++)advance([...timers.values()][0].due-now);
 ok(new Set(played.slice(0,4).map(p=>p.id)).size===4,"No early repetition within the current catalog cycle");
 await button.handlers.click();const count=played.length;advance(900000);ok(played.length===count&&button.attrs["aria-pressed"]==="false","Mute cancels future playback");
 ambient.destroy();
 const toggle=element(),preview=element(),notices=[],beforeDownloads=downloads;
 const styled=api.createAmbientSounds({button:toggle,previewButton:preview,base:new URL("https://www.szakmester.hu/"),env,doc,onSound:e=>notices.push(e)});
 styled.setOpen(true);
 const beforePreview=played.length;
 await preview.handlers.click();
 ok(played.length===beforePreview+1&&notices.at(-1).style==="modern","Explicit preview immediately unlocks and plays the young pair");
 ok(notices.at(-1).durationMs===3000&&notices.at(-1).label,"Sound name and three-second visual response are provided");
 styled.setStyle("folk");await new Promise(setImmediate);
 ok(downloads===beforeDownloads+30,"Style switch loads nineteen modern, seven elderly and four greeting clips");
 await preview.handlers.click();
 ok(notices.at(-1).style==="folk"&&["Söprögetés","Régi ajtó csikorgása","Kutyaugatás","Macskanyávogás","Szék reccsenése","Halk üvegkopogás","Kerti madárfütty"].includes(notices.at(-1).label),"Elderly style plays only its own period sound");
 styled.setStyle("modern");await new Promise(setImmediate);
 await preview.handlers.click();
 ok(notices.at(-1).style==="modern"&&downloads===beforeDownloads+30,"Switching back uses the cached modern catalog");
 await toggle.handlers.click();const mutedCount=played.length;advance(900000);
 ok(played.length===mutedCount,"Mute also cancels preview-enabled automatic playback");
 styled.destroy();
 const openButton=element(),openingNotices=[],fromOpening=api.createAmbientSounds({button:openButton,base:new URL("https://www.szakmester.hu/"),env,doc,onSound:e=>openingNotices.push(e)});
 const initialCount=played.length,unlocked=new AudioContext();
 await unlocked.resume();
 fromOpening.setOpen(true);
 await fromOpening.openWithSound(unlocked);
 ok(played.length===initialCount+1&&openButton.attrs["aria-pressed"]==="true","The chat-opening user gesture immediately starts one sound, including a pre-unlocked context");
 ok(openingNotices[0].isGreeting===true&&openingNotices[0].label===api.currentGreeting().text,"Opening sound is always the current daypart greeting, never a random machine noise");
 ok(played.at(-1).volume===.16,"Opening voice is substantially quieter than the rejected greeting");
 await openButton.handlers.click();
 fromOpening.setOpen(false);fromOpening.setOpen(true);
 await fromOpening.openWithSound();
 ok(played.length===initialCount+1&&openButton.attrs["aria-pressed"]==="false","Explicit mute survives closing and reopening the chat");
 fromOpening.destroy();
 global.window=env;global.document=doc;
 const social=await import(pathToFileURL(process.cwd()+"/artifacts/szakmester/public/js/hu-ibox-social.js"));
 ok(social.extractTown("Budapestről jöttem")==="Budapest","Natural Hungarian city answer");
 ok(social.extractTown("Pécsből")==="Pécs","Hungarian city suffix");
 ok(social.extractTown("Hogyan regisztrálok?")===null,"Normal site question is not a city");
 ok(social.extractTown("Jelszó: titok123")===null,"Private/address-like text is never a city");
 const day={names:["Győző","Márton"],leapDay:false};
 const sunny=social.weatherSentence({status:"ok",city:"Budapest",nameday:day,weather:{temperature:26,wind:2,code:"clearsky_day"}});
 ok(sunny.includes("26 °C")&&sunny.includes("napos")&&sunny.includes("Győző")&&sunny.includes("kabát"),"Short real weather/name day/humour");
 const rain=social.weatherSentence({status:"ok",city:"Pécs",nameday:day,weather:{temperature:10,wind:2,code:"rain"}});
 ok(rain.includes("esős")&&!rain.includes("fogason van dolga"),"Rain does not advise leaving coat at home");
 const night=social.weatherSentence({status:"ok",city:"Pécs",nameday:day,weather:{temperature:6,wind:2,code:"clearsky_night"}});
 ok(night.includes("derült")&&!night.includes("napos"),"Night never described as sunny");
 const missing=social.weatherSentence({status:"unavailable",city:"Pécs",nameday:day});
 ok(!missing.includes("°C")&&missing.includes("nem érhető el")&&missing.includes("Győző"),"Weather failure is explicit; name day retained");
  const measured=social.weatherSentence({status:"ok",city:"Budapest",nameday:day,
    weather:{kind:"observation",temperature:12.5,station:"Budapest belterület",distanceKm:1.7,time:"2026-11-03T12:20:00Z"}});
  ok(measured.includes("12,5 °C")&&measured.includes("Budapest belterület")&&measured.includes("13:20"),"Measured Hungarian station, unrounded value, Budapest local time");
  ok(!measured.includes("napos")&&!measured.includes("esős")&&measured.includes("állomási mérés"),"Do not invent sky state or street-accurate forecast from a station reading");
  const noNames=social.weatherSentence({status:"unavailable",city:"Szeged",nameday:{available:false,names:[]}});
  ok(noNames.includes("névnaptár most nem érhető el")&&!noNames.includes("Ma  névnap"),"Unavailable name days are explicit");
 const helper=social.createSocialHelper({base:new URL("https://www.szakmester.hu/"),soundButton:element(),isOpen:()=>false});
 let calls=[];
 global.fetch=async url=>{
  const params=new URL(url).searchParams;calls.push(params);
  const city=params.get("city");
  return {ok:true,json:async()=>params.get("action")==="nameday"?{status:"nameday",nameday:day}:
   city==="Paris"&&!params.has("choice")?{status:"choose",choices:[{name:"Paris",country:"FR"},{name:"Paris",country:"US"}]}:
   city==="Budapest"||city==="Paris"?{status:"ok",city,nameday:day,weather:{temperature:16,wind:1,code:"cloudy"}}:
   {status:"not_found",nameday:day}};
 };
 const collection=[];
 for(let i=0;i<10;i++)collection.push((await helper.respond("Tudsz egy viccet?")).text);
 ok(new Set(collection).size===10&&calls.length===0,"Ten clean curated jokes, no external AI or weather call");
 ok((await helper.respond("Még egyet")).text.includes("szalonképeset")&&calls.length===0,"Another joke follows naturally");
  const greeting=(await helper.respond("Szia")).text;
   ok(greeting.includes("melyik városból")&&/Jó (reggelt|napot|estét)!/.test(greeting)&&!greeting.includes("Isten"),"Daypart-aware greeting asks optional city");
 ok((await helper.respond("Budapestről jöttem")).text.includes("Budapest"),"City reply produces weather");
 ok(calls.at(-1).get("city")==="Budapest","Only extracted city sent to own server");
 ok(await helper.respond("Profi csomag",{known:true})===null,"Approved site answer not swallowed by city lookup");
 ok((await helper.respond("Milyen névnap van?")).text.includes("Győző"),"Standalone name-day question");
 ok((await helper.respond("Paris")).text.includes("1. Paris"),"Ambiguous city requests selection");
 await helper.respond("2");
 ok(calls.at(-1).get("choice")==="1","Chosen city, not first result, used for forecast");
 console.log("I-Box social/audio: "+checks+" checks passed.");
})().catch(error=>{console.error(error);process.exitCode=1;});
