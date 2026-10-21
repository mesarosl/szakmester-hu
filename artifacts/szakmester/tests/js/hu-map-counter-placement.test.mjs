import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const source=readFileSync(new URL("../../public/js/master-new-advertisers.js",import.meta.url),"utf8");
const start=source.indexOf("  function ensureField("),end=source.indexOf("\n  function style(",start);
function fixture(){
 const nodes=[];
 const node=()=>({id:"",parentNode:null,children:[],setAttribute(){},remove(){if(this.parentNode)this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.parentNode=null;},prepend(n){n.remove();this.children.unshift(n);n.parentNode=this;},innerHTML:""});
 const target=node(),header=node();
 let map=true,privatePage=false;
 const document={querySelector:s=>s==="[data-hu-master-map-summary]"&&map?target:null,getElementById:id=>nodes.find(n=>n.id===id&&n.parentNode)||null,createElement:()=>{const n=node();nodes.push(n);return n;}};
 const ensure=new Function("document","privateRoute","mountId",source.slice(start,end)+";return ensureField;")(document,()=>privatePage,"hu-master-new-advertisers");
 return{ensure,target,header,nodes,map:v=>map=v,private:v=>privatePage=v};
}
test("24-hour counter is created inside map information, never above the info strip",()=>{
 const f=fixture(),field=f.ensure();
 assert.equal(field.parentNode,f.target);
 assert.match(field.innerHTML,/elmúlt 24 óra/);
 assert.equal(f.header.children.length,0);
 assert.equal(f.ensure(),field);
 assert.equal(f.target.children.length,1);
});
test("a legacy header counter moves once, with no repeated DOM writes",()=>{
 const f=fixture(),field=f.ensure();f.header.prepend(field);
 assert.equal(f.ensure(),field);assert.equal(field.parentNode,f.target);
 let writes=0;const prepend=f.target.prepend;f.target.prepend=function(n){writes++;prepend.call(this,n);};
 f.ensure();f.ensure();assert.equal(writes,0);
});
test("no counter is shown outside a map or on a private page",()=>{
 const f=fixture();f.map(false);assert.equal(f.ensure(),null);assert.equal(f.nodes.length,0);
 f.map(true);const field=f.ensure();f.map(false);assert.equal(f.ensure(),null);assert.equal(field.parentNode,null);
 f.map(true);f.private(true);assert.equal(f.ensure(),null);
});
