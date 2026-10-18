"use strict";
const fs=require("node:fs/promises");
const sites=["szakmester","fachmeister","mojmajstor","werkbijons","masterbun","dobrymistrz"];
(async()=>{for(const site of sites){
 const root="artifacts/"+site;
 await fs.mkdir(root+"/public/js",{recursive:true});await fs.mkdir(root+"/public/data",{recursive:true});
 await fs.copyFile(__dirname+"/public.js",root+"/public/js/section-review.js");
 try{await fs.access(root+"/public/data/section-review.json");}catch(e){await fs.writeFile(root+"/public/data/section-review.json",JSON.stringify({version:1,routes:{}}));}
 await fs.writeFile(root+"/SECTION-REVIEW.md","# Tulajdonosi ellenőrző számozás\n\nA számokat a tulajdonos kéréséig meg kell tartani. Oldalak: 1 Főoldal, 2 Kategóriák, 3 Szakmesterek, 4 Munkabörze/munka feladása, 5 Munkát keresők, 6 Tippek, 7 Rólunk, 8 Kapcsolat, 9 Mesterhirdetések, 10 Piactér/bérlés, 11 SOS. Egy blokk jelzése például 1.5. A blokk áthelyezésekor a data-review-section azonosítót és a jegyzékbeli hozzárendelését meg kell tartani, nem szabad vakon újraszámozni. Országok közti áthelyezésnél a jegyzék címét és azonosítóját együtt egyeztesd: az eltérő helyi tartalom miatt ugyanaz a sorszám nem automatikusan ugyanaz a tartalom. Az ellenőrzési jegyzék: public/data/section-review.json. Az olasz parkolóoldal nem indul el ettől a változtatástól.\n");
}console.log("Built section references for six active country sites.");})().catch(e=>{console.error(e.message);process.exitCode=1;});
