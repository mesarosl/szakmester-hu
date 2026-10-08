#!/usr/bin/env python3
"""Real PHP HTTP upload/ownership/delete checks in an isolated private store."""
import json, os, pathlib, socket, subprocess, tempfile, time, urllib.request, urllib.error

ROOT = pathlib.Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "artifacts/szakmester/public"
def check(value, label):
    if not value: raise AssertionError(label)
    print("PASS:", label)

with tempfile.TemporaryDirectory(prefix="private-image-http-") as temp:
    base=pathlib.Path(temp)
    for directory in ["private","sessions","doc"]:
        (base/directory).mkdir(mode=0o700)
    router=base/"router.php"
    router.write_text("""<?php
$_SERVER['HTTPS']='on'; $_SERVER['HTTP_HOST']='szakmester.hu';
$_SERVER['DOCUMENT_ROOT']=%s;
$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if($path==='/seed'){
 require_once %s;
 $id=str_repeat($_GET['owner']==='b'?'b':($_GET['owner']==='m'?'c':'a'),32);
 $role=$_GET['owner']==='m'?'master':'worker';
 workerAccountWithStore(static function(array &$state)use($id,$role):array{
  if(!array_filter($state['accounts'],static fn($r)=>$r['id']===$id))$state['accounts'][]=[
   'id'=>$id,'email'=>$id.'@example.invalid','firstName'=>'QA','lastName'=>'Fixture',
   'role'=>$role,'verified'=>true,'sessionVersion'=>1,'passwordHash'=>password_hash('Local-only-fixture',PASSWORD_DEFAULT)];
  return [true,true];
 });
 workerAccountStartSession(); workerAccountRotateSession($id,1);
 header('Content-Type: application/json');echo json_encode(['csrfToken'=>$_SESSION['worker_csrf']]);return;
}
if($path==='/sample'){
 $im=imagecreatetruecolor(80,60);header('Content-Type: image/png');imagepng($im);imagedestroy($im);return;
}
if(!in_array($path,['/php/worker-photo.php','/php/worker-account.php','/php/master-onboarding.php'],true)){http_response_code(404);return;}
require %s.$path;
""" % tuple(json.dumps(str(p)) for p in [PUBLIC,PUBLIC/"php/worker-account-core.php",PUBLIC]))
    sock=socket.socket();sock.bind(("127.0.0.1",0));port=sock.getsockname()[1];sock.close()
    env={**os.environ,"WORKER_ACCOUNT_PRIVATE_DATA_DIR":str(base/"private")}
    server=subprocess.Popen(["php","-d","memory_limit=128M","-d",f"session.save_path={base/'sessions'}",
        "-S",f"127.0.0.1:{port}",str(router)],env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    origin=f"http://127.0.0.1:{port}"
    cookie=""
    def request(path, data=None, headers=None):
        global cookie
        merged={"Origin":"https://szakmester.hu",**(headers or {})}
        if cookie: merged["Cookie"]=cookie
        req=urllib.request.Request(origin+path,data=data,headers=merged)
        try: response=urllib.request.urlopen(req,timeout=10)
        except urllib.error.HTTPError as error: response=error
        cookies=response.headers.get_all("Set-Cookie") or []
        if cookies: cookie="; ".join(item.split(";",1)[0] for item in cookies)
        return response.status,response.read(),response.headers
    def seed(owner):
        status,body,_=request("/seed?owner="+owner)
        check(status==200,"isolated authenticated fixture "+owner)
        return json.loads(body)["csrfToken"]
    def multipart(path,token,fields,png=None,field="photo"):
        boundary="image-fixture-boundary"
        chunks=[]
        for key,value in {"csrfToken":token,**fields}.items():
            chunks.append(f"--{boundary}\r\nContent-Disposition: form-data; name=\"{key}\"\r\n\r\n{value}\r\n".encode())
        if png is not None:
            chunks.extend([f"--{boundary}\r\nContent-Disposition: form-data; name=\"{field}\"; filename=\"sample.png\"\r\nContent-Type: image/png\r\n\r\n".encode(),png,b"\r\n"])
        chunks.append(f"--{boundary}--\r\n".encode())
        return request(path,b"".join(chunks),{"Content-Type":"multipart/form-data; boundary="+boundary,"X-CSRF-Token":token})
    try:
        for _ in range(50):
            try:
                status,png,_=request("/sample");break
            except (OSError,urllib.error.URLError): time.sleep(.05)
        else: raise RuntimeError("Fixture server did not start.")
        status,_,_=request("/php/worker-photo.php?references=1")
        check(status==401,"unauthenticated private gallery denied")
        token=seed("a")
        status,body,_=request("/php/worker-account.php?action=status")
        check(status==200 and json.loads(body)["csrfToken"]==token,"real status contract supplies csrfToken")
        meta=json.dumps({"countryCode":"DE","province":"Bayern","city":"München","category":"Asztalos",
            "visibilityMode":"anonymous","user_name":"Never expose legal name"})
        status,body,_=multipart("/php/worker-photo.php?kind=reference",token,{"imageMetadata":meta},png)
        check(status==201,"real multipart reference upload: "+str(status)+" "+(json.loads(body).get("error","") if status!=201 else ""))
        result=json.loads(body);photo=result["photoId"]
        check("munkat_keresek_" in result["filename"] and "never" not in result["filename"],"dynamic filename preserves anonymity")
        status,bytes_,headers=request("/php/worker-photo.php?preview="+photo)
        check(status==200 and bytes_[8:12]==b"WEBP","owner preview resolves named private file")
        check("no-store" in headers["Cache-Control"],"private previews are never cached")
        check(request("/php/worker-photo.php?id="+photo)[0]==404,"reference image never becomes public")
        status,body,_=request("/php/worker-photo.php?references=1")
        check(len(json.loads(body)["items"])==1,"reference survives manifest reload")
        other=seed("b")
        check(request("/php/worker-photo.php?preview="+photo)[0]==404,"another account cannot preview reference")
        check(multipart("/php/worker-photo.php?action=remove-reference",other,{"photoId":photo})[0]==404,"another account cannot delete reference")
        token=seed("a")
        check(multipart("/php/worker-photo.php?action=remove-reference",token,{"photoId":photo})[0]==200,"owner can delete reference")
        check(request("/php/worker-photo.php?preview="+photo)[0]==404,"deleted image no longer resolves")
        token=seed("m")
        metadata=json.dumps({"countryCode":"DE","province":"Bayern","city":"München","category":"Asztalos","businessName":"Demo Garage"})
        status,body,_=multipart("/php/master-onboarding.php?action=upload",token,{"action":"upload","kind":"photo","imageMetadata":metadata},png,"file")
        check(status==200,"real private master upload: "+str(status)+" "+(json.loads(body).get("error","") if status!=200 else ""))
        media=json.loads(body)["media"][0]
        check(media["filename"].startswith("szakmester_szaki_szakember_") and "munchen" in media["filename"],"master exact dynamic pattern")
        check(request("/php/master-onboarding.php?action=media&id="+media["id"])[0]==200,"master named media preview")
        status,body,_=request("/php/master-onboarding.php?action=remove",
            json.dumps({"action":"remove","id":media["id"],"csrfToken":token}).encode(),
            {"Content-Type":"application/json"})
        check(status==200,"master named media removal: "+str(status)+" "+(json.loads(body).get("error","") if status!=200 else ""))
    finally:
        server.terminate()
        try: server.wait(timeout=3)
        except subprocess.TimeoutExpired: server.kill();server.wait()
