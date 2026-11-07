"use strict";
const {connect,read,sha}=require("../daily-tips/remote.cjs"),{Readable}=require("node:stream"),{randomUUID}=require("node:crypto");
async function main(){
  const c=await connect(),root="/szakmester.hu/public_html/";
  if(process.argv.includes("--standalone")){
    const name="php/cls-check-"+randomUUID()+".php";
    const code=`<?php register_shutdown_function(static function(){ $e=error_get_last();if($e)echo json_encode(['type'=>$e['type'],'message'=>preg_match('/password|SQLSTATE|credential/i',$e['message'])?'omitted':$e['message'],'file'=>basename($e['file']),'line'=>$e['line'],'peak'=>memory_get_peak_usage(true)]);});require __DIR__.'/hu-category-initial.php';$b=huCategoryInitial('/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/belsoepitesz',['categorySlug'=>'belsoepitesz'],dirname(__DIR__));echo json_encode(['success'=>true,'categories'=>count($b['categories']),'banner'=>$b['bannerPending'],'peak'=>memory_get_peak_usage(true)]);`;
    try{await c.uploadFrom(Readable.from(Buffer.from(code)),root+name);const r=await fetch("https://www.szakmester.hu/"+name);console.log(r.status,(await r.text()).slice(0,2200));}finally{await c.remove(root+name,true).catch(()=>{});c.close();}return;
  }
  const target=root+"php/hu-category-initial.php",log=root+"admin-data/cls-diagnostic-"+randomUUID()+".json";
  const before=await read(c,target);
  const handler=`\nregister_shutdown_function(static function(){ $e=error_get_last();file_put_contents(__DIR__.'/../${log.replace(root,"")}',json_encode(['status'=>http_response_code(),'type'=>$e['type']??null,'message'=>$e['message']??null,'file'=>basename($e['file']??''),'line'=>$e['line']??null,'peak'=>memory_get_peak_usage(true),'limit'=>ini_get('memory_limit')]));});\n`;
  const bytes=Buffer.from(before.toString().replace("declare(strict_types=1);","declare(strict_types=1);"+handler));
  try{
    await c.uploadFrom(Readable.from(bytes),target);if(sha(await read(c,target))!==sha(bytes))throw Error("Diagnostic readback failed");
    const r=await fetch("https://www.szakmester.hu/szakember-kategoria-mester-kategoriak-mestersegek-leirasai/belsoepitesz?cls-verify=1&cls-diagnostic=1");console.log("HTTP",r.status);await r.arrayBuffer();
    const record=await read(c,log);
    if(record){const data=JSON.parse(record.toString());if(/password|credential|SQLSTATE|token=/i.test(data.message))data.message="Sensitive diagnostic omitted";console.log(data);}
    else console.log("No PHP shutdown error record");
  }finally{
    const current=await read(c,target);if(current?.equals(bytes))await c.uploadFrom(Readable.from(before),target);
    await c.remove(log,true).catch(()=>{});c.close();
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
