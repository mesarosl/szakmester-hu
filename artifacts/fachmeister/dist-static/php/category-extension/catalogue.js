/* Additive live lookup: existing country arrays, menus, listings and routes stay intact. */
(function () {
  'use strict';
  if (window.ApprovedCategoryCatalogueStarted) return;
  window.ApprovedCategoryCatalogueStarted = true;
  var script = document.currentScript, base = new URL('.', script.src), cache = {}, version = 0;
  var mount = new URL(script.src).pathname.split('/php/category-extension/')[0];
  var markets = {
    de: ['de', 'Gewerke und Spezialisierungen', 'Alle Gewerke', ['Tischler','Zimmerer','Klempner','Maurer','Automechaniker']],
    at: ['at', 'Gewerke und Spezialisierungen', 'Alle Gewerke', ['Tischler','Zimmerer','Spengler','Maurer','Automechaniker']],
    slovenija: ['si', 'Poklici in specializacije', 'Vsi poklici', ['Mizar','Tesar','Klepar','Zidar','Avtomehanik']],
    hrvatska: ['hr', 'Zanati i specijalizacije', 'Svi zanati', ['Stolar','Tesar','Limar','Zidar','Automehaničar']],
    bosna: ['ba', 'Zanati i specijalizacije', 'Svi zanati', ['Stolar','Tesar','Limar','Zidar','Automehaničar']],
    srbija: ['rsLat', 'Zanati i specijalizacije', 'Svi zanati', ['Stolar','Tesar','Limar','Zidar','Automehaničar']],
    'crna-gora': ['me', 'Zanati i specijalizacije', 'Svi zanati', ['Stolar','Tesar','Limar','Zidar','Automehaničar']],
    makedonija: ['mk', 'Занаети и специјализации', 'Сите занаети', ['Столар','Тесар','Лимар','Ѕидар','Автомеханичар']],
    nl: ['nl', 'Vakgebieden en specialisaties', 'Alle vakgebieden', ['Meubelmaker en timmerman','Timmerman in de bouw','Zinkwerker','Metselaar','Automonteur']]
  };
  function element(tag, text) { var e = document.createElement(tag); if (text != null) e.textContent = text; return e; }
  function context() {
    var path = location.hash.indexOf('#/') === 0 ? location.hash.slice(1).split('?')[0] : location.pathname;
    if (mount && path.indexOf(mount + '/') === 0) path = path.slice(mount.length);
    var aliases = {si:'slovenija',hr:'hrvatska',ba:'bosna',rs:'srbija',me:'crna-gora',mk:'makedonija'};
    path = path.replace(/^\/(si|hr|ba|rs|me|mk)(?=\/)/, function (_, key) { return '/' + aliases[key]; });
    path = path.replace(/^\/(de|at)\/(?:categories|berufe)(?=\/|$)/, '/$1/gewerke')
      .replace(/^\/(slovenija|srbija)\/categories(?=\/|$)/, '/$1/kategorije')
      .replace(/^\/(hrvatska|bosna|crna-gora|makedonija)\/categories(?=\/|$)/, '/$1/zanati');
    var bits = path.replace(/\/+$/, '').split('/').filter(Boolean), dutch = bits[0] === 'categorieen';
    var config = dutch ? markets.nl : markets[bits[0]];
    if (!config || (!dutch && !/^(gewerke|categories|berufe|kategorije|zanati)$/.test(bits[1] || ''))) return null;
    var locale = config[0], labels = config.slice();
    if (bits[0] === 'srbija' && new URLSearchParams(location.search).get('script') === 'cyr') {
      locale = 'rsCyr'; labels = [locale, 'Занати и специјализације', 'Сви занати', ['Столар','Тесар','Лимар','Зидар','Аутомеханичар']];
    }
    return {path:path, bits:bits, locale:locale, labels:labels, prefix:'/' + bits.slice(0,dutch ? 1 : 2).join('/')};
  }
  async function update() {
    var n = ++version, ctx = context(), old = document.getElementById('approved-category-extension');
    if (!ctx) { if (old) old.remove(); return; }
    if (ctx.locale === 'nl' && document.documentElement &&
        document.documentElement.dataset.approvedFullNlCatalogue === 'true') {
      if (old) old.remove();
      return;
    }
    try {
      if (!cache[ctx.locale]) {
        var response = await fetch(new URL('catalogue-' + ctx.locale + '.json', base));
        if (!response.ok) throw new Error('Catalogue HTTP ' + response.status);
        cache[ctx.locale] = await response.json();
      }
      if (n !== version) return;
      var entries = cache[ctx.locale].entries;
      var match = entries.find(function (e) {
        var native = new URL(e.canonical).pathname;
        var alias = ctx.prefix + '/' +
          (e.kind === 'category' ? e.parentSlug : e.parentSlug + '/' + e.slug);
        return ctx.path === native || ctx.path === alias;
      });
      if (old) old.remove();
      var section = element('section'); section.id = 'approved-category-extension';
      section.style.cssText = 'max-width:1100px;margin:40px auto;padding:28px;background:#fff;color:#17243b;border-top:3px solid #ff7815;box-sizing:border-box;';
      if (match) {
        var back = element('a', ctx.labels[2]); back.href = mount + ctx.prefix; section.appendChild(back);
        section.appendChild(element('h2', match.name));
        section.appendChild(element('p', match.shortDescription));
        var full = element('p', match.longDescription); full.style.whiteSpace = 'pre-line'; section.appendChild(full);
      } else {
        section.appendChild(element('h2', ctx.labels[1]));
        ['haz','auto','egyeb'].forEach(function (group) {
          var roots = entries.filter(function (e) { return e.kind === 'category' && e.group === group; });
          if (!roots.length) return;
          section.appendChild(element('h3', roots[0].groupLabel));
          links(section, roots, ctx);
        });
        var parentKeys = ['asztalos','acs','badogos','komuves','autoszerelo'];
        parentKeys.forEach(function (key, i) {
          var children = entries.filter(function (e) { return e.nodeKey.indexOf('child:' + key + ':') === 0; });
          if (children.length) { section.appendChild(element('h3', ctx.labels[3][i])); links(section, children, ctx); }
        });
      }
      var main = document.querySelector('main');
      if (main) main.appendChild(section); else document.body.appendChild(section);
    } catch (error) { console.error('Approved category extension:', error.message); }
  }
  function links(parent, rows, ctx) {
    var list = element('ul'); list.style.cssText = 'columns:2;column-width:240px;padding-left:24px;';
    rows.forEach(function (row) {
      var item = element('li'), link = element('a', row.name), url = new URL(row.canonical);
      if (ctx.locale === 'rsCyr') url.searchParams.set('script', 'cyr');
      link.href = mount + url.pathname + url.search; link.style.cssText = 'color:#174e70;display:inline-block;padding:7px 0;overflow-wrap:anywhere;';
      item.style.breakInside = 'avoid'; item.appendChild(link); list.appendChild(item);
    });
    parent.appendChild(list);
  }
  window.addEventListener('hashchange', update); window.addEventListener('popstate', update);
  // Wait for the original application mount; do not mutate or replace its state or content.
  if (document.readyState === 'complete') setTimeout(update, 800);
  else window.addEventListener('load', function () { setTimeout(update, 800); }, {once:true});
})();
