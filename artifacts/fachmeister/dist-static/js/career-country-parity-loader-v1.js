(function(){
 'use strict';if(window.__careerCountryLoader)return;window.__careerCountryLoader=true;
 var own=document.currentScript,base=new URL('../',own.src),markets=null,active=null,loading=false;
 function route(){return decodeURIComponent(location.hash.indexOf('#/')===0?location.hash.slice(1).split('?')[0]:location.pathname).replace(/\/$/,'');}
 function selected(){if(!markets)return null;var path=route();var matches=markets.filter(function(m){return path.endsWith(m.path.split('?')[0].replace(/\/$/,''));});
  if(matches.length>1){var cyr=/script=cyr|sr-cyrl|rs-cyr/i.test(location.search+location.hash);return matches.find(function(m){return(m.country==='rsCyr')===cyr;})||matches[0];}return matches[0]||null;}
 function stylesheet(name){if(document.querySelector('[data-career-style="'+name+'"]'))return;var link=document.createElement('link');link.rel='stylesheet';link.href=new URL('css/'+name,base).href+'?v=country-parity-1';link.dataset.careerStyle=name;document.head.appendChild(link);}
 function script(name){return new Promise(function(resolve,reject){var s=document.createElement('script');s.src=new URL(name,base).href+'?v=fach-at-de-runtime-3';s.onload=resolve;s.onerror=function(){reject(Error('Career module unavailable: '+name));};document.head.appendChild(s);});}
 function bind(){
  var market=selected();document.documentElement.toggleAttribute('data-career-parity-active',!!market);
  if(!market||loading)return;
  if(active&&active!==market.country){location.reload();return;}if(active)return;
  active=market.country;loading=true;
  window.__careerCountryParity=Object.assign({},market.config,{basePath:base.pathname});
  ['job-seeker-toolkit-v1.css','job-seeker-layout-v1.css','job-seeker-tests-v1.css','career-country-parity.css'].forEach(stylesheet);
  script('js/career-country-parity-bootstrap-v1.js').then(function(){return script('js/job-seeker-tests-engine-v1.js');}).then(function(){return script('career/'+market.country+'/job-seeker-toolkit-v1.js');}).then(function(){return script('career/'+market.country+'/job-seeker-layout-v1.js');}).then(function(){return script('career/'+market.country+'/job-seeker-tests-ui-v1.js');}).catch(function(error){console.error(error);active=null;}).finally(function(){loading=false;});
 }
 window.addEventListener('hashchange',bind);window.addEventListener('popstate',bind);window.addEventListener('career-country-route-change',bind);
 fetch(new URL('data/career-country-parity.json',base),{cache:'no-store'}).then(function(response){if(!response.ok)throw Error('Career market configuration unavailable');return response.json();}).then(function(data){markets=data;bind();}).catch(console.error);
})();
