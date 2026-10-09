const markets = require("../content-protection/markets.cjs");
const crawl = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
const text = {
  szakmester: "Szakmák, helyi szakemberek, munkabörze és díjmentes munkakeresői lehetőségek.",
  fachmeister: "Berufe, lokale Fachbetriebe, Aufträge und kostenlose Möglichkeiten für Arbeitssuchende.",
  mojmajstor: "Zanimanja, lokalni majstori, poslovi i besplatne mogućnosti za tražitelje posla.",
  werkbijons: "Beroepen, lokale vakmensen, opdrachten en gratis mogelijkheden voor werkzoekenden.",
  masterbun: "Meserii, meseriași locali, lucrări și oportunități gratuite pentru persoanele în căutarea unui loc de muncă.",
  dobrymistrz: "Zawody, lokalni fachowcy, zlecenia i bezpłatne możliwości dla osób szukających pracy.",
  mastrolavoro: "Mestieri, professionisti locali, incarichi e opportunità gratuite per chi cerca lavoro."
};
const names = {szakmester:"Szakmester.hu",fachmeister:"Fachmeister.eu",mojmajstor:"MojMajstor.eu",werkbijons:"WerkBijOns.eu",masterbun:"masterbun.ro",dobrymistrz:"dobrymistrz.pl",mastrolavoro:"mastrolavoro.it"};
const privatePath = /\/(?:admin[^/]*|moderator[^/]*|php|api|data[^/]*|private[^/]*|account|fiok|fiók|konto|nalog|racun|preview|auth)(?:[/._-]|$)/i;
const escape = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function publicEntry(file) {
  return /(?:^|\/)index\.html$/.test(file) && !privatePath.test("/"+file) && !/(?:^|\/)\d+(?:\/|$)/.test(file)
    && !/(?:^|\/)(?:assets|images|flags|icons|js|css|uploads|node_modules|review|backup|\.)(?:\/|$)/i.test(file);
}
function publicUrl(value, site) {
  const url = new URL(value);
  if (url.protocol!=="https:" || ![markets[site],"www."+markets[site]].includes(url.hostname)) return null;
  if(url.hash.startsWith("#/")) {url.pathname=url.hash.slice(1).split("?")[0];url.hash="";}
  if(url.hash || url.search || privatePath.test(decodeURIComponent(url.pathname)))return null;
  url.hostname="www."+markets[site];
  return url.href;
}
function robots(site) {
  return "User-agent: *\nAllow: /\n"+
    ["admin","moderator","api","php","data","private-data","account","auth","preview"].map(p=>"Disallow: /"+p+"\n").join("")+
    "Disallow: /*/admin\nDisallow: /*/moderator\nDisallow: /*/account\n"+
    "Sitemap: https://www."+markets[site]+"/sitemap.xml\n";
}
function sitemap(site, values) {
  const urls = new Set(["https://www."+markets[site]+"/"]);
  for(const value of values) {try{const u=publicUrl(value,site);if(u)urls.add(u);}catch{}}
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    [...urls].sort().map(u=>"  <url><loc>"+escape(u)+"</loc></url>").join("\n")+"\n</urlset>\n";
}
function html(source, site, links = [], canonicalPath = "/") {
  if(!/<\/head>/i.test(source)||!/<body\b/i.test(source))throw Error("Unrecognized public HTML");
  // Preserve all content and other metadata; replace only the public robots directive.
  let result=source.replace(/<meta\b(?=[^>]*\bname\s*=\s*["'](?:robots|googlebot|bingbot)["'])[^>]*>\n?/gi,"");
  result=result.replace(/\n?<aside\b[^>]*data-public-launch-notice="true"[^>]*>[\s\S]*?<\/aside>\s*/gi,"");
  result=result.replace(/<script\b[^>]*data-public-navigation-schema="true"[^>]*>[\s\S]*?<\/script>\s*/gi,"");
  const origin="https://www."+markets[site]+"/";
  if(!/<link\b[^>]*rel=["']canonical["']/i.test(result))
    result=result.replace(/<\/head>/i,'<link rel="canonical" href="'+escape(new URL(canonicalPath,origin).href)+'">\n</head>');
  if(!/<meta\b[^>]*name=["']description["']/i.test(result))
    result=result.replace(/<\/head>/i,'<meta name="description" content="'+escape(text[site])+'">\n</head>');
  const unique = [...new Map(links.filter(l=>l.url&&l.label).map(l=>[l.url,l])).values()];
  // Keep crawl links in structured metadata, never in a second visible menu.
  result=result.replace(/<nav\b[^>]*data-public-crawl-navigation="true"[^>]*>[\s\S]*?<\/nav>\s*/gi,"");
  const schema={"@context":"https://schema.org","@type":"WebSite",name:names[site],url:origin,
    ...(unique.length?{hasPart:unique.map(l=>({"@type":"WebPage",name:l.label,url:l.url}))}:{})};
  const locale = {szakmester:"hu",fachmeister:"de",mojmajstor:"hr",werkbijons:"nl",masterbun:"ro",dobrymistrz:"pl",mastrolavoro:"it"}[site];
  result = require("../public-launch/transform.cjs").html(result, locale);
  result=result.replace(/<\/head>/i,'<meta name="robots" content="'+crawl+'">\n<script type="application/ld+json" data-public-navigation-schema="true">'+
    JSON.stringify(schema).replace(/</g,"\\u003c")+"</script>\n</head>");
  return result;
}
function config(source) {
  if(!/'enabled'\s*=>\s*(?:true|false)/.test(source))throw Error("Unknown rate-limit config");
  return source.replace(/('enabled'\s*=>\s*)true\b/g,"$1false");
}
function dutchController(source) {
  if(!source.includes("function wbo_apply_metadata"))throw Error("Unknown Dutch metadata controller");
  const begin=source.indexOf("function wbo_apply_metadata"),end=source.indexOf("$html = preg_replace",begin);
  if(end<0)throw Error("Unknown Dutch metadata guard");
  const guard=source.slice(begin,end).replace("noindex\\b","(?:noindex|index)\\b");
  let result=source.slice(0,begin)+guard+source.slice(end);
  if(!result.includes("$html = wbo_meta_tag($html, 'name', 'robots', 'index, follow');"))
    result=result.replace("$html = wbo_meta_tag($html, 'name', 'description', $description);",
      "$html = wbo_meta_tag($html, 'name', 'robots', 'index, follow');\n    $html = wbo_meta_tag($html, 'name', 'description', $description);");
  return result.replace("root entry noindex directive is missing.", "root entry robots directive is missing.")
    .replace(/header\('X-Robots-Tag: noindex, follow'\);(\s*echo \\Szakmester\\Security\\protectHtml)/, "header('X-Robots-Tag: index, follow');$1");
}
function hungarianController(source) {
  if(!source.includes("$categoryParent")||!source.includes("$subcategoryItem"))throw Error("Unknown Hungarian metadata controller");
  return source.replace(/ elseif \(trim\(\(string\)\(\$categoryPage\['description'\] \?\? ''\)\) === ''\s*&& trim\(\(string\)\(\$categoryPage\['shortDescription'\] \?\? ''\)\) === ''\) \{\s*(?:\/\/[^\n]*\n\s*)?\$robots = 'noindex, follow';\s*\}/,"")
    .replace(/ elseif \(trim\(\(string\)\(\$subcategoryItem\['description'\] \?\? ''\)\) === ''\s*&& trim\(\(string\)\(\$subcategoryItem\['shortDescription'\] \?\? ''\)\) === ''\) \{\s*\$robots = 'noindex, follow';\s*\}/,"");
}
module.exports={markets,text,names,crawl,escape,privatePath,publicEntry,publicUrl,robots,sitemap,html,config,dutchController,hungarianController};
