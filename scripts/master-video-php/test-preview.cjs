/** Lightweight execution of the actual PHP view's inline JS; no mock production data or browser session. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('artifacts/szakmester/public/php/video/Views/preview.php','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
class Node {
  constructor(tag='div'){this.tag=tag;this.children=[];this.attributes={};this.events={};this._text='';}
  set textContent(value){this._text=String(value);this.children=[];}
  get textContent(){return this._text+this.children.map(n=>n.textContent).join(' ');}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.children=nodes;this._text='';}
  setAttribute(key,value){this.attributes[key]=value;}
  addEventListener(type,callback){this.events[type]=callback;}
}
const id='a'.repeat(32),profile='1'.repeat(32),refs=['2','3','4'].map(n=>({value:n.repeat(32),checked:true}));
let result={videos:[{id,status:'blocked_music',errorCode:'LICENSED_MUSIC_REQUIRED'}],processorOnline:false};
const requests=[];
const ui={referencesCount:'{count} reference photos',consent:'Consent required',selectRange:'Choose 3–5 separate references',
  heading:'Private video',empty:'No videos',processorOffline:'Worker offline',statusError:'Status failed',failed:'Failed',
  retry:'Retry',requestReceived:'Queued',approved:'Approved',privateOnly:'Private only'};
const nodes=Object.fromEntries(['video-app','video-form','video-list','page-message','reference-count'].map(k=>[k,new Node()]));
nodes['video-app'].dataset={boot:JSON.stringify({ui,csrf:'test-csrf',videos:[]}),stateCopy:JSON.stringify({
  blocked_music:'Licensed music required',queued:'Queued',processing:'Processing',ready:'Ready',approve:'Approve'})};
const form=nodes['video-form'],button=new Node('button');
form.elements={videoConsent:{checked:false},commentConsent:{checked:false}};
form.querySelectorAll=()=>refs.filter(n=>n.checked);
form.querySelector=()=>button;
const values={country:'HU',profileMediaId:profile,selectedMusicStyle:'acoustic'};
const location={href:'https://www.szakmester.hu/php/video/preview.php',origin:'https://www.szakmester.hu',pathname:'/php/video/preview.php'};
const fetch=async(url,options={})=>{
  const action=new URL(url,location.href).searchParams.get('action');
  const body=options.body?JSON.parse(options.body):null;requests.push({action,body});
  if(action==='approve'){result.videos[0].approvedByOwner=true;}
  if(action==='generate'){result={videos:[{id,status:'queued'}],processorOnline:true};}
  assert.ok(['status','approve','generate'].includes(action),'No social endpoint may be called');
  return {ok:true,json:async()=>action==='status'?result:{video:result.videos[0],autoPublishEnabled:false}};
};
vm.runInNewContext(source,{document:{getElementById:id=>nodes[id],createElement:tag=>new Node(tag)},
  window:{location,addEventListener(){},setTimeout:()=>1,clearTimeout(){},queueMicrotask},
  URL,FormData:class{get(key){return values[key];}},fetch,console},{timeout:1000});
const settle=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
  await settle();
  assert.match(nodes['video-list'].textContent,/Licensed music required/);
  assert.match(nodes['page-message'].textContent,/Worker offline/);
  await form.events.submit({preventDefault(){}});
  assert.equal(requests.filter(r=>r.action==='generate').length,0,'Consent must block submission locally');
  form.elements.videoConsent.checked=true;
  await form.events.submit({preventDefault(){}});
  assert.match(nodes['video-list'].textContent,/Queued/);
  const sent=requests.find(r=>r.action==='generate').body;
  assert.equal(sent.csrfToken,'test-csrf');assert.equal(sent.commentConsent,false);
  assert.equal(sent.referenceMediaIds.length,3);
  result={videos:[{id,status:'ready',videoUrl:`preview.php?action=media&id=${id}`}],processorOnline:true};
  const approvalFixture={...result};
  nodes['video-app'].dataset.boot=JSON.stringify({ui,csrf:'test-csrf',videos:approvalFixture.videos});
  vm.runInNewContext(source,{document:{getElementById:id=>nodes[id],createElement:tag=>new Node(tag)},
    window:{location,addEventListener(){},setTimeout:()=>1,clearTimeout(){},queueMicrotask},
    URL,FormData:class{get(key){return values[key];}},fetch,console},{timeout:1000});
  await settle();
  const card=nodes['video-list'].children[0];
  const player=card.children.find(n=>n.tag==='video');
  assert.equal(player.src,`preview.php?action=media&id=${id}`);
  await card.children.find(n=>n.tag==='button').events.click();
  assert.equal(requests.find(r=>r.action==='approve').body.id,id);
  assert.match(nodes['video-list'].textContent,/Approved/);
  assert.ok(refs.every(n=>n.checked),'Interactions must retain photo selections');
  const wizard=fs.readFileSync('artifacts/szakmester/public/js/master-onboarding-form-v1.js','utf8');
  const method=wizard.slice(wizard.indexOf('    setFieldValue(target, value) {'),wizard.indexOf('\n    }\n',wizard.indexOf('    setFieldValue(target, value) {'))+7);
  const setField=vm.runInNewContext(`({${method}}).setFieldValue`);
  const draft={video:{musicStyle:'modern_pop',countryPreferences:{HU:{musicStyle:'modern_pop',profileMediaId:profile},
    IT:{musicStyle:'jazz'}}}};
  setField.call({state:{draft}},{dataset:{model:'video.musicStyle'}},'acoustic');
  assert.equal(draft.video.countryPreferences.HU.musicStyle,'acoustic');
  assert.equal(draft.video.countryPreferences.HU.profileMediaId,profile);
  assert.equal(draft.video.countryPreferences.IT.musicStyle,'jazz','Explicit country override must survive global-default changes');
  console.log('PASS: actual preview JS blocked music/offline, required consent, queued state, safe player URL and private approval; no social request.');
})().catch(error=>{console.error(error);process.exitCode=1;});