#!/usr/bin/env python3
"""Szakmester platform heart: compile, stage owner-reviewed releases and monitor."""
import argparse
import concurrent.futures
import json
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from contract import BINDINGS, bindings, canonical, digest, make_proposal, validate_registry

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
PUBLIC = ROOT / "artifacts/szakmester/public"


def bridge(operation, **values):
    proc = subprocess.run(["node", str(HERE / "transport.cjs")], input=json.dumps({"operation": operation, **values}), text=True, capture_output=True)
    if proc.returncode:
        raise RuntimeError(proc.stderr.strip() or "Az éles kapcsolat nem sikerült")
    return json.loads(proc.stdout)


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def get_public(origin):
    request = urllib.request.Request(origin.rstrip("/") + "/php/platform-heart.php", headers={"Accept": "application/json", "Cache-Control": "no-cache", "User-Agent": "SzakmesterPlatformHeart/1"})
    with urllib.request.urlopen(request, timeout=20) as response:
        value = json.load(response)
    if value.get("schemaVersion") != 1 or value.get("mode") != "owner-approval":
        raise ValueError("Nem a központi vezérlő válaszolt")
    return value


def monitor(origin):
    status = get_public(origin)
    config = status["registry"]
    validate_registry(config, status["language"])
    if config["origin"] != origin.rstrip("/"):
        raise ValueError("Az oldal eredetcíme eltér a regisztrált országtól")
    routes = sorted({m["route"] for m in config["modules"].values() if not m["route"].startswith("/admin")})
    def check(route):
        request = urllib.request.Request(origin + route, headers={"User-Agent": "SzakmesterPlatformHeart/1"})
        try:
            with urllib.request.urlopen(request, timeout=20) as response:
                head = response.read(150000).decode("utf-8", "replace")
                url = response.url
                okay = response.status == 200 and "<html" in head.lower() and url.startswith(origin + "/")
                return {"route": route, "ok": okay, "status": response.status, "scope": "HTTP document only, not a functional browser test"}
        except (OSError, urllib.error.HTTPError) as error:
            return {"route": route, "ok": False, "status": getattr(error, "code", None)}
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        checked = list(pool.map(check, routes))
    return {"state": status["state"], "approvedVersion": status.get("approvedVersion"), "checkedAt": status.get("checkedAt"), "routes": checked, "ok": status["state"] == "healthy" and all(r["ok"] for r in checked)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    compile_cmd = sub.add_parser("compile", help="A registryből változatlan kinézetű böngészőbekötés készül")
    compile_cmd.add_argument("--root", type=Path, default=PUBLIC)
    status_cmd = sub.add_parser("status")
    status_cmd.add_argument("--origin", default="https://www.szakmester.hu")
    for command in ("check", "watch"):
        p = sub.add_parser(command)
        p.add_argument("--origin", default="https://www.szakmester.hu")
        if command == "watch":
            p.add_argument("--interval", type=int, default=300)
    proposal = sub.add_parser("propose", help="Csak privát előkészítés; a nyilvános oldal nem változik")
    proposal.add_argument("--file", action="append", required=True, metavar="PUBLIC_PATH=LOCAL_FILE")
    proposal.add_argument("--reason", required=True)
    proposal.add_argument("--output", type=Path, default=ROOT / "generated-artifacts/platform-heart/proposal")
    copy = sub.add_parser("prepare-copy", help="Másolati konfiguráció ellenőrzése; nincs országindítás vagy éles feltöltés")
    copy.add_argument("--registry", type=Path, required=True)
    copy.add_argument("--language", type=Path, required=True)
    copy.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.command == "compile":
        config = load(args.root / "platform-heart/registry.json")
        language = load(args.root / f"platform-heart/locales/{config['locale']}.json")
        (args.root / BINDINGS).write_bytes(bindings(config, language))
        print(json.dumps({"compiled": BINDINGS, "siteId": config["siteId"]}))
    elif args.command == "status":
        print(json.dumps(get_public(args.origin), ensure_ascii=False))
    elif args.command in ("check", "watch"):
        while True:
            try:
                result = monitor(args.origin)
                print(json.dumps(result, ensure_ascii=False), flush=True)
                if args.command == "check":
                    return 0 if result["ok"] else 1
            except Exception as error:
                print(json.dumps({"ok": False, "error": str(error)}, ensure_ascii=False), flush=True)
                if args.command == "check":
                    return 1
            time.sleep(max(60, args.interval))
    elif args.command == "propose":
        active = bridge("state")
        replacements = {}
        for item in args.file:
            name, filename = item.split("=", 1)
            replacements[name] = Path(filename).read_bytes()
        registry = json.loads(replacements.get("platform-heart/registry.json", canonical(active["manifest"]["registry"])))
        language_path = f"platform-heart/locales/{registry['locale']}.json"
        language = json.loads(replacements.get(language_path, canonical(active["manifest"]["language"])))
        validate_registry(registry, language)
        if registry["siteId"] != active["manifest"]["registry"]["siteId"] or registry["origin"] != active["manifest"]["registry"]["origin"]:
            raise ValueError("Ország vagy domain nem cserélhető le magyar javításként")
        replacements[BINDINGS] = bindings(registry, language)
        proposal = make_proposal(active, replacements, args.reason)
        proposal["request"]["manifest"]["registry"] = registry
        proposal["request"]["manifest"]["language"] = language
        proposal["id"] = digest(proposal["request"])
        args.output.mkdir(parents=True, exist_ok=True)
        (args.output / "proposal.json").write_bytes(canonical(proposal))
        for name, data in replacements.items():
            target = args.output / "files" / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
        receipt = bridge("stage", directory=str(args.output.resolve()), proposal=proposal)
        print(json.dumps(receipt, ensure_ascii=False))
    elif args.command == "prepare-copy":
        config, language = load(args.registry), load(args.language)
        source = load(PUBLIC / "platform-heart/locales/hu.json")
        validate_registry(config, language)
        if set(language["messages"]) != set(source["messages"]):
            raise ValueError("A központi kezelőszövegek teljes fordítása szükséges")
        args.output.mkdir(parents=True, exist_ok=True)
        (args.output / "registry.json").write_bytes(canonical(config))
        (args.output / "language.json").write_bytes(canonical(language))
        (args.output / Path(BINDINGS).name).write_bytes(bindings(config, language))
        print(json.dumps({"prepared": True, "deployed": False, "scope": "Core registry and language bindings only; existing country content and module translations require their own review", "requiresNewOwnerCredentials": True}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
