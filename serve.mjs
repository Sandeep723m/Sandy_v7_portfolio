import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat,readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('./site/',import.meta.url)));
const port=Number(process.env.PORT||process.argv[2]||4173);
const mime={'.html':'text/html; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.otf':'font/otf','.svg':'image/svg+xml','.gif':'image/gif','.jpeg':'image/jpeg','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.avif':'image/avif','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.wasm':'application/wasm','.pdf':'application/pdf'};
createServer(async(req,res)=>{
 const finish=(n,t)=>{res.writeHead(n,{'Content-Type':'text/plain; charset=utf-8'});res.end(t)};
 if(!['GET','HEAD'].includes(req.method))return finish(405,'This local preview does not accept submissions.');
 try{
  const u=new URL(req.url,'http://localhost');
  const path=decodeURIComponent(u.pathname);
  if(path.includes('\\')||path.includes('\0')||path.split('/').some(x=>x.startsWith('.')))return finish(404,'Not found.');
  if(path.startsWith('//'))return finish(404,'Not found.');
  if(path!=='/'&&path.endsWith('/')&&!path.startsWith('/__cdn/')){
   res.writeHead(308,{Location:u.pathname.replace(/\/+$/,'')+u.search});return res.end();
  }
  const localPath=path.startsWith('/__cdn_/framerusercontent.com/images/')?path.replace('/__cdn_/','/__cdn/'):path;
  let file=resolve(root,'.'+localPath);
  if(file!==root&&!file.startsWith(root+sep))return finish(404,'Not found.');
  let info=await stat(file).catch(()=>null);
  if(info?.isDirectory()){file=resolve(file,'index.html');info=await stat(file).catch(()=>null);}
  // The single-archive edition stores selected photographs as WebP.
  // Existing URLs remain unchanged; serve their local codec replacement.
  if(!info?.isFile() && /\.(png|jpe?g)$/i.test(file)){
   const alternate=await stat(file+'.webp').catch(()=>null);
   if(alternate?.isFile()){file+='.webp';info=alternate;}
  }
  let status=path==='/404'?404:200;
  if(!info?.isFile()){
   if(path.startsWith('/__cdn/')||extname(path))return finish(404,'Asset not captured.');
   file=resolve(root,'404/index.html');info=await stat(file).catch(()=>null);status=404;
   if(!info?.isFile())return finish(404,'Page not captured.');
  }
  const headers={'Content-Type':mime[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-cache','Content-Security-Policy':"connect-src 'self'; form-action 'none'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; worker-src 'self' blob:; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' blob: data:",'Accept-Ranges':'bytes'};
  if(extname(file)==='.framercms' && u.searchParams.has('range')){
   const pieces=u.searchParams.get('range').split(',');
   if(pieces.length>96 || info.size>32*1024*1024) return finish(416,'Invalid collection range.');
   const source=await readFile(file), parts=[];
   // These prefixes have equal byte lengths: the collection's offsets stay valid.
   const from=Buffer.from('https://framerusercontent.com/images/');
   const to=Buffer.from('/__cdn_/framerusercontent.com/images/');
   for(let i=source.indexOf(from);i!==-1;i=source.indexOf(from,i+from.length))to.copy(source,i);
   let length=0;
   for (const piece of pieces){
    const match=/^(\d+)-(\d+)$/.exec(piece);
    if(!match) return finish(416,'Invalid collection range.');
    const a=Number(match[1]),b=Number(match[2]);
    if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||b<a||b>=source.length) return finish(416,'Invalid collection range.');
    parts.push(source.subarray(a,b+1)); length+=b+1-a;
    if(length>source.length*2) return finish(416,'Invalid collection range.');
   }
   res.writeHead(200,{...headers,'Content-Length':length});
   return res.end(req.method==='HEAD'?undefined:Buffer.concat(parts,length));
  }
  let start=0,end=info.size-1;
  if(req.headers.range){
   const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
   if(!m||(!m[1]&&!m[2]))return finish(416,'Invalid range.');
   start=m[1]?Number(m[1]):Math.max(0,info.size-Number(m[2]));
   end=m[1]&&m[2]?Math.min(end,Number(m[2])):end;
   if(start>end||!Number.isSafeInteger(start))return finish(416,'Invalid range.');
   status=206;headers['Content-Range']=`bytes ${start}-${end}/${info.size}`;
  }
  headers['Content-Length']=Math.max(0,end-start+1);
  res.writeHead(status,headers);
  if(req.method==='HEAD'||info.size===0)return res.end();
  createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
 }catch{finish(400,'Bad request.');}
}).listen(port,'127.0.0.1',()=>console.log(`Nudge Folio: http://127.0.0.1:${port}/`));
