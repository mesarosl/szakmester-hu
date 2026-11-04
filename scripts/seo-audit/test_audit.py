import unittest
from audit import Robots, safe_url, sitemap_entries
from html_checks import inspect_html


class AuditTests(unittest.TestCase):
    def test_hu_public_resources_and_private_boundaries(self):
        from pathlib import Path
        robots = Robots((Path(__file__).resolve().parents[2] / "artifacts/szakmester/public/robots.txt").read_text())
        for agent in ["Googlebot", "Bingbot", "OAI-SearchBot"]:
            for path in ["/", "/js/owner-requested-seo.js", "/tippek-trukkok?tip=example",
                         "/php/subcategories.php?all=1", "/php/hu-public-masters.php?view=cards&ids=1",
                         "/php/master-suite.php?action=products&type=all&q=", "/api/content.php"]:
                self.assertTrue(robots.allowed("https://www.szakmester.hu" + path, agent), (agent, path))
            for path in ["/admin/", "/account/", "/private/", "/tmp/", "/data/",
                         "/php/master-suite.php?action=account", "/api/private.php"]:
                self.assertFalse(robots.allowed("https://www.szakmester.hu" + path, agent), (agent, path))

    def test_robots_longest_and_specific_agent(self):
        r = Robots("User-agent: *\nAllow: /\nDisallow: /php\nAllow: /php/photo.php?id=\nDisallow: /tmp/\nUser-agent: PrivateBot\nDisallow: /\n")
        self.assertTrue(r.allowed("https://www.szakmester.hu/php/photo.php?id=3"))
        self.assertFalse(r.allowed("https://www.szakmester.hu/php/private.php"))
        self.assertFalse(r.allowed("https://www.szakmester.hu/tmp/test"))
        self.assertFalse(r.allowed("https://www.szakmester.hu/", "PrivateBot"))
        self.assertTrue(r.allowed("https://www.szakmester.hu/", "Googlebot"))

    def test_sitemap_excludes_image_locations(self):
        kind, urls = sitemap_entries(b'<urlset xmlns="urn:x" xmlns:image="urn:image"><url><loc>https://www.szakmester.hu/</loc><image:image><image:loc>https://www.szakmester.hu/a.jpg</image:loc></image:image></url></urlset>')
        self.assertEqual(kind, "pages")
        self.assertEqual(urls, ["https://www.szakmester.hu/"])

    def test_sitemap_index(self):
        self.assertEqual(sitemap_entries(b'<sitemapindex xmlns="urn:x"><sitemap><loc>https://www.szakmester.hu/child.xml</loc></sitemap></sitemapindex>'), ("index", ["https://www.szakmester.hu/child.xml"]))

    def test_raw_h1_is_not_proven_ui_error(self):
        data = inspect_html("https://www.szakmester.hu/", {"status": 200, "final_url": "https://www.szakmester.hu/", "body": b'<html lang="hu"><head><title>Correct</title><meta name="description" content="Description"><link rel="canonical" href="https://szakmester.hu/"><script type="application/ld+json">{broken}</script></head><body><div id="root"></div></body></html>'})
        issues = {i["code"]: i for i in data["issues"]}
        self.assertEqual(issues["RAW_H1_NOT_FOUND"]["evidence"], "requires_browser")
        self.assertEqual(issues["INVALID_JSONLD"]["severity"], "high")
        self.assertNotIn("EXTERNAL_CANONICAL", issues)

    def test_safe_scope(self):
        for url in ["https://outside.example/", "https://www.szakmester.hu/admin/index.php", "https://www.szakmester.hu/%61dmin/index.php", "https://www.szakmester.hu:bad/", "https://www.szakmester.hu/logout", "https://www.szakmester.hu/x?action=delete"]:
            self.assertFalse(safe_url(url), url)
        self.assertTrue(safe_url("https://www.szakmester.hu/kontakt"))

    def test_empty_specific_disallow_is_allow_all(self):
        r = Robots("User-agent: *\nDisallow: /\nUser-agent: SpecialBot\nDisallow:\n")
        self.assertTrue(r.allowed("https://www.szakmester.hu/", "SpecialBot"))
        self.assertFalse(r.allowed("https://www.szakmester.hu/", "OtherBot"))

    def test_asset_base_and_duplicate_title(self):
        data = inspect_html("https://www.szakmester.hu/x/y", {"status": 200, "final_url": "https://www.szakmester.hu/x/y", "body": b'<html><head><base href="/"><title>A</title><title>B</title><script src="js/a.js"></script></head><body><h1>One</h1></body></html>'})
        self.assertEqual(data["assets"], [("js", "https://www.szakmester.hu/js/a.js")])
        self.assertIn("MULTIPLE_TITLE", [x["code"] for x in data["issues"]])


if __name__ == "__main__":
    unittest.main()
