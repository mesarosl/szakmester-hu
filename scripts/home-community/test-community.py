"""Isolated HTTP/PHP tests: never reads or writes production data."""
import json, pathlib, shutil, socket, subprocess, tempfile, time, urllib.request, urllib.error, urllib.parse, http.cookiejar, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
with tempfile.TemporaryDirectory() as temp:
    pub = pathlib.Path(temp) / "public"
    (pub / "php").mkdir(parents=True)
    (pub / "admin").mkdir()
    for name in ("community-store.php", "community-suggestions.php"):
        shutil.copy(ROOT / "scripts/home-community" / name, pub / "php" / name)
    shutil.copy(ROOT / "scripts/ad-slider/ad-slider.php", pub / "php/ad-slider.php")
    shutil.copy(ROOT / "scripts/home-community/community-admin.php", pub / "admin/community-admin.php")
    router = pathlib.Path(temp) / "router.php"
    router.write_text("""<?php
    $_SERVER['REMOTE_ADDR']=$_SERVER['HTTP_X_TEST_IP']??'127.0.0.1';
    if(str_starts_with($_SERVER['REQUEST_URI'],'/test-admin')){
      session_start();
      function getAuthUser(){return ['role'=>$_GET['role']??'admin'];}
      function canDo($p){return ($_GET['denied']??'')!=='yes';}
      require __DIR__.'/public/admin/community-admin.php';exit;
    }return false;""")
    sock = socket.socket(); sock.bind(("127.0.0.1", 0)); port = sock.getsockname()[1]; sock.close()
    log = open(pathlib.Path(temp) / "php.log", "w")
    process = subprocess.Popen(["php", "-S", f"127.0.0.1:{port}", "-t", str(pub), str(router)], stdout=log, stderr=log)
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    def call(payload=None, host="szakmester.hu", ip="127.0.0.2", path="/php/community-suggestions.php", origin=None, form=None):
        headers = {"Host": host, "X-Test-IP": ip, "Content-Type": "application/json"}
        if origin: headers["Origin"] = origin
        data = json.dumps(payload).encode() if payload is not None else None
        if form is not None:
            data = urllib.parse.urlencode(form).encode(); headers["Content-Type"] = "application/x-www-form-urlencoded"
        req = urllib.request.Request(f"http://127.0.0.1:{port}{path}", headers=headers, data=data)
        try:
            with opener.open(req) as res: return res.status, res.read().decode()
        except urllib.error.HTTPError as res: return res.code, res.read().decode()
    try:
        for attempt in range(100):
            if process.poll() is not None:
                log.flush()
                raise RuntimeError((pathlib.Path(temp) / "php.log").read_text())
            try:
                with socket.create_connection(("127.0.0.1", port), timeout=0.1): pass
                break
            except OSError:
                time.sleep(0.1)
        assert call()[0] == 405
        for i, (key, value) in enumerate([("name", "Teszt mester"), ("phone", "+36 000 0000"), ("company", "Teszt vállalkozás"), ("email", "test@example.invalid")]):
            body = {"kind": "master", "market": "hu", "consent": True, key: value}
            status, response = call(body, ip=f"127.0.0.{i+2}")
            assert status == 201, response
            assert call(body, ip=f"127.0.0.{i+2}")[0] == 201  # idempotent retry
        assert len(json.loads((pub / "admin-data/community-suggestions-hu.json").read_text())) == 4
        for fields in ({}, {"email": "not-an-email"}, {"phone": "abc"}):
            assert call({"kind": "master", "market": "hu", "consent": True, **fields})[0] == 422
        assert call({"kind": "master", "market": "hu", "name": "Teszt"})[0] == 422
        assert call({"kind": "master", "market": "hu", "name": "Teszt", "consent": True, "website": "spam"})[0] == 422
        assert call({"kind": "category", "market": "hu", "subcategory": "<script>teszt</script>", "consent": True})[0] == 201
        assert call({"kind": "category", "market": "hu", "category": "Másik", "consent": True})[0] == 429
        assert call({"kind": "category", "market": "de", "category": "Test", "consent": True})[0] == 422
        assert call({"kind": "category", "market": "de", "category": "Test", "consent": True}, host="fachmeister.eu")[0] == 201
        assert (pub / "admin-data-de/community-suggestions-de.json").exists()
        assert call({"kind": "category", "market": "nl", "category": "Test", "consent": True}, origin="https://www.werkbijons.eu", ip="127.0.0.8")[0] == 201
        assert call({"kind": "category", "market": "hu", "category": "Test", "consent": True}, origin="https://example.invalid")[0] == 403
        admin = call(path="/test-admin")[1]
        assert "Teszt vállalkozás" in admin and "&lt;script&gt;teszt&lt;/script&gt;" in admin
        assert "<script>teszt</script>" not in admin
        token = re.search(r'name="community_csrf" value="([^"]+)"', admin).group(1)
        store = pub / "admin-data/community-suggestions-hu.json"
        record_id = json.loads(store.read_text())[-1]["id"]
        params = {"community_csrf": token, "community_market": "hu", "community_id": record_id, "community_operation": "review"}
        path = "/test-admin?tab=pending&action=community-review&suggest_market=hu"
        call(path=path, form=params)
        assert json.loads(store.read_text())[-1]["status"] == "reviewed"
        params["community_operation"] = "delete"; params["community_csrf"] = "bad-token"
        call(path=path, form=params)
        assert len(json.loads(store.read_text())) == 5, "Invalid CSRF must not delete data"
        params["community_csrf"] = token
        call(path=path, form=params)
        assert len(json.loads(store.read_text())) == 4, "Delete only selected test record"
        assert "Főoldali ajánlások" not in call(path="/test-admin?denied=yes")[1]
        assert "jogosultsága" in call(path="/test-admin?role=moderator&suggest_market=nl")[1]
        assert not list(pub.glob("data/categories*.json")), "Suggestions must not publish taxonomy"
        assert (pub / "admin-data/.htaccess").exists()
        print("Passed: four email-optional identifiers, persistence/retry, consent/honeypot, category/subcategory, rate limits, country isolation, CORS, admin visibility/escaping/permissions, review/delete/CSRF; no taxonomy mutation.")
    finally:
        process.terminate(); process.wait(timeout=5); log.close()