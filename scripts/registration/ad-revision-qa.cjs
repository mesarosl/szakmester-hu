"use strict";
// Disposable, isolated full native PHP application. Never upload this directory.
const fs=require("node:fs/promises"),path=require("node:path"),{execFileSync}=require("node:child_process");
(async()=>{
 execFileSync("node",["scripts/registration/account-activity-qa.cjs"],{stdio:"inherit"});
 const base=path.resolve("generated-artifacts/common-basic-qa"),pub=base+"/public",original="artifacts/szakmester/public";
 await fs.cp(original+"/admin",pub+"/admin",{recursive:true});
 await fs.cp(original+"/services",pub+"/services",{recursive:true});
 await fs.cp(original+"/platform-heart",pub+"/platform-heart",{recursive:true});
 await fs.copyFile(original+"/hirdetes-szerkesztes.php",pub+"/hirdetes-szerkesztes.php");
 await fs.mkdir(base+"/private-data",{recursive:true,mode:0o700});
 await fs.writeFile(base+"/private-data/registration-owner-notice.php","<?php return ['recipient'=>'review-fixture@example.invalid'];");
 const php="$p=['passwordHash'=>password_hash('Synthetic-Review-2026',PASSWORD_DEFAULT),'sessionKey'=>str_repeat('f',64)];echo '<?php return '.var_export($p,true).';';";
 await fs.writeFile(pub+"/admin-data/admin-credentials.php",execFileSync("php",["-r",php]));
 let router=await fs.readFile(base+"/router.php","utf8");
 router=router.replace("mester-adatlap-feladas|munkakereso-jelentkezes)","mester-adatlap-feladas|munkakereso-jelentkezes|hirdetes-szerkesztes)");
 router=router.replace("$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);","$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);\nif($path==='/admin/'||$path==='/admin/index.php'){$_SERVER['SCRIPT_FILENAME']=$public.'/admin/index.php';require $public.'/admin/index.php';exit;}");
 await fs.writeFile(base+"/router.php",router);
 console.log("Review fixture uses full native admin shell, private fake mail and isolated stores.");
})().catch(e=>{console.error(e);process.exitCode=1});
