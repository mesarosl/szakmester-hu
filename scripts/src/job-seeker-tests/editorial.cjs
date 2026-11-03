"use strict";
// Shared Hungarian editorial rules: generation and regeneration use the same fixes.
function suffix(number, type) {
  const n=Number(number);
  if(!Number.isSafeInteger(n)||n<0||n>9999)return null;
  const ending=n%100;
  if(ending%10) {
    const units=type==="instrumental"
      ? ["val","gyel","vel","mal","gyel","tel","tal","tel","cal","cel"]
      : ["t","et","t","at","et","öt","ot","et","at","et"];
    return units[ending%10];
  }
  if(ending===10)return type==="instrumental"?"zel":"et";
  if(ending===20)return type==="instrumental"?"szal":"at";
  if(ending) {
    const tens=type==="instrumental"
      ? {30:"cal",40:"nel",50:"nel",60:"nal",70:"nel",80:"nal",90:"nel"}
      : {30:"at",40:"et",50:"et",60:"at",70:"et",80:"at",90:"et"};
    return tens[ending];
  }
  if(n===0)return type==="instrumental"?"val":"t";
  if(n%1000===0)return type==="instrumental"?"rel":"et";
  return type==="instrumental"?"zal":"at";
}
function ordinalArticle(n) {
  if(n<1||n>=1000)return null;
  const vowel=n<100 ? n===1||n===5||(n>=50&&n<60) : n>=500&&n<600;
  return vowel?"Az":"A";
}
function normalize(text) {
  return String(text)
    .replace(/\b(Az|A) (\d+)\./g,(all,article,n)=>{
      const correct=ordinalArticle(+n);return correct?correct+" "+n+".":all;
    })
    .replace(/\b(\d+)-(?:szel|nal|val|vel|gyel|mal|tel|tal|cal|cel|zel|szal|nel|rel)\b/g,(all,n)=>{
      const ending=suffix(n,"instrumental");return ending?n+"-"+ending:all;
    })
    .replace(/\b(\d+)-(?:et|at|öt|ot|t)\b/gu,(all,n)=>{
      const ending=suffix(n,"accusative");return ending?n+"-"+ending:all;
    })
    .replace(/(mérés|intervallum|csoportonként|összesen)(?=\d)/gu,"$1 ")
    .replace(/\bbizonytalansága(?=±)/gu,"bizonytalansága ")
    .replace(/\b(mert|nagyobb|a)(?=10,)/gu,"$1 ")
    .replace(/B-t,2 mindkettőt/g,"B-t, 2 mindkettőt")
    .replace(/metszet2/g,"metszet 2")
    .replace(/oktáv:12/g,"oktáv: 12")
    .replace(/skála;1/g,"skála; 1")
    .replace(/10⁻(\d+)/g,(_,digits)=>"10⁻"+[...digits].map(d=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join(""));
}
module.exports={normalize,suffix,ordinalArticle};
