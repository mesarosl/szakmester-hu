const assert=require('node:assert/strict'),fs=require('node:fs');
const sandbox={module:{exports:{}},URL};
require('node:vm').runInNewContext(fs.readFileSync('scripts/adriagroup/module/friend-matrix.js','utf8'),sandbox);
const matrix=sandbox.module.exports;
assert.equal(matrix.countries.length,16);
const dutch=matrix.countries.find(c=>c.code==='nl');
assert.equal(dutch.title,'WERKBIJONS');
assert.equal(dutch.domain,'werkbijons.eu');
for(const c of matrix.countries)for(const type of ['contractor','ecosystem']){
  const url=c.domain?'https://'+c.domain:'https://example.org/FuturePath?reference=CaseSensitive';
  const message=matrix.compose(c.code,type,'Test & Sender','Example Company',url);
  assert(message.includes(c.title));
  assert(message.includes(c.slogan));
  assert(message.includes(matrix.validUrl(url)));
  assert(!/\{(URL|NAME|COMPANY)\}/.test(message));
  const links=matrix.links(message,c.title);
  assert.equal(new URL(links.whatsapp).searchParams.get('text'),message);
  assert.equal(new URL(links.viber).searchParams.get('text'),message);
  assert.equal(new URL(links.mail).searchParams.get('body'),message);
  assert(!/meghívó|regisztráljon/i.test(message)||c.code==='hu');
}
assert.notEqual(matrix.compose('de','contractor','Name','','https://fachmeister.eu'),matrix.compose('at','contractor','Name','','https://fachmeister.eu'));
for(const bad of ['javascript:alert(1)','http://example.org','https://username:password@example.org',''])assert.equal(matrix.validUrl(bad),null);
assert.throws(()=>matrix.compose('mk','contractor','Name','',''));
for(const name of ['friend-panel.js','friend-matrix.js'])assert(!/\b(localStorage|sessionStorage|fetch|XMLHttpRequest)\b/.test(fs.readFileSync('scripts/adriagroup/module/'+name,'utf8')));
const ui=fs.readFileSync('scripts/adriagroup/module/ui.php','utf8');
for(const view of ['management','mail','campaigns','billing','friends'])assert(ui.includes('data-view="'+view+'"'));
assert(ui.indexOf('adriagroupfriend.php')<ui.indexOf('class="page-footer"'));
const html=require('node:child_process').execFileSync('php',['scripts/adriagroup/module/ui.php'],{encoding:'utf8'});
const stack=[];
for(const match of html.matchAll(/<section\b([^>]*)>|<\/section>/g)){
 if(match[0].startsWith('</')){stack.pop();continue;}
 const id=match[1].match(/\bid="([^"]+)"/)?.[1]||'';
 if(id==='view-friends'){
  assert(stack.includes('workspace'),'Composer must live inside the authenticated workspace.');
  assert(!stack.includes('view-billing'),'Composer must not be nested inside another view.');
 }
 stack.push(id);
}
const {patchUi}=require('./deploy-friends.cjs');
assert.equal(patchUi(patchUi(ui)),patchUi(ui));
console.log('32 native message variants, 16 countries, link encoding, future-address guards, original tabs and storage invariants passed.');
