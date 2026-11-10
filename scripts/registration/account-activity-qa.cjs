"use strict";
// Disposable browser fixture: no live stores, real mail or production credentials.
const fs=require("node:fs/promises"),path=require("node:path"),{execFileSync}=require("node:child_process");
(async()=>{
 execFileSync("node",["scripts/registration/common-basic-harness.cjs"],{stdio:"inherit"});
 const base=path.resolve("generated-artifacts/common-basic-qa"),pub=base+"/public";
 for(const name of ["munka-feladas.php","mester-adatlap-feladas.php","munkakereso-jelentkezes.php","hirdetes-szerkesztes.php"])await fs.copyFile("artifacts/szakmester/public/"+name,pub+"/"+name);
 await fs.cp("artifacts/szakmester/public/data",pub+"/data",{recursive:true});
 for(const name of ["css","js"])await fs.symlink(path.resolve("artifacts/szakmester/public/"+name),pub+"/"+name).catch(e=>{if(e.code!=="EEXIST")throw e;});
 await fs.mkdir(pub+"/admin-data",{recursive:true});
 let router=await fs.readFile(base+"/router.php","utf8");
 router=router.replace("if($path==='/registration.php'||$path==='/php/email-registration-api.php')","if(preg_match('~^/(?:php/[a-z0-9-]+|registration|munka-feladas|mester-adatlap-feladas|munkakereso-jelentkezes|hirdetes-szerkesztes)\\\\.php$~D',$path)&&is_file($public.$path))");
 router=router.replace("require $public.$path;exit;","$_SERVER['SCRIPT_FILENAME']=$public.$path;require $public.$path;exit;");
 router=router.replace("http_response_code(404);",`http_response_code(404);`); // Keep the original loopback boundary.
 const assetRule=`if($path==='/data/categories.json'&&is_file($original.$path)){header('Content-Type: application/json');readfile($original.$path);exit;}\nif(preg_match('~^/(?:assets|fonts|images|registration-assets)/[a-zA-Z0-9_./-]+$~D',$path)&&!str_contains($path,'..')&&is_file($original.$path)){ $ext=pathinfo($path,PATHINFO_EXTENSION);header('Content-Type: '.match($ext){'js'=>'application/javascript','css'=>'text/css','woff2'=>'font/woff2','ttf'=>'font/ttf','svg'=>'image/svg+xml',default=>'application/octet-stream'});readfile($original.$path);exit;}\n`;
 router=router.replace(/\nhttp_response_code\(404\);\n/, "\n"+assetRule+"http_response_code(404);\n");
 await fs.writeFile(base+"/router.php",router);
 console.log("QA fixture prepared; start generated-artifacts/common-basic-qa/server.cjs");
})().catch(e=>{console.error(e.message);process.exitCode=1});
