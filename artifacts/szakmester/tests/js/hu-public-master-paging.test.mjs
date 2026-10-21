import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";

test("public index omits full advertisements; cards endpoint accepts at most twenty IDs",()=>{
 const program=String.raw`
 define('HU_PUBLIC_MASTERS_LIBRARY_ONLY',true);
 require 'artifacts/szakmester/public/php/hu-public-masters.php';
 $rows=[['id'=>'master:test','kind'=>'master','name'=>'Public name','city'=>'Budapest','description'=>'Full advertisement','email'=>'public@example.invalid','images'=>['large.jpg'],'privateAccountData'=>'MUST_NOT_EXPORT']];
 $index=huPublicSearchIndex($rows);
 $legacy=huPublicSearchIndex($rows,true);
 $valid=huPublicCardIds(json_encode(array_map(fn($n)=>'master:'.$n,range(1,20))));
 $rejected=0;
 foreach([json_encode(array_map(fn($n)=>'master:'.$n,range(1,21))),'[]','["private:1"]','{"x":"master:1"}'] as $value){
  try{huPublicCardIds($value);}catch(Throwable $error){$rejected++;}
 }
 echo json_encode(['index'=>$index,'legacy'=>$legacy,'valid'=>count($valid),'rejected'=>$rejected]);`;
 const result=JSON.parse(execFileSync("php",["-r",program],{encoding:"utf8"}));
 assert.equal(result.index.rows.length,1);
 assert.ok(!result.index.fields.includes("description"));
 assert.ok(!result.index.fields.includes("email"));
 assert.ok(!result.index.fields.includes("images"));
 assert.ok(!JSON.stringify(result.index).includes("MUST_NOT_EXPORT"));
 assert.ok(result.legacy.fields.includes("description"),"Explicit legacy full-text searches remain supported");
 assert.equal(result.valid,20);assert.equal(result.rejected,4);
});
