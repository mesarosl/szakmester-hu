"use strict";
// Local-only test application. Never upload this fixture or its captured mail.
const fs=require("node:fs/promises"),path=require("node:path");
const root=path.resolve("generated-artifacts/common-basic-qa");
(async()=>{
  const publicDir=path.join(root,"public"),privateDir=path.join(root,"accounts");
  await fs.mkdir(publicDir,{recursive:true});await fs.mkdir(privateDir,{recursive:true,mode:0o700});
  await fs.cp("artifacts/szakmester/public/php",publicDir+"/php",{recursive:true});
  for(const name of ["registration.php","registration-hu.php"])await fs.copyFile("artifacts/szakmester/public/"+name,publicDir+"/"+name);
  await fs.writeFile(publicDir+"/php/email-registration-mailer.php",`<?php
function emailRegistrationConfiguration():array{return ['enabled'=>true];}
function emailRegistrationSend(array $context,string $recipient,string $subject,string $body):bool{
 return file_put_contents(getenv('BASIC_QA_ROOT').'/mail.jsonl',json_encode(compact('recipient','subject','body'))."\\n",FILE_APPEND|LOCK_EX)!==false;
}`);
  const original=path.resolve("artifacts/szakmester/public");
  await fs.writeFile(root+"/router.php",`<?php
if(PHP_SAPI!=='cli-server'||!in_array($_SERVER['REMOTE_ADDR']??'', ['127.0.0.1','::1'],true)){http_response_code(404);exit;}
$public=${JSON.stringify(publicDir)};$original=${JSON.stringify(original)};
$_SERVER['DOCUMENT_ROOT']=$public;$_SERVER['HTTPS']='on';$_SERVER['HTTP_HOST']='www.szakmester.hu';
if(isset($_SERVER['HTTP_ORIGIN']))$_SERVER['HTTP_ORIGIN']='https://www.szakmester.hu';
$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if($path==='/qa-mail'){header('Content-Type:application/json');$rows=[];foreach(file(getenv('BASIC_QA_ROOT').'/mail.jsonl',FILE_IGNORE_NEW_LINES)?:[] as $line)$rows[]=json_decode($line,true);echo json_encode($rows);exit;}
if($path==='/registration.php'||$path==='/php/email-registration-api.php'){require $public.$path;exit;}
if(preg_match('~^/(js|css)/[a-z0-9-]+\\.(js|css)$~D',$path)&&is_file($original.$path)){header('Content-Type: '.(str_ends_with($path,'.js')?'application/javascript':'text/css'));readfile($original.$path);exit;}
http_response_code(404);
`);
  await fs.writeFile(root+"/server.cjs",`const{spawn}=require('node:child_process');const child=spawn('php',['-S','127.0.0.1:8766',${JSON.stringify(root+"/router.php")}],{env:{...process.env,BASIC_QA_ROOT:${JSON.stringify(root)},WORKER_ACCOUNT_PRIVATE_DATA_DIR:${JSON.stringify(privateDir)}},stdio:'inherit'});process.on('SIGTERM',()=>child.kill());child.on('exit',c=>process.exit(c||0));`);
  console.log("Disposable registration QA ready at 127.0.0.1:8766");
})().catch(e=>{console.error(e);process.exitCode=1});
