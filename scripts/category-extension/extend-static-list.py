"""Lossless additions to the existing prelaunch catalogue; never replaces the page."""
import json, re, html, sys
from html.parser import HTMLParser
from pathlib import Path

class Node:
    def __init__(self, tag, attrs, start, opened, parent):
        self.tag, self.attrs, self.start, self.opened, self.parent = tag, dict(attrs), start, opened, parent
        self.end = self.closed = None
        self.children = []
    def has(self, name):
        return name in self.attrs.get('class', '').split()
    def descendants(self):
        for child in self.children:
            yield child
            yield from child.descendants()

class Tree(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=False)
        self.text, self.stack, self.nodes = text, [], []
        self.offsets = [0]
        for m in re.finditer('\n', text): self.offsets.append(m.end())
        self.feed(text)
    def pos(self):
        line, col = self.getpos()
        return self.offsets[line-1] + col
    def handle_starttag(self, tag, attrs):
        n = Node(tag, attrs, self.pos(), self.pos()+len(self.get_starttag_text()), self.stack[-1] if self.stack else None)
        if n.parent: n.parent.children.append(n)
        self.nodes.append(n)
        if tag not in ['meta','link','img','input','br','hr','source','area','wbr','embed']: self.stack.append(n)
    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if self.stack and self.stack[-1].tag == tag: self.stack.pop()
    def handle_endtag(self, tag):
        for i in range(len(self.stack)-1, -1, -1):
            if self.stack[i].tag == tag:
                n = self.stack[i]; n.closed = self.pos(); n.end = self.text.index('>', self.pos())+1
                self.stack = self.stack[:i]; break
    def text_of(self, n):
        return html.unescape(re.sub('<[^>]+>', '', self.text[n.opened:n.closed])).strip()

site, locale, input_path, output_path = sys.argv[1:]
original = Path(input_path).read_text()
tree = Tree(original)
catalogue = next(n for n in tree.nodes if n.has('catalogue'))
nodes = list(catalogue.descendants())
parents = [n for n in nodes if n.has('parent-item')]
children = [n for n in nodes if n.has('child-item')]
entries = json.loads(Path(f'artifacts/{site}/public/php/category-extension/catalogue-{locale}.json').read_text())['entries']
old_slugs = set(json.loads(Path('/tmp/category-list-extension/original-slugs.json').read_text()))
additions = [e for e in entries if e['kind']=='category' and e['parentSlug'] not in old_slugs]
existing_names = {tree.text_of(next(n for n in p.descendants() if n.tag == 'h4')) for p in parents}
additions = [e for e in additions if e['name'] not in existing_names]
patches, added_children = [], 0
esc = lambda s: html.escape(s, quote=True)
labels = {'ro':['Tâmplar','Dulgher','Tinichigiu','Zidar','Mecanic auto'],
          'pl':['Stolarz','Cieśla','Blacharz','Murarz','Mechanik samochodowy']}
toggle = 'Detalii +' if locale == 'ro' else 'Szczegóły +'
for key, label in zip(['asztalos','acs','badogos','komuves','autoszerelo'], labels[locale]):
    matches = [p for p in parents if tree.text_of(next(n for n in p.descendants() if n.tag=='h4')) == label]
    if len(matches) != 1: raise RuntimeError('Unambiguous localized parent required: '+label)
    parent = matches[0]
    lists = [n for n in parent.descendants() if n.has('child-list')]
    names = {tree.text_of(n) for n in parent.descendants() if n.has('child-name')}
    fragment = ''
    for e in entries:
        if not e['nodeKey'].startswith('child:'+key+':') or e['name'] in names: continue
        fragment += '<li class="child-item" data-approved-node="'+esc(e['nodeKey'])+'"><details><summary><span class="child-name">'+esc(e['name'])+'</span><span class="child-toggle">'+toggle+'</span></summary><p class="child-description">'+esc(e['shortDescription'])+'</p><p class="child-description">'+esc(e['longDescription'])+'</p><a href="'+esc(e['canonical'])+'">'+esc(e['name'])+'</a></details></li>'
        added_children += 1
    if fragment:
        if lists: patches.append((lists[0].closed, lists[0].closed, fragment))
        else: patches.append((parent.closed, parent.closed, '<ul class="child-list">'+fragment+'</ul>'))
for group in ['haz','auto','egyeb']:
    section = next(n for n in nodes if n.attrs.get('data-catalog-group') == group)
    listing = next(n for n in section.descendants() if n.has('parent-list'))
    rows = [e for e in additions if e['group'] == group]
    fragment = ''.join('<article class="parent-item" data-approved-node="'+esc(e['nodeKey'])+'"><div class="parent-top"><h4><a style="color:inherit" href="'+esc(e['canonical'])+'">'+esc(e['name'])+'</a></h4></div><p class="short-description">'+esc(e['shortDescription'])+'</p><p class="parent-description">'+esc(e['longDescription'])+'</p></article>' for e in rows)
    patches.append((listing.closed, listing.closed, fragment))
    count = next(n for n in section.descendants() if n.has('group-count'))
    text = original[count.opened:count.closed]
    patches.append((count.opened, count.closed, re.sub(r'\d+', lambda m: str(int(m[0])+len(rows)), text, count=1)))
total = next(n for n in nodes if n.has('catalogue-total'))
total_text = original[total.opened:total.closed]
total_text = re.sub(r'(<strong[^>]*>)\d+', lambda m: m[1]+str(len(parents)+len(additions)), total_text, count=1)
total_text = re.sub(r'(<br\s*/?>)\s*\d+', lambda m: m[1]+str(len(children)+added_children), total_text, count=1)
patches.append((total.opened, total.closed, total_text))
results = next(n for n in nodes if n.has('results-count'))
patches.append((results.opened,results.closed,re.sub(r'\d+',str(len(parents)+len(additions)),original[results.opened:results.closed],count=1)))
updated = original
for start, end, text in sorted(patches, reverse=True): updated = updated[:start]+text+updated[end:]
check = Tree(updated)
assert len([n for n in check.nodes if n.has('parent-item')]) == len(parents)+len(additions)
assert len([n for n in check.nodes if n.has('child-item')]) == len(children)+added_children
for p in parents:
    assert original[p.start:p.opened] in updated
Path(output_path).parent.mkdir(parents=True,exist_ok=True)
Path(output_path).write_text(updated)
print(f'{site}: {len(parents)} -> {len(parents)+len(additions)} native categories; {len(children)} -> {len(children)+added_children} native children; original markup preserved.')
