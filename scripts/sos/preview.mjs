import {spawn} from 'node:child_process';
import fs from 'node:fs/promises';
import net from 'node:net';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import {isNativePreviewPath,previewHtml,previewHeaders,preventPhpSource} from '../public-launch/native-preview.mjs';

export function sosPreviewBridge({livePublicMarketplace=false}={}) {
  return {
    name:'sos-php-preview',
    async configureServer(server) {
      const root=await fs.mkdtemp(path.join(os.tmpdir(),'szakmester-sos-'));
      await fs.mkdir(path.join(root,'worker-account-data'),{mode:0o700});
      // Public vocabulary only; employer drafts stay in the disposable preview, never in production.
      try {
        const response=await fetch('https://www.szakmester.hu/php/hu-employment-search.php?mode=offers',{signal:AbortSignal.timeout(8000)});
        if(!response.ok)throw Error('Catalogue not ready');
        const data=await response.json();
        if(!Array.isArray(data.options?.categories)||!Array.isArray(data.options?.subcategories))throw Error('Invalid catalogue');
        await fs.writeFile(path.join(root,'employment-catalog.json'),JSON.stringify({
          categories:data.options.categories,subcategories:data.options.subcategories}),{mode:0o600});
      }catch{server.config.logger.warn('Employment preview catalogue unavailable; no replacement vocabulary was invented.');}
      // Explicit dummy accounts, isolated from all real registrations.
       const accounts=['a','b','c','d'].map(c=>({id:c.repeat(32),role:'master',verified:true,
        sessionVersion:1,email:`sos-${c}@example.invalid`,firstName:'SOS teszt',lastName:c,
        passwordHash:'',country:'HU'}));
      await fs.writeFile(path.join(root,'worker-account-data/worker-accounts.json'),
        JSON.stringify({version:1,accounts,rateLimits:[]}),{mode:0o600});
      await fs.writeFile(path.join(root,'profiles.json'),
         JSON.stringify(['a','c','d'].map(c=>({accountId:c.repeat(32),approved:true,isActive:true,country:'HU'}))),{mode:0o600});
       await fs.writeFile(path.join(root,'packages.json'),JSON.stringify(['a','d'].map(c=>({
         email:`sos-${c}@example.invalid`,tier:'maximalista',active:true,startsAt:'2020-01-01',endsAt:'2099-12-31',
       }))),{mode:0o600});
      const port=await new Promise(resolve=>{
        const s=net.createServer();s.listen(0,'127.0.0.1',()=>{
          const p=s.address().port;s.close(()=>resolve(p));
        });
      });
      const base=(process.env.BASE_PATH||'/').replace(/\/$/,'');
      const child=spawn('php',['-S',`127.0.0.1:${port}`,path.resolve('..','..','scripts/sos/dev-router.php')],{
        env:{...process.env,SOS_PREVIEW_ROOT:root,SOS_PREVIEW_BASE:base||'.',
          WORKER_ACCOUNT_PRIVATE_DATA_DIR:path.join(root,'worker-account-data')},
        stdio:['ignore','ignore','ignore'],
      });
      child.on('error',()=>server.config.logger.error('SOS PHP preview could not start.'));
      server.httpServer?.once('close',()=>child.kill());
      process.once('exit',()=>child.kill());
      server.middlewares.use((req,res,next)=>preventPhpSource(req,res,next,()=>true));
      server.middlewares.use(async (req,res,next)=>{
        const target=(req.url||'').slice(base.length);
        // HU public catalogue only: never forward cookies, private context, or writes.
        let publicUrl;
        try{publicUrl=new URL(target,'https://www.szakmester.hu');}catch{return next();}
        const publicMarketRead=publicUrl.pathname==='/php/master-suite.php'
          && ['products','categories'].includes(publicUrl.searchParams.get('action'));
        const publicProductRead=['/premium-shop/product.php','/premium-shop/image.php'].includes(publicUrl.pathname)
          && /^[a-f0-9]{32}$/.test(publicUrl.searchParams.get('id')||'');
        const publicCategoryRead=publicUrl.pathname==='/premium-shop/category.php'
          && /^[A-Z0-9_]{1,100}$/.test(publicUrl.searchParams.get('category')||'')
          && ['sale','rental'].includes(publicUrl.searchParams.get('type'));
        if(livePublicMarketplace && base==='/szakmester' && publicUrl.origin==='https://www.szakmester.hu' && ['GET','HEAD'].includes(req.method)
          && (publicMarketRead||publicProductRead||publicCategoryRead)){
          try{
            const response=await fetch(publicUrl,{signal:AbortSignal.timeout(15000)});
            const type=response.headers.get('content-type')||'application/octet-stream';
            let bytes;
            if(type.includes('application/json')){
              const data=await response.json();
              for(const product of data.products||[]){
                if(product.productUrl?.startsWith('/'))product.productUrl=base+product.productUrl;
                for(const image of product.images||[])if(image.url?.startsWith('/'))image.url=base+image.url;
              }
              bytes=Buffer.from(JSON.stringify(data));
            }else if(type.includes('text/html')){
              const html=previewHtml(await response.text(),base)
                .replaceAll('data-base=""',`data-base="${base}"`)
                .replaceAll('data-commerce-endpoint="/php/',`data-commerce-endpoint="${base}/php/`)
                .replaceAll('https://www.szakmester.hu/fonts/DancingScript-Bold.ttf',`${base}/fonts/DancingScript-Bold.ttf`)
                .replace(/(<script\b[^>]*id="market-product-json"[^>]*>)([\s\S]*?)(<\/script>)/g,(_,open,text,close)=>{
                  const product=JSON.parse(text);
                  if(product.productUrl?.startsWith('/'))product.productUrl=base+product.productUrl;
                  for(const image of product.images||[])if(image.url?.startsWith('/'))image.url=base+image.url;
                  return open+JSON.stringify(product).replaceAll('<','\\u003c')+close;
                });
              bytes=Buffer.from(html);
            }else bytes=Buffer.from(await response.arrayBuffer());
            res.writeHead(response.status,{'content-type':type,'cache-control':'no-store','content-length':bytes.length});
            res.end(req.method==='HEAD'?undefined:bytes);
          }catch{
            res.writeHead(503,{'content-type':'application/json','cache-control':'no-store'});
            res.end(JSON.stringify({ok:false,error:'Az éles nyilvános piactér átmenetileg nem érhető el.'}));
          }
          return;
        }
         if (/^\/php\/master-ads\.php(?:\?|$)/.test(target) && req.method === 'GET'
           && !['categories','context'].includes(new URL(target,'http://preview').searchParams.get('action'))) return next();
          if (/^\/php\/hu-employment-search\.php(?:\?|$)/.test(target)
            && new URL(target,'http://preview').searchParams.get('mode') !== 'offers') return next();
           if (!isNativePreviewPath(target) && !/^\/(?:sos-mentoszolgalat\.php|php\/(?:sos(?:-fixture)?|master-suite|market-commerce|master-ads|hu-employment-search|hu-employment-offers)\.php|master\/dashboard\.php|premium-shop\/(?:index|product|image)\.php|admin\/logo-media-preview\.php)(?:\?|$)/.test(target)) return next();
        // Preserve origin validation at the public proxy boundary.
        if (req.method==='POST' && req.headers.origin) {
          const originHost=new URL(req.headers.origin).hostname;
          const allowed=[req.headers.host?.split(':')[0],process.env.REPLIT_DEV_DOMAIN,
            ...String(req.headers['x-forwarded-host']||'').split(',').map(s=>s.trim().split(':')[0])];
          if (!allowed.includes(originHost)) {res.statusCode=403;res.end('Cross-origin request refused');return;}
        }
        const headers={...req.headers};
        delete headers.host;
        const upstream=http.request({host:'127.0.0.1',port,path:target,method:req.method,headers},response=>{
           const responseHeaders=previewHeaders(response.headers,base);
           if(String(response.headers['content-type']||'').includes('text/html')){
             const chunks=[];
             response.on('data',chunk=>chunks.push(chunk));
             response.on('end',()=>{
               const body=Buffer.from(previewHtml(Buffer.concat(chunks).toString(),base));
               delete responseHeaders['content-length'];
               delete responseHeaders['transfer-encoding'];
               responseHeaders['content-length']=body.length;
               res.writeHead(response.statusCode||500,responseHeaders);
               res.end(body);
             });
           }else{
             res.writeHead(response.statusCode||500,responseHeaders);
             response.pipe(res);
           }
        });
        upstream.on('error',()=>{if(!res.headersSent)res.statusCode=503;res.end('SOS preview unavailable');});
        req.pipe(upstream);
      });
    },
  };
}
