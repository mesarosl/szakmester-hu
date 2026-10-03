/* Touch inline HTML only. PHP actions, authentication, emails and stored values stay byte-identical. */
const {execFileSync}=require("node:child_process");
function inject(source,country="hu") {
  if(!/^(hu|de|at|si|hr|ba|me|rs|mk|nl|ro|pl|it)$/.test(country))throw Error("Invalid admin country");
  const input=Buffer.isBuffer(source)?source:Buffer.from(source);
  if(input.includes(Buffer.from('src="/js/admin-network.js?v=1"'))||input.includes(Buffer.from('src="/js/admin-network.js?v=2"'))){
    if(!input.includes(Buffer.from('href="/css/admin-network.css?v=1"')))throw Error("Partial admin shell installation requires reconciliation");
    return Buffer.from(input.toString().replaceAll('src="/js/admin-network.js?v=1"','src="/js/admin-network.js?v=2"'));
  }
  const positions=JSON.parse(execFileSync("php",["-r",
    "$p=0;$out=[];foreach(token_get_all(stream_get_contents(STDIN)) as $t){$s=is_array($t)?$t[1]:$t;if(is_array($t)&&$t[0]===T_INLINE_HTML)$out[]=[$p,strlen($s)];$p+=strlen($s);}echo json_encode($out);"
  ],{input}));
  const css='<link rel="stylesheet" href="/css/admin-network.css?v=1">';
  const js='<script defer data-country="<?= defined(\'COUNTRY\') ? htmlspecialchars((string)COUNTRY, ENT_QUOTES, \'UTF-8\') : \''+country+'\' ?>" src="/js/admin-network.js?v=2"></script>';
  let result=input,heads=0,bodies=0;
  for(const [start,size] of positions.reverse()){
    const text=input.subarray(start,start+size).toString();
    heads+=(text.match(/<\/head>/g)||[]).length;bodies+=(text.match(/<\/body>/g)||[]).length;
    const changed=text.replaceAll("</head>",css+"</head>").replaceAll("</body>",js+"</body>");
    result=Buffer.concat([result.subarray(0,start),Buffer.from(changed),result.subarray(start+size)]);
  }
  if(!heads||heads!==bodies)throw Error("Admin inline page boundaries do not match");
  // Removing just this release's two references must reproduce the original.
  if(!Buffer.from(result.toString().replaceAll(css,"").replaceAll(js,"")).equals(input))throw Error("Admin patch changed unrelated bytes");
  return result;
}
module.exports={inject};