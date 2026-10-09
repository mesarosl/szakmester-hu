"""Build the approved catalogue document; never access live data or seed a DB."""
import html
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "docs/premium-shop-termekcsoportok-jovahagyasra.md"
OUTPUT = ROOT / "exports/premium-shop-425-termekcsoport-jovahagyva.html"
PREFIXES = ["BUA", "SZE", "ARN", "FLK", "KEZ"]
EXPECTED = [90, 110, 65, 90, 70]


def parse(text):
    groups = []
    active = False
    for line in text.splitlines():
        is_group = line.startswith(("## 🪚 ", "## 🛠️ ", "## 🏠 ", "## 💐 ", "## 🎨 "))
        if is_group:
            groups.append({"title": line[3:], "sections": []})
            active = True
        elif line.startswith("## "):
            active = False
            continue
        if line.startswith("### ") and active:
            groups[-1]["sections"].append({"title": line[4:], "items": []})
        elif line.startswith("- ") and active:
            groups[-1]["sections"][-1]["items"].append(line[2:])
    return groups


def render_prose(text):
    blocks = []
    for line in text.strip().splitlines():
        if line.startswith("## "):
            blocks.append("<h2>" + html.escape(line[3:]) + "</h2>")
        elif line:
            blocks.append("<p>" + html.escape(line) + "</p>")
    return "\n".join(blocks)


