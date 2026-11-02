"""Read only the authorized inbox and the application's new verification mail."""
import imaplib, ssl, os, json, sys, email, re
from email.header import decode_header, make_header
from pathlib import Path

base = Path("generated-artifacts/hu-owner-audit/private")
base.mkdir(parents=True, exist_ok=True, mode=0o700)
target = "info@szakmester.hu"
user = os.environ.get("LOOPIA_SMTP_USER", "").strip()
password = os.environ.get("LOOPIA_SMTP_PASSWORD", "")
if user.lower() != target or not password:
    raise SystemExit("Authorized mailbox credentials unavailable")
client = None
try:
    client = imaplib.IMAP4_SSL("mailcluster.loopia.se", 993, ssl_context=ssl.create_default_context(), timeout=20)
    client.login(user, password)
    client.select("INBOX", readonly=True)
    state_file = base / "mail-state.json"
    if "--baseline" in sys.argv:
        next_uid = int(client.response("UIDNEXT")[1][0])
        state_file.write_text(json.dumps({"nextUid": next_uid}), encoding="utf8")
        state_file.chmod(0o600)
        print(json.dumps({"authenticatedAuthorizedInbox": True, "readOnly": True, "baselineSaved": True}))
    else:
        state = json.loads(state_file.read_text())
        status, rows = client.uid("search", None, "UID", str(state["nextUid"]) + ":*", "HEADER", "TO", target)
        proofs_file = base / "mail-proof.json"
        proofs = json.loads(proofs_file.read_text()) if proofs_file.exists() else []
        contacts = []
        markers_file = base / "message-markers.json"
        markers = json.loads(markers_file.read_text()) if markers_file.exists() else []
        selected_uids = set()
        if not proofs:
            selected_uids.update((rows[0] or b"").split())
        for marker in markers:
            _, selected = client.uid("search", None, "UID", str(state["nextUid"]) + ":*", "BODY", marker["id"])
            selected_uids.update((selected[0] or b"").split())
        for uid in sorted(selected_uids, key=int):
            if int(uid) < state["nextUid"]:
                continue
            status, result = client.uid("fetch", uid, "(BODY.PEEK[HEADER.FIELDS (SUBJECT FROM TO DATE)])")
            raw = next((r[1] for r in result if isinstance(r, tuple)), b"")
            header = email.message_from_bytes(raw)
            subject = str(make_header(decode_header(header.get("Subject", ""))))
            sender = header.get("From", "").lower()
            if not re.search(r"regisztr|meger.s|visszaigazol|szakmester|ellen.rz", subject, re.I) or "@szakmester.hu" not in sender:
                continue
            status, result = client.uid("fetch", uid, "(BODY.PEEK[])")
            raw = next((r[1] for r in result if isinstance(r, tuple)), b"")
            message = email.message_from_bytes(raw)
            bodies = []
            for part in message.walk():
                if part.get_content_type() in ("text/plain", "text/html"):
                    bodies.append((part.get_payload(decode=True) or b"").decode(part.get_content_charset() or "utf8", errors="replace"))
            body = "\n".join(bodies).replace("&amp;", "&")
            for marker in markers:
                if marker["id"] in body:
                    contacts.append({"channel": marker["channel"], "receivedInAuthorizedInbox": True})
            links = re.findall(r"https://www\.szakmester\.hu/registration\.php\?[^<\s\"']+", body)
            for link in links:
                role = re.search(r"(?:[?&])role=(master|worker|megrendelo)(?:&|$)", link)
                if role and "email_start=" in link:
                    entry = {"role": role[1], "verificationUrl": link, "receivedInAuthorizedInbox": True}
                    if not any(p["verificationUrl"] == link for p in proofs):
                        proofs.append(entry)
        dest = base / "mail-proof.json"
        dest.write_text(json.dumps(proofs), encoding="utf8")
        dest.chmod(0o600)
        delivery = {"verifiedIncomingRoles": sorted(set(p["role"] for p in proofs)), "verificationMessagesReceived": len(proofs), "ownContactDeliveries": contacts, "messagesMarkedRead": False}
        (base.parent / "mail-delivery.json").write_text(json.dumps(delivery, indent=2), encoding="utf8")
        print(json.dumps(delivery))
except (imaplib.IMAP4.error, OSError, ValueError) as exc:
    print(json.dumps({"mailboxCheck": "failed", "kind": type(exc).__name__}))
    sys.exit(1)
finally:
    if client:
        try:
            client.logout()
        except Exception:
            pass
