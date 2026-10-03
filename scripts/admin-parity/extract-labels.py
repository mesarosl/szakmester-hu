"""Extract static interface copy only, never PHP credentials or live owner content."""
from html.parser import HTMLParser
from pathlib import Path
import html, json, re, subprocess

class Labels(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip = []
        self.labels = set()

    def add(self, value):
        value = re.sub(r"\s+", " ", html.unescape(value)).strip()
        if 2 <= len(value) <= 600 and re.search(r"[A-Za-zÀ-žЀ-ӿ]", value):
            if not re.search(r"__DYNAMIC__|@|https?://|^\+?\d|[{};]|^www\.", value):
                self.labels.add(value)

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "textarea"):
            self.skip.append(tag)
        if not self.skip:
            for key, value in attrs:
                if key in ("placeholder", "title", "aria-label") and value:
                    self.add(value)

    def handle_endtag(self, tag):
        if self.skip and self.skip[-1] == tag:
            self.skip.pop()

    def handle_data(self, value):
        if not self.skip:
            self.add(value)

parser = Labels()
for site in ("szakmester", "fachmeister", "mojmajstor"):
    file = Path("artifacts") / site / "public/admin/index.php"
    # token_get_all keeps PHP code entirely outside the translation source.
    chunks = subprocess.check_output([
        "php", "-r",
        "$out=[]; foreach(token_get_all(file_get_contents($argv[1])) as $t) "
        "{ $out[]=is_array($t)&&$t[0]===T_INLINE_HTML?$t[1]:'__DYNAMIC__'; } "
        "echo json_encode($out,JSON_UNESCAPED_UNICODE);",
        str(file)
    ])
    parser.feed("".join(json.loads(chunks)))
parser.labels.update(("Admin menü", "Adminisztráció", "Kategóriák", "Tartalom", "Oldal"))
parser.labels.update(("Magyarország","Deutschland","Österreich","Slovenija","Hrvatska","Bosna i Hercegovina","Crna Gora","Srbija","Severna Makedonija","Nederland","România","Polska","Italia"))
out = Path("scripts/admin-parity/source-labels.json")
out.write_text(json.dumps(sorted(parser.labels), ensure_ascii=False, indent=2) + "\n")
print(f"Extracted {len(parser.labels)} static UI labels; PHP values and credentials excluded.")