def main():
    source = SOURCE.read_text(encoding="utf-8")
    groups = parse(source)
    assert len(groups) == 5
    counts = [sum(len(s["items"]) for s in g["sections"]) for g in groups]
    assert counts == EXPECTED, counts
    labels = [i for g in groups for s in g["sections"] for i in s["items"]]
    duplicates = [k for k, n in Counter(i.casefold() for i in labels).items() if n > 1]
    assert not duplicates, duplicates
    assert len(labels) == 425
    assert sum(len(g["sections"]) for g in groups) == 49
    cards = []
    navigation = []
    for index, group in enumerate(groups):
        prefix = PREFIXES[index]
        navigation.append(
            f'<a href="#{prefix}">{html.escape(group["title"])} '
            f'<strong>{counts[index]}</strong></a>'
        )
        sections = []
        serial = 0
        for section in group["sections"]:
            rows = []
            for item in section["items"]:
                serial += 1
                code = f"{prefix}-{serial:03}"
                search = f'{code} {group["title"]} {section["title"]} {item}'
                rows.append(
                    f'<li class="item" data-search="{html.escape(search, quote=True)}">'
                    f'<span class="code">{code}</span>'
                    f'<span>{html.escape(item)}</span></li>'
                )
            sections.append(
                '<section class="subgroup"><h3>'
                + html.escape(section["title"])
                + f' <small>{len(rows)} csoport</small></h3><ol>'
                + "".join(rows)
                + "</ol></section>"
            )
        cards.append(
            f'<article class="group" id="{prefix}"><h2>'
            f'{html.escape(group["title"])} <small>{counts[index]} termékcsoport</small>'
            '</h2>' + "".join(sections) + "</article>"
        )
    rules = source.split("## Katalógusszabályok – szintén jóváhagyásra", 1)[1]
    rules = rules.split("## 🪚", 1)[0]
    decisions = "## Elhatárolások és nyitott döntések" + source.split(
        "## Elhatárolások és nyitott döntések", 1
    )[1]
    document = """<!doctype html>
<html lang="hu"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Prémium piactér – jóváhagyott 425 termékcsoport</title>
<style>
:root{color-scheme:light;--ink:#183034;--muted:#56656a;--line:#d5dfe1}
*{box-sizing:border-box}body{margin:0;background:#f3f6f6;color:var(--ink);font:16px/1.6 system-ui,sans-serif}
main{max-width:1100px;margin:auto;padding:32px 22px 64px}
header,.group,.notes{background:white;border:1px solid var(--line);padding:24px;margin:0 0 22px}
h1{font-size:clamp(26px,4vw,38px);line-height:1.2;margin:10px 0 16px}
h2{font-size:23px;line-height:1.35;margin:0 0 16px}h3{font-size:18px;margin:22px 0 8px}
p{margin:10px 0}small{font-size:14px;color:var(--muted);font-weight:400}
.status{display:inline-block;background:#fff3cb;color:#674b00;padding:5px 10px;font-weight:700}
nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(245px,1fr));gap:10px;margin:20px 0}
nav a{color:var(--ink);padding:12px;border:1px solid var(--line);text-decoration:none;background:white}
nav strong{float:right}a:hover{background:#eaf2f1}a:focus-visible,input:focus-visible,button:focus-visible{outline:3px solid #16796a;outline-offset:3px}
.controls{background:#e7efee;padding:18px;margin:20px 0}
label{font-weight:700;display:block}input{width:100%;padding:12px;border:1px solid #8a9d9a;font:inherit;margin:8px 0}
button{background:#183034;color:white;border:0;padding:10px 16px;font:inherit;cursor:pointer}
ol{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:0 22px;margin:0}
li.item{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid #edf0f0;align-items:baseline}
.code{font:12px ui-monospace,monospace;color:var(--muted);white-space:nowrap;min-width:63px}
[hidden]{display:none!important}.notes p{max-width:95ch}.group{scroll-margin-top:16px}
@media(max-width:650px){main{padding:16px 12px}header,.group,.notes{padding:16px}ol{grid-template-columns:1fr}h2{font-size:20px}}
@media print{body{background:white;font-size:11pt}main{padding:0;max-width:none}
.controls,nav,.print-hint{display:none}header,.group,.notes{border:0;padding:0}
h2,h3{break-after:avoid}li.item{break-inside:avoid}.group{break-before:page}.status{border:1px solid #888}}
</style></head><body><main>
<header><span class="status">KATALÓGUSTERV JÓVÁHAGYVA – MÉG NINCS BEÉPÍTVE</span>
<h1>Prémium piactér<br>Jóváhagyott 425 termékcsoport</h1>
<p><strong>5 főcsoport · 49 köztes csoport · 425 termékcsoport</strong></p>
<p>Az öt főcsoport neve a specifikációból származik. A felhasználó az öt főcsoportot,
a 49 köztes csoportot és a 425 termékcsoportot együtt jóváhagyta.
A köztes csoportokat nem számoltuk bele a 425-be.</p>
<p><strong>Ez nem éles katalógus.</strong> Nem történt adatbázis-módosítás,
termékfeltöltés, menümódosítás vagy élesítés. A munkakeresői slider változatlan.</p>
<p>Ez a jóváhagyás a kategórianevekre és a csoportosításukra vonatkozik.
A további katalógusszabályok és a nyitott döntések nem lettek automatikusan jóváhagyva.
A meglévő három webshop-főcsoport tartalma nem törölhető az új terv miatt.</p>
<p>A kódok kizárólag a visszajelzéshez használt javaslati azonosítók, nem adatbázis-azonosítók.
Módosítás kérhető például így: „ARN-004 kerüljön másik csoportba”.</p>
<p><strong>Külön döntés:</strong> általános építőanyagoknak, például téglának,
cementnek és hőszigetelésnek nincs saját helyük az öt előírt főcsoportban.
Nem hoztunk létre engedély nélkül hatodik főcsoportot.</p>
</header>
<nav aria-label="Főcsoportok">NAVIGATION</nav>
<div class="controls">
<label for="search">Keresés név, köztes csoport vagy javaslati kód alapján</label>
<input id="search" type="search" placeholder="Például: gardrób, szúnyogháló, SZE-001" autocomplete="off">
<p id="result" role="status" aria-live="polite">425 / 425 termékcsoport látható</p>
<button id="print" type="button">Teljes lista nyomtatása / PDF-mentés</button>
<p class="print-hint">A dokumentum internet nélkül is használható. Nyomtatáskor a teljes lista jelenik meg.</p>
</div>
<section class="notes"><h2>Katalógusszabályok – szintén jóváhagyásra</h2>RULES</section>
<div id="catalog">CATALOG</div>
<section class="notes">DECISIONS</section>
<noscript><p>A kereséshez JavaScript szükséges. A teljes lista enélkül is olvasható.</p></noscript>
</main><script>
const input = document.getElementById('search');
const rows = Array.from(document.querySelectorAll('.item'));
const normalize = value => value.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLocaleLowerCase('hu');
rows.forEach(row => row.dataset.normalized = normalize(row.dataset.search));
function filter() {
  const terms = normalize(input.value).trim().split(/\\s+/).filter(Boolean);
  let visible = 0;
  rows.forEach(row => {
    row.hidden = !terms.every(term => row.dataset.normalized.includes(term));
    if (!row.hidden) visible++;
  });
  document.querySelectorAll('.subgroup').forEach(section => {
    section.hidden = !Array.from(section.querySelectorAll('.item')).some(row => !row.hidden);
  });
  document.querySelectorAll('.group').forEach(group => {
    group.hidden = !Array.from(group.querySelectorAll('.subgroup')).some(section => !section.hidden);
  });
  document.getElementById('result').textContent = visible + ' / 425 termékcsoport látható'
    + (visible ? '' : ' – nincs találat');
}
input.addEventListener('input', filter);
document.getElementById('print').addEventListener('click', () => window.print());
window.addEventListener('beforeprint', () => {
  document.querySelectorAll('[hidden]').forEach(element => element.hidden = false);
});
window.addEventListener('afterprint', filter);
</script></body></html>
"""
    for marker, value in [
        ("NAVIGATION", "".join(navigation)),
        ("RULES", render_prose(rules)),
        ("CATALOG", "".join(cards)),
        ("DECISIONS", render_prose(decisions)),
    ]:
        document = document.replace(marker, value)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(document, encoding="utf-8")
    print(json.dumps({
        "output": str(OUTPUT.relative_to(ROOT)),
        "groups": len(groups),
        "subgroups": 49,
        "product_groups": len(labels),
        "counts": counts,
        "duplicate_names": duplicates,
        "bytes": OUTPUT.stat().st_size,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
