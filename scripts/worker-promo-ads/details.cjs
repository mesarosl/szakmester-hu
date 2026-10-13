// Presentation-only examples. No accounts, DOBs, fabricated telephone numbers or member metrics.
const fs=require('node:fs');
const sourceCategories=require('../../artifacts/szakmester/public/data/worker-professions.json');
const languages=['hu','ro','pl','nl','de','hr','sl','bs','sr-Latn','sr-Cyrl','me','mk'];
const copyHu={
 ageLabel:'éves',experienceLabel:'Korábbi tapasztalat',desiredLabel:'Keresett munka / következő szakma',
 categoryFilter:'Szűrés szakma alapján',filterExperience:'Korábbi tapasztalat alapján',filterDesired:'Keresett, következő szakma alapján',
 allCategories:'Minden kategória',detailsButton:'A hirdetés részletei',closeButton:'Részletek bezárása',
 availabilityLabel:'Választott elérhetőségi napok és idősávok',timezoneLabel:'Időzóna',
 languagesLabel:'Nyelvtudás – önértékelés',contactsLabel:'Külön választott nyilvános kapcsolatok',
 optionalLabel:'Opcionális – ebben a mintában nincs megadva',emptyResult:'Ehhez a szűréshez nincs bemutatóhirdetés. Próbálj másik szakmát vagy országot.',
 anonymousLabel:'Anonym',anonymousTitle:'Név nélkül is bemutathatod, mit tudsz és milyen munkát keresel.',
 anonymousBody:'38 éves munkakereső bemutatója Budapestről. Korábbi tapasztalat: raktári munka, csomagolás és betanított munka. Következő munkaként targoncavezetői vagy furgonsofőri feladatokat keres. Magyarul anyanyelvi szinten, németül B1 szinten beszél. Hétfőtől péntekig 08:00–12:00 és 13:00–17:00 között elérhetőnek választott mintaidősávok, budapesti időzónával. Ez kitalált minta, nem valódi jelentkező.',
 internationalCta:'Szeretnéd, hogy más országokban is látható legyél? Hirdess itt!',
 contactNotice:'Bemutatóhirdetés, nem valódi jelentkező. Az e-mail a platform kapcsolata, nem a mintaszereplőé. Saját hirdetésedben külön e-mailt, telefon-, WhatsApp-, Viber-számot és személyes közösségi profilcímet választhatsz. A megjelenés a választott országok és a jóváhagyás szerint történik.',
 socialLabel:'Személyes közösségi profilcímek'
};
const roleCategory={nurse:1150,caregiver:1150,it:1124,gardener:1133,waiter:1135,electrician:1,cook:1134,cleaner:953,warehouse:1140,driver:1118};
const localeLanguage={hu:'hu',ro:'ro',pl:'pl',nl:'nl',at:'de',de:'de',hr:'hr',rs:'sr-Latn',rsCyr:'sr-Cyrl',si:'sl',ba:'bs',me:'me',mk:'mk'};
function extend(data){
 const labels=JSON.parse(fs.readFileSync(__dirname+'/details-labels.json','utf8'));
 const categories=sourceCategories.filter(c=>c.isActive!==false).map(c=>{
  const names={};
  for(const language of languages){const name=language==='hu'?c.name:labels[language]?.categories?.[String(c.id)];if(typeof name!=='string'||!name.trim())throw Error('Missing promotional category label '+language+':'+c.id);names[language]=name;}
  return{id:c.id,slug:c.slug,names};
 });
 const ids=new Set(categories.map(c=>c.id));
 for(const id of Object.values(roleCategory))if(!ids.has(id))throw Error('Unknown approved category '+id);
 for(const [locale,copy]of Object.entries(data.locales)){
  const language=localeLanguage[locale];copy.details=language==='hu'?{...copyHu}:labels[language].copy;
  for(const key of Object.keys(copyHu))if(typeof copy.details[key]!=='string'||!copy.details[key].trim())throw Error('Missing promotional copy '+locale+':'+key);
 }
 const slots=[{from:'08:00',to:'12:00'},{from:'13:00',to:'17:00'}];
 for(const record of data.records){
  const roleIndex=data.roles.indexOf(record.roleKey);
  record.age=30+roleIndex;
  record.experienceCategoryIds=[roleCategory[record.roleKey]];
  record.desiredCategoryIds=[roleCategory[record.roleKey],roleCategory[data.roles[(roleIndex+1)%data.roles.length]]].filter((v,i,a)=>a.indexOf(v)===i);
  record.languageSkills=[{code:record.country==='me'?'cnr':localeLanguage[record.country]==='sr-Latn'?'sr':localeLanguage[record.country],spoken:'C2',written:'C2',motherTongue:true},{code:'en',spoken:'B1',written:'A2',motherTongue:false}];
  record.availability=[1,2,3,4,5].map(day=>({day,slots}));
  record.timezone=({hu:'Europe/Budapest',ro:'Europe/Bucharest',pl:'Europe/Warsaw',nl:'Europe/Amsterdam',at:'Europe/Vienna',de:'Europe/Berlin',hr:'Europe/Zagreb',rs:'Europe/Belgrade',si:'Europe/Ljubljana',ba:'Europe/Sarajevo',me:'Europe/Podgorica',mk:'Europe/Skopje'})[record.country];
  record.publicContacts={email:record.email,phone:'',whatsapp:'',viber:'',social:[]};
 }
 data.categories=categories;
 data.anonymousExample={
  id:'PROMO-ANONYMOUS-38',country:'hu',script:'lat',displayName:'Anonym',age:38,city:'Budapest',countryName:'Magyarország',
  domain:'szakmester.hu',email:'info@szakmester.hu',imageUrl:'',imageFile:'',isAnonymous38Demo:true,
  status:'demo',source:'platform-marketing',isFictional:true,roleKey:'warehouse',
  experienceCategoryIds:[1140,1141,1143],desiredCategoryIds:[1120,1118],
  languageSkills:[{code:'hu',spoken:'C2',written:'C2',motherTongue:true},{code:'de',spoken:'B1',written:'A2',motherTongue:false}],
  availability:[1,2,3,4,5].map(day=>({day,slots})),timezone:'Europe/Budapest',
  publicContacts:{email:'info@szakmester.hu',phone:'',whatsapp:'',viber:'',social:[]},
  registrationUrl:'https://www.szakmester.hu/registration.php?country=hu&role=worker'
 };
 data.version=3;return data;
}
module.exports={extend,copyHu,sourceCategories,languages};
