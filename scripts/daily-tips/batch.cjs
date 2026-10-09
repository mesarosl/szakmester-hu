"use strict";
async function batchProcess(items,processor,{concurrency=2,retries=3,retryable=e=>[408,409,429,500,502,503,504].includes(e.status)}={}) {
  const results=new Array(items.length),failures=[];let next=0;
  await Promise.all(Array.from({length:Math.min(concurrency,items.length)},async()=>{
    while(next<items.length) {
      const i=next++;
      for(let attempt=0;;attempt++) {
        try {results[i]=await processor(items[i],i);break;}
        catch(e) {
          if(attempt>=retries || !retryable(e)) {failures.push(e);break;}
          await new Promise(resolve=>setTimeout(resolve,1000*2**attempt+Math.random()*300));
        }
      }
    }
  }));
  if(failures.length)throw failures[0];
  return results;
}
module.exports={batchProcess};
