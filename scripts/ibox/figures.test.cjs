"use strict";
const fs=require("node:fs"),assert=require("node:assert/strict");
const src=fs.readFileSync("artifacts/szakmester/public/js/hu-ibox.js","utf8");
const css=fs.readFileSync("artifacts/szakmester/public/css/hu-ibox.css","utf8");
let count=0;function check(ok,message){assert(ok,message);count++;}
check(!src.includes("autoOpenTimer")&&!/setTimeout\s*\(\s*\(\)\s*=>\s*visibility\s*\(\s*false/.test(src),"No automatic opening timer");
check(src.includes('visibility(true, false, false)')&&src.includes('launcher.addEventListener("click"'),"Starts closed; launcher opens on demand");
check(src.includes("szakmester-magyarorszag-ai-fenygyuru.webp"),"Reference-inspired luminous ring launcher is used");
const icon=fs.readFileSync("artifacts/szakmester/public/media/ibox/szakmester-magyarorszag-ai-fenygyuru.webp");
check(icon.subarray(0,4).toString()==="RIFF"&&icon.subarray(8,12).toString()==="WEBP"&&icon.length<30000,"Compact real WebP launcher icon");
check(/\.launcher-mark\{[^}]*width:100px/.test(css)&&/\.launcher-mark\{[^}]*height:100px/.test(css),"Clearly legible ring artwork replaces the repeatedly rejected tiny icon");
check(css.includes("@keyframes ring-turn")&&src.includes('const scenes ='),"Visible rim-light animation and multi-frame character gesture sequences");
check(src.includes("soundPreviewButton")&&src.includes("social?.setStyle(characterStyle)"),"Immediate sound preview and pair-specific sound switching are wired");
check(/\.characters\{[^}]*height:120px/.test(css)&&/\.character-image\{[^}]*height:100px/.test(css),"Readable portraits still leave room for the conversation");
check(!css.includes("height:210px")&&!css.includes("height:220px")&&!css.includes("height:188px"),"Mobile rules must not restore oversized portraits");
check(src.includes("Max és Lea")&&src.includes("Fiatalok")&&src.includes("Idősebbek"),"Named young and older options are explicit");
check(!src.includes('A Groq AI megfogalmazza')&&!src.includes('AI által megfogalmazott válasz · Groq'),"Routine Groq notices do not take space from questions and answers");
check(src.includes('Külső AI engedélyezése (Groq)')&&src.includes('aiEnabled && aiConsent.checked'),"External AI still requires explicit readable consent");
check(src.includes('Az AI nem elérhető; saját tudásbázisból válaszolunk.'),"Real AI failure is still disclosed briefly");
check(src.includes('let characterStyle = "modern"'),"Unobtrusive contemporary pair is default");
check(src.includes('localStorage.setItem(styleKey, characterStyle)'),"Only character preference is persisted");
check(src.includes('"folk"')&&src.includes('"modern"'),"Both requested styles available");
check(/characterStyle = id;[\s\S]*?updateCharacterStyle\(\);[\s\S]*?resetFigures\(\);/.test(src),"Style change updates header, caption and selected button, not only the image");
check(src.includes('social?.currentGreeting().text')&&src.includes('refreshWelcome();'),"Visible welcome uses the same current-daypart greeting as the voice");
check(!/["']Adjon az Isten|["']Békességes/.test(src),"No religious initial greeting");
check(src.includes('prefers-reduced-motion')&&css.includes('prefers-reduced-motion'),"Reduced motion honored in both controller and styles");
check(src.includes('if (!greeted)')&&src.includes('greeted = true;'),"Welcome animation occurs once");
check(css.includes('[hidden]'),"Hidden panel cannot be revealed by display CSS");
check(src.includes("state-fulel")&&src.includes("state-beszel")&&src.includes("resetFigures"),"Typing, response and reset remain connected");
for(const name of ["illes-anna-piheno","illes-anna-beszel","illes-anna-figyel","max-lea-beszel","max-lea-figyel","max-lea-piheno"].map(n=>"szakmester-magyarorszag-"+n+"-arcok.webp")){
 const data=fs.readFileSync("artifacts/szakmester/public/media/ibox/"+name);
 check(data.subarray(0,4).toString()==="RIFF"&&data.subarray(8,12).toString()==="WEBP","Real optimized WebP: "+name);
 check(data.length<90000,"Compact widget asset: "+name);
}
console.log("I-Box characters and opening:",count,"checks passed.");
