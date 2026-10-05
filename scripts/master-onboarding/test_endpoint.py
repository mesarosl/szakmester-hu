"""Exercise the real PHP handlers in disposable storage, without sending email."""
import http.client
import json
import os
from pathlib import Path
import re
import socket
import subprocess
import tempfile
import time

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "artifacts/szakmester/public"


def run():
    with tempfile.TemporaryDirectory(prefix="master-onboarding-test-") as temp:
        temp = Path(temp)
        private = temp / "private"
        private.mkdir(mode=0o700)
        mail = temp / "mail.txt"
        capture = temp / "capture.py"
        capture.write_text("import sys\nfrom pathlib import Path\n"
                           f"with Path({str(mail)!r}).open('a') as f: f.write(sys.stdin.read())\n")
        router = temp / "router.php"
        # Simulate the TLS termination used by Loopia; request origins are NOT overridden.
        router.write_text("<?php $_SERVER['HTTPS']='on'; $_SERVER['HTTP_HOST']='www.szakmester.hu'; "
                          f"$_SERVER['DOCUMENT_ROOT']={json.dumps(str(PUBLIC))}; "
                          "$video=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH)==='/video'; "
                          f"require $video?{json.dumps(str(PUBLIC / 'php/video/preview.php'))}:{json.dumps(str(PUBLIC / 'php/master-onboarding.php'))};")
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]
        env = {**os.environ, "WORKER_ACCOUNT_PRIVATE_DATA_DIR": str(private)}
        log = (temp / "server.log").open("w")
        server = subprocess.Popen(
            ["php", "-d", f"sendmail_path=python3 {capture}", "-S", f"127.0.0.1:{port}", str(router)],
            env=env, stdout=log, stderr=log,
        )
        cookie = ""

        def request(action, payload=None, origin="https://www.szakmester.hu", body=None, content_type=None, video=False):
            nonlocal cookie
            headers = {"Accept": "application/json", "Origin": origin}
            if cookie:
                headers["Cookie"] = cookie
            if payload is not None:
                body = json.dumps(payload).encode()
                content_type = "application/json"
            if content_type:
                headers["Content-Type"] = content_type
            conn = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
            endpoint = "/video" if video else "/"
            conn.request("POST" if body is not None else "GET", f"{endpoint}?action={action}", body, headers)
            response = conn.getresponse()
            for key, value in response.getheaders():
                if key.lower() == "set-cookie":
                    cookie = value.split(";", 1)[0]
            raw = response.read()
            status = response.status
            conn.close()
            return status, json.loads(raw)

        def post(action, payload, expected=200, origin="https://www.szakmester.hu"):
            status, result = request(action, {**payload, "csrfToken": csrf}, origin=origin)
            assert status == expected, (action, status, result.get("error"))
            return result

        try:
            for _ in range(160):
                try:
                    _, status = request("status")
                    break
                except (ConnectionRefusedError, OSError):
                    time.sleep(0.1)
            else:
                raise RuntimeError("Disposable PHP server did not start")
            csrf = status["csrfToken"]
            assert status["account"] is None and status["publicationPaused"] is True
            post("draft", {"draft": {"version": 1}}, 401)
            post("start", {"email": "bad-email"}, 422)
            post("start", {"email": "onboarding@example.invalid"}, 403, origin="https://untrusted.invalid")
            assert request("start", {"email": "onboarding@example.invalid", "csrfToken": "wrong"})[0] == 403
            post("start", {"email": "onboarding@example.invalid"})
            token = re.findall(r"master_start=([a-f0-9]{64})", mail.read_text())[-1]
            password = "Test-only-password-41!"
            post("complete", {"token": token, "username": "tesztmester",
                              "password": password, "passwordConfirm": "does-not-match"}, 422)
            result = post("complete", {"token": token, "username": "tesztmester",
                                      "password": password, "passwordConfirm": password})
            csrf = result["csrfToken"]
            assert result["account"]["verified"] is True and result["account"]["role"] == "master"
            post("complete", {"token": token, "username": "tesztmester",
                              "password": password, "passwordConfirm": password}, 422)
            draft = {"version": 1, "plan": "maximalista", "business": {"companyName": "Teszt vállalkozás"},
                     "listings": [{"country": "HU", "categorySlugs": ["asztalos"],
                                   "shortDescription": "a" * 500, "longDescription": "b" * 3000}],
                     "video": {"facebook": False, "tiktok": False, "instagram": False,
                               "youtube": False, "comments": "disable"}}
            post("draft", {"draft": draft})
            _, persisted = request("status")
            assert persisted["draft"] == draft
            assert persisted["publicationPaused"] is True
            over = json.loads(json.dumps(draft))
            over["listings"][0]["shortDescription"] += "a"
            post("draft", {"draft": over}, 422)
            over = json.loads(json.dumps(draft))
            over["business"]["password"] = "must-not-be-stored"
            post("draft", {"draft": over}, 422)
            over = json.loads(json.dumps(draft))
            over["plan"] = "profi"
            over["listings"] = [{"country": c, "categorySlugs": []} for c in ["AT", "DE", "HR", "RS"]]
            post("draft", {"draft": over}, 422)
            over["plan"] = "minimalista"
            over["listings"] = [{"country": "HU", "categorySlugs": ["a", "b", "c", "d"]}]
            post("draft", {"draft": over}, 422)
            post("remove", {"id": "a" * 32}, 422)
            if persisted["imageUploadAvailable"]:
                boundary = "TestBoundaryMasterOnboarding"
                # Generate a real raster fixture; no remote media or public storage.
                png = subprocess.run(["php", "-r", "$i=imagecreatetruecolor(10,10);imagepng($i);"],
                                     capture_output=True, check=True).stdout
                multipart = (
                    f"--{boundary}\r\nContent-Disposition: form-data; name=\"csrfToken\"\r\n\r\n{csrf}\r\n"
                    f"--{boundary}\r\nContent-Disposition: form-data; name=\"kind\"\r\n\r\nphoto\r\n"
                    f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"test.png\"\r\n"
                    "Content-Type: image/png\r\n\r\n"
                ).encode() + png + f"\r\n--{boundary}--\r\n".encode()
                media_ids = []
                for _ in range(8):
                    upload_status, uploaded = request("upload", body=multipart,
                        content_type=f"multipart/form-data; boundary={boundary}")
                    assert upload_status == 200, (upload_status, uploaded)
                    media_ids = [item["id"] for item in uploaded["media"]]
                assert len(media_ids) == 8
                assert request("upload", body=multipart,
                    content_type=f"multipart/form-data; boundary={boundary}")[0] == 422
                post("remove", {"id": media_ids[0]})
                _, media_state = request("status")
                assert len(media_state["media"]) == 7
            _, saved = request("status")
            assert saved["draft"] == draft, "Rejected writes must not overwrite the saved draft"
            state = json.loads((private / "worker-accounts.json").read_text())
            row = state["accounts"][0]
            assert row["originDomain"] == "szakmester.hu" and row["country"] == "HU"
            assert row["onboardingTokenHash"] is None and row["passwordHash"] != password
            assert "draft" not in row, "Rich drafts do not belong in the authentication store"
            if persisted.get("imageUploadAvailable") and len(media_ids) >= 4:
                advanced = json.loads(json.dumps(draft))
                advanced["video"].update(mediaConsent=True, commentConsent=False, musicStyle="modern_pop")
                advanced["listings"][0].update(displayName="Teszt Mester", zip="1000", city="Minta",
                    street="Minta utca", houseNumber="1", phones=["+36000000000"])
                queued = post("draft", {"draft": advanced})
                assert len(queued["videoRequests"]) == 1, "Consent must enqueue eligible saved profile"
                code, info = request("status", video=True)
                assert code == 200 and info["autoPublishEnabled"] is False and info["processorOnline"] is False
                ids = media_ids[1:]
                video_input = {"country": "HU", "profileMediaId": ids[0], "referenceMediaIds": ids[1:4],
                    "selectedMusicStyle": "modern_pop", "videoConsent": True, "commentConsent": False, "csrfToken": csrf}
                assert request("generate", {**video_input, "csrfToken": "wrong"}, video=True)[0] == 403
                assert request("generate", video_input, origin="https://wrong.example", video=True)[0] == 403
                assert request("generate", {**video_input, "profileMediaId": "f" * 32}, video=True)[0] == 422
                code, created = request("generate", video_input, video=True)
                assert code == 202 and created["video"]["status"] == "queued"
                movie_id = created["video"]["id"]
                assert request("approve", {"id": movie_id, "csrfToken": csrf}, video=True)[0] == 503
                record_path = private / "video-jobs" / f"{movie_id}.json"
                record = json.loads(record_path.read_text())
                record.update(status="ready", generatedVideoPath=f"{movie_id}.mp4")
                record_path.write_text(json.dumps(record))
                # HTTP transport fixture only; real H264/AAC content is independently rendered in the PHP engine test.
                movie = b"\0\0\0\x18ftypisom" + b"private-test-bytes" * 8
                (private / "video-jobs" / f"{movie_id}.mp4").write_bytes(movie)
                code, approved = request("approve", {"id": movie_id, "csrfToken": csrf}, video=True)
                assert code == 200 and approved["video"]["approvedByOwner"] and approved["autoPublishEnabled"] is False
                conn = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
                conn.request("GET", f"/video?action=media&id={movie_id}", headers={"Cookie": cookie, "Range": "bytes=5-15"})
                response = conn.getresponse()
                assert response.status == 206 and response.read() == movie[5:16]
                assert response.getheader("Cache-Control") == "no-store, private"
                conn.close()
                own_cookie = cookie
                cookie = ""
                assert request("status", video=True)[0] == 401
                cookie = own_cookie
                post("draft", {"draft": draft})  # explicit withdrawal hides the old video
                _, stopped = request("status", video=True)
                assert all(v["status"] == "canceled" and v["videoUrl"] is None for v in stopped["videos"])
                assert request("media&id=" + movie_id, video=True)[0] == 404
                print("PASS: real PHP video endpoints; automatic enqueue, CSRF/origin, photo ownership, ready-only approval, HTTP Range and consent revocation.")
            first_cookie = cookie
            cookie = ""
            _, anonymous = request("status")
            csrf = anonymous["csrfToken"]
            assert anonymous["draft"] is None and anonymous["media"] == []
            post("draft", {"draft": draft}, 401)
            assert request("media&id=" + "a" * 32)[0] == 401
            cookie = first_cookie
            _, own = request("status")
            csrf = own["csrfToken"]
            post("logout", {})
            _, signed_out = request("status")
            csrf = signed_out["csrfToken"]
            assert signed_out["account"] is None and signed_out["draft"] is None
            post("login", {"email": "onboarding@example.invalid", "password": "Incorrect-password-41!"}, 401)
            signed_in = post("login", {"email": "onboarding@example.invalid", "password": password})
            csrf = signed_in["csrfToken"]
            assert signed_in["account"]["verified"] is True
            _, restored = request("status")
            assert restored["draft"] == draft
            post("reset-request", {"email": "onboarding@example.invalid"})
            reset_token = re.findall(r"worker_reset=([a-f0-9]{64})", mail.read_text())[-1]
            new_password = "Changed-test-password-42!"
            post("reset", {"token": reset_token, "password": new_password, "passwordConfirm": new_password})
            _, signed_out = request("status")
            csrf = signed_out["csrfToken"]
            post("reset", {"token": reset_token, "password": new_password, "passwordConfirm": new_password}, 422)
            post("login", {"email": "onboarding@example.invalid", "password": password}, 401)
            signed_in = post("login", {"email": "onboarding@example.invalid", "password": new_password})
            assert signed_in["account"]["verified"] is True
            print("PASS: email-first creation, one-time links, password confirmation, CSRF/origin, "
                  "owner-only draft persistence, image optimization/cap, login/logout/password reset, "
                  "limits, rejected-write preservation, and anonymous isolation.")
        finally:
            server.terminate()
            server.wait(timeout=10)
            log.close()


if __name__ == "__main__":
    run()