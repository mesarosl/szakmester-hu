import importlib.util
import json
import sys
import unittest
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE))
from contract import bindings, canonical, digest, make_proposal, safe_path, validate_registry

PUBLIC = BASE.parents[1] / "artifacts/szakmester/public"


class ContractTests(unittest.TestCase):
    def setUp(self):
        self.config = json.loads((PUBLIC / "platform-heart/registry.json").read_text())
        self.language = json.loads((PUBLIC / "platform-heart/locales/hu.json").read_text())

    def test_current_config_and_generated_browser_binding(self):
        validate_registry(self.config, self.language)
        self.assertEqual(bindings(self.config, self.language), (PUBLIC / "js/platform-heart-bindings-v1.js").read_bytes())

    def test_paths_cannot_touch_accounts_or_escape_root(self):
        for path in ["admin-data/accounts.json", "data/articles.php", "../index.php", "js/../../x.js", "/index.php", "php://input", ".htaccess", "php/vendor/x.php", "js/x.js?x", "uploads/a.php"]:
            with self.subTest(path=path), self.assertRaises(ValueError):
                safe_path(path)
        for path in ["js/example-v1.js", "admin/platform-heart-view.php", "platform-heart/locales/de.json"]:
            self.assertEqual(safe_path(path), path)

    def test_origin_language_and_approval_cannot_be_silently_mismatched(self):
        cases = [{"origin": "http://www.szakmester.hu"}, {"origin": "https://x.test/private"}, {"approval": "automatic"}, {"locale": "de"}, {"siteId": "../x"}]
        for change in cases:
            config = self.config | change
            with self.subTest(change=change), self.assertRaises(ValueError):
                validate_registry(config, self.language)

    def test_no_credentials_or_external_endpoints_in_registry(self):
        for url in ["https://other.test/a.php", "../admin.php", "php/a.php?password=x", "//other.test/a.php"]:
            config = json.loads(json.dumps(self.config))
            config["modules"]["owner"]["endpoints"]["status"] = url
            with self.subTest(url=url), self.assertRaises(ValueError):
                validate_registry(config, self.language)

    def test_proposal_is_bound_to_an_exact_base_and_payload(self):
        active = {"version": "a" * 64, "manifest": {"files": {"js/a.js": {"sha256": "b" * 64, "size": 3}}}}
        proposal = make_proposal(active, {"js/a.js": b"new"}, "Jóváhagyásra előkészített módosítás")
        self.assertEqual(proposal["request"]["baseVersion"], active["version"])
        self.assertEqual(proposal["id"], digest(proposal["request"]))
        proposal["request"]["manifest"]["files"]["js/a.js"]["size"] = 4
        self.assertNotEqual(proposal["id"], digest(proposal["request"]))

    def test_canonical_encoding_stable_for_php_adapter(self):
        self.assertEqual(canonical({"z": [], "a": {"endpoints": {}, "text": "Őr"}}), '{"a":{"endpoints":{},"text":"Őr"},"z":[]}'.encode())


if __name__ == "__main__":
    unittest.main()
