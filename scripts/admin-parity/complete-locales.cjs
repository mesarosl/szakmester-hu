/* Static login copy and the previously requested Latin-script Macedonian admin. */
const fs=require("node:fs"),dir="scripts/admin-parity/locales/";
const heading={hu:"Más országok adminbelépői",de:"Admin-Anmeldung anderer Länder",sl:"Administratorske prijave drugih držav",hr:"Administratorske prijave drugih zemalja",bs:"Administratorske prijave drugih zemalja","sr-Latn":"Administratorske prijave drugih zemalja","sr-Latn-ME":"Administratorske prijave drugih zemalja","sr-Cyrl":"Администраторске пријаве других земаља",mk:"Администраторски пријави за други земји",nl:"Admin-login voor andere landen",ro:"Autentificare admin pentru alte țări",pl:"Logowanie administratorów z innych krajów",it:"Accesso amministratore per altri paesi"};
for(const [locale,text] of Object.entries(heading)){
  const file=dir+locale+".json",labels=JSON.parse(fs.readFileSync(file));
  labels["Other country admin logins"]=text;
  fs.writeFileSync(file,JSON.stringify(labels,null,2)+"\n");
}
const alphabet={"А":"A","Б":"B","В":"V","Г":"G","Д":"D","Ѓ":"Gj","Е":"E","Ѐ":"È","Ж":"Ž","З":"Z","Ѕ":"Dz","И":"I","Ѝ":"Ì","Ј":"J","К":"K","Л":"L","Љ":"Lj","М":"M","Н":"N","Њ":"Nj","О":"O","П":"P","Р":"R","С":"S","Т":"T","Ќ":"Kj","У":"U","Ф":"F","Х":"H","Ц":"C","Ч":"Č","Џ":"Dž","Ш":"Š"};
for(const [key,value] of Object.entries({...alphabet}))alphabet[key.toLowerCase()]=value.toLowerCase();
const latin=Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(dir+"mk.json"))).map(([key,value])=>[key,[...value].map(c=>alphabet[c]||c).join("")]));
if(Object.values(latin).some(value=>/[Ѐ-ӿ]/.test(value)))throw Error("Unmapped Macedonian-admin letter");
fs.writeFileSync(dir+"mk-Latn.json",JSON.stringify(latin,null,2)+"\n");
console.log("Login copy localized; Macedonian-admin Latin script preserved.");