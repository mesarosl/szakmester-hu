"use strict";
const marker="OWNER_PROBA_TEST_ADS";
function tag(version){return `<script defer src="/js/proba-test-ads.js?v=${version}" data-proba-loader="1"></script>`;}
function html(source,version){
 if(source.includes('data-proba-loader="1"'))return source.replace(/proba-test-ads\.js\?v=[^"']+/g,"proba-test-ads.js?v="+version);
 if(!/<\/body>/i.test(source))throw Error("No public HTML body");
 return source.replace(/<\/body>/i,"<!-- "+marker+" -->\n"+tag(version)+"\n</body>");
}
function php(source,version){
 if(source.includes(marker))return source.replace(/proba-test-ads\.js\?v=[^"']+/g,"proba-test-ads.js?v="+version);
 const start=source.match(/^<\?php\s*(?:declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;\s*)?/);
 if(!start)throw Error("Unsupported public PHP template");
 const code=`\n/* ${marker} */\nob_start(static function(string $html):string {\n if(stripos($html,'</body>')===false||str_contains($html,'data-proba-loader'))return $html;\n return str_ireplace('</body>', '${tag(version)}</body>', $html);\n});\n`;
 return source.slice(0,start[0].length)+code+source.slice(start[0].length);
}
function shell(source,version){
 if(source.includes(marker))return source.replace(/proba-test-ads\.js\?v=[^"']+/g,"proba-test-ads.js?v="+version);
 return source+`\n/* ${marker} */\n(()=>{const current=document.currentScript;if(!current||document.querySelector('script[data-proba-loader]'))return;const s=document.createElement('script');s.src=new URL('proba-test-ads.js?v=${version}',current.src).href;s.defer=true;s.dataset.probaLoader='1';document.head.append(s);})();\n`;
}
module.exports={html,php,shell};
