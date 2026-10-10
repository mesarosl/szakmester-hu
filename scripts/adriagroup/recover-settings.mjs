/** Recover only supplied metadata; never guess a host, create a database, or expose credentials. */
import { Client } from "../node_modules/basic-ftp/dist/index.js";
import { createHash, randomBytes } from "node:crypto";
import { Readable } from "node:stream";

const raw = (process.env.ADRIAGROUP_DB_HOST || "").trim();
const assignment = raw.match(/(?:^|[\s;])(?:\$?mysql_host|DB_HOST|ADRIAGROUP_DB_HOST)\s*=\s*(?:['"]([^'"\r\n]+)['"]|([^\s;'"]+))/i);
const definition = raw.match(/define\s*\(\s*['"]DB_HOST['"]\s*,\s*['"]([^'"\r\n]+)['"]\s*\)/i);
const dsn = raw.match(/(?:^|[\s'"])mysql:host=([^;\s'"]+)/i);
const host = (assignment?.[1] || assignment?.[2] || definition?.[1] || dsn?.[1] || raw).trim();
if (!/^[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?(?::[0-9]{1,5})?$/i.test(host)
    || /mysqlserver|xxx|example|placeholder/i.test(host)) {
  throw new Error("A korábbi kiszolgálóadatból nem nyerhető ki tényleges szervernév.");
}
const token = randomBytes(32).toString("hex");
const tokenHash = createHash("sha256").update(token).digest("hex");
const filename = "nexus-prefill-" + randomBytes(12).toString("hex") + ".php";
const php = `<?php
declare(strict_types=1);
ini_set('display_errors','0');
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
if (($_SERVER['REQUEST_METHOD']??'')!=='POST'
 || !hash_equals('${tokenHash}',hash('sha256',$_SERVER['HTTP_X_NEXUS_RECOVERY']??''))) {
 http_response_code(404);echo '{"ok":false}';exit;
}
$i=json_decode(file_get_contents('php://input',false,null,0,16384),true);
if(!is_array($i)){http_response_code(400);exit;}
foreach(['host','name','user','password'] as $k)if(!is_string($i[$k]??null)){http_response_code(400);exit;}
if(!preg_match('/^[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?(?::[0-9]{1,5})?$/Di',$i['host'])
 || $i['user']==='' || strlen($i['user'])>128 || preg_match('/[\\x00-\\x1f\\x7f]/',$i['user'])){http_response_code(400);exit;}
$private=dirname(__DIR__).'/admin-data/adriagroup-nexus';
if(!is_file($private.'/owner.php')||!is_dir($private.'/config')){http_response_code(503);exit;}
$values=['DB_HOST'=>$i['host'],'DB_NAME'=>'','DB_USER'=>$i['user'],'verified'=>false];
if(preg_match('/^[A-Za-z0-9_$-]{1,64}$/D',$i['name']))$values['DB_NAME']=$i['name'];
$reason='not_checked';$count=0;
if(($i['metadata_only']??false)===true){
 $reason='dns';$values['DB_HOST']='';
}else try{
 $parts=explode(':',$i['host'],2);
 $db=new PDO('mysql:host='.$parts[0].(isset($parts[1])?';port='.$parts[1]:'').';charset=utf8mb4',
   $i['user'],$i['password'],[PDO::ATTR_TIMEOUT=>5,PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false]);
 $schemas=$db->query('SHOW DATABASES')->fetchAll(PDO::FETCH_COLUMN);
 $schemas=array_values(array_filter($schemas,fn($s)=>!in_array($s,['information_schema','performance_schema','mysql','sys'],true)));
 $count=count($schemas);
 $chosen=in_array($i['name'],$schemas,true)?$i['name']:(count($schemas)===1?$schemas[0]:'');
 if($chosen!==''&&preg_match('/^[A-Za-z0-9_$-]{1,64}$/D',$chosen)){
  $values['DB_NAME']=$chosen;$values['verified']=true;$reason='verified';
 }else{$values['DB_NAME']='';$reason='database_selection_needed';}
}catch(Throwable $e){
 $m=$e->getMessage();
 $reason=str_contains($m,'getaddrinfo')||str_contains($m,'php_network_getaddresses')?'dns'
  :(str_contains($m,'Access denied')?'credentials':'connection');
}
if($reason==='dns')$values['DB_HOST']='';
$values['recovery_status']=$reason;
$lock=fopen($private.'/config/prefill.lock','c');
if(!$lock||!flock($lock,LOCK_EX)){http_response_code(503);exit;}
@chmod($private.'/config/prefill.lock',0600);
$temp=$private.'/config/.prefill-'.bin2hex(random_bytes(12)).'.tmp';
try{
 $handle=fopen($temp,'x');if(!$handle)throw new RuntimeException('write');
 chmod($temp,0600);
 try{$content="<?php\\nif(!defined('ADRIAGROUP_INTERNAL')){http_response_code(404);exit;}\\nreturn ".var_export($values,true).";\\n";
  if(fwrite($handle,$content)!==strlen($content)||!fflush($handle))throw new RuntimeException('write');
 }finally{fclose($handle);}
 if(!rename($temp,$private.'/config/prefill.php'))throw new RuntimeException('rename');
 if(function_exists('opcache_invalidate'))@opcache_invalidate($private.'/config/prefill.php',true);
 echo json_encode(['ok'=>true,'metadata_saved'=>true,'host_recovered'=>$values['DB_HOST']!=='','user_recovered'=>true,
  'name_recovered'=>$values['DB_NAME']!=='','verified'=>$values['verified'],'reason'=>$reason,'accessible_databases'=>$count]);
}finally{if(is_file($temp))unlink($temp);flock($lock,LOCK_UN);fclose($lock);}
`;
const ftp = new Client(20000);
let uploaded = false;
try {
  await ftp.access({host:process.env.FTP_HOST,user:process.env.FTP_USER,password:process.env.FTP_PASSWORD,secure:true});
  await ftp.cd("/szakmester.hu/public_html/admin");
  await ftp.uploadFrom(Readable.from(php),filename); uploaded=true;
  const url="https://www.szakmester.hu/admin/"+filename;
  const denied=await fetch(url,{signal:AbortSignal.timeout(15000)});
  if(denied.status!==404||(await denied.text()).trim()!=='{"ok":false}')throw new Error();
  const response=await fetch(url,{method:"POST",headers:{"X-Nexus-Recovery":token,"Content-Type":"application/json"},
    body:JSON.stringify({host,name:(process.env.ADRIAGROUP_DB_NAME||"").trim(),user:(process.env.ADRIAGROUP_DB_USER||"").trim(),
  password:process.argv.includes("--metadata-only")?"":process.env.ADRIAGROUP_DB_PASSWORD||"",metadata_only:process.argv.includes("--metadata-only")}),signal:AbortSignal.timeout(25000)});
  if(response.status!==200)throw new Error();
  const result=await response.json();
  console.log(JSON.stringify({ok:result.ok===true,metadata_saved:result.metadata_saved===true,
    host_recovered:result.host_recovered===true,user_recovered:result.user_recovered===true,name_recovered:result.name_recovered===true,
    verified:result.verified===true,reason:result.reason,accessible_databases:result.accessible_databases}));
}catch{console.error("A visszaállítás nem teljes; adatértékeket nem naplóztunk.");process.exitCode=1;}
finally{if(uploaded){try{await ftp.remove(filename);console.log("Ideiglenes helyreállító eltávolítva.");}
catch{console.error("Az ideiglenes helyreállító eltávolítása nem igazolt.");process.exitCode=1;}}ftp.close();}
