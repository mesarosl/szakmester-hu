const markets = require("../content-protection/markets.cjs");
const crawl = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
const text = {
  szakmester: "Novembertől fogadjuk az új hirdetéseket, a munkabörzés feladatokat és a munkakeresők jelentkezését. Addig az oldal tartalma és tájékoztatói szabadon böngészhetők.",
  fachmeister: "Ab November nehmen wir neue Anzeigen, Aufträge für die Auftragsbörse und Anmeldungen von Arbeitssuchenden entgegen. Bis dahin sind die Inhalte und Informationen frei zugänglich.",
  mojmajstor: "Od studenoga primamo nove oglase, zadatke za burzu rada i prijave tražitelja posla. Do tada su sadržaji i informacije slobodno dostupni.",
  werkbijons: "Vanaf november ontvangen we nieuwe advertenties, opdrachten voor de klussenmarkt en aanmeldingen van werkzoekenden. Tot die tijd zijn de inhoud en informatie vrij toegankelijk.",
  masterbun: "Din noiembrie vom primi anunțuri noi, lucrări pentru bursa de lucrări și înscrieri ale persoanelor în căutarea unui loc de muncă. Până atunci, conținutul și informațiile sunt accesibile.",
  dobrymistrz: "Od listopada przyjmujemy nowe ogłoszenia, zlecenia na giełdę prac i zgłoszenia osób poszukujących pracy. Do tego czasu treści i informacje są ogólnodostępne.",
  mastrolavoro: "Da novembre accoglieremo nuovi annunci, incarichi per la bacheca lavori e candidature di persone in cerca di lavoro. Nel frattempo, contenuti e informazioni sono liberamente consultabili."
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
  const nav = unique.length?'<nav aria-label="'+escape(names[site])+'" style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px 16px;margin-top:6px;font-size:12px">'+
    unique.map(l=>'<a href="'+escape(l.url)+'" style="color:inherit;text-decoration:underline">'+escape(l.label)+'</a>').join("")+"</nav>":"";
  const notice='<aside data-public-launch-notice="true" style="box-sizing:border-box;padding:12px 18px;background:#fff8e9;color:#263247;border-bottom:1px solid #ddcda8;font:14px/1.5 system-ui,sans-serif;text-align:center"><p style="margin:0">'+escape(text[site])+"</p>"+nav+"</aside>\n";
  result=result.replace(/<body\b[^>]*>/i,match=>match+"\n"+notice);
  const schema={"@context":"https://schema.org","@type":"WebSite",name:names[site],url:origin,
    ...(unique.length?{hasPart:unique.map(l=>({"@type":"WebPage",name:l.label,url:l.url}))}:{})};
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
