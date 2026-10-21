import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source=fs.readFileSync(new URL("../../public/js/hu-public-repair.js",import.meta.url),"utf8");
test("marketing advertisements open the ordinary full detail renderer without inventing an account",()=>{
  const start=source.indexOf("  function openMaster(record) {"),end=source.indexOf("  function sortedRows(",start);
  assert.ok(start>=0&&end>start);
  let mounted=null,appended=null;
  class Element {
    dataset={};
    classList={add(){}};
    setAttribute(){} addEventListener(){} showModal(){this.open=true;}
    querySelector(){return {focus(){}};}
  }
  const context={
    window:{HuPublicRepair:{},HuAdDetail:{mount(dialog,record){mounted=record;return ()=>{};}}},
    document:{activeElement:null,createElement:()=>new Element(),body:{append(node){appended=node;}}},
    HTMLElement:Element,closeDialog(){},canonicalUrl:r=>"https://www.szakmester.hu/hirdetes.php?type=master&id="+r.id,
    share(){},script:null,URL,location:{href:"https://www.szakmester.hu/"},returnFocus:null,dialog:null,
  };
  vm.createContext(context);
  vm.runInContext(source.slice(start,end),context);
  const record={id:"marketing:1",name:"Saját bemutatóhirdetés",isTest:true,kind:"master"};
  context.openMaster(record);
  assert.ok(mounted,"The regular detail component is used, not a reduced test dialog");
  assert.equal(mounted.kind,"platform");
  assert.equal(mounted.inquiryAvailable,false);
  assert.equal(mounted.id,record.id);
  assert.equal(record.kind,"master","The stored advertisement is not rewritten");
  assert.ok(appended.open);
  assert.ok(!source.includes("Próba — nem valódi szakember"));
});
